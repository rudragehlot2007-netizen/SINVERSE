import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();

  const [
    eventRes,
    categoriesRes,
    registrationsRes,
    paymentsRes,
    faqsRes,
    settingsRes,
  ] = await Promise.all([
    supabase.from('events').select('*').eq('is_active', true).limit(1).maybeSingle(),
    supabase
      .from('event_categories')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('registrations')
      .select(
        `
        *,
        registration_categories (
          category_id,
          participation_type,
          category_details,
          event_categories ( slug, name )
        ),
        tickets ( ticket_code, is_valid )
      `
      )
      .order('created_at', { ascending: false }),
    supabase
      .from('payments')
      .select(
        `
        *,
        registrations ( registration_code, full_name, email )
      `
      )
      .order('created_at', { ascending: false }),
    supabase.from('faq').select('*').order('sort_order', { ascending: true }),
    supabase.from('site_settings').select('*'),
  ]);

  const registrations = registrationsRes.data ?? [];
  const payments = paymentsRes.data ?? [];

  const categoryCounts: Record<string, number> = {};
  for (const reg of registrations) {
    const rcs = Array.isArray(reg.registration_categories)
      ? reg.registration_categories
      : [];
    for (const rc of rcs) {
      const cat = Array.isArray(rc.event_categories)
        ? rc.event_categories[0]
        : rc.event_categories;
      const name = cat?.name ?? 'Unknown';
      categoryCounts[name] = (categoryCounts[name] || 0) + 1;
    }
  }

  const successfulPayments = registrations.filter(
    (r) => r.payment_status === 'successful'
  ).length;
  const pendingPayments = registrations.filter(
    (r) => r.payment_status === 'pending'
  ).length;

  return NextResponse.json({
    admin,
    stats: {
      totalRegistrations: registrations.length,
      successfulPayments,
      pendingPayments,
      categoryCounts,
    },
    event: eventRes.data ?? null,
    categories: categoriesRes.data ?? [],
    registrations,
    payments,
    faqs: faqsRes.data ?? [],
    settings: settingsRes.data ?? [],
  });
}
