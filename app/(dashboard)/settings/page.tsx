import Link from 'next/link'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronRight, Bot, BookOpen, CreditCard, Building2 } from 'lucide-react'

const SETTINGS_SECTIONS = [
  {
    href: '/settings/practice',
    icon: Building2,
    title: 'Practice details',
    description: 'Name, type, language, address, contact info',
  },
  {
    href: '/settings/agent',
    icon: Bot,
    title: 'Agent configuration',
    description: 'Agent name, voice, transfer numbers',
  },
  {
    href: '/settings/knowledge-base',
    icon: BookOpen,
    title: 'Knowledge base',
    description: 'Hours, services, FAQ, insurance accepted',
  },
  {
    href: '/settings/billing',
    icon: CreditCard,
    title: 'Billing',
    description: 'Subscription, invoices, cancel plan',
  },
]

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Configure your practice and agent</p>
      </div>

      <div className="space-y-3">
        {SETTINGS_SECTIONS.map(({ href, icon: Icon, title, description }) => (
          <Link key={href} href={href}>
            <Card className="hover:bg-muted/30 transition-colors cursor-pointer">
              <CardHeader className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 rounded-md p-2">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{title}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">{description}</CardDescription>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
