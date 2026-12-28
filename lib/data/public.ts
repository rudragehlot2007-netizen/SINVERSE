import { createClient } from '@supabase/supabase-js';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CONTACT_INFO,
  DEFAULT_EVENT,
  DEFAULT_FAQS,
  DEFAULT_PRICING_RULES,
} from '@/lib/defaults';
import type {
  ContactInfo,
  EventCategory,
  EventConfig,
  FaqItem,
  PricingRules,
} from '@/types/database';

export interface PublicSiteData {
  event: EventConfig;
  categories: EventCategory[];
  faqs: FaqItem[];
  pricingRules: PricingRules;
  contactInfo: ContactInfo;
  dbConnected: boolean;
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return {
      event: DEFAULT_EVENT,
      categories: DEFAULT_CATEGORIES,
      faqs: DEFAULT_FAQS,
      pricingRules: DEFAULT_PRICING_RULES,
      contactInfo: DEFAULT_CONTACT_INFO,
      dbConnected: false,
    };
  }

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [eventRes, categoriesRes, faqRes, settingsRes] = await Promise.all([
      supabase
        .from('events')
        .select('*')
        .eq('is_active', true)
        .limit(1)
        .maybeSingle(),
      supabase
        .from('event_categories')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('faq')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase.from('site_settings').select('setting_key, setting_value'),
    ]);

    if (eventRes.error && eventRes.error.code !== 'PGRST116') {
      return {
        event: DEFAULT_EVENT,
        categories: DEFAULT_CATEGORIES,
        faqs: DEFAULT_FAQS,
        pricingRules: DEFAULT_PRICING_RULES,
        contactInfo: DEFAULT_CONTACT_INFO,
        dbConnected: false,
      };
    }

    const event = (eventRes.data as EventConfig | null) ?? DEFAULT_EVENT;
    const categories =
      categoriesRes.data && categoriesRes.data.length > 0
        ? (categoriesRes.data as EventCategory[])
        : DEFAULT_CATEGORIES;
    const faqs =
      faqRes.data && faqRes.data.length > 0
        ? (faqRes.data as FaqItem[])
        : DEFAULT_FAQS;

    let pricingRules = DEFAULT_PRICING_RULES;
    let contactInfo = DEFAULT_CONTACT_INFO;

    if (settingsRes.data) {
      for (const row of settingsRes.data as Array<{
        setting_key: string;
        setting_value: Record<string, unknown>;
      }>) {
        if (row.setting_key === 'pricing_rules') {
          pricingRules = {
            ...DEFAULT_PRICING_RULES,
            ...(row.setting_value as Partial<PricingRules>),
          };
        } else if (row.setting_key === 'contact_info') {
          contactInfo = {
            ...DEFAULT_CONTACT_INFO,
            ...(row.setting_value as Partial<ContactInfo>),
          };
        }
      }
    }

    return {
      event,
      categories,
      faqs,
      pricingRules,
      contactInfo,
      dbConnected: Boolean(eventRes.data),
    };
  } catch {
    return {
      event: DEFAULT_EVENT,
      categories: DEFAULT_CATEGORIES,
      faqs: DEFAULT_FAQS,
      pricingRules: DEFAULT_PRICING_RULES,
      contactInfo: DEFAULT_CONTACT_INFO,
      dbConnected: false,
    };
  }
}
