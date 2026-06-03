import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { practice_id, to_phone } = await req.json()

    if (!practice_id || !to_phone) {
      return NextResponse.json({ error: 'practice_id and to_phone required' }, { status: 400 })
    }

    const { data: agent } = await supabase
      .from('agents')
      .select('vapi_assistant_id')
      .eq('practice_id', practice_id)
      .single()

    if (!agent?.vapi_assistant_id) {
      return NextResponse.json({ error: 'Agent not provisioned yet — complete Vapi setup first' }, { status: 400 })
    }

    const vapiKey = process.env.VAPI_API_KEY
    if (!vapiKey || vapiKey.startsWith('PLACEHOLDER')) {
      return NextResponse.json({ error: 'Vapi API key not configured' }, { status: 400 })
    }

    // Trigger outbound test call via Vapi
    const res = await fetch('https://api.vapi.ai/call/phone', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${vapiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        assistantId: agent.vapi_assistant_id,
        customer: { number: to_phone },
      }),
    })

    if (!res.ok) {
      const err = await res.text()
      throw new Error(`Vapi test call failed: ${err}`)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/agents/test-call]', err)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Internal server error' }, { status: 500 })
  }
}
