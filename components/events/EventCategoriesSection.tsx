'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  Gamepad2,
  Sparkles,
  Store,
  Ticket,
} from 'lucide-react';
import type { EventCategory } from '@/types/database';

interface EventCategoriesSectionProps {
  categories: EventCategory[];
  onSelectCategory: (slug: string) => void;
}

const CATEGORY_VISUALS: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; frame: string; accent: string }
> = {
  'general-public-entry': {
    icon: Ticket,
    frame: '/hero-frames/frame-024.webp',
    accent: 'from-[#39FF14]/25 to-[#0A1710]',
  },
  'esports-participation': {
    icon: Gamepad2,
    frame: '/hero-frames/frame-072.webp',
    accent: 'from-[#00FF88]/25 to-[#0A1710]',
  },
  'comic-con-company-booth': {
    icon: Building2,
    frame: '/hero-frames/frame-120.webp',
    accent: 'from-[#39FF14]/20 to-[#080D0A]',
  },
  stalls: {
    icon: Store,
    frame: '/hero-frames/frame-168.webp',
    accent: 'from-[#00FF88]/20 to-[#080D0A]',
  },
};

export function EventCategoriesSection({
  categories,
  onSelectCategory,
}: EventCategoriesSectionProps) {
  return (
    <section id="events" className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <div className="mb-14 text-center">
        <span className="font-tech inline-block rounded border border-[#39FF14]/35 bg-[#0A1710] px-3 py-1 text-xs font-bold tracking-[0.26em] text-[#39FF14] uppercase">
          Entry, Esports & Exhibitor Passes
        </span>
        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[0.08em] text-[#F5F5F5] uppercase sm:text-5xl">
          CHOOSE YOUR <span className="text-[#39FF14] neon-glow-text">DISCIPLINE</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-[#89918C] sm:text-base">
          Select your entry pass, Esports participation, Comic-Con company booth, or commercial
          stall registration below.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {categories.map((cat, idx) => {
          const visual = CATEGORY_VISUALS[cat.slug] ?? {
            icon: Sparkles,
            frame: '/hero-frames/frame-001.webp',
            accent: 'from-[#39FF14]/20 to-[#0A1710]',
          };
          const Icon = visual.icon;

          return (
            <motion.article
              key={cat.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group glass-panel neon-border-hover flex flex-col overflow-hidden rounded-2xl"
            >
              {/* Artwork Header */}
              <div className="relative h-48 w-full overflow-hidden border-b border-[#252A27]">
                <img
                  src={visual.frame}
                  alt={`${cat.name} visual artwork`}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${visual.accent} opacity-75`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030504] via-[#030504]/30 to-transparent" />

                <div className="absolute top-3 left-3 flex items-center gap-2 rounded-md border border-[#39FF14]/40 bg-[#030504]/85 px-2.5 py-1 backdrop-blur-md">
                  <Icon className="h-4 w-4 text-[#39FF14]" />
                  <span className="font-tech text-xs font-bold tracking-[0.2em] text-[#39FF14] uppercase">
                    {cat.fee_label}
                  </span>
                </div>

                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="font-display text-xl font-extrabold tracking-[0.1em] text-[#F5F5F5] uppercase sm:text-2xl">
                    {cat.name}
                  </h3>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="font-tech text-sm font-bold tracking-[0.14em] text-[#00FF88] uppercase">
                    {cat.theme}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#89918C]">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between rounded-lg border border-[#252A27] bg-[#030504]/70 px-3.5 py-2.5 text-xs">
                    <span className="font-tech font-semibold tracking-[0.18em] text-[#89918C] uppercase">
                      Fee
                    </span>
                    <span className="font-display font-bold tracking-[0.1em] text-[#39FF14]">
                      {cat.fee_label}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!cat.registration_enabled}
                    onClick={() => onSelectCategory(cat.slug)}
                    className="font-display flex w-full items-center justify-center gap-2 rounded-lg border border-[#39FF14]/60 bg-[#0A1710] px-4 py-3 text-xs font-bold tracking-[0.2em] text-[#39FF14] uppercase transition-all hover:bg-[#39FF14] hover:text-[#030504] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {cat.registration_enabled ? (
                      <>
                        Register: {cat.name}
                        <ArrowUpRight className="h-4 w-4" />
                      </>
                    ) : (
                      'Registration Closed'
                    )}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
