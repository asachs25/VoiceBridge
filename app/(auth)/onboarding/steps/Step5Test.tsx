'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import type { OnboardingData } from '../page'

interface Props {
  data: OnboardingData
  onBack: () => void
  practiceId: string | null
}

export default function Step5Test({ data, onBack, practiceId }: Props) {
  const router = useRouter()
  const [testPhone, setTestPhone] = useState('')
  const [testing, setTesting] = useState(false)
  const [testSent, setTestSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function triggerTestCall() {
    if (!testPhone.trim()) return
    setTesting(true)
    setError(null)

    try {
      const res = await fetch('/api/agents/test-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ practice_id: practiceId, to_phone: testPhone }),
      })

      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.error ?? 'Test call failed')
      }

      setTestSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Your AI receptionist is live. Call{' '}
        <strong>{data.phoneNumber ?? 'your provisioned number'}</strong> right now to hear her in action.
      </p>

      <Card className="p-4 space-y-3">
        <p className="text-sm font-medium">Get a test call on your phone</p>
        <div className="space-y-2">
          <Label htmlFor="testPhone">Your cell number</Label>
          <div className="flex gap-2">
            <Input
              id="testPhone"
              type="tel"
              placeholder="+1 (305) 555-0100"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              className="flex-1"
            />
            <Button
              onClick={triggerTestCall}
              disabled={testing || !testPhone.trim() || testSent}
              size="sm"
            >
              {testing ? 'Calling…' : testSent ? 'Called!' : 'Call me'}
            </Button>
          </div>
        </div>

        {testSent && (
          <p className="text-sm text-green-600 dark:text-green-400">
            Your phone should ring in a few seconds. Say anything in Spanish or English!
          </p>
        )}

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        {!data.phoneNumber && (
          <p className="text-xs text-muted-foreground">
            Test calls require a provisioned phone number and Vapi/Twilio credentials.
          </p>
        )}
      </Card>

      <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-sm space-y-1">
        <p className="font-medium text-green-800 dark:text-green-200">Setup complete!</p>
        <p className="text-green-700 dark:text-green-300">
          {data.practiceName} is configured and your agent <strong>{data.agentName}</strong> is ready.
        </p>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">Back</Button>
        <Button onClick={() => router.push('/')} className="flex-1">
          Go to dashboard →
        </Button>
      </div>
    </div>
  )
}
