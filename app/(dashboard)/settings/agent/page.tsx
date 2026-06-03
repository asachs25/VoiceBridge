import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AgentSettingsForm } from './AgentSettingsForm'

export default async function AgentSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  if (!pu) redirect('/onboarding')

  const { data: agent } = await supabase
    .from('agents')
    .select('*')
    .eq('practice_id', pu.practice_id)
    .single()

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Agent configuration</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Change your agent&apos;s name, language, and transfer numbers
        </p>
      </div>
      <AgentSettingsForm agent={agent} practiceId={pu.practice_id} />
    </div>
  )
}
