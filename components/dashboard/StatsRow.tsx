'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { Phone, CalendarCheck, MessageSquare, PhoneOff } from 'lucide-react'

interface Stats {
  callsToday: number
  appointmentsToday: number
  messagesToday: number
  missedToday: number
}

export function StatsRow({ practiceId }: { practiceId: string }) {
  const supabase = createClient()
  const [stats, setStats] = useState<Stats>({ callsToday: 0, appointmentsToday: 0, messagesToday: 0, missedToday: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const todayStart = new Date()
      todayStart.setHours(0, 0, 0, 0)
      const iso = todayStart.toISOString()

      const [calls, appointments, messages] = await Promise.all([
        supabase
          .from('calls')
          .select('outcome', { count: 'exact' })
          .eq('practice_id', practiceId)
          .gte('started_at', iso),
        supabase
          .from('appointments')
          .select('id', { count: 'exact' })
          .eq('practice_id', practiceId)
          .gte('created_at', iso),
        supabase
          .from('messages')
          .select('id', { count: 'exact' })
          .eq('practice_id', practiceId)
          .gte('created_at', iso),
      ])

      const allCalls = calls.data ?? []
      const missed = allCalls.filter((c) => c.outcome === 'transferred').length

      setStats({
        callsToday: calls.count ?? 0,
        appointmentsToday: appointments.count ?? 0,
        messagesToday: messages.count ?? 0,
        missedToday: missed,
      })
      setLoading(false)
    }

    load()
  }, [practiceId, supabase])

  const items = [
    { label: 'Calls answered', value: stats.callsToday, icon: Phone, color: 'text-blue-500' },
    { label: 'Appointments booked', value: stats.appointmentsToday, icon: CalendarCheck, color: 'text-green-500' },
    { label: 'Messages taken', value: stats.messagesToday, icon: MessageSquare, color: 'text-purple-500' },
    { label: 'Missed (no answer)', value: stats.missedToday, icon: PhoneOff, color: 'text-orange-500' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map(({ label, value, icon: Icon, color }) => (
        <Card key={label}>
          <CardContent className="pt-6 pb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div className="text-3xl font-bold">
              {loading ? '—' : value}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Today</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
