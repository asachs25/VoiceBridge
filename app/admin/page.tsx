import { redirect } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Users, DollarSign, PhoneCall, TrendingUp } from 'lucide-react'
import type { SubscriptionStatus } from '@/types/database'

// Super-admin view — readable by server only via service role
// Add `is_admin` to Supabase auth.users metadata to gate this in production

export default async function AdminPage() {
  const supabase = await createServiceClient()

  // Use service client so RLS doesn't filter cross-practice data
  const [{ data: practices }, { data: subscriptions }, { data: callStats }] = await Promise.all([
    supabase
      .from('practices')
      .select('id, name, type, primary_language, owner_email, created_at')
      .order('created_at', { ascending: false })
      .limit(100),
    supabase
      .from('subscriptions')
      .select('practice_id, status, trial_ends_at, current_period_end'),
    supabase
      .from('calls')
      .select('practice_id, started_at', { count: 'exact', head: false })
      .gte('started_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()),
  ])

  const subMap = new Map(subscriptions?.map((s) => [s.practice_id, s]) ?? [])

  const statusCounts: Record<SubscriptionStatus, number> = {
    trialing: 0, active: 0, past_due: 0, canceled: 0, unpaid: 0,
  }
  subscriptions?.forEach((s) => {
    if (s.status in statusCounts) statusCounts[s.status as SubscriptionStatus]++
  })

  const activeMRR = statusCounts.active * 149
  const callsThisMonth = callStats?.length ?? 0
  const totalPractices = practices?.length ?? 0

  const STATUS_STYLE: Record<SubscriptionStatus, string> = {
    trialing: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    past_due: 'bg-orange-100 text-orange-800',
    canceled: 'bg-gray-100 text-gray-600',
    unpaid: 'bg-red-100 text-red-800',
  }

  const stats = [
    { label: 'Total practices', value: totalPractices, icon: Users, color: 'text-blue-500' },
    { label: 'Active MRR', value: `$${activeMRR.toLocaleString()}`, icon: DollarSign, color: 'text-green-500' },
    { label: 'Calls (30 days)', value: callsThisMonth, icon: PhoneCall, color: 'text-purple-500' },
    { label: 'Active subscriptions', value: statusCounts.active, icon: TrendingUp, color: 'text-orange-500' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Super Admin</h1>
        <p className="text-sm text-muted-foreground">VoiceBridge Pro — all practices</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div className="text-2xl font-bold">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscription breakdown */}
      <div className="flex gap-3 flex-wrap">
        {(Object.entries(statusCounts) as [SubscriptionStatus, number][]).map(([status, count]) => (
          <span key={status} className={`text-xs px-3 py-1.5 rounded-full font-medium capitalize ${STATUS_STYLE[status]}`}>
            {status}: {count}
          </span>
        ))}
      </div>

      {/* Practices table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-3">Practice</th>
              <th className="text-left px-4 py-3">Type</th>
              <th className="text-left px-4 py-3 hidden md:table-cell">Language</th>
              <th className="text-left px-4 py-3 hidden lg:table-cell">Owner email</th>
              <th className="text-left px-4 py-3">Subscription</th>
              <th className="text-left px-4 py-3 hidden md:table-cell">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {practices?.map((p) => {
              const sub = subMap.get(p.id)
              const status = (sub?.status ?? 'trialing') as SubscriptionStatus
              return (
                <tr key={p.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">{p.type}</td>
                  <td className="px-4 py-3 capitalize text-muted-foreground hidden md:table-cell">{p.primary_language}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">{p.owner_email}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_STYLE[status]}`}>
                      {status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                    {new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                </tr>
              )
            })}
            {(!practices || practices.length === 0) && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  No practices yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
