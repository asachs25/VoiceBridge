'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { OnboardingData } from '../page'

interface Props {
  data: OnboardingData
  onChange: (patch: Partial<OnboardingData>) => void
  onNext: () => void
}

export default function Step1Practice({ data, onChange, onNext }: Props) {
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onNext()
  }

  const valid =
    data.practiceName.trim() &&
    data.practiceType &&
    data.primaryLanguage &&
    data.ownerName.trim() &&
    data.ownerPhone.trim()

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="practiceName">Practice / Business name *</Label>
        <Input
          id="practiceName"
          placeholder="e.g. Sonrisa Dental Studio"
          value={data.practiceName}
          onChange={(e) => onChange({ practiceName: e.target.value })}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Business type *</Label>
          <Select
            value={data.practiceType}
            onValueChange={(v) => onChange({ practiceType: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dental">Dental clinic</SelectItem>
              <SelectItem value="legal">Law firm</SelectItem>
              <SelectItem value="physio">Physiotherapy</SelectItem>
              <SelectItem value="beauty">Beauty / Spa</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Primary language *</Label>
          <Select
            value={data.primaryLanguage}
            onValueChange={(v) => onChange({ primaryLanguage: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bilingual">Bilingual (Spanish + English)</SelectItem>
              <SelectItem value="spanish">Spanish only</SelectItem>
              <SelectItem value="english">English only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address (Miami, FL)</Label>
        <Input
          id="address"
          placeholder="e.g. 123 Calle Ocho, Miami, FL 33135"
          value={data.address}
          onChange={(e) => onChange({ address: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="ownerName">Your name *</Label>
          <Input
            id="ownerName"
            placeholder="Dr. Maria Garcia"
            value={data.ownerName}
            onChange={(e) => onChange({ ownerName: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="ownerPhone">Your cell number *</Label>
          <Input
            id="ownerPhone"
            type="tel"
            placeholder="+1 (305) 555-0100"
            value={data.ownerPhone}
            onChange={(e) => onChange({ ownerPhone: e.target.value })}
            required
          />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={!valid}>
        Continue
      </Button>
    </form>
  )
}
