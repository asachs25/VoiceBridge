import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Phone } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="text-center space-y-4 max-w-sm">
        <div className="inline-flex items-center gap-2 mb-2">
          <div className="bg-primary rounded-md p-1.5">
            <Phone className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold">VoiceBridge</span>
        </div>
        <h1 className="text-5xl font-bold text-muted-foreground/40">404</h1>
        <p className="text-lg font-semibold">Page not found</p>
        <p className="text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or was moved.
        </p>
        <Button asChild>
          <Link href="/">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  )
}
