import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { SidebarNav } from '@/components/dashboard/SidebarNav'
import { TrialBanner } from '@/components/dashboard/TrialBanner'
import {
  Settings,
  LogOut,
  Phone,
  Menu,
} from 'lucide-react'

async function SignOutButton() {
  async function signOut() {
    'use server'
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <form action={signOut}>
      <Button variant="ghost" size="sm" type="submit" className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground">
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </form>
  )
}

function SidebarContent({ practiceName, practiceId }: { practiceName: string; practiceId: string | null }) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5">
        <div className="flex items-center gap-2">
          <div className="bg-primary rounded-md p-1.5">
            <Phone className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <div className="text-sm font-bold leading-none">VoiceBridge</div>
            <div className="text-[10px] text-muted-foreground mt-0.5 truncate max-w-[110px]">
              {practiceName}
            </div>
          </div>
        </div>
      </div>

      <Separator />

      <SidebarNav practiceId={practiceId} />

      <Separator />

      <div className="px-3 py-3 space-y-0.5">
        <Link
          href="/settings"
          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        >
          <Settings className="h-4 w-4" />
          Settings
        </Link>
        <SignOutButton />
      </div>
    </div>
  )
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: pu } = await supabase
    .from('practice_users')
    .select('practice_id')
    .eq('user_id', user.id)
    .single()

  let practiceName = 'Your Practice'
  const practiceId = pu?.practice_id ?? null

  if (practiceId) {
    const { data: practice } = await supabase
      .from('practices')
      .select('name')
      .eq('id', practiceId)
      .single()
    practiceName = practice?.name ?? 'Your Practice'
  }

  // Subscription gate — fetch status to check access and banner state
  let subStatus: import('@/types/database').SubscriptionStatus | null = null
  let trialEndsAt: string | null = null
  let daysLeft: number | null = null

  if (practiceId) {
    const { data: sub } = await supabase
      .from('subscriptions')
      .select('status, trial_ends_at')
      .eq('practice_id', practiceId)
      .single()

    if (sub) {
      subStatus = sub.status
      trialEndsAt = sub.trial_ends_at

      if (trialEndsAt) {
        daysLeft = Math.max(0, Math.ceil(
          (new Date(trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        ))
      }

      // Gate: subscription canceled or unpaid AND trial has ended (or no trial)
      const isBlocked =
        (sub.status === 'canceled' || sub.status === 'unpaid') &&
        (trialEndsAt === null || new Date(trialEndsAt) < new Date())

      if (isBlocked) {
        redirect('/subscribe')
      }
    }
  }

  const showBanner = subStatus !== null && subStatus !== 'active'

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-56 flex-col border-r bg-muted/20 shrink-0">
        <SidebarContent practiceName={practiceName} practiceId={practiceId} />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b bg-background shrink-0">
          <div className="flex items-center gap-2">
            <div className="bg-primary rounded-md p-1">
              <Phone className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="text-sm font-bold">VoiceBridge</span>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-56 p-0">
              <SidebarContent practiceName={practiceName} practiceId={practiceId} />
            </SheetContent>
          </Sheet>
        </header>

        {/* Trial / payment banner */}
        {showBanner && subStatus && (
          <div className="px-4 sm:px-6 pt-4 shrink-0">
            <TrialBanner status={subStatus} trialEndsAt={trialEndsAt} daysLeft={daysLeft} />
          </div>
        )}

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
