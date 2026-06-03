'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MessageSquare, CheckCheck } from 'lucide-react'
import type { Message } from '@/types/database'

interface Props {
  initialMessages: Message[]
  practiceId: string
}

export function MessageList({ initialMessages, practiceId }: Props) {
  const supabase = createClient()
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [resolving, setResolving] = useState<Set<string>>(new Set())

  useEffect(() => {
    const channel = supabase
      .channel(`messages:${practiceId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `practice_id=eq.${practiceId}` },
        (payload) => {
          setMessages((prev) => [payload.new as Message, ...prev])
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages', filter: `practice_id=eq.${practiceId}` },
        (payload) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === (payload.new as Message).id ? (payload.new as Message) : m))
          )
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [practiceId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function resolve(messageId: string) {
    setResolving((prev) => new Set(prev).add(messageId))
    try {
      await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message_id: messageId, is_resolved: true }),
      })
      // Optimistic update — realtime will also confirm
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? { ...m, is_resolved: true, resolved_at: new Date().toISOString() }
            : m
        )
      )
    } finally {
      setResolving((prev) => { const s = new Set(prev); s.delete(messageId); return s })
    }
  }

  if (messages.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-30" />
        <p className="text-sm">No messages yet. Messages taken during calls appear here.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`p-4 border rounded-lg transition-colors ${
            !msg.is_resolved ? 'border-primary/30 bg-primary/5' : 'opacity-60 hover:bg-muted/30'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm">{msg.caller_name ?? 'Unknown'}</span>
                {msg.priority === 'urgent' && (
                  <Badge variant="destructive" className="text-xs">Urgent</Badge>
                )}
                {!msg.is_resolved && (
                  <Badge variant="default" className="text-xs">Unread</Badge>
                )}
              </div>
              <div className="text-xs text-muted-foreground font-mono mt-0.5">{msg.caller_phone}</div>
              <p className="text-sm mt-2 text-muted-foreground">{msg.message_text}</p>
              {msg.callback_time_preference && (
                <p className="text-xs text-muted-foreground mt-1">
                  Best time to call back: {msg.callback_time_preference}
                </p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <div className="text-xs text-muted-foreground">
                {new Date(msg.created_at).toLocaleString('en-US', {
                  month: 'short', day: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                  timeZone: 'America/New_York',
                })}
              </div>
              {!msg.is_resolved && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
                  onClick={() => resolve(msg.id)}
                  disabled={resolving.has(msg.id)}
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {resolving.has(msg.id) ? '…' : 'Resolve'}
                </Button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
