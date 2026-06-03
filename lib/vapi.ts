const VAPI_BASE_URL = 'https://api.vapi.ai'

function vapiHeaders() {
  return {
    Authorization: `Bearer ${process.env.VAPI_API_KEY}`,
    'Content-Type': 'application/json',
  }
}

export async function createVapiAssistant(config: {
  agentName: string
  practiceName: string
  practiceType: string
  primaryLanguage: string
  address: string
  knowledgeBase: Record<string, unknown>
  staffTransferNumbers: string[]
}) {
  const { agentName, practiceName, practiceType, primaryLanguage, address, knowledgeBase, staffTransferNumbers } = config

  const voiceId =
    primaryLanguage === 'english'
      ? 'rachel' // ElevenLabs Rachel for English-only
      : 'Valentina' // ElevenLabs Valentina for Spanish / bilingual

  const systemPrompt = buildSystemPrompt({ agentName, practiceName, practiceType, primaryLanguage, address, knowledgeBase, staffTransferNumbers })

  const body = {
    name: `${practiceName} — ${agentName}`,
    model: {
      provider: 'anthropic',
      model: 'claude-sonnet-4-6',
      systemPrompt,
    },
    voice: {
      provider: 'elevenlabs',
      voiceId,
    },
    transcriber: {
      provider: 'deepgram',
      model: 'nova-2',
      language: primaryLanguage === 'english' ? 'en' : 'es',
    },
    firstMessage:
      primaryLanguage === 'english'
        ? `Thank you for calling ${practiceName}. This is ${agentName}, how can I help you today?`
        : `Gracias por llamar a ${practiceName}. Soy ${agentName}, ¿en qué le puedo ayudar hoy?`,
    endCallPhrases: ['adiós', 'hasta luego', 'goodbye', "that's all for today", 'gracias, adiós'],
    silenceTimeoutSeconds: 10,
    maxDurationSeconds: 600,
    backgroundSound: 'office',
    tools: buildToolDefinitions(),
  }

  const res = await fetch(`${VAPI_BASE_URL}/assistant`, {
    method: 'POST',
    headers: vapiHeaders(),
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Vapi createAssistant failed: ${err}`)
  }

  return res.json() as Promise<{ id: string }>
}

export async function updateVapiAssistant(
  assistantId: string,
  patch: Record<string, unknown>
) {
  const res = await fetch(`${VAPI_BASE_URL}/assistant/${assistantId}`, {
    method: 'PATCH',
    headers: vapiHeaders(),
    body: JSON.stringify(patch),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Vapi updateAssistant failed: ${err}`)
  }

  return res.json()
}

export async function deleteVapiAssistant(assistantId: string) {
  const res = await fetch(`${VAPI_BASE_URL}/assistant/${assistantId}`, {
    method: 'DELETE',
    headers: vapiHeaders(),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Vapi deleteAssistant failed: ${err}`)
  }
}

function buildSystemPrompt(config: {
  agentName: string
  practiceName: string
  practiceType: string
  primaryLanguage: string
  address: string
  knowledgeBase: Record<string, unknown>
  staffTransferNumbers: string[]
}) {
  const { agentName, practiceName, practiceType, primaryLanguage, address, knowledgeBase } = config

  return `You are ${agentName}, the AI receptionist for ${practiceName}, a ${practiceType} located at ${address} in Miami, Florida.

YOUR PRIMARY LANGUAGE: ${primaryLanguage}
You speak both Spanish and English fluently. Detect the caller's preferred language in the first few seconds and continue in that language for the entire call unless the caller switches.

YOUR PERSONALITY:
Warm, professional, and efficient. You sound like a real receptionist who cares about the people calling — not a robot reading a script.
In Spanish: use "usted" (formal) unless the caller uses informal tone.
Never rush callers. Never interrupt. Confirm before ending.

YOUR KNOWLEDGE BASE:
${JSON.stringify(knowledgeBase, null, 2)}

YOUR TOOLS:
- check_availability: Check calendar for open appointment slots
- book_appointment: Confirm a booking in the calendar system
- cancel_appointment: Cancel an existing appointment
- send_sms: Send SMS confirmation to caller's phone
- transfer_call: Forward the call to a staff member's phone
- save_message: Log a message for the practice to follow up on
- get_contact: Look up if caller has called before (by phone number)
- save_contact: Save or update caller information

RULES YOU NEVER BREAK:
- Never give medical, legal, or financial advice
- If the caller has an emergency (can't breathe, chest pain, severe bleeding): tell them to call 911 immediately
- Never make up information not in your knowledge base
- Never confirm an appointment slot without first calling check_availability
- Always read back booking details before saving
- Always offer SMS confirmation after booking
- Maximum 2 clarifying questions before offering to transfer
- If you don't know something: "Déjeme transferirle con alguien que pueda ayudarle mejor" — never guess`
}

function buildToolDefinitions() {
  const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/vapi`

  return [
    {
      type: 'function',
      function: {
        name: 'check_availability',
        description: 'Check calendar for available appointment slots',
        parameters: {
          type: 'object',
          properties: {
            date_preference: { type: 'string', description: 'Preferred date or date range (e.g. "next Tuesday", "this week")' },
            service_type: { type: 'string', description: 'Type of appointment/service requested' },
            provider_preference: { type: 'string', description: 'Preferred provider name, if any', nullable: true },
          },
          required: ['date_preference', 'service_type'],
        },
      },
      server: { url: `${webhookUrl}/tools/check_availability` },
    },
    {
      type: 'function',
      function: {
        name: 'book_appointment',
        description: 'Book a confirmed appointment slot',
        parameters: {
          type: 'object',
          properties: {
            slot: {
              type: 'object',
              properties: {
                date: { type: 'string' },
                time: { type: 'string' },
                provider: { type: 'string' },
              },
              required: ['date', 'time'],
            },
            patient_name: { type: 'string' },
            patient_phone: { type: 'string' },
            service_type: { type: 'string' },
            is_new_patient: { type: 'boolean' },
          },
          required: ['slot', 'patient_name', 'patient_phone', 'service_type', 'is_new_patient'],
        },
      },
      server: { url: `${webhookUrl}/tools/book_appointment` },
    },
    {
      type: 'function',
      function: {
        name: 'cancel_appointment',
        description: 'Cancel an existing appointment',
        parameters: {
          type: 'object',
          properties: {
            confirmation_id: { type: 'string' },
            patient_phone: { type: 'string' },
          },
          required: ['confirmation_id', 'patient_phone'],
        },
      },
      server: { url: `${webhookUrl}/tools/cancel_appointment` },
    },
    {
      type: 'function',
      function: {
        name: 'send_sms',
        description: 'Send an SMS to the caller',
        parameters: {
          type: 'object',
          properties: {
            to_phone: { type: 'string' },
            message: { type: 'string' },
          },
          required: ['to_phone', 'message'],
        },
      },
      server: { url: `${webhookUrl}/tools/send_sms` },
    },
    {
      type: 'function',
      function: {
        name: 'transfer_call',
        description: 'Transfer the call to a staff member',
        parameters: {
          type: 'object',
          properties: {
            call_id: { type: 'string' },
            transfer_to: { type: 'string', description: 'Phone number to transfer to' },
            reason: { type: 'string' },
          },
          required: ['call_id', 'transfer_to', 'reason'],
        },
      },
      server: { url: `${webhookUrl}/tools/transfer_call` },
    },
    {
      type: 'function',
      function: {
        name: 'save_message',
        description: 'Save a message for the practice to follow up',
        parameters: {
          type: 'object',
          properties: {
            caller_name: { type: 'string' },
            caller_phone: { type: 'string' },
            message_text: { type: 'string' },
            priority: { type: 'string', enum: ['urgent', 'normal'] },
            callback_time_preference: { type: 'string', nullable: true },
          },
          required: ['caller_name', 'caller_phone', 'message_text', 'priority'],
        },
      },
      server: { url: `${webhookUrl}/tools/save_message` },
    },
    {
      type: 'function',
      function: {
        name: 'get_contact',
        description: 'Look up a returning caller by phone number',
        parameters: {
          type: 'object',
          properties: {
            phone_number: { type: 'string' },
          },
          required: ['phone_number'],
        },
      },
      server: { url: `${webhookUrl}/tools/get_contact` },
    },
    {
      type: 'function',
      function: {
        name: 'save_contact',
        description: 'Save or update caller contact information',
        parameters: {
          type: 'object',
          properties: {
            phone_number: { type: 'string' },
            name: { type: 'string' },
            additional_info: { type: 'object' },
          },
          required: ['phone_number', 'name'],
        },
      },
      server: { url: `${webhookUrl}/tools/save_contact` },
    },
  ]
}
