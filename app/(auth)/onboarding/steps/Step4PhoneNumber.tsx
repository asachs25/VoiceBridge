'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { OnboardingData } from '../page'

interface Props {
  data: OnboardingData
  onChange: (patch: Partial<OnboardingData>) => void
  onNext: () => void
  onBack: () => void
  practiceId: string | null
}

export default function Step4PhoneNumber({ data, onChange, onNext, onBack, practiceId }: Props) {
  const [provisioning, setProvisioning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!data.phoneNumber && practiceId) {
      provisionNumber()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practiceId])

  async function provisionNumber() {
    setProvisioning(true)
    setError(null)

    try {
      const res = await fetch('/api/phone-numbers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ practice_id: practiceId }),
      })

      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.error ?? 'Failed to provision number')
      }

      const { phone_number } = await res.json()
      onChange({ phoneNumber: phone_number })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setProvisioning(false)
    }
  }

  function copyNumber() {
    if (!data.phoneNumber) return
    navigator.clipboard.writeText(data.phoneNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        We&apos;re provisioning a Miami phone number for your AI receptionist. This takes a few seconds.
      </p>

      {provisioning && (
        <Card className="p-6 text-center text-muted-foreground">
          <div className="animate-pulse text-sm">Provisioning your Miami number…</div>
        </Card>
      )}

      {!provisioning && data.phoneNumber && (
        <Card className="p-6 text-center space-y-3">
          <Badge variant="default" className="text-xs">Your number</Badge>
          <div className="text-3xl font-bold tracking-wide">{data.phoneNumber}</div>
          <Button variant="outline" size="sm" onClick={copyNumber}>
            {copied ? 'Copied!' : 'Copy number'}
          </Button>
        </Card>
      )}

      {!provisioning && error && (
        <Card className="p-4 border-destructive/50 bg-destructive/5 space-y-2">
          <p className="text-sm text-destructive font-medium">Could not provision number</p>
          <p className="text-xs text-muted-foreground">{error}</p>
          <p className="text-xs text-muted-foreground">
            This requires Twilio credentials. Add them to .env.local and retry, or skip for now.
          </p>
          <Button variant="outline" size="sm" onClick={provisionNumber}>
            Retry
          </Button>
        </Card>
      )}

      {data.phoneNumber && (
        <div className="bg-muted/50 rounded-lg p-4 text-sm space-y-2">
          <p className="font-medium">What to do with this number:</p>
          <ul className="space-y-1 text-muted-foreground list-disc list-inside">
            <li>Forward your existing office number to it, <strong>or</strong></li>
            <li>Give it directly to new patients as your main line</li>
            <li>Test it by calling from your cell phone</li>
          </ul>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">Back</Button>
        <Button onClick={onNext} className="flex-1" disabled={provisioning}>
          {data.phoneNumber ? 'Continue' : 'Skip for now'}
        </Button>
      </div>
    </div>
  )
}
