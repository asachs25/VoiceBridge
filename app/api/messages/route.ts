import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { message_id, is_resolved } = body as { message_id?: string; is_resolved?: boolean }

    if (!message_id) {
      return NextResponse.json({ error: 'message_id required' }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const resolving = is_resolved ?? true
    const now = new Date().toISOString()

    // RLS enforces practice isolation — only messages in the user's practice are reachable
    const { error } = await supabase
      .from('messages')
      .update({
        is_resolved: resolving,
        resolved_by: resolving ? user.id : null,
        resolved_at: resolving ? now : null,
      })
      .eq('id', message_id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }
}
