import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

// Backup Vapi webhook handler (primary is the FastAPI service on Railway)
// This catches tool calls and events in case the FastAPI service is down

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { message } = body

    if (!message) {
      return NextResponse.json({ error: 'No message in payload' }, { status: 400 })
    }

    const supabase = await createServiceClient()

    // Handle end-of-call summary — save call record
    if (message.type === 'end-of-call-report') {
      const call = message.call
      const artifact = message.artifact

      if (!call?.id) return NextResponse.json({ received: true })

      // Find which practice this call belongs to via the phone number
      const phoneNumberCalled = call.phoneNumberId ?? null
      let practiceId: string | null = null

      if (phoneNumberCalled) {
        // Vapi phone number IDs map to our phone_numbers table via twilio_sid
        // For now, look up by matching the assistant
        const assistantId = call.assistantId
        if (assistantId) {
          const { data: agent } = await supabase
            .from('agents')
            .select('practice_id')
            .eq('vapi_assistant_id', assistantId)
            .single()
          practiceId = agent?.practice_id ?? null
        }
      }

      if (!practiceId) return NextResponse.json({ received: true })

      await supabase.from('calls').upsert({
        practice_id: practiceId,
        vapi_call_id: call.id,
        caller_phone: call.customer?.number ?? null,
        duration_seconds: message.durationSeconds ?? null,
        transcript: artifact?.transcript ?? null,
        summary: message.summary ?? null,
        recording_url: artifact?.recordingUrl ?? null,
        started_at: call.startedAt ?? new Date().toISOString(),
        ended_at: call.endedAt ?? null,
        language_detected: 'unknown',
        outcome: deriveOutcome(message),
      }, { onConflict: 'vapi_call_id' })
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('[Vapi webhook]', err)
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }
}

import type { CallOutcome } from '@/types/database'

function deriveOutcome(message: Record<string, unknown>): CallOutcome {
  const summary = (message.summary as string | undefined)?.toLowerCase() ?? ''
  if (summary.includes('appoint') || summary.includes('booked') || summary.includes('reserv')) return 'appointment_booked'
  if (summary.includes('message') || summary.includes('voicemail')) return 'message_taken'
  if (summary.includes('transfer') || summary.includes('transferr')) return 'transferred'
  if (summary.includes('question') || summary.includes('hours') || summary.includes('insurance')) return 'faq_answered'
  const endedReason = message.endedReason as string | undefined
  if (endedReason === 'customer-ended-call') return 'abandoned'
  return 'faq_answered'
}
