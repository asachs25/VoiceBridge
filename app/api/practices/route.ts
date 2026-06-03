import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { createVapiAssistant } from '@/lib/vapi'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const {
      name, type, primary_language, address,
      owner_name, owner_phone,
      agent_name, knowledge_base, business_hours, staff_transfer_numbers,
    } = body

    if (!name || !type || !owner_name || !owner_phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Use service client for writes that need to bypass RLS during onboarding
    const serviceClient = await createServiceClient()

    // 1. Create practice
    const { data: practice, error: practiceError } = await serviceClient
      .from('practices')
      .insert({
        name,
        type,
        primary_language: primary_language ?? 'bilingual',
        address: address ?? null,
        owner_name,
        owner_phone,
        owner_email: user.email ?? '',
      })
      .select()
      .single()

    if (practiceError || !practice) {
      return NextResponse.json({ error: practiceError?.message ?? 'Failed to create practice' }, { status: 500 })
    }

    // 2. Link user to practice
    await serviceClient.from('practice_users').insert({
      practice_id: practice.id,
      user_id: user.id,
      role: 'owner',
    })

    // 3. Create Vapi assistant (skip gracefully if API key is placeholder)
    let vapiAssistantId: string | null = null
    try {
      const vapiResult = await createVapiAssistant({
        agentName: agent_name ?? 'Sofia',
        practiceName: name,
        practiceType: type,
        primaryLanguage: primary_language ?? 'bilingual',
        address: address ?? 'Miami, FL',
        knowledgeBase: knowledge_base ?? {},
        staffTransferNumbers: staff_transfer_numbers ?? [],
      })
      vapiAssistantId = vapiResult.id
    } catch (vapiErr) {
      console.warn('[Vapi] Could not create assistant:', vapiErr)
    }

    // 4. Save agent record
    await serviceClient.from('agents').insert({
      practice_id: practice.id,
      vapi_assistant_id: vapiAssistantId,
      agent_name: agent_name ?? 'Sofia',
      is_active: vapiAssistantId !== null,
      knowledge_base: knowledge_base ?? {},
      business_hours: business_hours ?? {},
      staff_transfer_numbers: staff_transfer_numbers ?? [],
    })

    // 5. Create subscription record (trialing)
    const trialEnd = new Date()
    trialEnd.setDate(trialEnd.getDate() + 14)

    await serviceClient.from('subscriptions').insert({
      practice_id: practice.id,
      status: 'trialing',
      trial_ends_at: trialEnd.toISOString(),
    })

    return NextResponse.json({ practice_id: practice.id })
  } catch (err) {
    console.error('[POST /api/practices]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
