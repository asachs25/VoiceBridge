'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Practice, PracticeType, PrimaryLanguage } from '@/types/database'

interface Props {
  practice: Practice
}

const PRACTICE_TYPES: { value: PracticeType; label: string }[] = [
  { value: 'dental', label: 'Dental' },
  { value: 'legal', label: 'Legal' },
  { value: 'physio', label: 'Physical Therapy' },
  { value: 'beauty', label: 'Beauty / Aesthetics' },
  { value: 'other', label: 'Other' },
]

const LANGUAGES: { value: PrimaryLanguage; label: string }[] = [
  { value: 'bilingual', label: 'Bilingual (Spanish + English)' },
  { value: 'spanish', label: 'Spanish only' },
  { value: 'english', label: 'English only' },
]

export function PracticeForm({ practice }: Props) {
  const [form, setForm] = useState({
    name: practice.name,
    type: practice.type,
    primary_language: practice.primary_language,
    address: practice.address ?? '',
    city: practice.city,
    state: practice.state,
    owner_name: practice.owner_name,
    owner_phone: practice.owner_phone,
    timezone: practice.timezone,
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
      setSaved(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)

    try {
      const res = await fetch(`/api/practices/${practice.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.error ?? 'Save failed')
      }

      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Practice name</Label>
          <Input id="name" value={form.name} onChange={set('name')} required />
        </div>

        <div className="space-y-2">
          <Label>Practice type</Label>
          <Select
            value={form.type}
            onValueChange={(v) => { setForm((p) => ({ ...p, type: v as PracticeType })); setSaved(false) }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRACTICE_TYPES.map(({ value, label }) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Primary language</Label>
        <Select
          value={form.primary_language}
          onValueChange={(v) => { setForm((p) => ({ ...p, primary_language: v as PrimaryLanguage })); setSaved(false) }}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map(({ value, label }) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Street address</Label>
        <Input id="address" value={form.address} onChange={set('address')} placeholder="1234 Brickell Ave" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" value={form.city} onChange={set('city')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">State</Label>
          <Input id="state" value={form.state} onChange={set('state')} maxLength={2} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="owner_name">Owner name</Label>
          <Input id="owner_name" value={form.owner_name} onChange={set('owner_name')} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="owner_phone">Owner phone</Label>
          <Input id="owner_phone" type="tel" value={form.owner_phone} onChange={set('owner_phone')} />
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {saved && <p className="text-sm text-green-600 dark:text-green-400">Saved successfully.</p>}

      <Button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  )
}
