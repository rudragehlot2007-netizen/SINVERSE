# SINVERSE DOOMSDAY — Database Architecture

All tables reside in the `public` schema with UUID primary keys (`gen_random_uuid()`), `created_at` / `updated_at` timestamps, foreign key constraints, and Row Level Security (RLS) enabled.

## Tables & Relationships

1. **`profiles`** (`id` -> `auth.users.id`): Optional authenticated user profiles.
2. **`admin_users`** (`user_id` -> `auth.users.id`): Whitelisted administrators for RBAC (`super_admin`, `admin`, `moderator`). No public sign-up.
3. **`events`**: Core event configuration (`name`, `event_day`, `confirmed_year`, `venue`, `general_entry_fee`, `registration_open`).
4. **`event_categories`** (`event_id` -> `events.id`): Configurable categories (General Public Entry, Esports Participation, Comic-Con Company Booth, Stalls) with timings, fees, team limits, and enable/disable toggles.
5. **`registrations`** (`event_id` -> `events.id`, `profile_id` -> `profiles.id`): Participant registrations with unique `registration_code`, `status`, `payment_status`, and server-computed fee totals. Unique active email per event.
6. **`registration_categories`** (`registration_id` -> `registrations.id`, `category_id` -> `event_categories.id`): Junction table storing per-category `fee_snapshot`, `participation_type`, and conditional `category_details` JSONB.
7. **`teams`** (`registration_id` -> `registrations.id`, `category_id` -> `event_categories.id`): Team metadata & leader details for team-based entries.
8. **`team_members`** (`team_id` -> `teams.id`): Individual team member records.
9. **`payments`** (`registration_id` -> `registrations.id`): Payment orders, Razorpay IDs, signatures, and server-verified statuses (`pending`, `successful`, `failed`, `refunded`).
10. **`tickets`** (`registration_id` -> `registrations.id`): Unique `ticket_code`, `qr_payload`, `is_valid` (activated only after verification), and `checked_in_at`.
11. **`faq`**: Admin-editable FAQ items.
12. **`site_settings`**: Key-value JSONB configuration (`pricing_rules`, `contact_info`).

## Security & RLS Model

- **Public read-only**: `events` (active), `event_categories`, `faq` (published), and `site_settings`.
- **Zero public reads**: `registrations`, `registration_categories`, `teams`, `team_members`, `payments`, `tickets`, `profiles`, `admin_users` are locked down via RLS so `anon` cannot enumerate participants.
- **Server-side operations**: Next.js API routes use the server-only `SUPABASE_SERVICE_ROLE_KEY` for validated registration creation, Razorpay webhook/signature verification, and single-ticket lookup by `registration_code` + `email`.
- **Admin dashboard**: Authenticated via Supabase Auth + verified against `admin_users` both in RLS policies and server-side route guards.
