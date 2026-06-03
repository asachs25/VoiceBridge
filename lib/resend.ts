import { Resend } from 'resend'

function getResend(): Resend {
  const key = process.env.RESEND_API_KEY
  if (!key || key.startsWith('PLACEHOLDER')) {
    throw new Error('Resend not configured — add RESEND_API_KEY to .env.local')
  }
  return new Resend(key)
}

export async function sendUrgentMessageAlert(opts: {
  ownerEmail: string
  ownerName: string
  practiceName: string
  callerName: string
  callerPhone: string
  messageText: string
  calledAt: string
}): Promise<void> {
  const resend = getResend()

  await resend.emails.send({
    from: 'VoiceBridge Pro <alerts@voicebridgepro.com>',
    to: opts.ownerEmail,
    subject: `🚨 URGENTE: Mensaje de ${opts.callerName} — ${opts.practiceName}`,
    html: `
      <h2>Mensaje urgente recibido</h2>
      <p><strong>Práctica:</strong> ${opts.practiceName}</p>
      <p><strong>Llamante:</strong> ${opts.callerName}</p>
      <p><strong>Teléfono:</strong> ${opts.callerPhone}</p>
      <p><strong>Hora:</strong> ${opts.calledAt}</p>
      <p><strong>Mensaje:</strong><br/>${opts.messageText}</p>
      <hr/>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/messages">Ver en el dashboard →</a></p>
    `,
  })
}

export async function sendWelcomeEmail(opts: {
  ownerEmail: string
  ownerName: string
  practiceName: string
  phoneNumber: string
}): Promise<void> {
  const resend = getResend()

  await resend.emails.send({
    from: 'VoiceBridge Pro <hello@voicebridgepro.com>',
    to: opts.ownerEmail,
    subject: `Welcome to VoiceBridge Pro — ${opts.practiceName} is live!`,
    html: `
      <h2>¡Bienvenido a VoiceBridge Pro!</h2>
      <p>Hi ${opts.ownerName},</p>
      <p>Your AI receptionist for <strong>${opts.practiceName}</strong> is now live.</p>
      <p><strong>Your number:</strong> ${opts.phoneNumber}</p>
      <p>Forward your existing number to this number, or share it with new patients.</p>
      <p><a href="${process.env.NEXT_PUBLIC_APP_URL}">Go to your dashboard →</a></p>
    `,
  })
}
