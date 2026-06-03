import os
from supabase import create_client, Client
from functools import lru_cache


@lru_cache(maxsize=1)
def get_supabase() -> Client:
    url = os.environ["SUPABASE_URL"]
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    return create_client(url, key)


async def get_practice_id_for_assistant(vapi_assistant_id: str) -> str | None:
    """Look up which practice owns a Vapi assistant."""
    sb = get_supabase()
    result = (
        sb.table("agents")
        .select("practice_id")
        .eq("vapi_assistant_id", vapi_assistant_id)
        .single()
        .execute()
    )
    return result.data.get("practice_id") if result.data else None


async def get_contact(practice_id: str, phone_number: str) -> dict | None:
    sb = get_supabase()
    result = (
        sb.table("contacts")
        .select("*")
        .eq("practice_id", practice_id)
        .eq("phone_number", phone_number)
        .single()
        .execute()
    )
    return result.data


async def upsert_contact(practice_id: str, phone_number: str, name: str, extra: dict) -> None:
    sb = get_supabase()
    existing = await get_contact(practice_id, phone_number)

    if existing:
        sb.table("contacts").update({
            "full_name": name,
            "call_count": existing.get("call_count", 0) + 1,
            "last_called_at": "now()",
            **extra,
        }).eq("id", existing["id"]).execute()
    else:
        sb.table("contacts").insert({
            "practice_id": practice_id,
            "phone_number": phone_number,
            "full_name": name,
            "call_count": 1,
            "last_called_at": "now()",
            **extra,
        }).execute()


async def save_message(
    practice_id: str,
    call_id: str | None,
    caller_name: str,
    caller_phone: str,
    message_text: str,
    priority: str,
    callback_time_preference: str | None,
) -> str:
    sb = get_supabase()
    result = (
        sb.table("messages")
        .insert({
            "practice_id": practice_id,
            "call_id": call_id,
            "caller_name": caller_name,
            "caller_phone": caller_phone,
            "message_text": message_text,
            "priority": priority,
            "callback_time_preference": callback_time_preference,
        })
        .execute()
    )
    return result.data[0]["id"]


async def save_appointment(
    practice_id: str,
    call_id: str | None,
    patient_name: str,
    patient_phone: str,
    service_type: str,
    scheduled_at: str,
    cal_booking_id: str | None,
    provider_name: str | None,
) -> str:
    sb = get_supabase()
    result = (
        sb.table("appointments")
        .insert({
            "practice_id": practice_id,
            "call_id": call_id,
            "patient_name": patient_name,
            "patient_phone": patient_phone,
            "service_type": service_type,
            "scheduled_at": scheduled_at,
            "cal_booking_id": cal_booking_id,
            "provider_name": provider_name,
            "status": "confirmed",
        })
        .execute()
    )
    return result.data[0]["id"]


async def update_appointment_status(confirmation_id: str, status: str) -> None:
    sb = get_supabase()
    sb.table("appointments").update({"status": status}).eq(
        "cal_booking_id", confirmation_id
    ).execute()


async def get_practice_owner(practice_id: str) -> dict | None:
    sb = get_supabase()
    result = (
        sb.table("practices")
        .select("owner_name, owner_phone, owner_email")
        .eq("id", practice_id)
        .single()
        .execute()
    )
    return result.data
