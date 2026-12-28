'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { BrandLogo } from '@/components/BrandLogo';
import type { EventCategory, EventConfig } from '@/types/database';

interface AdminOverviewData {
  admin: { email: string; role: string };
  stats: {
    totalRegistrations: number;
    successfulPayments: number;
    pendingPayments: number;
    categoryCounts: Record<string, number>;
  };
  event: EventConfig | null;
  categories: EventCategory[];
  registrations: Array<{
    id: string;
    registration_code: string;
    full_name: string;
    email: string;
    phone: string;
    college_name: string;
    city: string;
    status: string;
    payment_status: string;
    total_amount: number;
    created_at: string;
    registration_categories?: Array<{
      event_categories?: { slug: string; name: string } | Array<{ slug: string; name: string }>;
    }>;
  }>;
  payments: Array<{
    id: string;
    provider: string;
    provider_order_id: string | null;
    provider_payment_id: string | null;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
    registrations?: { registration_code: string; full_name: string; email: string } | null;
  }>;
}

type TabKey = 'overview' | 'registrations' | 'events' | 'payments';

export function AdminDashboardClient() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingMsg, setSavingMsg] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Event edit state
  const [venueDraft, setVenueDraft] = useState('');
  const [venueConfirmedDraft, setVenueConfirmedDraft] = useState(false);
  const [yearDraft, setYearDraft] = useState('');
  const [regOpenDraft, setRegOpenDraft] = useState(true);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = (await res.json()) as AdminOverviewData;
      setData(json);
      if (json.event) {
        setVenueDraft(json.event.venue);
        setVenueConfirmedDraft(json.event.venue_confirmed);
        setYearDraft(json.event.confirmed_year ? String(json.event.confirmed_year) : '');
        setRegOpenDraft(json.event.registration_open);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  const handleUpdateRegStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/registrations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await loadOverview();
  };

  const handleSaveEventConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.event) return;
    setSavingMsg('Saving event settings...');
    await fetch('/api/admin/event', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'event',
        id: data.event.id,
        payload: {
          venue: venueDraft,
          venue_confirmed: venueConfirmedDraft,
          confirmed_year: yearDraft.trim() ? Number(yearDraft) : null,
          registration_open: regOpenDraft,
        },
      }),
    });
    setSavingMsg('Event settings updated.');
    await loadOverview();
  };

  const handleToggleCategory = async (cat: EventCategory) => {
    await fetch('/api/admin/event', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'category',
        id: cat.id,
        payload: { registration_enabled: !cat.registration_enabled },
      }),
    });
    await loadOverview();
  };

  const filteredRegistrations = useMemo(() => {
    if (!data) return [];
    return data.registrations.filter((r) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.full_name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.registration_code.toLowerCase().includes(q) ||
        r.college_name.toLowerCase().includes(q);

      const matchesPayment =
        paymentFilter === 'all' || r.payment_status === paymentFilter;

      const catNames = (r.registration_categories ?? []).map((rc) => {
        const c = Array.isArray(rc.event_categories)
          ? rc.event_categories[0]
          : rc.event_categories;
        return c?.slug ?? '';
      });
      const matchesCat =
        categoryFilter === 'all' || catNames.includes(categoryFilter);

      return matchesQuery && matchesPayment && matchesCat;
    });
  }, [data, searchQuery, paymentFilter, categoryFilter]);

  if (loading && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#030504] text-[#39FF14]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        <span className="font-tech text-sm tracking-[0.2em] uppercase">
          Loading Admin Command...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030504] text-[#F5F5F5]">
      <header className="border-b border-[#39FF14]/20 bg-[#080D0A]/90 px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <BrandLogo />
            </Link>
            <span className="rounded border border-[#39FF14]/40 bg-[#0A1710] px-2.5 py-1 font-tech text-xs font-bold tracking-[0.2em] text-[#39FF14] uppercase">
              Admin Command
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#89918C] sm:inline">
              {data?.admin.email} ({data?.admin.role})
            </span>
            <button
              type="button"
              onClick={loadOverview}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#252A27] bg-[#030504] px-3 py-2 text-xs text-[#F5F5F5] hover:border-[#39FF14]/40"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#39FF14]" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-950/20 px-3 py-2 text-xs text-red-200 hover:bg-red-950/40"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        {/* Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              { id: 'overview', label: 'Overview', icon: CheckCircle2 },
              { id: 'registrations', label: 'Registrations', icon: Users },
              { id: 'events', label: 'Events & Settings', icon: Settings },
              { id: 'payments', label: 'Payments', icon: CreditCard },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 font-tech text-xs font-bold tracking-[0.18em] uppercase transition-all ${
                  tab === t.id
                    ? 'border-[#39FF14] bg-[#39FF14] text-[#030504]'
                    : 'border-[#252A27] bg-[#080D0A] text-[#89918C] hover:text-[#F5F5F5]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && data && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="glass-panel rounded-xl p-6">
                <div className="font-tech text-xs tracking-[0.2em] text-[#89918C] uppercase">
                  Total Registrations
                </div>
                <div className="font-display mt-2 text-4xl font-black text-[#39FF14]">
                  {data.stats.totalRegistrations}
                </div>
              </div>
              <div className="glass-panel rounded-xl p-6">
                <div className="font-tech text-xs tracking-[0.2em] text-[#89918C] uppercase">
                  Successful Payments
                </div>
                <div className="font-display mt-2 text-4xl font-black text-[#00FF88]">
                  {data.stats.successfulPayments}
                </div>
              </div>
              <div className="glass-panel rounded-xl p-6">
                <div className="font-tech text-xs tracking-[0.2em] text-[#89918C] uppercase">
                  Pending Payments
                </div>
                <div className="font-display mt-2 text-4xl font-black text-amber-400">
                  {data.stats.pendingPayments}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-6">
              <h2 className="font-display text-sm font-bold tracking-[0.14em] text-[#00FF88] uppercase">
                Registrations by Category
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {data.categories.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-[#252A27] bg-[#030504] p-4"
                  >
                    <div className="font-tech text-xs uppercase text-[#89918C]">
                      {c.name}
                    </div>
                    <div className="font-display mt-1 text-2xl font-bold text-[#F5F5F5]">
                      {data.stats.categoryCounts[c.name] ?? 0}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REGISTRATIONS TAB */}
        {tab === 'registrations' && data && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[240px] flex-1">
                  <Search className="absolute top-3 left-3 h-4 w-4 text-[#89918C]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, ID, or college..."
                    className="w-full rounded-lg border border-[#252A27] bg-[#080D0A] py-2.5 pr-4 pl-9 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-[#252A27] bg-[#080D0A] px-3 py-2.5 text-xs text-[#F5F5F5]"
                >
                  <option value="all">All Categories</option>
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="rounded-lg border border-[#252A27] bg-[#080D0A] px-3 py-2.5 text-xs text-[#F5F5F5]"
                >
                  <option value="all">All Payment Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="successful">Successful</option>
                  <option value="not_required">Not Required (Free)</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>

              <a
                href="/api/admin/export"
                className="inline-flex items-center gap-2 rounded-lg border border-[#39FF14]/60 bg-[#0A1710] px-4 py-2.5 font-tech text-xs font-bold tracking-[0.16em] text-[#39FF14] uppercase hover:bg-[#39FF14] hover:text-[#030504]"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </a>
            </div>

            <div className="glass-panel overflow-x-auto rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#252A27] bg-[#030504] font-tech tracking-[0.16em] text-[#89918C] uppercase">
                  <tr>
                    <th className="px-4 py-3">Reg ID</th>
                    <th className="px-4 py-3">Participant</th>
                    <th className="px-4 py-3">Categories</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252A27]">
                  {filteredRegistrations.map((reg) => {
                    const cats = (reg.registration_categories ?? [])
                      .map((rc) => {
                        const c = Array.isArray(rc.event_categories)
                          ? rc.event_categories[0]
                          : rc.event_categories;
                        return c?.name;
                      })
                      .filter(Boolean)
                      .join(', ');

                    return (
                      <tr key={reg.id} className="hover:bg-[#0A1710]/40">
                        <td className="px-4 py-3 font-display font-bold text-[#39FF14]">
                          {reg.registration_code}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#F5F5F5]">
                            {reg.full_name}
                          </div>
                          <div className="text-[#89918C]">
                            {reg.email} · {reg.phone}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#F5F5F5]">{cats}</td>
                        <td className="px-4 py-3 font-bold text-[#00FF88]">
                          ₹{reg.total_amount}
                        </td>
                        <td className="px-4 py-3 uppercase text-[#89918C]">
                          {reg.payment_status}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={reg.status}
                            onChange={(e) =>
                              handleUpdateRegStatus(reg.id, e.target.value)
                            }
                            className="rounded border border-[#252A27] bg-[#030504] px-2 py-1 text-xs text-[#F5F5F5]"
                          >
                            <option value="pending">pending</option>
                            <option value="confirmed">confirmed</option>
                            <option value="waitlisted">waitlisted</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* EVENTS & SETTINGS TAB */}
        {tab === 'events' && data && (
          <div className="grid gap-8 lg:grid-cols-2">
            <form
              onSubmit={handleSaveEventConfig}
              className="glass-panel space-y-4 rounded-xl p-6"
            >
              <h2 className="font-display text-sm font-bold tracking-[0.14em] text-[#39FF14] uppercase">
                Event Configuration
              </h2>
              {savingMsg && <p className="text-xs text-[#00FF88]">{savingMsg}</p>}
              <div>
                <label className="font-tech mb-1 block text-xs uppercase text-[#89918C]">
                  Venue
                </label>
                <input
                  type="text"
                  value={venueDraft}
                  onChange={(e) => setVenueDraft(e.target.value)}
                  className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-3.5 py-2 text-sm text-[#F5F5F5]"
                />
              </div>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-xs text-[#F5F5F5]">
                  <input
                    type="checkbox"
                    checked={venueConfirmedDraft}
                    onChange={(e) => setVenueConfirmedDraft(e.target.checked)}
                    className="accent-[#39FF14]"
                  />
                  Venue Confirmed
                </label>
                <label className="flex items-center gap-2 text-xs text-[#F5F5F5]">
                  <input
                    type="checkbox"
                    checked={regOpenDraft}
                    onChange={(e) => setRegOpenDraft(e.target.checked)}
                    className="accent-[#39FF14]"
                  />
                  Registration Open
                </label>
              </div>
              <div>
                <label className="font-tech mb-1 block text-xs uppercase text-[#89918C]">
                  Confirmed Year (blank = TBA)
                </label>
                <input
                  type="number"
                  value={yearDraft}
                  onChange={(e) => setYearDraft(e.target.value)}
                  placeholder="2027"
                  className="w-full rounded-lg border border-[#252A27] bg-[#030504] px-3.5 py-2 text-sm text-[#F5F5F5]"
                />
              </div>
              <button
                type="submit"
                className="font-display rounded-lg bg-[#39FF14] px-5 py-2.5 text-xs font-extrabold tracking-[0.16em] text-[#030504] uppercase"
              >
                Save Event Settings
              </button>
            </form>

            <div className="glass-panel space-y-3 rounded-xl p-6">
              <h2 className="font-display text-sm font-bold tracking-[0.14em] text-[#39FF14] uppercase">
                Category Controls
              </h2>
              {data.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-lg border border-[#252A27] bg-[#030504] px-4 py-3"
                >
                  <div>
                    <div className="font-display text-xs font-bold text-[#F5F5F5] uppercase">
                      {cat.name}
                    </div>
                    <div className="text-xs text-[#89918C]">
                      {cat.timing_label} · {cat.fee_label}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className={`rounded px-3 py-1.5 font-tech text-xs font-bold uppercase ${
                      cat.registration_enabled
                        ? 'bg-[#39FF14]/20 text-[#39FF14] border border-[#39FF14]/40'
                        : 'bg-red-950/30 text-red-300 border border-red-500/30'
                    }`}
                  >
                    {cat.registration_enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAYMENTS TAB */}
        {tab === 'payments' && data && (
          <div className="glass-panel overflow-x-auto rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#252A27] bg-[#030504] font-tech tracking-[0.16em] text-[#89918C] uppercase">
                <tr>
                  <th className="px-4 py-3">Reg ID</th>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Order / Payment ID</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252A27]">
                {data.payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-display font-bold text-[#39FF14]">
                      {p.registrations?.registration_code ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-[#F5F5F5]">
                      {p.registrations?.full_name ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-[#89918C]">{p.provider}</td>
                    <td className="px-4 py-3 text-[#89918C]">
                      {p.provider_payment_id ?? p.provider_order_id ?? 'Awaiting'}
                    </td>
                    <td className="px-4 py-3 font-bold text-[#00FF88]">
                      ₹{p.amount}
                    </td>
                    <td className="px-4 py-3 uppercase text-[#F5F5F5]">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
