// Twilio number provisioning — requires TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN

function twilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN

  if (!accountSid || accountSid.startsWith('PLACEHOLDER')) {
    throw new Error('Twilio credentials not configured — add TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN to .env.local')
  }

  // Lazy-import twilio to avoid build errors when credentials are absent
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const twilio = require('twilio')
  return twilio(accountSid, authToken)
}

export async function provisionPhoneNumber(areaCode = '305'): Promise<{
  sid: string
  phoneNumber: string
}> {
  const client = twilioClient()

  // Search for available local numbers in Miami area code
  const available = await client
    .availablePhoneNumbers('US')
    .local.list({ areaCode, limit: 1 })

  if (available.length === 0) {
    // Fall back to any US number
    const fallback = await client
      .availablePhoneNumbers('US')
      .local.list({ limit: 1 })

    if (fallback.length === 0) {
      throw new Error('No available phone numbers found')
    }
    available.push(fallback[0])
  }

  const purchased = await client.incomingPhoneNumbers.create({
    phoneNumber: available[0].phoneNumber,
    voiceUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/vapi`,
  })

  return {
    sid: purchased.sid,
    phoneNumber: purchased.phoneNumber,
  }
}

export async function releasePhoneNumber(sid: string): Promise<void> {
  const client = twilioClient()
  await client.incomingPhoneNumbers(sid).remove()
}

export async function sendSMS(to: string, body: string): Promise<void> {
  const from = process.env.TWILIO_FROM_NUMBER
  if (!from || from.startsWith('PLACEHOLDER')) {
    console.warn('[Twilio] SMS skipped — TWILIO_FROM_NUMBER not configured')
    return
  }

  const client = twilioClient()
  await client.messages.create({ to, from, body })
}
