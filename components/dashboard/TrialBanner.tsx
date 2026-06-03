'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle, X, CreditCard } from 'lucide-react'
import type { SubscriptionStatus } from '@/types/database'

interface Props {
  status: SubscriptionStatus
  trialEndsAt: string | null
  daysLeft: number | null
}

export function TrialBanner({ status, trialEndsAt, daysLeft }: Props) {
  const [dismissed, setDismissed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (dismissed) return null

  // Don't show banner for active subscriptions
  if (status === 'active') return null

  async function startCheckout() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/billing/checkout', { method: 'POST' })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Failed to start checkout')
      window.location.href = json.url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setLoading(false)
    }
  }

  if (status === 'past_due') {
    return (
      <div className="flex items-center gap-3 px-4 py-3 bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-lg text-sm">
        <AlertTriangle className="h-4 w-4 text-orange-600 shrink-0" />
        <span className="flex-1 text-orange-800 dark:text-orange-200">
          Payment failed. Update your payment method to keep your agent live.
        </span>
        <Button size="sm" variant="outline" onClick={startCheckout} disabled={loading} className="shrink-0 gap-1.5 border-orange-300 text-orange-800 hover:bg-orange-100 dark:text-orange-200 dark:border-orange-700 dark:hover:bg-orange-900/30">
          <CreditCard className="h-3.5 w-3.5" />
          {loading ? 'Opening…' : 'Fix payment'}
        </Button>
        {error && <span className="text-xs text-destructive">{error}</span>}
      </div>
    )
  }

  if (status === 'trialing' && daysLeft !== null) {
    const isUrgent = daysLeft <= 3

    if (!isUrgent && daysLeft > 7) return null // only show banner when ≤ 7 days left

    return (
      <div className={`flex items-center gap-3 px-4 py-3 border rounded-lg text-sm ${
        isUrgent
          ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'
          : 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800'
      }`}>
        <span className={`flex-1 ${isUrgent ? 'text-red-800 dark:text-red-200' : 'text-blue-800 dark:text-blue-200'}`}>
          {daysLeft === 0
            ? 'Your free trial ends today.'
            : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left in your free trial.`}{' '}
          Subscribe now to keep your receptionist live.
        </span>
        <Button size="sm" onClick={startCheckout} disabled={loading} className="shrink-0 gap-1.5">
          <CreditCard className="h-3.5 w-3.5" />
          {loading ? 'Opening…' : 'Subscribe — $149/mo'}
        </Button>
        {!isUrgent && (
          <button onClick={() => setDismissed(true)} className="text-muted-foreground hover:text-foreground shrink-0">
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        {error && <span className="text-xs text-destructive">{error}</span>}
      </div>
    )
  }

  return null
}
