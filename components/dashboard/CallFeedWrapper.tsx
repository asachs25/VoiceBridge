'use client'

import { useRealtimeCalls } from '@/hooks/useRealtimeCalls'
import { CallFeed } from './CallFeed'

export function CallFeedWrapper({ practiceId }: { practiceId: string }) {
  const { calls, loading } = useRealtimeCalls(practiceId)
  return <CallFeed calls={calls} loading={loading} />
}
