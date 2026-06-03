"""
Vapi event webhook handler.
Vapi POSTs call lifecycle events here: call-start, transcript, end-of-call-report, etc.
"""
from fastapi import APIRouter, Request
from datetime import datetime, timezone

import services.supabase as db
import services.sms as sms_service
import services.email as email_service

router = APIRouter(prefix="/webhooks", tags=["webhooks"])

APP_URL = "http://localhost:3000"  # Overridden by Railway env var in production


@router.post("/vapi")
async def vapi_webhook(request: Request):
    try:
        payload = await request.json()
        message = payload.get("message", {})
        msg_type = message.get("type", "")
        call = message.get("call", {})
        assistant_id = call.get("assistantId", "")

        if msg_type == "end-of-call-report":
            await handle_end_of_call(message, call, assistant_id)

        elif msg_type == "transcript" and message.get("transcriptType") == "final":
            # Real-time transcript updates — saved with the end-of-call report
            pass

    except Exception as e:
        print(f"[Vapi webhook error] {e}")

    # Vapi expects 200 with empty body or { "result": null }
    return {}


async def handle_end_of_call(message: dict, call: dict, assistant_id: str):
    practice_id = await db.get_practice_id_for_assistant(assistant_id) if assistant_id else None
    if not practice_id:
        return

    artifact = message.get("artifact", {})
    summary = message.get("summary", "")
    transcript = artifact.get("transcript", "")
    recording_url = artifact.get("recordingUrl")
    duration = message.get("durationSeconds")
    caller_phone = call.get("customer", {}).get("number", "")
    ended_at = call.get("endedAt") or datetime.now(timezone.utc).isoformat()

    outcome = _derive_outcome(summary)
    language = _detect_language(transcript)

    # Upsert call record
    db.get_supabase().table("calls").upsert({
        "practice_id": practice_id,
        "vapi_call_id": call.get("id"),
        "caller_phone": caller_phone,
        "duration_seconds": int(duration) if duration else None,
        "language_detected": language,
        "outcome": outcome,
        "transcript": transcript,
        "summary": summary,
        "recording_url": recording_url,
        "started_at": call.get("startedAt", datetime.now(timezone.utc).isoformat()),
        "ended_at": ended_at,
    }, on_conflict="vapi_call_id").execute()


def _derive_outcome(summary: str) -> str:
    s = summary.lower()
    if any(w in s for w in ["appoint", "booked", "reserv", "scheduled", "cita"]):
        return "appointment_booked"
    if any(w in s for w in ["message", "voicemail", "mensaje", "recado"]):
        return "message_taken"
    if any(w in s for w in ["transfer", "transferr", "transferi"]):
        return "transferred"
    if any(w in s for w in ["question", "hours", "insurance", "pregunta", "horario", "seguro"]):
        return "faq_answered"
    return "faq_answered"


def _detect_language(transcript: str) -> str:
    if not transcript:
        return "unknown"

    spanish_words = {"gracias", "hola", "cita", "por favor", "buenas", "necesito", "quiero", "llamar"}
    english_words = {"thank", "hello", "appointment", "please", "good", "need", "want", "call"}

    text = transcript.lower()
    has_spanish = any(w in text for w in spanish_words)
    has_english = any(w in text for w in english_words)

    if has_spanish and has_english:
        return "mixed"
    if has_spanish:
        return "spanish"
    if has_english:
        return "english"
    return "unknown"
