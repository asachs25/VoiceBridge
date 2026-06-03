import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { StatsRow } from '@/components/dashboard/StatsRow'
import { AgentToggle } from '@/components/dashboard/AgentToggle'
import { CallFeedWrapper } from '@/components/dashboard/CallFeedWrapper'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  if (!pu) redirect('/onboarding')

  const practiceId = pu.practice_id

  const [{ data: practice }, { data: agent }] = await Promise.all([
    supabase.from('practices').select('name').eq('id', practiceId).single(),
    supabase.from('agents').select('is_active, agent_name').eq('practice_id', practiceId).single(),
  ])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{practice?.name ?? 'Dashboard'}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Today&apos;s overview · Eastern Time
          </p>
        </div>
        <AgentToggle
          practiceId={practiceId}
          initialIsActive={agent?.is_active}
          agentName={agent?.agent_name ?? 'Sofia'}
        />
      </div>

      {/* Stats */}
      <StatsRow practiceId={practiceId} />

      {/* Call feed */}
      <div>
        <h2 className="text-base font-semibold mb-3">Recent calls</h2>
        <CallFeedWrapper practiceId={practiceId} />
      </div>
    </div>
  )
}
