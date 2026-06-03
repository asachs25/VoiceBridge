'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LayoutDashboard, CalendarDays, MessageSquare, Users } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/appointments', label: 'Appointments', icon: CalendarDays },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/contacts', label: 'Contacts', icon: Users },
]

interface Props {
  practiceId: string | null
}

export function SidebarNav({ practiceId }: Props) {
  const pathname = usePathname()
  const supabase = createClient()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (!practiceId) return

    function fetchUnread() {
      supabase
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('practice_id', practiceId!)
        .eq('is_resolved', false)
        .then(({ count }) => setUnread(count ?? 0))
    }

    fetchUnread()

    const channel = supabase
      .channel(`nav-unread:${practiceId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', filter: `practice_id=eq.${practiceId}` },
        fetchUnread
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [practiceId]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <nav className="flex-1 px-3 py-3 space-y-0.5">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
              isActive
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon className="h-4 w-4" />
              {label}
            </span>
            {label === 'Messages' && unread > 0 && (
              <span className="text-xs bg-destructive text-destructive-foreground rounded-full px-1.5 py-0.5 leading-none font-medium min-w-[18px] text-center">
                {unread > 99 ? '99+' : unread}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
