// Cal.com API v2 integration for availability + booking

const CAL_BASE_URL = 'https://api.cal.com/v2'

function calHeaders() {
  const key = process.env.CAL_COM_API_KEY
  if (!key || key.startsWith('PLACEHOLDER')) {
    throw new Error('Cal.com not configured — add CAL_COM_API_KEY to .env.local')
  }
  return {
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  }
}

export interface AvailableSlot {
  date: string   // ISO date string
  time: string   // HH:MM
  provider: string
}

export async function checkAvailability(opts: {
  datePreference: string
  serviceType: string
  providerPreference?: string | null
  eventTypeId: number
}): Promise<AvailableSlot[]> {
  const headers = calHeaders()

  // Build a date range from the natural language preference
  // In Phase 3 this will use proper NLP date parsing
  const startTime = new Date().toISOString()
  const endTime = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

  const params = new URLSearchParams({
    eventTypeId: String(opts.eventTypeId),
    startTime,
    endTime,
  })

  const res = await fetch(`${CAL_BASE_URL}/slots?${params}`, { headers })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Cal.com checkAvailability failed: ${err}`)
  }

  const data = await res.json()
  // Flatten slots and return up to 3
  const slots: AvailableSlot[] = []

  for (const [date, times] of Object.entries(data.data?.slots ?? {})) {
    for (const slot of times as { time: string }[]) {
      if (slots.length >= 3) break
      slots.push({
        date,
        time: new Date(slot.time).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'America/New_York',
        }),
        provider: opts.providerPreference ?? 'Available Provider',
      })
    }
    if (slots.length >= 3) break
  }

  return slots
}

export async function bookAppointment(opts: {
  eventTypeId: number
  startTime: string
  name: string
  email: string
  phone: string
  notes?: string
}): Promise<{ bookingId: string; confirmationId: string }> {
  const headers = calHeaders()

  const res = await fetch(`${CAL_BASE_URL}/bookings`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      eventTypeId: opts.eventTypeId,
      start: opts.startTime,
      attendee: {
        name: opts.name,
        email: opts.email,
        phoneNumber: opts.phone,
        timeZone: 'America/New_York',
        language: 'es',
      },
      bookingFieldsResponses: opts.notes ? { notes: opts.notes } : {},
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Cal.com bookAppointment failed: ${err}`)
  }

  const data = await res.json()
  return {
    bookingId: String(data.data?.id),
    confirmationId: data.data?.uid ?? String(data.data?.id),
  }
}

export async function cancelAppointment(bookingId: string): Promise<void> {
  const headers = calHeaders()

  const res = await fetch(`${CAL_BASE_URL}/bookings/${bookingId}/cancel`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ cancellationReason: 'Cancelled via AI receptionist' }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Cal.com cancelAppointment failed: ${err}`)
  }
}
