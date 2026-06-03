'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { OnboardingData } from '../page'

interface Props {
  data: OnboardingData
  onChange: (patch: Partial<OnboardingData>) => void
  onNext: () => void
  onBack: () => void
}

export default function Step3Agent({ data, onChange, onNext, onBack }: Props) {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onNext()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Configure how your AI receptionist sounds and what she knows about your practice.
      </p>

      <div className="space-y-2">
        <Label htmlFor="agentName">Agent name</Label>
        <Input
          id="agentName"
          placeholder="Sofia"
          value={data.agentName}
          onChange={(e) => onChange({ agentName: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">
          This is the name callers will hear. Default: Sofia.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="services">Services you offer</Label>
        <Textarea
          id="services"
          placeholder={`e.g.\n- General cleaning\n- Teeth whitening\n- Emergency appointments\n- Pediatric dentistry`}
          rows={4}
          value={data.knowledgeBase?.services ?? ''}
          onChange={(e) =>
            onChange({
              knowledgeBase: { ...data.knowledgeBase, services: e.target.value },
            })
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="insurance">Insurance accepted</Label>
        <Textarea
          id="insurance"
          placeholder={`e.g.\n- Cigna\n- Aetna\n- Medicaid / Florida Healthy Kids\n- We offer payment plans`}
          rows={3}
          value={data.knowledgeBase?.insurance ?? ''}
          onChange={(e) =>
            onChange({
              knowledgeBase: { ...data.knowledgeBase, insurance: e.target.value },
            })
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="faq">Common questions & answers</Label>
        <Textarea
          id="faq"
          placeholder={`e.g.\nQ: Do you offer same-day appointments?\nA: Yes, call before 10am and we'll do our best.\n\nQ: Where is parking?\nA: Free parking behind the building on SW 8th St.`}
          rows={5}
          value={data.knowledgeBase?.faq ?? ''}
          onChange={(e) =>
            onChange({
              knowledgeBase: { ...data.knowledgeBase, faq: e.target.value },
            })
          }
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="staffNumbers">Staff phone numbers for call transfers</Label>
        <Input
          id="staffNumbers"
          placeholder="+1 (305) 555-0101, +1 (305) 555-0102"
          value={data.staffTransferNumbers?.join(', ') ?? ''}
          onChange={(e) =>
            onChange({
              staffTransferNumbers: e.target.value
                .split(',')
                .map((n) => n.trim())
                .filter(Boolean),
            })
          }
        />
        <p className="text-xs text-muted-foreground">
          Comma-separated. The agent will try these in order when a transfer is requested.
        </p>
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onBack} className="flex-1">Back</Button>
        <Button type="submit" className="flex-1">Continue</Button>
      </div>
    </form>
  )
}
