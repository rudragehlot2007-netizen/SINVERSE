-- ============================================================================
-- SINVERSE DOOMSDAY — Seed Data (Configurable Event, Categories, FAQ, Settings)
-- ============================================================================

INSERT INTO public.events (
  slug,
  name,
  tagline,
  description,
  event_day,
  confirmed_year,
  venue,
  venue_confirmed,
  general_entry_fee,
  fee_policy_note,
  registration_open,
  is_active
)
VALUES (
  'sinverse-doomsday',
  'SINVERSE DOOMSDAY',
  'THE END IS JUST THE BEGINNING.',
  'SINVERSE DOOMSDAY is a futuristic gathering of technology, creativity, competition, and entertainment—uniting builders, gamers, storytellers, cosplayers, vocalists, and dancers on the edge of a new era.',
  '31 January',
  2027,
  'To Be Announced (TBA)',
  FALSE,
  200,
  'General entry fee is ₹200, subject to confirmation of how it combines with individual activity fees.',
  TRUE,
  TRUE
)
ON CONFLICT (slug) DO NOTHING;

WITH evt AS (
  SELECT id FROM public.events WHERE slug = 'sinverse-doomsday' LIMIT 1
)
INSERT INTO public.event_categories (
  event_id,
  slug,
  name,
  theme,
  description,
  timing_label,
  start_time,
  end_time,
  fee_amount,
  fee_label,
  is_team_event,
  min_team_size,
  max_team_size,
  registration_enabled,
  sort_order
)
SELECT
  evt.id,
  v.slug,
  v.name,
  v.theme,
  v.description,
  v.timing_label,
  v.start_time,
  v.end_time,
  v.fee_amount,
  v.fee_label,
  v.is_team_event,
  v.min_team_size,
  v.max_team_size,
  TRUE,
  v.sort_order
FROM evt
CROSS JOIN (
  VALUES
    (
      'general-public-entry',
      'General Public Entry',
      'Enter the Sinverse Doomsday arena.',
      'General public entry pass for full access to SINVERSE DOOMSDAY.',
      'Full Event Access',
      NULL,
      NULL,
      200,
      '₹200',
      FALSE,
      1,
      1,
      1
    ),
    (
      'esports-participation',
      'Esports Participation',
      'Only the strongest survive.',
      'High-stakes competitive gaming brackets where tactical precision decides the last squad standing.',
      '1:30 PM – 5:00 PM',
      '1:30 PM',
      '5:00 PM',
      100,
      '₹100',
      TRUE,
      1,
      5,
      2
    ),
    (
      'comic-con-company-booth',
      'Comic-Con Company Booth',
      'Showcase your brand in the Sinverse.',
      'Dedicated Comic-Con exhibition booth space (₹10,000 per company).',
      'Full Event Exhibition',
      NULL,
      NULL,
      10000,
      '₹10,000 / Company',
      TRUE,
      1,
      6,
      3
    ),
    (
      'stalls',
      'Stalls (Foods, Accessories & Others)',
      'Fuel and gear up the last generation.',
      'Commercial stall space for food, accessories, merchandise, and more (₹10,000 per stall).',
      'Full Event Exhibition',
      NULL,
      NULL,
      10000,
      '₹10,000 / Stall',
      TRUE,
      1,
      6,
      4
    )
) AS v(
  slug,
  name,
  theme,
  description,
  timing_label,
  start_time,
  end_time,
  fee_amount,
  fee_label,
  is_team_event,
  min_team_size,
  max_team_size,
  sort_order
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.faq (question, answer, sort_order, is_published)
VALUES
  ('What is SINVERSE DOOMSDAY?', 'SINVERSE DOOMSDAY is a futuristic gathering of technology, creativity, competition, and entertainment—bringing together Hackathon, Esports, Comic-Con, Cosplay, Singing, and Dancing.', 1, TRUE),
  ('When is the event?', 'SINVERSE DOOMSDAY is scheduled for 31 January 2027.', 2, TRUE),
  ('Where will the event take place?', 'The venue is currently To Be Announced (TBA) and will be updated here as soon as it is finalized.', 3, TRUE),
  ('How can I register?', 'Use the multi-step registration form in the Register section on this website. After submitting, you will receive a unique Registration ID and QR ticket status.', 4, TRUE),
  ('Is the hackathon free?', 'Yes. The Hackathon activity fee is FREE (₹0). Note that the ₹200 general entry fee policy and how it combines with activity fees is subject to organizer confirmation.', 5, TRUE),
  ('What is the esports registration fee?', 'The Esports activity fee is ₹100. Any combination with the ₹200 general entry fee will be clearly shown once finalized by the organizers.', 6, TRUE),
  ('Can I participate in multiple events?', 'Yes, you can select multiple event categories during registration, subject to schedule compatibility and organizer participation rules.', 7, TRUE),
  ('Will the venue be announced later?', 'Yes. Once confirmed by the organizers, the venue will be updated across the website and on your registration ticket.', 8, TRUE),
  ('How will I receive my registration confirmation?', 'Upon submission, you are directed to your confirmation page with a unique Registration ID, QR code ticket, and PDF download. Paid tickets are activated only after server-side payment verification.', 9, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO public.site_settings (setting_key, setting_value, description)
VALUES
  (
    'pricing_rules',
    '{"general_entry_fee": 200, "combine_general_with_activity": false, "require_general_entry_for_free_events": false, "currency": "INR", "payment_gateway_active": false}'::jsonb,
    'Configurable fee combination and payment gateway activation rules'
  ),
  (
    'contact_info',
    '{"organizer_name": "SIN Education & Technology Pvt Ltd", "email": "ceo@sintechnologies.in", "phone": "9462052813 / 9509170980", "instagram": "@sinverse.official / @sin.edutech", "other_socials": [{"label": "Instagram · @sinverse.official", "url": "https://www.instagram.com/sinverse.official/"}, {"label": "Instagram · @sin.edutech", "url": "https://www.instagram.com/sin.edutech/"}]}'::jsonb,
    'Configurable organizer contact and official social links'
  )
ON CONFLICT (setting_key) DO NOTHING;
