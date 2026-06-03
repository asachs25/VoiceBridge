import Stripe from 'stripe'

function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key || key.startsWith('PLACEHOLDER')) {
    throw new Error('Stripe not configured — add STRIPE_SECRET_KEY to .env.local')
  }
  return new Stripe(key, { apiVersion: '2026-04-22.dahlia' })
}

export async function createStripeCustomer(email: string, name: string): Promise<string> {
  const stripe = getStripe()
  const customer = await stripe.customers.create({ email, name })
  return customer.id
}

export async function createCheckoutSession(
  customerId: string,
  practiceId: string
): Promise<string> {
  const stripe = getStripe()
  const priceId = process.env.STRIPE_PRICE_ID_MONTHLY

  if (!priceId || priceId.startsWith('PLACEHOLDER')) {
    throw new Error('Stripe price ID not configured — add STRIPE_PRICE_ID_MONTHLY to .env.local')
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing`,
    metadata: { practice_id: practiceId },
    subscription_data: {
      trial_period_days: 14,
      metadata: { practice_id: practiceId },
      trial_settings: {
        end_behavior: { missing_payment_method: 'cancel' },
      },
    },
  })

  return session.url!
}

export async function createBillingPortalSession(
  customerId: string
): Promise<string> {
  const stripe = getStripe()
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings/billing`,
  })
  return session.url
}

export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret || secret.startsWith('PLACEHOLDER')) {
    throw new Error('Stripe webhook secret not configured')
  }
  return stripe.webhooks.constructEvent(payload, signature, secret)
}
