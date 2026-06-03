import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createBillingPortalSession } from '@/lib/stripe'

export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect('/login')
    }

    const { data: pu } = await supabase
      .from('practice_users')
      .select('practice_id')
      .eq('user_id', user.id)
      .single()

    if (!pu) return NextResponse.json({ error: 'No practice found' }, { status: 404 })

    const { data: sub } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('practice_id', pu.practice_id)
      .single()

    if (!sub?.stripe_customer_id) {
      return NextResponse.json({ error: 'No Stripe customer' }, { status: 400 })
    }

    const url = await createBillingPortalSession(sub.stripe_customer_id)
    return NextResponse.redirect(url)
  } catch (err) {
    console.error('[POST /api/billing/portal]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
