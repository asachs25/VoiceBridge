'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Call } from '@/types/database'

export function useRealtimeCalls(practiceId: string | null, limit = 20) {
  const supabase = createClient()
  const [calls, setCalls] = useState<Call[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!practiceId) return

    // Initial fetch
    supabase
      .from('calls')
      .select('*')
      .eq('practice_id', practiceId)
      .order('started_at', { ascending: false })
      .limit(limit)
      .then(({ data }) => {
        setCalls(data ?? [])
        setLoading(false)
      })

    // Realtime subscription for new calls
    const channel = supabase
      .channel(`calls:${practiceId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'calls',
          filter: `practice_id=eq.${practiceId}`,
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setCalls((prev) => [payload.new as Call, ...prev].slice(0, limit))
          } else if (payload.eventType === 'UPDATE') {
            setCalls((prev) =>
              prev.map((c) => (c.id === (payload.new as Call).id ? (payload.new as Call) : c))
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [practiceId, limit, supabase])

  return { calls, loading }
}
