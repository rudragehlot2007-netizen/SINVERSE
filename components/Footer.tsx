'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import type { ContactInfo } from '@/types/database';

interface FooterProps {
  contactInfo: ContactInfo;
}

export function Footer({ contactInfo }: FooterProps) {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <footer className="border-t border-[#39FF14]/20 bg-[#030504] py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogo size="lg" />
            <p className="font-tech mt-3 text-sm font-bold tracking-[0.26em] text-[#39FF14] uppercase">
              THE END IS JUST THE BEGINNING.
            </p>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#89918C]">
              31 January 2027 · Venue To Be Announced (TBA). Built with server-verified
              registrations and real-time configurable event management.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-tech text-xs font-bold tracking-[0.22em] text-[#00FF88] uppercase">
              Navigation
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#89918C]">
              <li>
                <a href="#home" className="hover:text-[#39FF14]">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#39FF14]">
                  About
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-[#39FF14]">
                  Events
                </a>
              </li>
              <li>
                <a href="#schedule" className="hover:text-[#39FF14]">
                  Schedule
                </a>
              </li>
              <li>
                <a href="#register" className="hover:text-[#39FF14]">
                  Register Now
                </a>
              </li>
              <li>
                <Link href="/registration/success" className="hover:text-[#39FF14]">
                  Ticket Lookup
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="font-tech text-xs font-bold tracking-[0.22em] text-[#00FF88] uppercase">
              Official Relay
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-[#89918C]">
              <li>Organizer: {contactInfo.organizer_name}</li>
              <li>Email: {contactInfo.email}</li>
              <li>Phone: {contactInfo.phone}</li>
              <li>Instagram: {contactInfo.instagram}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#252A27] pt-8 text-xs text-[#89918C] sm:flex-row">
          <p>© {new Date().getFullYear()} SINVERSE DOOMSDAY. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-[#39FF14]"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-[#39FF14]"
            >
              Terms & Conditions
            </button>
            <Link href="/admin" className="hover:text-[#39FF14]">
              Admin
            </Link>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030504]/90 p-4 backdrop-blur-md"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="glass-panel relative max-w-lg w-full rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              aria-label="Close dialog"
              className="absolute top-4 right-4 text-[#89918C] hover:text-[#39FF14]"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-display text-lg font-extrabold tracking-[0.12em] text-[#39FF14] uppercase">
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#89918C]">
              {legalModal === 'privacy'
                ? 'SINVERSE DOOMSDAY collects participant registration data solely for event coordination, category scheduling, and ticket verification. Participant records are protected by Row Level Security and are never sold or exposed publicly.'
                : 'Participation in SINVERSE DOOMSDAY categories is subject to organizer-confirmed schedules, venue rules, and fee policies. Paid category tickets are activated only after server-side payment verification.'}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}
