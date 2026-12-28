import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/server';
import { RegistrationSubmissionSchema } from '@/lib/validation/registration';
import { calculateRegistrationFees } from '@/lib/pricing';
import { DEFAULT_PRICING_RULES } from '@/lib/defaults';
import type { EventCategory, EventConfig, PricingRules } from '@/types/database';

function generateCode(prefix: string): string {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${token}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = RegistrationSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const supabase = createAdminClient();

    // 1. Load authoritative event, categories, and pricing rules
    const { data: eventData, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    if (eventError || !eventData) {
      return NextResponse.json(
        {
          error:
            'Event database is not initialized yet. Please run the Supabase SQL migrations in supabase/migrations/.',
        },
        { status: 503 }
      );
    }

    const event = eventData as EventConfig;
    if (!event.registration_open) {
      return NextResponse.json(
        { error: 'Registration is currently closed by the organizers.' },
        { status: 403 }
      );
    }

    const { data: categoryRows, error: catError } = await supabase
      .from('event_categories')
      .select('*')
      .eq('event_id', event.id)
      .in('slug', input.selectedCategorySlugs);

    if (catError || !categoryRows || categoryRows.length === 0) {
      return NextResponse.json(
        { error: 'Invalid event categories selected.' },
        { status: 400 }
      );
    }

    const selectedCategories = categoryRows as EventCategory[];
    if (selectedCategories.length !== input.selectedCategorySlugs.length) {
      return NextResponse.json(
        { error: 'One or more selected categories do not exist.' },
        { status: 400 }
      );
    }

    const disabledCats = selectedCategories.filter((c) => !c.registration_enabled);
    if (disabledCats.length > 0) {
      return NextResponse.json(
        {
          error: `Registration is currently disabled for: ${disabledCats
            .map((c) => c.name)
            .join(', ')}`,
        },
        { status: 403 }
      );
    }

    // 2. Check duplicate active registration by email
    const normalizedEmail = input.email.trim().toLowerCase();
    const { data: existingReg } = await supabase
      .from('registrations')
      .select('id, registration_code')
      .eq('event_id', event.id)
      .ilike('email', normalizedEmail)
      .neq('status', 'cancelled')
      .limit(1)
      .maybeSingle();

    if (existingReg) {
      return NextResponse.json(
        {
          error: `An active registration already exists for ${normalizedEmail} (ID: ${existingReg.registration_code}). Use Ticket Lookup to view it.`,
          existingCode: existingReg.registration_code,
        },
        { status: 409 }
      );
    }

    // 3. Load pricing rules & compute authoritative server-side totals
    const { data: pricingSetting } = await supabase
      .from('site_settings')
      .select('setting_value')
      .eq('setting_key', 'pricing_rules')
      .maybeSingle();

    const pricingRules: PricingRules = {
      ...DEFAULT_PRICING_RULES,
      ...((pricingSetting?.setting_value as Partial<PricingRules> | undefined) ?? {}),
    };

    const fees = calculateRegistrationFees(selectedCategories, pricingRules);
    const isCompletelyFree = fees.totalAmount === 0 && !fees.hasUnconfirmedFees;

    const registrationCode = generateCode('SIN-DD');
    const ticketCode = generateCode('TKT');

    const initialStatus = isCompletelyFree ? 'confirmed' : 'pending';
    const initialPaymentStatus = isCompletelyFree ? 'not_required' : 'pending';

    // 4. Insert registration
    const { data: regRow, error: regError } = await supabase
      .from('registrations')
      .insert({
        registration_code: registrationCode,
        event_id: event.id,
        full_name: input.fullName,
        email: normalizedEmail,
        phone: input.phone,
        college_name: input.collegeName,
        city: input.city,
        age: input.age ?? null,
        consent_accepted: input.consentAccepted,
        status: initialStatus,
        payment_status: initialPaymentStatus,
        calculated_general_fee: fees.generalEntryFee,
        calculated_activity_fee: fees.activityFee,
        total_amount: fees.totalAmount,
        currency: pricingRules.currency || 'INR',
        metadata: {
          has_unconfirmed_fees: fees.hasUnconfirmedFees,
          unconfirmed_categories: fees.unconfirmedCategories,
        },
      })
      .select('*')
      .single();

    if (regError || !regRow) {
      return NextResponse.json(
        { error: 'Failed to create registration record.' },
        { status: 500 }
      );
    }

    // 5. Insert registration_categories
    const regCategoryInserts = selectedCategories.map((cat) => {
      const details =
        (input.categoryDetails as Record<string, Record<string, unknown> | undefined>)[
          cat.slug
        ] ?? {};
      const participationType =
        typeof details.participationType === 'string' ? details.participationType : null;

      return {
        registration_id: regRow.id,
        category_id: cat.id,
        fee_snapshot: cat.fee_amount,
        participation_type: participationType,
        category_details: details,
      };
    });

    await supabase.from('registration_categories').insert(regCategoryInserts);

    // 6. Insert team & team_members for Esports if provided
    for (const cat of selectedCategories) {
      if (
        cat.slug === 'esports-participation' &&
        input.categoryDetails['esports-participation']
      ) {
        const es = input.categoryDetails['esports-participation'];
        const { data: teamRow } = await supabase
          .from('teams')
          .insert({
            registration_id: regRow.id,
            category_id: cat.id,
            team_name: es.playerOrTeamName,
            leader_name: input.fullName,
            leader_email: normalizedEmail,
            leader_phone: input.phone,
            member_count: Math.max(1, es.members.length || 1),
          })
          .select('id')
          .single();

        if (teamRow && es.members.length > 0) {
          await supabase.from('team_members').insert(
            es.members.map((m) => ({
              team_id: teamRow.id,
              full_name: m.fullName,
              email: m.email || null,
              phone: m.phone || null,
              role: m.role || 'player',
            }))
          );
        }
      }
    }

    // 7. Create pending payment row if amount > 0 or unconfirmed fees
    if (!isCompletelyFree) {
      await supabase.from('payments').insert({
        registration_id: regRow.id,
        provider: pricingRules.payment_gateway_active ? 'razorpay' : 'razorpay_pending',
        amount: fees.totalAmount,
        currency: pricingRules.currency || 'INR',
        status: 'pending',
        raw_payload: {
          note: pricingRules.payment_gateway_active
            ? 'Awaiting Razorpay checkout completion'
            : 'Payment gateway awaiting merchant credentials',
        },
      });
    }

    // 8. Create ticket row (is_valid = true ONLY when free & confirmed; false until payment verified)
    const qrPayload = JSON.stringify({
      event: event.slug,
      registration_code: registrationCode,
      ticket_code: ticketCode,
      name: input.fullName,
      categories: selectedCategories.map((c) => c.slug),
    });

    await supabase.from('tickets').insert({
      registration_id: regRow.id,
      ticket_code: ticketCode,
      qr_payload: qrPayload,
      is_valid: isCompletelyFree,
    });

    return NextResponse.json(
      {
        registration_code: registrationCode,
        ticket_code: ticketCode,
        status: initialStatus,
        payment_status: initialPaymentStatus,
        total_amount: fees.totalAmount,
        payment_gateway_active: pricingRules.payment_gateway_active,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Registration error:', err);
    return NextResponse.json(
      { error: 'Internal server error while processing registration.' },
      { status: 500 }
    );
  }
}
