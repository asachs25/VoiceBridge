import os
import resend


def _configure():
    resend.api_key = os.environ["RESEND_API_KEY"]


async def send_urgent_message_email(
    owner_email: str,
    owner_name: str,
    practice_name: str,
    caller_name: str,
    caller_phone: str,
    message_text: str,
    called_at: str,
    app_url: str,
) -> None:
    _configure()

    resend.Emails.send({
        "from": "VoiceBridge Pro <alerts@voicebridgepro.com>",
        "to": owner_email,
        "subject": f"🚨 URGENTE: Mensaje de {caller_name} — {practice_name}",
        "html": f"""
            <h2>Mensaje urgente recibido</h2>
            <p><strong>Práctica:</strong> {practice_name}</p>
            <p><strong>Llamante:</strong> {caller_name}</p>
            <p><strong>Teléfono:</strong> {caller_phone}</p>
            <p><strong>Hora:</strong> {called_at}</p>
            <p><strong>Mensaje:</strong><br/>{message_text}</p>
            <hr/>
            <p><a href="{app_url}/messages">Ver en el dashboard →</a></p>
        """,
    })
