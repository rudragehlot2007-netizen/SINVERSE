import type {
  ContactInfo,
  EventCategory,
  EventConfig,
  FaqItem,
  PricingRules,
} from '@/types/database';

export const DEFAULT_EVENT: EventConfig = {
  id: 'default-sinverse-doomsday',
  slug: 'sinverse-doomsday',
  name: 'SINVERSE DOOMSDAY',
  tagline: 'THE END IS JUST THE BEGINNING.',
  description:
    'SINVERSE DOOMSDAY is a futuristic gathering of technology, creativity, competition, and entertainment—uniting builders, gamers, storytellers, cosplayers, vocalists, and dancers on the edge of a new era.',
  event_day: '31 January',
  confirmed_year: 2027,
  venue: 'To Be Announced (TBA)',
  venue_confirmed: false,
  general_entry_fee: 200,
  fee_policy_note:
    'General entry fee is ₹200, subject to organizer confirmation of how it combines with individual activity fees.',
  registration_open: true,
  is_active: true,
};

export const DEFAULT_CATEGORIES: EventCategory[] = [
  {
    id: 'cat-general-entry',
    event_id: 'default-sinverse-doomsday',
    slug: 'general-public-entry',
    name: 'General Public Entry',
    theme: 'Enter the Sinverse Doomsday arena.',
    description: 'General public entry pass for full access to SINVERSE DOOMSDAY.',
    timing_label: 'Full Event Access',
    start_time: null,
    end_time: null,
    fee_amount: 200,
    fee_label: '₹200',
    is_team_event: false,
    min_team_size: 1,
    max_team_size: 1,
    registration_enabled: true,
    sort_order: 1,
  },
  {
    id: 'cat-esports',
    event_id: 'default-sinverse-doomsday',
    slug: 'esports-participation',
    name: 'Esports Participation',
    theme: 'Only the strongest survive.',
    description:
      'High-stakes competitive gaming brackets where tactical precision decides the last squad standing.',
    timing_label: '1:30 PM – 5:00 PM',
    start_time: '1:30 PM',
    end_time: '5:00 PM',
    fee_amount: 100,
    fee_label: '₹100',
    is_team_event: true,
    min_team_size: 1,
    max_team_size: 5,
    registration_enabled: true,
    sort_order: 2,
  },
  {
    id: 'cat-comic-con-booth',
    event_id: 'default-sinverse-doomsday',
    slug: 'comic-con-company-booth',
    name: 'Comic-Con Company Booth',
    theme: 'Showcase your brand in the Sinverse.',
    description: 'Dedicated Comic-Con exhibition booth space (₹10,000 per company).',
    timing_label: 'Full Event Exhibition',
    start_time: null,
    end_time: null,
    fee_amount: 10000,
    fee_label: '₹10,000 / Company',
    is_team_event: true,
    min_team_size: 1,
    max_team_size: 6,
    registration_enabled: true,
    sort_order: 3,
  },
  {
    id: 'cat-stalls',
    event_id: 'default-sinverse-doomsday',
    slug: 'stalls',
    name: 'Stalls (Foods, Accessories & Others)',
    theme: 'Fuel and gear up the last generation.',
    description:
      'Commercial stall space for food, accessories, merchandise, and more (₹10,000 per stall).',
    timing_label: 'Full Event Exhibition',
    start_time: null,
    end_time: null,
    fee_amount: 10000,
    fee_label: '₹10,000 / Stall',
    is_team_event: true,
    min_team_size: 1,
    max_team_size: 6,
    registration_enabled: true,
    sort_order: 4,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is SINVERSE DOOMSDAY?',
    answer:
      'SINVERSE DOOMSDAY is a futuristic gathering of technology, creativity, competition, and entertainment—bringing together Hackathon, Esports, Comic-Con, Cosplay, Singing, and Dancing.',
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'faq-2',
    question: 'When is the event?',
    answer: 'SINVERSE DOOMSDAY is scheduled for 31 January 2027.',
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'faq-3',
    question: 'Where will the event take place?',
    answer:
      'The venue is currently To Be Announced (TBA) and will be updated here as soon as it is finalized.',
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'faq-4',
    question: 'How can I register?',
    answer:
      'Use the multi-step registration form in the Register section on this website. After submitting, you will receive a unique Registration ID and QR ticket status.',
    sort_order: 4,
    is_published: true,
  },
  {
    id: 'faq-5',
    question: 'Is the hackathon free?',
    answer:
      'Yes. The Hackathon activity fee is FREE (₹0). Note that the ₹200 general entry fee policy and how it combines with activity fees is subject to organizer confirmation.',
    sort_order: 5,
    is_published: true,
  },
  {
    id: 'faq-6',
    question: 'What is the esports registration fee?',
    answer:
      'The Esports activity fee is ₹100. Any combination with the ₹200 general entry fee will be clearly shown once finalized by the organizers.',
    sort_order: 6,
    is_published: true,
  },
  {
    id: 'faq-7',
    question: 'Can I participate in multiple events?',
    answer:
      'Yes, you can select multiple event categories during registration, subject to schedule compatibility and organizer participation rules.',
    sort_order: 7,
    is_published: true,
  },
  {
    id: 'faq-8',
    question: 'Will the venue be announced later?',
    answer:
      'Yes. Once confirmed by the organizers, the venue will be updated across the website and on your registration ticket.',
    sort_order: 8,
    is_published: true,
  },
  {
    id: 'faq-9',
    question: 'How will I receive my registration confirmation?',
    answer:
      'Upon submission, you are directed to your confirmation page with a unique Registration ID, QR code ticket, and PDF download. Paid tickets are activated only after server-side payment verification.',
    sort_order: 9,
    is_published: true,
  },
];

export const DEFAULT_PRICING_RULES: PricingRules = {
  general_entry_fee: 200,
  combine_general_with_activity: false,
  require_general_entry_for_free_events: false,
  currency: 'INR',
  payment_gateway_active: false,
};

export const DEFAULT_CONTACT_INFO: ContactInfo = {
  organizer_name: 'SIN Education & Technology Pvt Ltd',
  email: 'ceo@sintechnologies.in',
  phone: '9462052813 / 9509170980',
  instagram: '@sinverse.official / @sin.edutech',
  other_socials: [
    { label: 'Instagram · @sinverse.official', url: 'https://www.instagram.com/sinverse.official/' },
    { label: 'Instagram · @sin.edutech', url: 'https://www.instagram.com/sin.edutech/' },
  ],
};
