"""
Vapi tool call endpoints.
Each endpoint receives a tool-call from the Vapi assistant and returns a result.
Vapi expects: { "result": <any> } or { "error": "..." }
"""
from fastapi import APIRouter, HTTPException
from datetime import datetime, timezone

from models.schemas import (
    CheckAvailabilityArgs, BookAppointmentArgs, CancelAppointmentArgs,
    SendSMSArgs, TransferCallArgs, SaveMessageArgs, GetContactArgs, SaveContactArgs,
)
import services.supabase as db
import services.sms as sms_service
import services.calendar as cal_service

router = APIRouter(prefix="/tools", tags=["tools"])


def ok(result) -> dict:
    return {"result": result}


def err(msg: str) -> dict:
    return {"error": msg}


@router.post("/check_availability")
async def check_availability(args: CheckAvailabilityArgs, call_id: str = "", assistant_id: str = ""):
    try:
        # Derive the Cal.com event_type_id from practice config (Phase 3: stored in agents table)
        # Placeholder: use event_type_id 1 until connected
        slots = await cal_service.check_availability(
            date_preference=args.date_preference,
            service_type=args.service_type,
            provider_preference=args.provider_preference,
            event_type_id=1,
        )

        if not slots:
            return ok({"available_slots": [], "message": "No availability in that window. Try a different time."})

        return ok({"available_slots": slots})
    except Exception as e:
        return err(f"Could not check availability: {str(e)}")


@router.post("/book_appointment")
async def book_appointment(args: BookAppointmentArgs, call_id: str = "", assistant_id: str = ""):
    try:
        practice_id = await db.get_practice_id_for_assistant(assistant_id) if assistant_id else None

        # Book via Cal.com
        # Build ISO start time from slot date + time (simplified — Phase 3 adds proper parsing)
        start_time = f"{args.slot.date}T{args.slot.time}:00-05:00"

        booking = await cal_service.book_appointment(
            event_type_id=1,
            start_time=start_time,
            name=args.patient_name,
            email="",  # Cal.com requires email; in Phase 3 collect from caller
            phone=args.patient_phone,
        )

        # Persist appointment
        if practice_id:
            await db.save_appointment(
                practice_id=practice_id,
                call_id=call_id or None,
                patient_name=args.patient_name,
                patient_phone=args.patient_phone,
                service_type=args.service_type,
                scheduled_at=start_time,
                cal_booking_id=booking["confirmation_id"],
                provider_name=args.slot.provider,
            )

        return ok({
            "success": True,
            "confirmation_id": booking["confirmation_id"],
            "appointment_details": {
                "patient": args.patient_name,
                "service": args.service_type,
                "date": args.slot.date,
                "time": args.slot.time,
            },
        })
    except Exception as e:
        return err(f"Booking failed: {str(e)}")


@router.post("/cancel_appointment")
async def cancel_appointment(args: CancelAppointmentArgs):
    try:
        await cal_service.cancel_appointment(args.confirmation_id)
        await db.update_appointment_status(args.confirmation_id, "cancelled")
        return ok({"success": True, "message": "Appointment cancelled successfully."})
    except Exception as e:
        return err(f"Cancellation failed: {str(e)}")


@router.post("/send_sms")
async def send_sms(args: SendSMSArgs):
    try:
        await sms_service.send_sms(args.to_phone, args.message)
        return ok({"success": True})
    except Exception as e:
        return err(f"SMS failed: {str(e)}")


@router.post("/transfer_call")
async def transfer_call(args: TransferCallArgs):
    """
    In Vapi, actual call transfer is handled by a transferCall tool in the assistant config.
    This endpoint logs the transfer attempt and returns the destination.
    """
    return ok({
        "success": True,
        "transfer_to": args.transfer_to,
        "message": f"Transferring call: {args.reason}",
    })


@router.post("/save_message")
async def save_message(args: SaveMessageArgs, call_id: str = "", assistant_id: str = ""):
    try:
        practice_id = await db.get_practice_id_for_assistant(assistant_id) if assistant_id else None

        message_id = await db.save_message(
            practice_id=practice_id or "",
            call_id=call_id or None,
            caller_name=args.caller_name,
            caller_phone=args.caller_phone,
            message_text=args.message_text,
            priority=args.priority,
            callback_time_preference=args.callback_time_preference,
        )

        # Alert practice owner via SMS for all messages, urgent ones get email too
        if practice_id:
            owner = await db.get_practice_owner(practice_id)
            if owner:
                await sms_service.send_message_alert_sms(
                    owner_phone=owner["owner_phone"],
                    caller_name=args.caller_name,
                    caller_phone=args.caller_phone,
                    message_summary=args.message_text[:120],
                )

        return ok({"success": True, "message_id": message_id})
    except Exception as e:
        return err(f"Could not save message: {str(e)}")


@router.post("/get_contact")
async def get_contact(args: GetContactArgs, assistant_id: str = ""):
    try:
        practice_id = await db.get_practice_id_for_assistant(assistant_id) if assistant_id else None
        if not practice_id:
            return ok({"found": False, "contact": None})

        contact = await db.get_contact(practice_id, args.phone_number)
        return ok({"found": contact is not None, "contact": contact})
    except Exception as e:
        return err(f"Contact lookup failed: {str(e)}")


@router.post("/save_contact")
async def save_contact(args: SaveContactArgs, assistant_id: str = ""):
    try:
        practice_id = await db.get_practice_id_for_assistant(assistant_id) if assistant_id else None
        if not practice_id:
            return ok({"success": True})  # No practice context, skip silently

        await db.upsert_contact(
            practice_id=practice_id,
            phone_number=args.phone_number,
            name=args.name,
            extra=args.additional_info or {},
        )
        return ok({"success": True})
    except Exception as e:
        return err(f"Could not save contact: {str(e)}")
