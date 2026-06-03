'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CallDetailDrawer } from './CallDetailDrawer'
import type { Call } from '@/types/database'
import { Phone, Clock } from 'lucide-react'

const OUTCOME_LABELS: Record<string, { label: string; color: string }> = {
  appointment_booked: { label: 'Booked', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
  message_taken: { label: 'Message', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
  transferred: { label: 'Transferred', color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' },
  faq_answered: { label: 'FAQ', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
  abandoned: { label: 'Abandoned', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300' },
  error: { label: 'Error', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' },
}

const LANGUAGE_FLAGS: Record<string, string> = {
  spanish: '🇲🇽',
  english: '🇺🇸',
  mixed: '🌎',
  unknown: '❓',
}

function formatDuration(seconds: number | null) {
  if (!seconds) return '—'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/New_York',
  })
}

interface Props {
  calls: Call[]
  loading: boolean
}

export function CallFeed({ calls, loading }: Props) {
  const [selected, setSelected] = useState<Call | null>(null)

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>
    )
  }

  if (calls.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Phone className="h-8 w-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No calls yet. When your number rings, calls appear here in real time.</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-1">
        {calls.map((call) => {
          const outcome = call.outcome ? OUTCOME_LABELS[call.outcome] : null
          const flag = call.language_detected ? LANGUAGE_FLAGS[call.language_detected] : '❓'

          return (
            <button
              key={call.id}
              onClick={() => setSelected(call)}
              className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-muted/60 transition-colors text-left"
            >
              <span className="text-lg shrink-0">{flag}</span>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm truncate">
                    {call.caller_name ?? call.caller_phone ?? 'Unknown caller'}
                  </span>
                  {outcome && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${outcome.color}`}>
                      {outcome.label}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                  <Clock className="h-3 w-3" />
                  {formatTime(call.started_at)}
                  {call.duration_seconds != null && (
                    <span>· {formatDuration(call.duration_seconds)}</span>
                  )}
                </div>
              </div>

              <Badge variant="outline" className="text-xs shrink-0">View</Badge>
            </button>
          )
        })}
      </div>

      <CallDetailDrawer
        call={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
