import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/server';

function escapeCsv(val: unknown): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('registrations')
    .select(
      `
      registration_code,
      full_name,
      email,
      phone,
      college_name,
      city,
      status,
      payment_status,
      total_amount,
      created_at,
      registration_categories (
        event_categories ( name )
      )
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: 'Failed to export CSV.' }, { status: 500 });
  }

  const headers = [
    'Registration ID',
    'Full Name',
    'Email',
    'Phone',
    'College/Institution',
    'City',
    'Categories',
    'Status',
    'Payment Status',
    'Total Amount (INR)',
    'Created At',
  ];

  const rows = (data ?? []).map((row) => {
    const rcs = Array.isArray(row.registration_categories)
      ? row.registration_categories
      : [];
    const catNames = rcs
      .map((rc: Record<string, unknown>) => {
        const cat = Array.isArray(rc.event_categories)
          ? rc.event_categories[0]
          : (rc.event_categories as Record<string, unknown> | null);
        return cat?.name ?? '';
      })
      .filter(Boolean)
      .join(' | ');

    return [
      row.registration_code,
      row.full_name,
      row.email,
      row.phone,
      row.college_name,
      row.city,
      catNames,
      row.status,
      row.payment_status,
      row.total_amount,
      row.created_at,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="sinverse-doomsday-registrations.csv"',
    },
  });
}
