'use client'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { OnboardingData } from '../page'

interface Props {
  data: OnboardingData
  onChange: (patch: Partial<OnboardingData>) => void
  onNext: () => void
  onBack: () => void
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const DEFAULT_HOURS: Record<string, { open: string; close: string; enabled: boolean }> = {
  Mon: { open: '09:00', close: '17:00', enabled: true },
  Tue: { open: '09:00', close: '17:00', enabled: true },
  Wed: { open: '09:00', close: '17:00', enabled: true },
  Thu: { open: '09:00', close: '17:00', enabled: true },
  Fri: { open: '09:00', close: '17:00', enabled: true },
  Sat: { open: '10:00', close: '14:00', enabled: false },
  Sun: { open: '10:00', close: '14:00', enabled: false },
}

export default function Step2Calendar({ data, onChange, onNext, onBack }: Props) {
  const hours = (data.businessHours ?? DEFAULT_HOURS) as typeof DEFAULT_HOURS

  function toggleDay(day: string) {
    onChange({
      businessHours: {
        ...hours,
        [day]: { ...hours[day], enabled: !hours[day].enabled },
      },
    })
  }

  function updateTime(day: string, field: 'open' | 'close', value: string) {
    onChange({
      businessHours: {
        ...hours,
        [day]: { ...hours[day], [field]: value },
      },
    })
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Set your business hours so the AI knows when you&apos;re available for appointments. You can update this anytime.
      </p>

      <div className="space-y-2">
        {DAYS.map((day) => {
          const dayHours = hours[day] ?? DEFAULT_HOURS[day]
          return (
            <Card
              key={day}
              className={`p-3 flex items-center gap-3 cursor-pointer transition-colors ${
                dayHours.enabled ? 'border-primary/40 bg-primary/5' : 'opacity-60'
              }`}
              onClick={() => toggleDay(day)}
            >
              <Badge variant={dayHours.enabled ? 'default' : 'secondary'} className="w-10 justify-center shrink-0">
                {day}
              </Badge>

              {dayHours.enabled ? (
                <div className="flex items-center gap-2 flex-1" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="time"
                    className="border rounded px-2 py-1 text-sm bg-background"
                    value={dayHours.open}
                    onChange={(e) => updateTime(day, 'open', e.target.value)}
                  />
                  <span className="text-muted-foreground text-sm">to</span>
                  <input
                    type="time"
                    className="border rounded px-2 py-1 text-sm bg-background"
                    value={dayHours.close}
                    onChange={(e) => updateTime(day, 'close', e.target.value)}
                  />
                </div>
              ) : (
                <span className="text-sm text-muted-foreground flex-1">Closed</span>
              )}
            </Card>
          )
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Click a day to toggle open / closed. All times are Eastern Time (Miami).
      </p>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onBack} className="flex-1">Back</Button>
        <Button onClick={onNext} className="flex-1">Continue</Button>
      </div>
    </div>
  )
}
