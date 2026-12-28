import { createAdminClient, createServerSupabase } from '@/lib/supabase/server';

export interface VerifiedAdmin {
  userId: string;
  email: string;
  role: string;
}

export async function requireAdmin(): Promise<VerifiedAdmin | null> {
  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    const adminDb = createAdminClient();
    const { data: adminRow, error: adminErr } = await adminDb
      .from('admin_users')
      .select('user_id, email, role, is_active')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (adminErr || !adminRow) return null;

    return {
      userId: adminRow.user_id,
      email: adminRow.email,
      role: adminRow.role,
    };
  } catch {
    return null;
  }
}
