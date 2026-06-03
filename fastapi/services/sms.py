import os
from twilio.rest import Client


def _client() -> Client:
    return Client(os.environ["TWILIO_ACCOUNT_SID"], os.environ["TWILIO_AUTH_TOKEN"])


async def send_sms(to: str, body: str) -> None:
    from_number = os.getenv("TWILIO_FROM_NUMBER")
    if not from_number:
        print(f"[SMS] Skipped (no TWILIO_FROM_NUMBER): to={to}")
        return

    client = _client()
    client.messages.create(to=to, from_=from_number, body=body)
    print(f"[SMS] Sent to {to}")


async def send_appointment_confirmation(
    to: str, patient_name: str, practice_name: str, date: str, time: str, service: str
) -> None:
    body = (
        f"Hi {patient_name}! Your {service} appointment at {practice_name} "
        f"is confirmed for {date} at {time} (ET). "
        f"Reply STOP to unsubscribe."
    )
    await send_sms(to, body)


async def send_urgent_alert_sms(
    owner_phone: str, caller_name: str, caller_phone: str, reason: str
) -> None:
    body = (
        f"URGENTE — VoiceBridge: {caller_name} ({caller_phone}) "
        f"llamó con urgencia: {reason}. "
        f"Por favor devuelva la llamada."
    )
    await send_sms(owner_phone, body)


async def send_message_alert_sms(
    owner_phone: str, caller_name: str, caller_phone: str, message_summary: str
) -> None:
    body = (
        f"Nuevo mensaje de {caller_name} ({caller_phone}): "
        f"{message_summary[:120]}. "
        f"Devolver llamada pronto."
    )
    await send_sms(owner_phone, body)
