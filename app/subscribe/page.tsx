'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Phone, CheckCircle2, CreditCard } from 'lucide-react'

const FEATURES = [
  'Bilingual AI receptionist (Spanish & English)',
  'Answers every call, 24/7 — never misses a patient',
  'Books appointments directly into your calendar',
  'Takes messages, sends instant SMS alerts',
  'Live call feed with transcripts and summaries',
  'Unlimited calls per month',
]

export default function SubscribePage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="bg-primary rounded-md p-2">
              <Phone className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">VoiceBridge Pro</span>
          </div>
          <h1 className="text-2xl font-bold mt-4">Your free trial has ended</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Subscribe to keep your AI receptionist answering calls.
          </p>
        </div>

        {/* Plan card */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-baseline justify-between">
              <CardTitle className="text-lg">VoiceBridge Pro</CardTitle>
              <div className="text-right">
                <span className="text-3xl font-bold">$149</span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Per location · Cancel anytime</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            <Button
              className="w-full gap-2 mt-2"
              size="lg"
              onClick={startCheckout}
              disabled={loading}
            >
              <CreditCard className="h-4 w-4" />
              {loading ? 'Opening checkout…' : 'Subscribe now — $149/mo'}
            </Button>

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <p className="text-xs text-muted-foreground text-center">
              Secure payment via Stripe · Your card is charged monthly · Cancel anytime from billing settings
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Questions?{' '}
          <a href="mailto:support@voicebridgepro.com" className="underline underline-offset-2">
            Contact support
          </a>
        </p>
      </div>
    </div>
  )
}
