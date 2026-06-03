'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Step1Practice from './steps/Step1Practice'
import Step2Calendar from './steps/Step2Calendar'
import Step3Agent from './steps/Step3Agent'
import Step4PhoneNumber from './steps/Step4PhoneNumber'
import Step5Test from './steps/Step5Test'

export interface OnboardingData {
  // Step 1
  practiceName: string
  practiceType: string
  primaryLanguage: string
  address: string
  ownerName: string
  ownerPhone: string
  // Step 2
  businessHours: Record<string, unknown>
  // Step 3
  agentName: string
  knowledgeBase: Record<string, string>
  staffTransferNumbers: string[]
  // Step 4
  phoneNumber: string
}

const STEPS = [
  { title: 'Your practice', description: 'Tell us about your business' },
  { title: 'Business hours', description: 'When are you open for appointments?' },
  { title: 'Configure your agent', description: 'What should Sofia know?' },
  { title: 'Your phone number', description: 'Your dedicated Miami number' },
  { title: "You're live!", description: 'Test your agent right now' },
]

const INITIAL_DATA: OnboardingData = {
  practiceName: '',
  practiceType: '',
  primaryLanguage: 'bilingual',
  address: '',
  ownerName: '',
  ownerPhone: '',
  businessHours: {},
  agentName: 'Sofia',
  knowledgeBase: {},
  staffTransferNumbers: [],
  phoneNumber: '',
}

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<OnboardingData>(INITIAL_DATA)
  const [practiceId, setPracticeId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  function onChange(patch: Partial<OnboardingData>) {
    setData((prev) => ({ ...prev, ...patch }))
  }

  async function handleNext() {
    // After step 3 (agent config), persist to DB and provision Vapi assistant
    if (step === 2) {
      setSaving(true)
      setSaveError(null)

      try {
        const res = await fetch('/api/practices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.practiceName,
            type: data.practiceType,
            primary_language: data.primaryLanguage,
            address: data.address,
            owner_name: data.ownerName,
            owner_phone: data.ownerPhone,
            owner_email: '', // pulled from auth session on server
            agent_name: data.agentName,
            knowledge_base: data.knowledgeBase,
            business_hours: data.businessHours,
            staff_transfer_numbers: data.staffTransferNumbers,
          }),
        })

        if (!res.ok) {
          const json = await res.json()
          throw new Error(json.error ?? 'Failed to save practice')
        }

        const { practice_id } = await res.json()
        setPracticeId(practice_id)
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : 'Unknown error')
        setSaving(false)
        return
      }

      setSaving(false)
    }

    setStep((s) => s + 1)
  }

  const currentStep = STEPS[step]

  return (
    <div className="min-h-screen bg-muted/40 flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-4">
        {/* Progress indicators */}
        <div className="flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full flex-1 transition-colors ${
                i <= step ? 'bg-primary' : 'bg-muted-foreground/20'
              }`}
            />
          ))}
        </div>

        <Card>
          <CardHeader>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Step {step + 1} of {STEPS.length}
            </div>
            <CardTitle>{currentStep.title}</CardTitle>
            <CardDescription>{currentStep.description}</CardDescription>
          </CardHeader>
          <CardContent>
            {saveError && (
              <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/30 text-sm text-destructive">
                {saveError}
              </div>
            )}

            {step === 0 && (
              <Step1Practice data={data} onChange={onChange} onNext={handleNext} />
            )}
            {step === 1 && (
              <Step2Calendar
                data={data}
                onChange={onChange}
                onNext={handleNext}
                onBack={() => setStep(0)}
              />
            )}
            {step === 2 && (
              <Step3Agent
                data={data}
                onChange={onChange}
                onNext={saving ? () => {} : handleNext}
                onBack={() => setStep(1)}
              />
            )}
            {step === 3 && (
              <Step4PhoneNumber
                data={data}
                onChange={onChange}
                onNext={handleNext}
                onBack={() => setStep(2)}
                practiceId={practiceId}
              />
            )}
            {step === 4 && (
              <Step5Test data={data} onBack={() => setStep(3)} practiceId={practiceId} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
