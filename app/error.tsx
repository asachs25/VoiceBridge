'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Phone, RefreshCw } from 'lucide-react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="text-center space-y-4 max-w-sm">
        <div className="inline-flex items-center gap-2 mb-2">
          <div className="bg-primary rounded-md p-1.5">
            <Phone className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold">VoiceBridge</span>
        </div>
        <h1 className="text-lg font-semibold">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">
          An unexpected error occurred. Your data is safe — try refreshing the page.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground font-mono">Error ID: {error.digest}</p>
        )}
        <Button onClick={reset} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Try again
        </Button>
      </div>
    </div>
  )
}
