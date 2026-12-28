import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/server';

const ALLOWED_STATUSES = ['pending', 'confirmed', 'cancelled', 'waitlisted'] as const;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const { status } = (await request.json()) as { status?: string };

  if (!status || !ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
    return NextResponse.json({ error: 'Invalid registration status.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('registrations')
    .update({ status })
    .eq('id', id)
    .select('id, status')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Failed to update registration.' }, { status: 500 });
  }

  return NextResponse.json({ updated: data });
}
