'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { Call } from '@/types/database'
import { Phone, FileText } from 'lucide-react'

interface Props {
  call: Call | null
  open: boolean
  onClose: () => void
}

export function CallDetailDrawer({ call, open, onClose }: Props) {
  if (!call) return null

  const started = new Date(call.started_at)
  const formattedDate = started.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    timeZone: 'America/New_York',
  })
  const formattedTime = started.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
    timeZone: 'America/New_York',
  })

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle>Call details</SheetTitle>
          <p className="text-sm text-muted-foreground">
            {formattedDate} at {formattedTime}
          </p>
        </SheetHeader>

        {/* Summary */}
        {call.summary && (
          <div className="bg-muted/50 rounded-lg p-4 mb-4 text-sm">
            <div className="font-medium mb-1 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" /> AI summary
            </div>
            <p className="text-muted-foreground">{call.summary}</p>
          </div>
        )}

        {/* Meta */}
        <div className="space-y-2 mb-4">
          {call.caller_name && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Caller</span>
              <span className="font-medium">{call.caller_name}</span>
            </div>
          )}
          {call.caller_phone && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Number</span>
              <span className="font-mono">{call.caller_phone}</span>
            </div>
          )}
          {call.duration_seconds != null && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Duration</span>
              <span>{Math.floor(call.duration_seconds / 60)}m {call.duration_seconds % 60}s</span>
            </div>
          )}
          {call.language_detected && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Language</span>
              <Badge variant="secondary" className="capitalize text-xs">{call.language_detected}</Badge>
            </div>
          )}
          {call.outcome && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Outcome</span>
              <Badge variant="outline" className="capitalize text-xs">
                {call.outcome.replace('_', ' ')}
              </Badge>
            </div>
          )}
        </div>

        <Separator className="my-4" />

        {/* Transcript */}
        {call.transcript ? (
          <div>
            <div className="font-medium text-sm mb-2">Transcript</div>
            <div className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed bg-muted/30 rounded-lg p-3 max-h-80 overflow-y-auto">
              {call.transcript}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No transcript available</p>
        )}

        <Separator className="my-4" />

        {/* Actions */}
        <div className="flex gap-2">
          {call.caller_phone && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1.5"
              onClick={() => window.open(`tel:${call.caller_phone}`)}
            >
              <Phone className="h-3.5 w-3.5" /> Call back
            </Button>
          )}
          {call.recording_url && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => window.open(call.recording_url!)}
            >
              Play recording
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
