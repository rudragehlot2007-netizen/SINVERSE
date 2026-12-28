export type RegistrationStatus = 'pending' | 'confirmed' | 'cancelled' | 'waitlisted';
export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'refunded' | 'not_required';

export interface EventConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  event_day: string;
  confirmed_year: number | null;
  venue: string;
  venue_confirmed: boolean;
  general_entry_fee: number;
  fee_policy_note: string;
  registration_open: boolean;
  is_active: boolean;
}

export interface EventCategory {
  id: string;
  event_id: string;
  slug: 'hackathon' | 'esports' | 'comics' | 'cosplay' | 'singing' | 'dancing' | string;
  name: string;
  theme: string;
  description: string;
  timing_label: string;
  start_time: string | null;
  end_time: string | null;
  fee_amount: number | null;
  fee_label: string;
  is_team_event: boolean;
  min_team_size: number;
  max_team_size: number;
  registration_enabled: boolean;
  sort_order: number;
  rules_json?: Record<string, unknown>;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_published: boolean;
}

export interface PricingRules {
  general_entry_fee: number;
  combine_general_with_activity: boolean;
  require_general_entry_for_free_events: boolean;
  currency: string;
  payment_gateway_active: boolean;
}

export interface ContactInfo {
  organizer_name: string;
  email: string;
  phone: string;
  instagram: string;
  other_socials: Array<{ label: string; url: string }>;
}

export interface RegistrationRow {
  id: string;
  registration_code: string;
  event_id: string;
  full_name: string;
  email: string;
  phone: string;
  college_name: string;
  city: string;
  age: number | null;
  consent_accepted: boolean;
  status: RegistrationStatus;
  payment_status: PaymentStatus;
  calculated_general_fee: number;
  calculated_activity_fee: number;
  total_amount: number;
  currency: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface TicketPayload {
  registration_code: string;
  full_name: string;
  email: string;
  college_name: string;
  city: string;
  categories: Array<{
    slug: string;
    name: string;
    timing_label: string;
    fee_label: string;
    participation_type?: string | null;
  }>;
  status: RegistrationStatus;
  payment_status: PaymentStatus;
  total_amount: number;
  event_date: string;
  venue: string;
  ticket_code: string;
  qr_payload: string;
  is_valid: boolean;
  created_at: string;
}
