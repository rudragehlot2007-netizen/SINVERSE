'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Flame, Radio, ShieldCheck } from 'lucide-react';
import type { EventConfig } from '@/types/database';

interface IntroSectionProps {
  event: EventConfig;
}

const HIGHLIGHTS = [
  {
    icon: Cpu,
    label: 'Technology & Code',
    detail: 'Hackathon · 10:00 AM – 12:30 PM · FREE',
  },
  {
    icon: Radio,
    label: 'Competitive Arena',
    detail: 'Esports · 1:30 PM – 5:00 PM · ₹100',
  },
  {
    icon: Flame,
    label: 'Art, Story & Stage',
    detail: 'Comic-Con · Cosplay · Singing · Dancing',
  },
  {
    icon: ShieldCheck,
    label: 'Verified Entry',
    detail: `General Entry ₹${200} (Policy Subject to Confirmation)`,
  },
];

export function IntroSection({ event }: IntroSectionProps) {
  return (
    <section
      id="about"
      className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:py-32"
    >
      <div className="grid items-center gap-12 lg:grid-cols-12">
        {/* Left Column: Narrative */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7"
        >
          <div className="mb-4">
            <img
              src="/assets/sinverse-logo.webp?v=3"
              alt="SIN School of AI — SINVERSE DOOMSDAY"
              className="h-24 w-auto object-contain drop-shadow-[0_0_20px_rgba(57,255,20,0.3)] sm:h-28"
            />
          </div>
          <span className="font-tech inline-flex items-center gap-2 rounded border border-[#39FF14]/35 bg-[#0A1710] px-3 py-1 text-xs font-bold tracking-[0.26em] text-[#39FF14] uppercase">
            Manifesto // Signal 02
          </span>

          <h2 className="font-display mt-5 text-3xl font-extrabold leading-tight tracking-[0.06em] text-[#F5F5F5] uppercase sm:text-4xl lg:text-5xl">
            WHEN THE WORLD ENDS,{' '}
            <span className="text-[#39FF14] neon-glow-text">THE SINVERSE BEGINS.</span>
          </h2>

          <p className="mt-6 text-base leading-relaxed text-[#89918C] sm:text-lg">
            {event.description}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#F5F5F5]/80 sm:text-base">
            Across one relentless day on <strong className="text-[#00FF88]">{event.event_day}</strong>
            {event.confirmed_year ? ` ${event.confirmed_year}` : ' (Year To Be Confirmed)'},
            builders, competitive squads, visual storytellers, cosplayers, vocalists, and
            performers converge inside a single high-voltage arena.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="glass-panel neon-border-hover rounded-xl p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#39FF14]/30 bg-[#0A1710]">
                      <Icon className="h-5 w-5 text-[#39FF14]" />
                    </div>
                    <div>
                      <h3 className="font-display text-xs font-bold tracking-[0.14em] text-[#F5F5F5] uppercase">
                        {item.label}
                      </h3>
                      <p className="font-tech mt-0.5 text-sm font-medium text-[#89918C]">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right Column: Futuristic Visual Artwork & Telemetry */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="lg:col-span-5"
        >
          <div className="glass-panel relative overflow-hidden rounded-2xl p-3">
            <div className="relative aspect-video overflow-hidden rounded-xl border border-[#39FF14]/25 bg-[#030504]">
              <img
                src="/hero-frames/frame-096.webp"
                alt="SINVERSE DOOMSDAY Futuristic Energy Core"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030504] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <span className="font-tech rounded bg-[#030504]/85 px-2.5 py-1 text-xs font-bold tracking-[0.2em] text-[#39FF14] uppercase border border-[#39FF14]/30">
                  CORE // DOOMSDAY PROTOCOL
                </span>
                <span className="font-tech text-xs font-semibold tracking-[0.16em] text-[#F5F5F5]/80">
                  {event.venue_confirmed ? event.venue : 'VENUE: TBA'}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-[#252A27] bg-[#080D0A] p-3">
                <div className="font-display text-lg font-extrabold text-[#39FF14]">06</div>
                <div className="font-tech text-xs tracking-[0.18em] text-[#89918C] uppercase">
                  Categories
                </div>
              </div>
              <div className="rounded-lg border border-[#252A27] bg-[#080D0A] p-3">
                <div className="font-display text-lg font-extrabold text-[#00FF88]">31 JAN</div>
                <div className="font-tech text-xs tracking-[0.18em] text-[#89918C] uppercase">
                  Event Date
                </div>
              </div>
              <div className="rounded-lg border border-[#252A27] bg-[#080D0A] p-3">
                <div className="font-display text-lg font-extrabold text-[#F5F5F5]">
                  ₹{event.general_entry_fee}
                </div>
                <div className="font-tech text-xs tracking-[0.18em] text-[#89918C] uppercase">
                  General Entry
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
