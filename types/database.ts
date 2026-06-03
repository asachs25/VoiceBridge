// ── Enum types ────────────────────────────────────────────────────────────────

export type PracticeType = 'dental' | 'legal' | 'physio' | 'beauty' | 'other'
export type PrimaryLanguage = 'spanish' | 'english' | 'bilingual'
export type UserRole = 'owner' | 'admin' | 'staff'
export type LanguageDetected = 'spanish' | 'english' | 'mixed' | 'unknown'
export type CallOutcome =
  | 'appointment_booked'
  | 'message_taken'
  | 'transferred'
  | 'faq_answered'
  | 'abandoned'
  | 'error'
export type AppointmentStatus =
  | 'confirmed'
  | 'cancelled'
  | 'completed'
  | 'no_show'
  | 'rescheduled'
export type MessagePriority = 'urgent' | 'normal'
export type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'unpaid'

// ── Row types (what SELECT returns) ──────────────────────────────────────────

export interface Practice {
  id: string
  name: string
  type: PracticeType
  primary_language: PrimaryLanguage
  address: string | null
  city: string
  state: string
  owner_name: string
  owner_phone: string
  owner_email: string
  timezone: string
  created_at: string
  updated_at: string
}

export interface PracticeUser {
  id: string
  practice_id: string
  user_id: string
  role: UserRole
  created_at: string
}

export interface Agent {
  id: string
  practice_id: string
  vapi_assistant_id: string | null
  agent_name: string
  voice_id: string | null
  is_active: boolean
  system_prompt: string | null
  knowledge_base: Record<string, unknown>
  business_hours: Record<string, unknown>
  staff_transfer_numbers: string[]
  created_at: string
  updated_at: string
}

export interface PhoneNumber {
  id: string
  practice_id: string
  twilio_sid: string | null
  phone_number: string
  is_primary: boolean
  created_at: string
}

export interface Call {
  id: string
  practice_id: string
  vapi_call_id: string | null
  caller_phone: string | null
  caller_name: string | null
  duration_seconds: number | null
  language_detected: LanguageDetected | null
  outcome: CallOutcome | null
  transcript: string | null
  summary: string | null
  recording_url: string | null
  started_at: string
  ended_at: string | null
  created_at: string
}

export interface Appointment {
  id: string
  practice_id: string
  call_id: string | null
  patient_name: string
  patient_phone: string
  service_type: string | null
  provider_name: string | null
  scheduled_at: string
  duration_minutes: number
  status: AppointmentStatus
  cal_booking_id: string | null
  sms_sent: boolean
  notes: string | null
  created_at: string
}

export interface Message {
  id: string
  practice_id: string
  call_id: string | null
  caller_name: string | null
  caller_phone: string
  message_text: string
  priority: MessagePriority
  callback_time_preference: string | null
  is_resolved: boolean
  resolved_by: string | null
  resolved_at: string | null
  created_at: string
}

export interface Contact {
  id: string
  practice_id: string
  phone_number: string
  full_name: string | null
  is_new_patient: boolean
  preferred_language: string | null
  call_count: number
  last_called_at: string | null
  notes: string | null
  created_at: string
}

export interface Subscription {
  id: string
  practice_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  status: SubscriptionStatus
  trial_ends_at: string | null
  current_period_end: string | null
  created_at: string
  updated_at: string
}

// ── Helper: make a type satisfy Record<string, unknown> ───────────────────────
// Supabase's GenericTable requires Row/Insert/Update to have an index signature.
// TypeScript 5.x strict mode does not infer one from named properties alone,
// so we intersect with Record<string, unknown> at the Database layer only.
type WithIndex<T> = T & Record<string, unknown>

// ── Supabase Database type — must satisfy GenericSchema ───────────────────────

export type Database = {
  public: {
    Tables: {
      practices: {
        Row: WithIndex<Practice>
        Insert: WithIndex<{
          id?: string
          name: string
          type: PracticeType
          primary_language?: PrimaryLanguage
          address?: string | null
          city?: string
          state?: string
          owner_name: string
          owner_phone: string
          owner_email: string
          timezone?: string
          created_at?: string
          updated_at?: string
        }>
        Update: WithIndex<Partial<Practice>>
        Relationships: []
      }
      practice_users: {
        Row: WithIndex<PracticeUser>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          user_id: string
          role?: UserRole
          created_at?: string
        }>
        Update: WithIndex<Partial<PracticeUser>>
        Relationships: []
      }
      agents: {
        Row: WithIndex<Agent>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          vapi_assistant_id?: string | null
          agent_name?: string
          voice_id?: string | null
          is_active?: boolean
          system_prompt?: string | null
          knowledge_base?: Record<string, unknown>
          business_hours?: Record<string, unknown>
          staff_transfer_numbers?: string[]
          created_at?: string
          updated_at?: string
        }>
        Update: WithIndex<Partial<Agent>>
        Relationships: []
      }
      phone_numbers: {
        Row: WithIndex<PhoneNumber>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          twilio_sid?: string | null
          phone_number: string
          is_primary?: boolean
          created_at?: string
        }>
        Update: WithIndex<Partial<PhoneNumber>>
        Relationships: []
      }
      calls: {
        Row: WithIndex<Call>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          vapi_call_id?: string | null
          caller_phone?: string | null
          caller_name?: string | null
          duration_seconds?: number | null
          language_detected?: LanguageDetected | null
          outcome?: CallOutcome | null
          transcript?: string | null
          summary?: string | null
          recording_url?: string | null
          started_at: string
          ended_at?: string | null
          created_at?: string
        }>
        Update: WithIndex<Partial<Call>>
        Relationships: []
      }
      appointments: {
        Row: WithIndex<Appointment>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          call_id?: string | null
          patient_name: string
          patient_phone: string
          service_type?: string | null
          provider_name?: string | null
          scheduled_at: string
          duration_minutes?: number
          status?: AppointmentStatus
          cal_booking_id?: string | null
          sms_sent?: boolean
          notes?: string | null
          created_at?: string
        }>
        Update: WithIndex<Partial<Appointment>>
        Relationships: []
      }
      messages: {
        Row: WithIndex<Message>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          call_id?: string | null
          caller_name?: string | null
          caller_phone: string
          message_text: string
          priority?: MessagePriority
          callback_time_preference?: string | null
          is_resolved?: boolean
          resolved_by?: string | null
          resolved_at?: string | null
          created_at?: string
        }>
        Update: WithIndex<Partial<Message>>
        Relationships: []
      }
      contacts: {
        Row: WithIndex<Contact>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          phone_number: string
          full_name?: string | null
          is_new_patient?: boolean
          preferred_language?: string | null
          call_count?: number
          last_called_at?: string | null
          notes?: string | null
          created_at?: string
        }>
        Update: WithIndex<Partial<Contact>>
        Relationships: []
      }
      subscriptions: {
        Row: WithIndex<Subscription>
        Insert: WithIndex<{
          id?: string
          practice_id: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          status?: SubscriptionStatus
          trial_ends_at?: string | null
          current_period_end?: string | null
          created_at?: string
          updated_at?: string
        }>
        Update: WithIndex<Partial<Subscription>>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
