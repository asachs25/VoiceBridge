'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Power } from 'lucide-react'

interface Props {
  practiceId: string
  initialIsActive: boolean | null | undefined
  agentName: string
}

export function AgentToggle({ practiceId, initialIsActive, agentName }: Props) {
  const [isActive, setIsActive] = useState(initialIsActive ?? false)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    try {
      const res = await fetch('/api/agents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ practice_id: practiceId, is_active: !isActive }),
      })
      if (res.ok) setIsActive((v) => !v)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground hidden sm:block">{agentName}</span>
      {isActive ? (
        <Badge className="bg-green-500 hover:bg-green-500 text-white gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
          </span>
          Live
        </Badge>
      ) : (
        <Badge variant="secondary" className="gap-1.5">
          <span className="h-2 w-2 rounded-full bg-muted-foreground/50 inline-block" />
          Paused
        </Badge>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={toggle}
        disabled={loading}
        className="h-7 gap-1.5 text-xs"
        title={isActive ? 'Pause agent' : 'Activate agent'}
      >
        <Power className="h-3.5 w-3.5" />
        {loading ? '…' : isActive ? 'Pause' : 'Activate'}
      </Button>
    </div>
  )
}
