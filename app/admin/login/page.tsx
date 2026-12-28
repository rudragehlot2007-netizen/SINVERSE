'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, Loader2, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { BrandLogo } from '@/components/BrandLogo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authErr) {
        setError(authErr.message);
        setLoading(false);
        return;
      }

      // Verify admin role via server endpoint
      const checkRes = await fetch('/api/admin/overview');
      if (!checkRes.ok) {
        await supabase.auth.signOut();
        setError(
          'This account is not authorized in admin_users. Public admin registration is disabled.'
        );
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Authentication failed. Check your connection and Supabase setup.');
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#030504] px-4 py-12">
      <div className="mb-8">
        <Link href="/">
          <BrandLogo />
        </Link>
      </div>

      <div className="glass-panel w-full max-w-md rounded-2xl p-8">
        <div className="flex items-center gap-2 text-[#39FF14]">
          <Lock className="h-5 w-5" />
          <span className="font-tech text-xs font-bold tracking-[0.24em] uppercase">
            Restricted Command Access
          </span>
        </div>
        <h1 className="font-display mt-3 text-2xl font-extrabold tracking-[0.08em] text-[#F5F5F5] uppercase">
          Admin Sign In
        </h1>
        <p className="mt-2 text-xs text-[#89918C]">
          Authorized SINVERSE DOOMSDAY administrators only.
        </p>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-xs text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#00FF88]">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
            />
          </div>
          <div>
            <label className="font-tech mb-1 block text-xs font-bold uppercase text-[#00FF88]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="font-display flex w-full items-center justify-center gap-2 rounded-lg bg-[#39FF14] px-5 py-3 text-xs font-extrabold tracking-[0.18em] text-[#030504] uppercase hover:bg-[#00FF88] disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Authenticate
          </button>
        </form>

        <div className="mt-6 border-t border-[#252A27] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-tech text-xs font-semibold tracking-[0.16em] text-[#89918C] uppercase hover:text-[#39FF14]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Public Site
          </Link>
        </div>
      </div>
    </main>
  );
}
