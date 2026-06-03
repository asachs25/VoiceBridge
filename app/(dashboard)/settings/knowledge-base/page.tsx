import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { KnowledgeBaseForm } from './KnowledgeBaseForm'

export default async function KnowledgeBasePage() {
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
    .select('knowledge_base, business_hours')
    .eq('practice_id', pu.practice_id)
    .single()

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Knowledge base</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Everything your agent knows about your practice
        </p>
      </div>
      <KnowledgeBaseForm
        knowledgeBase={(agent?.knowledge_base ?? {}) as Record<string, string>}
        practiceId={pu.practice_id}
      />
    </div>
  )
}
