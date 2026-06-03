import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { MessageList } from '@/components/dashboard/MessageList'

export default async function MessagesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  if (!pu) redirect('/onboarding')

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('practice_id', pu.practice_id)
    .order('created_at', { ascending: false })
    .limit(50)

  const unread = messages?.filter((m) => !m.is_resolved).length ?? 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Caller messages taken by your AI receptionist</p>
        </div>
        {unread > 0 && (
          <span className="text-sm font-medium text-destructive">{unread} unread</span>
        )}
      </div>

      <MessageList
        initialMessages={messages ?? []}
        practiceId={pu.practice_id}
      />
    </div>
  )
}
