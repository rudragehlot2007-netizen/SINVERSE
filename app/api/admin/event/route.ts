import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { createAdminClient } from '@/lib/supabase/server';

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      type: 'event' | 'category' | 'setting' | 'faq';
      id?: string;
      key?: string;
      payload: Record<string, unknown>;
    };

    const supabase = createAdminClient();

    if (body.type === 'event' && body.id) {
      const { error } = await supabase
        .from('events')
        .update(body.payload)
        .eq('id', body.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    if (body.type === 'category' && body.id) {
      const { error } = await supabase
        .from('event_categories')
        .update(body.payload)
        .eq('id', body.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    if (body.type === 'setting' && body.key) {
      const { error } = await supabase
        .from('site_settings')
        .upsert(
          {
            setting_key: body.key,
            setting_value: body.payload,
          },
          { onConflict: 'setting_key' }
        );
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    if (body.type === 'faq' && body.id) {
      const { error } = await supabase
        .from('faq')
        .update(body.payload)
        .eq('id', body.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Invalid update target.' }, { status: 400 });
  } catch (err) {
    console.error('Admin config update error:', err);
    return NextResponse.json({ error: 'Failed to update configuration.' }, { status: 500 });
  }
}
