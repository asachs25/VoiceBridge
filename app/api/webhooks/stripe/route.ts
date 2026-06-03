import { NextResponse } from 'next/server'
import { constructWebhookEvent } from '@/lib/stripe'
import { createServiceClient } from '@/lib/supabase/server'
import type Stripe from 'stripe'

export async function POST(req: Request) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event: Stripe.Event
  try {
    event = constructWebhookEvent(body, signature)
  } catch (err) {
    console.error('[Stripe webhook] Signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const sub = event.data.object as Stripe.Subscription
        const practiceId = sub.metadata?.practice_id
        if (!practiceId) break

        // Map Stripe status to our enum — Stripe has more states than we expose
        const status = (['trialing', 'active', 'past_due', 'canceled', 'unpaid'] as const)
          .includes(sub.status as never)
          ? (sub.status as 'trialing' | 'active' | 'past_due' | 'canceled' | 'unpaid')
          : 'active'

        // current_period_end is a number (Unix timestamp) in Stripe SDK v22+
        const periodEnd = (sub as unknown as { current_period_end: number }).current_period_end

        await supabase.from('subscriptions').upsert({
          practice_id: practiceId,
          stripe_customer_id: sub.customer as string,
          stripe_subscription_id: sub.id,
          status,
          trial_ends_at: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
          current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'practice_id' })
        break
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        const practiceId = sub.metadata?.practice_id
        if (!practiceId) break

        await supabase
          .from('subscriptions')
          .update({ status: 'canceled', updated_at: new Date().toISOString() })
          .eq('practice_id', practiceId)

        // Pause the agent when subscription is cancelled
        await supabase
          .from('agents')
          .update({ is_active: false })
          .eq('practice_id', practiceId)
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const subscriptionId = (invoice as { subscription?: string }).subscription
        if (!subscriptionId) break

        await supabase
          .from('subscriptions')
          .update({ status: 'past_due', updated_at: new Date().toISOString() })
          .eq('stripe_subscription_id', subscriptionId)
        break
      }
    }
  } catch (err) {
    console.error('[Stripe webhook] Handler error:', err)
    return NextResponse.json({ error: 'Handler error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
