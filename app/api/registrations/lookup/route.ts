import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code')?.trim().toUpperCase();
    const email = searchParams.get('email')?.trim().toLowerCase();

    if (!code || !email) {
      return NextResponse.json(
        { error: 'Both registration code and email are required.' },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    const { data: reg, error } = await supabase
      .from('registrations')
      .select(
        `
        id,
        registration_code,
        full_name,
        email,
        college_name,
        city,
        status,
        payment_status,
        total_amount,
        created_at,
        events (
          event_day,
          confirmed_year,
          venue,
          venue_confirmed
        ),
        tickets (
          ticket_code,
          qr_payload,
          is_valid
        ),
        registration_categories (
          participation_type,
          event_categories (
            slug,
            name,
            timing_label,
            fee_label
          )
        )
      `
      )
      .eq('registration_code', code)
      .ilike('email', email)
      .maybeSingle();

    if (error || !reg) {
      return NextResponse.json(
        { error: 'No matching registration found for that ID and email.' },
        { status: 404 }
      );
    }

    const evt = Array.isArray(reg.events) ? reg.events[0] : reg.events;
    const tkt = Array.isArray(reg.tickets) ? reg.tickets[0] : reg.tickets;
    const regCats = Array.isArray(reg.registration_categories)
      ? reg.registration_categories
      : [];

    const eventDate = evt
      ? `${evt.event_day}${evt.confirmed_year ? ` ${evt.confirmed_year}` : ' (Year TBA)'}`
      : '31 January (Year TBA)';

    const venue = evt
      ? evt.venue_confirmed
        ? evt.venue
        : 'To Be Announced (TBA)'
      : 'To Be Announced (TBA)';

    return NextResponse.json({
      registration_code: reg.registration_code,
      full_name: reg.full_name,
      email: reg.email,
      college_name: reg.college_name,
      city: reg.city,
      status: reg.status,
      payment_status: reg.payment_status,
      total_amount: reg.total_amount,
      event_date: eventDate,
      venue,
      ticket_code: tkt?.ticket_code ?? reg.registration_code,
      qr_payload:
        tkt?.qr_payload ??
        JSON.stringify({
          registration_code: reg.registration_code,
          name: reg.full_name,
        }),
      is_valid: Boolean(tkt?.is_valid),
      created_at: reg.created_at,
      categories: regCats.map((rc: Record<string, unknown>) => {
        const cat = Array.isArray(rc.event_categories)
          ? rc.event_categories[0]
          : (rc.event_categories as Record<string, unknown> | null);
        return {
          slug: String(cat?.slug ?? ''),
          name: String(cat?.name ?? ''),
          timing_label: String(cat?.timing_label ?? 'TBA'),
          fee_label: String(cat?.fee_label ?? 'To Be Confirmed'),
          participation_type:
            typeof rc.participation_type === 'string' ? rc.participation_type : null,
        };
      }),
    });
  } catch (err) {
    console.error('Lookup error:', err);
    return NextResponse.json(
      { error: 'Unable to retrieve registration details.' },
      { status: 500 }
    );
  }
}
