'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  Search,
  ShieldAlert,
} from 'lucide-react';
import type { TicketPayload } from '@/types/database';
import { BrandLogo } from '@/components/BrandLogo';

interface TicketSuccessViewProps {
  initialCode?: string;
  initialEmail?: string;
}

export function TicketSuccessView({
  initialCode = '',
  initialEmail = '',
}: TicketSuccessViewProps) {
  const [code, setCode] = useState(initialCode);
  const [email, setEmail] = useState(initialEmail);
  const [ticket, setTicket] = useState<TicketPayload | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTicket = async (lookupCode: string, lookupEmail: string) => {
    if (!lookupCode.trim() || !lookupEmail.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/registrations/lookup?code=${encodeURIComponent(
          lookupCode.trim()
        )}&email=${encodeURIComponent(lookupEmail.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Ticket not found.');
        setTicket(null);
        setQrDataUrl('');
      } else {
        setTicket(data as TicketPayload);
        const qr = await QRCode.toDataURL(data.qr_payload, {
          width: 320,
          margin: 2,
          color: {
            dark: '#030504',
            light: '#F5F5F5',
          },
        });
        setQrDataUrl(qr);
      }
    } catch {
      setError('Unable to reach verification server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode && initialEmail) {
      fetchTicket(initialCode, initialEmail);
    }
  }, [initialCode, initialEmail]);

  const handleDownloadPdf = () => {
    if (!ticket) return;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });

    doc.setFillColor(3, 5, 4);
    doc.rect(0, 0, 595, 842, 'F');

    doc.setTextColor(57, 255, 20);
    doc.setFontSize(22);
    doc.text('SINVERSE DOOMSDAY', 48, 68);

    doc.setTextColor(245, 245, 245);
    doc.setFontSize(12);
    doc.text('THE END IS JUST THE BEGINNING.', 48, 90);
    doc.text('OFFICIAL REGISTRATION CONFIRMATION', 48, 120);

    doc.setDrawColor(57, 255, 20);
    doc.line(48, 134, 547, 134);

    doc.setFontSize(11);
    const lines = [
      `Participant Name: ${ticket.full_name}`,
      `Registration ID: ${ticket.registration_code}`,
      `Ticket Code: ${ticket.ticket_code}`,
      `Email: ${ticket.email}`,
      `Institution: ${ticket.college_name} (${ticket.city})`,
      `Event Date: ${ticket.event_date}`,
      `Venue: ${ticket.venue}`,
      `Registration Status: ${ticket.status.toUpperCase()}`,
      `Payment Status: ${ticket.payment_status.toUpperCase()}`,
      `Calculated Total: INR ${ticket.total_amount}`,
      `Selected Categories: ${ticket.categories.map((c) => c.name).join(', ')}`,
    ];

    let y = 166;
    for (const line of lines) {
      doc.text(line, 48, y);
      y += 24;
    }

    if (qrDataUrl) {
      doc.addImage(qrDataUrl, 'PNG', 48, y + 12, 150, 150);
    }

    doc.setTextColor(137, 145, 140);
    doc.setFontSize(9);
    doc.text(
      'Note: Paid category passes are valid only after server-side payment verification.',
      48,
      780
    );

    doc.save(`${ticket.registration_code}-SINVERSE-DOOMSDAY.pdf`);
  };

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/">
          <BrandLogo />
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-[#252A27] bg-[#080D0A] px-4 py-2 font-tech text-xs font-bold tracking-[0.16em] text-[#F5F5F5] uppercase hover:border-[#39FF14]/50"
        >
          <ArrowLeft className="h-4 w-4 text-[#39FF14]" />
          Back to Event
        </Link>
      </div>

      {/* Lookup Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchTicket(code, email);
        }}
        className="glass-panel mb-8 rounded-2xl p-6"
      >
        <h2 className="font-display text-sm font-bold tracking-[0.16em] text-[#00FF88] uppercase">
          Retrieve Registration & QR Ticket
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Registration ID (e.g. SIN-DD-A1B2C3)"
            className="rounded-lg border border-[#252A27] bg-[#030504] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Registered Email"
            className="rounded-lg border border-[#252A27] bg-[#030504] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#39FF14] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="font-display inline-flex items-center justify-center gap-2 rounded-lg bg-[#39FF14] px-5 py-2.5 text-xs font-extrabold tracking-[0.18em] text-[#030504] uppercase hover:bg-[#00FF88] disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Verify & Load
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-8 flex items-center gap-3 rounded-xl border border-red-500/50 bg-red-950/30 p-4 text-sm text-red-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {ticket && (
        <div className="glass-panel overflow-hidden rounded-2xl p-6 sm:p-10">
          <div className="text-center">
            <span className="font-tech inline-flex items-center gap-2 rounded-full border border-[#39FF14]/40 bg-[#0A1710] px-4 py-1 text-xs font-bold tracking-[0.24em] text-[#39FF14] uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Registration Recorded
            </span>
            <h1 className="font-display mt-4 text-2xl font-black tracking-[0.08em] text-[#F5F5F5] uppercase sm:text-4xl">
              YOU HAVE BEEN{' '}
              <span className="text-[#39FF14] neon-glow-text">SELECTED TO SURVIVE.</span>
            </h1>
          </div>

          <div className="mt-8 grid items-center gap-8 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <dl className="grid gap-3 rounded-xl border border-[#252A27] bg-[#030504]/80 p-5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#89918C]">Participant Name</dt>
                  <dd className="font-bold text-[#F5F5F5] text-right">{ticket.full_name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#89918C]">Unique Registration ID</dt>
                  <dd className="font-display font-bold text-[#39FF14]">{ticket.registration_code}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#89918C]">Selected Categories</dt>
                  <dd className="text-right font-semibold text-[#F5F5F5]">
                    {ticket.categories.map((c) => c.name).join(', ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#89918C]">Payment Status</dt>
                  <dd className="font-tech font-bold tracking-[0.14em] uppercase text-[#00FF88]">
                    {ticket.payment_status.replace('_', ' ')}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#89918C]">Event Date</dt>
                  <dd className="text-[#F5F5F5]">{ticket.event_date}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#89918C]">Venue Status</dt>
                  <dd className="text-[#F5F5F5]">{ticket.venue}</dd>
                </div>
              </dl>

              {!ticket.is_valid && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-xs text-amber-200">
                  <ShieldAlert className="h-5 w-5 shrink-0 text-amber-400" />
                  <span>
                    Ticket activation is pending server-side payment verification or
                    organizer fee confirmation. Keep your Registration ID safe.
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="font-display inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#39FF14] px-6 py-3.5 text-xs font-extrabold tracking-[0.18em] text-[#030504] uppercase shadow-[0_0_20px_rgba(57,255,20,0.3)] hover:bg-[#00FF88]"
              >
                <Download className="h-4 w-4" />
                Download Confirmation PDF
              </button>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl border border-[#39FF14]/35 bg-[#030504] p-6 md:col-span-5">
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt={`QR Ticket ${ticket.ticket_code}`}
                  className="h-48 w-48 rounded-lg border-2 border-[#39FF14]/50 bg-white p-2"
                />
              )}
              <span className="font-tech mt-3 text-xs font-bold tracking-[0.22em] text-[#39FF14] uppercase">
                {ticket.ticket_code}
              </span>
              <span className="mt-1 text-[11px] text-[#89918C]">
                {ticket.is_valid ? 'VERIFIED PASS' : 'PENDING VERIFICATION'}
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
