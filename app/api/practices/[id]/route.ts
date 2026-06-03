import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Verify the user belongs to this practice
    const { data: pu } = await supabase
      .from('practice_users')
      .select('practice_id')
      .eq('user_id', user.id)
      .eq('practice_id', id)
      .single()

    if (!pu) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await req.json()
    const allowed = ['name', 'type', 'primary_language', 'address', 'city', 'state', 'owner_name', 'owner_phone', 'timezone'] as const
    const update: Record<string, unknown> = { updated_at: new Date().toISOString() }
    for (const key of allowed) {
      if (key in body) update[key] = body[key]
    }

    const { error } = await supabase
      .from('practices')
      .update(update)
      .eq('id', id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }
}
