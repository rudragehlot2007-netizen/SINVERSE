import React from 'react';
import { AtSign, Globe, Mail, Phone, UserCheck } from 'lucide-react';
import type { ContactInfo } from '@/types/database';

interface ContactSectionProps {
  contactInfo: ContactInfo;
}

export function ContactSection({ contactInfo }: ContactSectionProps) {
  return (
    <section id="contact" className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="mb-12 text-center">
        <span className="font-tech inline-block rounded border border-[#39FF14]/35 bg-[#0A1710] px-3 py-1 text-xs font-bold tracking-[0.26em] text-[#39FF14] uppercase">
          Command Relay
        </span>
        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[0.08em] text-[#F5F5F5] uppercase sm:text-5xl">
          OFFICIAL <span className="text-[#39FF14] neon-glow-text">CONTACT</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#89918C]">
          Organizer contact channels are managed centrally and updated here once confirmed.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-panel neon-border-hover rounded-2xl p-6">
          <UserCheck className="h-6 w-6 text-[#39FF14]" />
          <div className="font-tech mt-4 text-xs font-bold tracking-[0.2em] text-[#89918C] uppercase">
            Organizer
          </div>
          <div className="mt-1 text-sm font-semibold text-[#F5F5F5]">
            {contactInfo.organizer_name}
          </div>
        </div>

        <div className="glass-panel neon-border-hover rounded-2xl p-6">
          <Mail className="h-6 w-6 text-[#39FF14]" />
          <div className="font-tech mt-4 text-xs font-bold tracking-[0.2em] text-[#89918C] uppercase">
            Email
          </div>
          <div className="mt-1 text-sm font-semibold text-[#F5F5F5] break-all">
            {contactInfo.email.includes('@') ? (
              <a
                href={`mailto:${contactInfo.email}`}
                className="hover:text-[#39FF14] transition-colors"
              >
                {contactInfo.email}
              </a>
            ) : (
              contactInfo.email
            )}
          </div>
        </div>

        <div className="glass-panel neon-border-hover rounded-2xl p-6">
          <Phone className="h-6 w-6 text-[#39FF14]" />
          <div className="font-tech mt-4 text-xs font-bold tracking-[0.2em] text-[#89918C] uppercase">
            Phone
          </div>
          <div className="mt-1 text-sm font-semibold text-[#F5F5F5]">
            {contactInfo.phone}
          </div>
        </div>

        <div className="glass-panel neon-border-hover rounded-2xl p-6">
          <AtSign className="h-6 w-6 text-[#39FF14]" />
          <div className="font-tech mt-4 text-xs font-bold tracking-[0.2em] text-[#89918C] uppercase">
            Instagram
          </div>
          <div className="mt-1 text-sm font-semibold text-[#F5F5F5]">
            {contactInfo.instagram}
          </div>
        </div>
      </div>

      {contactInfo.other_socials && contactInfo.other_socials.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {contactInfo.other_socials.map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#252A27] bg-[#080D0A] px-4 py-2 font-tech text-xs font-bold tracking-[0.16em] text-[#00FF88] uppercase hover:border-[#39FF14]/50"
            >
              <Globe className="h-3.5 w-3.5" />
              {s.label}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
