'use client'

import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { CalendarDays } from 'lucide-react'
import type { Appointment } from '@/types/database'

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  completed: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300',
  no_show: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  rescheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
}

function formatApptTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'America/New_York',
  })
}

function ApptList({ appointments }: { appointments: Appointment[] }) {
  if (appointments.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <CalendarDays className="h-8 w-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No appointments here.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {appointments.map((appt) => (
        <div
          key={appt.id}
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors"
        >
          <div>
            <div className="font-medium text-sm">{appt.patient_name}</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {appt.service_type ?? 'Appointment'} · {formatApptTime(appt.scheduled_at)}
            </div>
            {appt.patient_phone && (
              <div className="text-xs text-muted-foreground font-mono">{appt.patient_phone}</div>
            )}
          </div>
          <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${STATUS_COLORS[appt.status] ?? ''}`}>
            {appt.status.replace('_', ' ')}
          </span>
        </div>
      ))}
    </div>
  )
}

interface Props {
  upcoming: Appointment[]
  past: Appointment[]
}

export function AppointmentTabs({ upcoming, past }: Props) {
  const [tab, setTab] = useState('upcoming')

  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList className="mb-4">
        <TabsTrigger value="upcoming">
          Upcoming
          {upcoming.length > 0 && (
            <span className="ml-1.5 text-xs bg-primary/15 text-primary rounded-full px-1.5">
              {upcoming.length}
            </span>
          )}
        </TabsTrigger>
        <TabsTrigger value="past">Past</TabsTrigger>
      </TabsList>
      <TabsContent value="upcoming">
        <ApptList appointments={upcoming} />
      </TabsContent>
      <TabsContent value="past">
        <ApptList appointments={past} />
      </TabsContent>
    </Tabs>
  )
}
