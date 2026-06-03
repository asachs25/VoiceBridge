import os
import httpx
from datetime import datetime, timedelta, timezone

CAL_BASE = "https://api.cal.com/v2"


def _headers() -> dict:
    key = os.environ.get("CAL_COM_API_KEY", "")
    return {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}


async def check_availability(
    date_preference: str,
    service_type: str,
    provider_preference: str | None,
    event_type_id: int,
) -> list[dict]:
    """Return up to 3 available slots."""
    now = datetime.now(timezone.utc)
    end = now + timedelta(days=7)

    params = {
        "eventTypeId": str(event_type_id),
        "startTime": now.isoformat(),
        "endTime": end.isoformat(),
    }

    async with httpx.AsyncClient() as client:
        res = await client.get(f"{CAL_BASE}/slots", headers=_headers(), params=params)
        res.raise_for_status()
        data = res.json()

    slots = []
    for date, times in (data.get("data", {}).get("slots", {}) or {}).items():
        for slot in times:
            if len(slots) >= 3:
                break
            dt = datetime.fromisoformat(slot["time"])
            slots.append({
                "date": date,
                "time": dt.strftime("%I:%M %p"),
                "provider": provider_preference or "Available provider",
            })
        if len(slots) >= 3:
            break

    return slots


async def book_appointment(
    event_type_id: int,
    start_time: str,
    name: str,
    email: str,
    phone: str,
    notes: str | None = None,
) -> dict:
    payload = {
        "eventTypeId": event_type_id,
        "start": start_time,
        "attendee": {
            "name": name,
            "email": email,
            "phoneNumber": phone,
            "timeZone": "America/New_York",
            "language": "es",
        },
    }
    if notes:
        payload["bookingFieldsResponses"] = {"notes": notes}

    async with httpx.AsyncClient() as client:
        res = await client.post(f"{CAL_BASE}/bookings", headers=_headers(), json=payload)
        res.raise_for_status()
        data = res.json()

    booking = data.get("data", {})
    return {
        "booking_id": str(booking.get("id", "")),
        "confirmation_id": booking.get("uid", str(booking.get("id", ""))),
    }


async def cancel_appointment(booking_id: str) -> None:
    payload = {"cancellationReason": "Cancelled via AI receptionist"}
    async with httpx.AsyncClient() as client:
        res = await client.post(
            f"{CAL_BASE}/bookings/{booking_id}/cancel",
            headers=_headers(),
            json=payload,
        )
        res.raise_for_status()
