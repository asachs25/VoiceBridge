import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Users } from 'lucide-react'

export default async function ContactsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  if (!pu) redirect('/onboarding')

  const { data: contacts } = await supabase
    .from('contacts')
    .select('*')
    .eq('practice_id', pu.practice_id)
    .order('last_called_at', { ascending: false })
    .limit(100)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contacts</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Everyone who has called your practice</p>
      </div>

      {!contacts || contacts.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">No contacts yet. Callers are saved here automatically.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {contacts.map((contact) => (
            <div key={contact.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/30 transition-colors">
              <div>
                <div className="font-medium text-sm">{contact.full_name ?? 'Unknown'}</div>
                <div className="text-xs text-muted-foreground font-mono mt-0.5">{contact.phone_number}</div>
                {contact.preferred_language && (
                  <div className="text-xs text-muted-foreground capitalize">{contact.preferred_language}</div>
                )}
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">{contact.call_count} call{contact.call_count !== 1 ? 's' : ''}</div>
                {contact.last_called_at && (
                  <div className="text-xs text-muted-foreground">
                    Last:{' '}
                    {new Date(contact.last_called_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric',
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
