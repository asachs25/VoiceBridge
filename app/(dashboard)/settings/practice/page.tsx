import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PracticeForm } from './PracticeForm'

export default async function PracticeSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  if (!pu) redirect('/onboarding')

  const { data: practice } = await supabase
    .from('practices')
    .select('*')
    .eq('id', pu.practice_id)
    .single()

  if (!practice) redirect('/onboarding')

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Practice details</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Update your practice name, type, and contact information
        </p>
      </div>
      <PracticeForm practice={practice} />
    </div>
  )
}
