import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { createStripeCustomer, createCheckoutSession } from '@/lib/stripe'

export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: pu } = await supabase
      .from('practice_users')
      .select('practice_id')
      .eq('user_id', user.id)
      .single()

    if (!pu) return NextResponse.json({ error: 'No practice found' }, { status: 404 })

    const { data: practice } = await supabase
      .from('practices')
      .select('name, owner_email')
      .eq('id', pu.practice_id)
      .single()

    if (!practice) return NextResponse.json({ error: 'Practice not found' }, { status: 404 })

    // Fetch or create Stripe customer
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('practice_id', pu.practice_id)
      .single()

    let customerId = sub?.stripe_customer_id ?? null

    if (!customerId) {
      const serviceClient = await createServiceClient()
      customerId = await createStripeCustomer(
        practice.owner_email ?? user.email ?? '',
        practice.name
      )
      await serviceClient
        .from('subscriptions')
        .upsert({ practice_id: pu.practice_id, stripe_customer_id: customerId }, { onConflict: 'practice_id' })
    }

    const url = await createCheckoutSession(customerId, pu.practice_id)
    return NextResponse.json({ url })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    console.error('[POST /api/billing/checkout]', err)
    // Return a user-friendly error for missing credentials rather than a 500
    if (message.includes('not configured')) {
      return NextResponse.json({ error: message }, { status: 503 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
