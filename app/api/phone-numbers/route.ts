import { NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { provisionPhoneNumber } from '@/lib/twilio'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { practice_id } = await req.json()

    if (!practice_id) {
      return NextResponse.json({ error: 'practice_id required' }, { status: 400 })
    }

    // Check if number already provisioned
    const { data: existing } = await supabase
      .from('phone_numbers')
      .select('phone_number')
      .eq('practice_id', practice_id)
      .single()

    if (existing) {
      return NextResponse.json({ phone_number: existing.phone_number })
    }

    // Provision from Twilio (Miami 305 area code)
    let twilio_sid: string
    let phone_number: string

    try {
      const result = await provisionPhoneNumber('305')
      twilio_sid = result.sid
      phone_number = result.phoneNumber
    } catch (twilioErr) {
      console.warn('[Twilio] Provisioning failed:', twilioErr)
      return NextResponse.json(
        { error: twilioErr instanceof Error ? twilioErr.message : 'Twilio not configured' },
        { status: 400 }
      )
    }

    // Save to DB
    const serviceClient = await createServiceClient()
    await serviceClient.from('phone_numbers').insert({
      practice_id,
      twilio_sid,
      phone_number,
      is_primary: true,
    })

    return NextResponse.json({ phone_number })
  } catch (err) {
    console.error('[POST /api/phone-numbers]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
