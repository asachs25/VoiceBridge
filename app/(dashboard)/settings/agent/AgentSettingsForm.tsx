'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import type { Agent } from '@/types/database'

interface Props {
  agent: Agent | null
  practiceId: string
}

export function AgentSettingsForm({ agent, practiceId }: Props) {
  const [agentName, setAgentName] = useState(agent?.agent_name ?? 'Sofia')
  const [staffNumbers, setStaffNumbers] = useState(
    (agent?.staff_transfer_numbers ?? []).join(', ')
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)

    try {
      const res = await fetch('/api/agents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          practice_id: practiceId,
          agent_name: agentName,
          staff_transfer_numbers: staffNumbers
            .split(',')
            .map((n) => n.trim())
            .filter(Boolean),
        }),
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
        <Label htmlFor="agentName">Agent name</Label>
        <Input
          id="agentName"
          value={agentName}
          onChange={(e) => setAgentName(e.target.value)}
          placeholder="Sofia"
        />
        <p className="text-xs text-muted-foreground">The name your agent uses when answering calls.</p>
      </div>

      <Card>
        <CardContent className="pt-4 pb-4 space-y-1">
          <p className="text-sm font-medium">Voice</p>
          <p className="text-xs text-muted-foreground">
            Using <strong>ElevenLabs Valentina</strong> (Spanish/Bilingual) or <strong>ElevenLabs Rachel</strong> (English).
            Voice is determined by your language setting and cannot be changed here yet.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <Label htmlFor="staffNumbers">Staff phone numbers for transfers</Label>
        <Input
          id="staffNumbers"
          value={staffNumbers}
          onChange={(e) => setStaffNumbers(e.target.value)}
          placeholder="+1 (305) 555-0101, +1 (305) 555-0102"
        />
        <p className="text-xs text-muted-foreground">
          Comma-separated numbers. The agent tries these in order when a caller asks for a person.
        </p>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {saved && <p className="text-sm text-green-600 dark:text-green-400">Saved successfully.</p>}

      <Button type="submit" disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  )
}
