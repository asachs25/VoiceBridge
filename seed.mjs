/**
 * Seed script — creates a demo account with realistic data for UI testing.
 *
 * Login after running:
 *   Email:    demo@voicebridge.test
 *   Password: Demo1234!
 */

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://xrscncpyaahbenrntlba.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhyc2NuY3B5YWFoYmVucm50bGJhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODc2OTE1OSwiZXhwIjoyMDk0MzQ1MTU5fQ.-ezjx6Vn-8AVBGDOwsT2bvmH-FbLIogni8j6123LpTI'

const DEMO_EMAIL = 'demo@voicebridge.test'
const DEMO_PASSWORD = 'Demo1234!'

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}
function hoursAgo(n) {
  return new Date(Date.now() - n * 60 * 60 * 1000).toISOString()
}
function daysFromNow(n) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString()
}

// ── 1. Create / fetch user ────────────────────────────────────────────────────
console.log('Creating demo user…')

// Delete existing demo user if present so we get a clean slate
const { data: existingUsers } = await supabase.auth.admin.listUsers()
const existing = existingUsers?.users?.find((u) => u.email === DEMO_EMAIL)
if (existing) {
  await supabase.auth.admin.deleteUser(existing.id)
  console.log('  Deleted previous demo user')
}

const { data: { user }, error: userErr } = await supabase.auth.admin.createUser({
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  email_confirm: true,
})
if (userErr || !user) { console.error(userErr); process.exit(1) }
console.log(`  Created user ${user.id}`)

// ── 2. Practice ───────────────────────────────────────────────────────────────
console.log('Creating practice…')
const { data: practice, error: practiceErr } = await supabase
  .from('practices')
  .insert({
    name: 'Clínica Dental Brickell',
    type: 'dental',
    primary_language: 'bilingual',
    address: '1450 Brickell Ave, Suite 201',
    city: 'Miami',
    state: 'FL',
    owner_name: 'Dr. Carlos Mendez',
    owner_phone: '+13055550100',
    owner_email: DEMO_EMAIL,
    timezone: 'America/New_York',
  })
  .select()
  .single()
if (practiceErr || !practice) { console.error(practiceErr); process.exit(1) }
console.log(`  Practice: ${practice.id}`)

// ── 3. Link user to practice ──────────────────────────────────────────────────
await supabase.from('practice_users').insert({
  practice_id: practice.id,
  user_id: user.id,
  role: 'owner',
})

// ── 4. Agent ──────────────────────────────────────────────────────────────────
console.log('Creating agent…')
const { data: agent } = await supabase
  .from('agents')
  .insert({
    practice_id: practice.id,
    agent_name: 'Sofia',
    is_active: true,
    knowledge_base: {
      services: 'General dentistry\nCosmetic dentistry\nOrthodontics\nRoot canals\nTooth extractions\nTeeth whitening',
      insurance: 'Delta Dental\nAetna\nCigna\nHumana\nUnitedHealthcare\nMetLife',
      parking: 'Valet available at building entrance. Self-parking garage on SE 2nd Ave.',
      faq: 'Q: Do you take walk-ins?\nA: Yes, Monday–Friday before 4pm for urgent cases.\n\nQ: Do you offer payment plans?\nA: Yes, we accept CareCredit and have in-house financing.',
    },
    business_hours: {
      monday: { open: '08:00', close: '18:00' },
      tuesday: { open: '08:00', close: '18:00' },
      wednesday: { open: '08:00', close: '18:00' },
      thursday: { open: '08:00', close: '18:00' },
      friday: { open: '08:00', close: '17:00' },
      saturday: { open: '09:00', close: '13:00' },
      sunday: null,
    },
    staff_transfer_numbers: ['+13055550101', '+13055550102'],
  })
  .select()
  .single()
console.log(`  Agent: ${agent?.id}`)

// ── 5. Subscription (trialing, 8 days left) ───────────────────────────────────
await supabase.from('subscriptions').insert({
  practice_id: practice.id,
  status: 'trialing',
  trial_ends_at: daysFromNow(8),
})

// ── 6. Phone number ───────────────────────────────────────────────────────────
await supabase.from('phone_numbers').insert({
  practice_id: practice.id,
  phone_number: '+13055550199',
  is_primary: true,
})

// ── 7. Contacts ───────────────────────────────────────────────────────────────
console.log('Seeding contacts…')
const contactRows = [
  { phone_number: '+13055551001', full_name: 'María García',    preferred_language: 'spanish', call_count: 4, last_called_at: hoursAgo(2),   is_new_patient: false },
  { phone_number: '+13055551002', full_name: 'James Williams',  preferred_language: 'english', call_count: 1, last_called_at: hoursAgo(5),   is_new_patient: true  },
  { phone_number: '+13055551003', full_name: 'Ana Rodríguez',   preferred_language: 'spanish', call_count: 7, last_called_at: daysAgo(1),    is_new_patient: false },
  { phone_number: '+13055551004', full_name: 'Michael Brown',   preferred_language: 'english', call_count: 2, last_called_at: daysAgo(1),    is_new_patient: false },
  { phone_number: '+13055551005', full_name: 'Lucía Martínez',  preferred_language: 'spanish', call_count: 3, last_called_at: daysAgo(2),    is_new_patient: false },
  { phone_number: '+13055551006', full_name: 'David Chen',      preferred_language: 'english', call_count: 1, last_called_at: daysAgo(3),    is_new_patient: true  },
  { phone_number: '+13055551007', full_name: 'Sofía López',     preferred_language: 'spanish', call_count: 5, last_called_at: daysAgo(4),    is_new_patient: false },
  { phone_number: '+13055551008', full_name: null,              preferred_language: null,       call_count: 1, last_called_at: daysAgo(5),    is_new_patient: true  },
]
const { data: contacts } = await supabase
  .from('contacts')
  .insert(contactRows.map((c) => ({ ...c, practice_id: practice.id })))
  .select()
console.log(`  ${contacts?.length} contacts`)

// ── 8. Calls ──────────────────────────────────────────────────────────────────
console.log('Seeding calls…')
const callRows = [
  {
    caller_phone: '+13055551001', caller_name: 'María García',
    duration_seconds: 187, language_detected: 'spanish',
    outcome: 'appointment_booked',
    started_at: hoursAgo(2), ended_at: hoursAgo(2),
    summary: 'Patient María García called to schedule a cleaning. Booked for Tuesday at 10am. She also asked about teeth whitening options.',
    transcript: 'Sofia: Gracias por llamar a Clínica Dental Brickell, le habla Sofia. ¿Cómo le puedo ayudar?\nMaria: Hola, quiero hacer una cita para limpiar mis dientes.\nSofia: Con gusto. ¿Tiene preferencia de día y hora?\nMaria: El martes por la mañana si es posible.\nSofia: Tenemos disponibilidad el martes a las 10am con el Dr. Mendez. ¿Le funciona?\nMaria: Perfecto.\nSofia: Listo, le agendo para el martes a las 10am. ¿Su nombre completo?\nMaria: María García.\nSofia: Perfecto, María. Le confirmaremos por mensaje. ¿Algo más?\nMaria: No, gracias.\nSofia: Hasta luego, cuídese.',
  },
  {
    caller_phone: '+13055551002', caller_name: 'James Williams',
    duration_seconds: 94, language_detected: 'english',
    outcome: 'faq_answered',
    started_at: hoursAgo(5), ended_at: hoursAgo(5),
    summary: 'New patient James Williams called asking about accepted insurance plans. Informed him we accept Delta Dental and Cigna. He will call back to schedule.',
    transcript: 'Sofia: Thank you for calling Clínica Dental Brickell, this is Sofia. How can I help you?\nJames: Hi, I wanted to know if you take my insurance. I have Delta Dental.\nSofia: Yes, we do accept Delta Dental! We also accept Aetna, Cigna, and several others.\nJames: Great, I\'ll call back to schedule an appointment.\nSofia: Wonderful! We\'re open Monday through Friday 8 to 6, and Saturdays till 1. See you soon!',
  },
  {
    caller_phone: '+13055551003', caller_name: 'Ana Rodríguez',
    duration_seconds: 142, language_detected: 'spanish',
    outcome: 'message_taken',
    started_at: daysAgo(1), ended_at: daysAgo(1),
    summary: 'Ana Rodríguez called about severe tooth pain. Left a message for Dr. Mendez to call her back urgently. Prefers to be contacted before noon.',
    transcript: 'Sofia: Gracias por llamar a Clínica Dental Brickell.\nAna: Hola, tengo un dolor de muela muy fuerte desde anoche y necesito hablar con el doctor.\nSofia: Entiendo, eso suena urgente. El Dr. Mendez está con pacientes en este momento pero le dejaré su mensaje inmediatamente. ¿Me puede dar su número?\nAna: Sí, es el 305-555-1003. Prefiero que me llamen antes del mediodía.\nSofia: Anotado. Ana Rodríguez, 305-555-1003, disponible antes del mediodía. Le pasaré el mensaje urgente.',
  },
  {
    caller_phone: '+13055551004', caller_name: 'Michael Brown',
    duration_seconds: 63, language_detected: 'english',
    outcome: 'appointment_booked',
    started_at: daysAgo(1), ended_at: daysAgo(1),
    summary: 'Michael Brown booked a routine checkup for next Friday at 2pm.',
    transcript: 'Sofia: Thank you for calling Clínica Dental Brickell!\nMichael: Hey, I need to schedule a checkup.\nSofia: Of course! We have availability next Friday at 2pm. Would that work?\nMichael: Perfect.\nSofia: Great, booked for Michael Brown, Friday at 2pm. See you then!',
  },
  {
    caller_phone: '+13055551005', caller_name: 'Lucía Martínez',
    duration_seconds: 211, language_detected: 'spanish',
    outcome: 'appointment_booked',
    started_at: daysAgo(2), ended_at: daysAgo(2),
    summary: 'Lucía Martínez booked an orthodontics consultation for herself and her daughter for Wednesday at 3pm.',
    transcript: 'Sofia: Gracias por llamar a Clínica Dental Brickell.\nLucía: Quiero hacer una cita de ortodoncia para mí y para mi hija.\nSofia: ¡Claro! Tenemos disponibilidad el miércoles a las 3pm. ¿Pueden venir juntas?\nLucía: Sí, perfecto.\nSofia: Listo, les agendo el miércoles a las 3pm a nombre de Lucía Martínez.',
  },
  {
    caller_phone: '+13055551006', caller_name: 'David Chen',
    duration_seconds: 38, language_detected: 'english',
    outcome: 'abandoned',
    started_at: daysAgo(3), ended_at: daysAgo(3),
    summary: 'Caller hung up before providing details.',
    transcript: 'Sofia: Thank you for calling Clínica Dental Brickell, this is Sofia!\nDavid: Oh sorry, wrong number.',
  },
  {
    caller_phone: '+13055551007', caller_name: 'Sofía López',
    duration_seconds: 176, language_detected: 'spanish',
    outcome: 'transferred',
    started_at: daysAgo(4), ended_at: daysAgo(4),
    summary: 'Patient requested to speak directly with a staff member regarding a billing dispute. Call transferred to the front desk.',
    transcript: 'Sofia: Gracias por llamar a Clínica Dental Brickell.\nSofía L: Necesito hablar con alguien sobre una factura que recibí, creo que hay un error.\nSofia: Entiendo, voy a transferirle con nuestra recepcionista que podrá ayudarle directamente.\nSofía L: Muchas gracias.',
  },
  {
    caller_phone: '+13055551008', caller_name: null,
    duration_seconds: 122, language_detected: 'english',
    outcome: 'faq_answered',
    started_at: daysAgo(5), ended_at: daysAgo(5),
    summary: 'Unknown caller asked about parking and office hours. Provided information.',
    transcript: 'Sofia: Thank you for calling Clínica Dental Brickell!\nCaller: Hi, where are you located and is there parking?\nSofia: We\'re at 1450 Brickell Ave, Suite 201. We have valet at the building entrance, and a self-parking garage on SE 2nd Ave.\nCaller: And what are your hours?\nSofia: Monday through Friday 8am to 6pm, and Saturdays 9am to 1pm. Closed Sundays.\nCaller: Thanks!',
  },
]

const { data: calls } = await supabase
  .from('calls')
  .insert(callRows.map((c) => ({
    ...c,
    practice_id: practice.id,
    vapi_call_id: `vapi_demo_${Math.random().toString(36).slice(2)}`,
  })))
  .select()
console.log(`  ${calls?.length} calls`)

// ── 9. Appointments ───────────────────────────────────────────────────────────
console.log('Seeding appointments…')
const apptRows = [
  { patient_name: 'María García',   patient_phone: '+13055551001', service_type: 'Teeth cleaning',         scheduled_at: daysFromNow(2),  status: 'confirmed',  duration_minutes: 60,  sms_sent: true  },
  { patient_name: 'Michael Brown',  patient_phone: '+13055551004', service_type: 'Routine checkup',         scheduled_at: daysFromNow(5),  status: 'confirmed',  duration_minutes: 45,  sms_sent: true  },
  { patient_name: 'Lucía Martínez', patient_phone: '+13055551005', service_type: 'Orthodontics consult',    scheduled_at: daysFromNow(7),  status: 'confirmed',  duration_minutes: 90,  sms_sent: true  },
  { patient_name: 'Lucía Martínez (daughter)', patient_phone: '+13055551005', service_type: 'Orthodontics consult', scheduled_at: daysFromNow(7), status: 'confirmed', duration_minutes: 90, sms_sent: true },
  { patient_name: 'Ana Rodríguez',  patient_phone: '+13055551003', service_type: 'Emergency exam',          scheduled_at: daysAgo(3),      status: 'completed',  duration_minutes: 30,  sms_sent: true  },
  { patient_name: 'Sofía López',    patient_phone: '+13055551007', service_type: 'Root canal',              scheduled_at: daysAgo(7),      status: 'completed',  duration_minutes: 120, sms_sent: true  },
  { patient_name: 'Carlos Ruiz',    patient_phone: '+13055551009', service_type: 'Teeth whitening',         scheduled_at: daysAgo(1),      status: 'no_show',    duration_minutes: 90,  sms_sent: true  },
  { patient_name: 'Emma Davis',     patient_phone: '+13055551010', service_type: 'Cleaning',                scheduled_at: daysAgo(5),      status: 'cancelled',  duration_minutes: 60,  sms_sent: false },
]
await supabase
  .from('appointments')
  .insert(apptRows.map((a) => ({ ...a, practice_id: practice.id })))
console.log(`  ${apptRows.length} appointments`)

// ── 10. Messages ──────────────────────────────────────────────────────────────
console.log('Seeding messages…')
const msgRows = [
  {
    caller_name: 'Ana Rodríguez', caller_phone: '+13055551003',
    message_text: 'Patient called with severe tooth pain. Needs Dr. Mendez to call back as soon as possible. Available before noon.',
    priority: 'urgent', is_resolved: false, callback_time_preference: 'Before noon',
    created_at: daysAgo(1),
  },
  {
    caller_name: 'Roberto Vega', caller_phone: '+13055551011',
    message_text: 'Asked about financing options for a full set of veneers. Interested in CareCredit. Please call back to discuss.',
    priority: 'normal', is_resolved: false, callback_time_preference: 'Afternoon preferred',
    created_at: daysAgo(2),
  },
  {
    caller_name: 'Patricia Sánchez', caller_phone: '+13055551012',
    message_text: 'Wants to reschedule her appointment from last week. Says she had a family emergency. Please call to find a new time.',
    priority: 'normal', is_resolved: true,
    resolved_at: daysAgo(1),
    created_at: daysAgo(3),
  },
  {
    caller_name: null, caller_phone: '+13055551013',
    message_text: 'Caller asked if the practice does Invisalign. Left number for callback.',
    priority: 'normal', is_resolved: true,
    resolved_at: daysAgo(2),
    created_at: daysAgo(4),
  },
]
await supabase
  .from('messages')
  .insert(msgRows.map((m) => ({ ...m, practice_id: practice.id })))
console.log(`  ${msgRows.length} messages (2 unread)`)

// ── Done ──────────────────────────────────────────────────────────────────────
console.log(`
✅ Seed complete!

Login at http://localhost:3000/login
  Email:    ${DEMO_EMAIL}
  Password: ${DEMO_PASSWORD}

Practice: Clínica Dental Brickell (Miami, FL)
  8 calls  •  8 appointments (4 upcoming, 4 past)  •  4 messages (2 unread)  •  8 contacts
  Agent: Sofia  •  Subscription: trialing (8 days left)
`)
