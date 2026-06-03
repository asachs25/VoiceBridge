'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Practice, Agent, PhoneNumber, Subscription } from '@/types/database'

export interface PracticeContext {
  practice: Practice | null
  agent: Agent | null
  phoneNumber: PhoneNumber | null
  subscription: Subscription | null
  loading: boolean
}

export function usePractice(): PracticeContext {
  const supabase = createClient()
  const [ctx, setCtx] = useState<PracticeContext>({
    practice: null,
    agent: null,
    phoneNumber: null,
    subscription: null,
    loading: true,
  })

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setCtx((c) => ({ ...c, loading: false }))
        return
      }

      // Get the practice this user belongs to
      const { data: pu } = await supabase
        .from('practice_users')
        .select('practice_id')
        .eq('user_id', user.id)
        .single()

      if (!pu) {
        setCtx((c) => ({ ...c, loading: false }))
        return
      }

      const practiceId = pu.practice_id

      const [{ data: practice }, { data: agent }, { data: phoneNumber }, { data: subscription }] =
        await Promise.all([
          supabase.from('practices').select('*').eq('id', practiceId).single(),
          supabase.from('agents').select('*').eq('practice_id', practiceId).single(),
          supabase.from('phone_numbers').select('*').eq('practice_id', practiceId).eq('is_primary', true).single(),
          supabase.from('subscriptions').select('*').eq('practice_id', practiceId).single(),
        ])

      setCtx({
        practice: practice ?? null,
        agent: agent ?? null,
        phoneNumber: phoneNumber ?? null,
        subscription: subscription ?? null,
        loading: false,
      })
    }

    load()
  }, [supabase])

  return ctx
}
