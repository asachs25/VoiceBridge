import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ExternalLink } from 'lucide-react'

export default async function BillingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  if (!pu) redirect('/onboarding')

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('practice_id', pu.practice_id)
    .single()

  const statusColors: Record<string, string> = {
    trialing: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    past_due: 'bg-orange-100 text-orange-800',
    canceled: 'bg-gray-100 text-gray-700',
    unpaid: 'bg-red-100 text-red-800',
  }

  const trialEnd = sub?.trial_ends_at ? new Date(sub.trial_ends_at) : null
  const daysLeft = trialEnd
    ? Math.max(0, Math.ceil((trialEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold">Billing</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your VoiceBridge Pro subscription</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">VoiceBridge Pro</CardTitle>
            {sub?.status && (
              <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[sub.status] ?? ''}`}>
                {sub.status}
              </span>
            )}
          </div>
          <CardDescription>$149 / month per location · Unlimited calls</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {sub?.status === 'trialing' && daysLeft !== null && (
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-md p-3 text-sm text-blue-800 dark:text-blue-200">
              {daysLeft > 0
                ? `${daysLeft} days remaining in your free trial.`
                : 'Your trial has ended. Add a payment method to continue.'}
            </div>
          )}

          {sub?.current_period_end && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Next billing date</span>
              <span>{new Date(sub.current_period_end).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            </div>
          )}

          {sub?.stripe_customer_id ? (
            <form action="/api/billing/portal" method="POST">
              <Button type="submit" variant="outline" className="w-full gap-2">
                <ExternalLink className="h-4 w-4" />
                Manage billing in Stripe
              </Button>
            </form>
          ) : (
            <div className="text-sm text-muted-foreground text-center py-2">
              Billing is not yet configured. Contact support to add a payment method.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
