import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AppointmentTabs } from '@/components/dashboard/AppointmentTabs'

export default async function AppointmentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  if (!pu) redirect('/onboarding')

  const now = new Date().toISOString()

  const [{ data: upcoming }, { data: past }] = await Promise.all([
    supabase
      .from('appointments')
      .select('*')
      .eq('practice_id', pu.practice_id)
      .gte('scheduled_at', now)
      .order('scheduled_at', { ascending: true })
      .limit(50),
    supabase
      .from('appointments')
      .select('*')
      .eq('practice_id', pu.practice_id)
      .lt('scheduled_at', now)
      .order('scheduled_at', { ascending: false })
      .limit(50),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Appointments</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Bookings made by your AI receptionist</p>
      </div>

      <AppointmentTabs upcoming={upcoming ?? []} past={past ?? []} />
    </div>
  )
}
