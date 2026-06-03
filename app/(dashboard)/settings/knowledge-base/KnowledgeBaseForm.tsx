'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface Props {
  knowledgeBase: Record<string, string>
  practiceId: string
}

export function KnowledgeBaseForm({ knowledgeBase, practiceId }: Props) {
  const [kb, setKb] = useState({
    services: knowledgeBase.services ?? '',
    insurance: knowledgeBase.insurance ?? '',
    faq: knowledgeBase.faq ?? '',
    parking: knowledgeBase.parking ?? '',
    pricing: knowledgeBase.pricing ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function update(field: keyof typeof kb) {
    return (e: React.ChangeEvent<HTMLTextAreaElement>) =>
      setKb((prev) => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)

    try {
      const res = await fetch('/api/agents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ practice_id: practiceId, knowledge_base: kb }),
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
      <div className="space-y-2">
        <Label>Services offered</Label>
        <Textarea rows={4} value={kb.services} onChange={update('services')}
          placeholder="List your services, one per line" />
      </div>

      <div className="space-y-2">
        <Label>Insurance accepted</Label>
        <Textarea rows={3} value={kb.insurance} onChange={update('insurance')}
          placeholder="List accepted insurances, one per line" />
      </div>

      <div className="space-y-2">
        <Label>Parking & location notes</Label>
        <Textarea rows={2} value={kb.parking} onChange={update('parking')}
          placeholder="e.g. Free parking behind the building" />
      </div>

      <div className="space-y-2">
        <Label>Pricing (optional)</Label>
        <Textarea rows={2} value={kb.pricing} onChange={update('pricing')}
          placeholder="e.g. Cleaning from $150 · Emergency visits from $200" />
        <p className="text-xs text-muted-foreground">Leave blank to not share pricing over the phone.</p>
      </div>

      <div className="space-y-2">
        <Label>Frequently asked questions</Label>
        <Textarea rows={6} value={kb.faq} onChange={update('faq')}
          placeholder={'Q: Do you take walk-ins?\nA: Yes, Monday–Friday before 4pm.\n\nQ: Do you offer payment plans?\nA: Yes, ask us about CareCredit.'} />
        <p className="text-xs text-muted-foreground">Format as Q: / A: pairs, one blank line between questions.</p>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {saved && <p className="text-sm text-green-600 dark:text-green-400">Knowledge base updated. Agent will use this on the next call.</p>}

      <Button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save knowledge base'}
      </Button>
    </form>
  )
}
