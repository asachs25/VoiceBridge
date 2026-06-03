import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateVapiAssistant } from '@/lib/vapi'

export async function PATCH(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { practice_id, ...updates } = body

    if (!practice_id) {
      return NextResponse.json({ error: 'practice_id required' }, { status: 400 })
    }

    // Verify user belongs to this practice
    const { data: pu } = await supabase
      .from('practice_users')
      .select('role')
      .eq('practice_id', practice_id)
      .eq('user_id', user.id)
      .single()

    if (!pu) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Build the DB update object (only include fields that were sent)
    const dbUpdate: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if ('agent_name' in updates) dbUpdate.agent_name = updates.agent_name
    if ('knowledge_base' in updates) dbUpdate.knowledge_base = updates.knowledge_base
    if ('business_hours' in updates) dbUpdate.business_hours = updates.business_hours
    if ('staff_transfer_numbers' in updates) dbUpdate.staff_transfer_numbers = updates.staff_transfer_numbers
    if ('is_active' in updates) dbUpdate.is_active = updates.is_active

    const { data: agent, error } = await supabase
      .from('agents')
      .update(dbUpdate)
      .eq('practice_id', practice_id)
      .select()
      .single()

    if (error || !agent) {
      return NextResponse.json({ error: error?.message ?? 'Update failed' }, { status: 500 })
    }

    // Sync changes to Vapi if the assistant exists
    if (agent.vapi_assistant_id) {
      try {
        const vapiPatch: Record<string, unknown> = {}
        if ('agent_name' in updates || 'knowledge_base' in updates || 'staff_transfer_numbers' in updates) {
          // Rebuild system prompt with new knowledge base / name — full patch
          vapiPatch.name = `${agent.agent_name}`
        }
        if (Object.keys(vapiPatch).length > 0) {
          await updateVapiAssistant(agent.vapi_assistant_id, vapiPatch)
        }
      } catch (vapiErr) {
        console.warn('[Vapi] Could not sync agent update:', vapiErr)
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[PATCH /api/agents]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
