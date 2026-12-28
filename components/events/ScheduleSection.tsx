'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, CheckCircle2 } from 'lucide-react';
import type { EventConfig } from '@/types/database';

interface ScheduleSectionProps {
  event: EventConfig;
}

const TIMELINE_SLOTS = [
  {
    id: 'hackathon',
    timing: '10:00 AM – 12:30 PM',
    title: 'Hackathon',
    theme: 'Build the future before the world ends.',
    tag: 'FREE',
  },
  {
    id: 'esports',
    timing: '1:30 PM – 5:00 PM',
    title: 'Esports Competition',
    theme: 'Only the strongest survive.',
    tag: '₹100',
  },
  {
    id: 'cosplay',
    timing: '6:00 PM – 8:00 PM',
    title: 'Cosplay Competition',
    theme: 'Become the character who survives the apocalypse.',
    tag: 'Main Stage',
  },
  {
    id: 'stage-night',
    timing: '8:10 PM – 10:00 PM',
    title: 'Singing, Dancing, Open Mic',
    theme: 'Let your voice and rhythm survive the final night.',
    tag: 'Main Stage',
  },
];

export function ScheduleSection({ event }: ScheduleSectionProps) {
  return (
    <section id="schedule" className="relative mx-auto max-w-5xl px-4 py-24 sm:px-6">
      <div className="mb-14 text-center">
        <span className="font-tech inline-flex items-center gap-2 rounded border border-[#39FF14]/35 bg-[#0A1710] px-3 py-1 text-xs font-bold tracking-[0.26em] text-[#39FF14] uppercase">
          <CalendarClock className="h-3.5 w-3.5" />
          Event Timeline · {event.event_day}
          {event.confirmed_year ? ` ${event.confirmed_year}` : ''}
        </span>
        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[0.08em] text-[#F5F5F5] uppercase sm:text-5xl">
          DOOMSDAY <span className="text-[#39FF14] neon-glow-text">SCHEDULE</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#89918C] sm:text-base">
          Full-day schedule for SINVERSE DOOMSDAY on {event.event_day}
          {event.confirmed_year ? ` ${event.confirmed_year}` : ''}.
        </p>
      </div>

      <div className="relative pl-6 sm:pl-10">
        {/* Glowing Vertical Timeline Connector */}
        <div
          className="absolute top-2 bottom-2 left-2.5 w-[2px] bg-gradient-to-b from-[#39FF14] via-[#00FF88] to-[#39FF14]/20 shadow-[0_0_16px_rgba(57,255,20,0.5)] sm:left-4"
          aria-hidden="true"
        />

        <div className="space-y-6">
          {TIMELINE_SLOTS.map((slot, idx) => (
            <motion.div
              key={slot.id}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="relative"
            >
              {/* Timeline Node */}
              <span
                className="absolute -left-[22px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#39FF14] bg-[#39FF14] shadow-[0_0_12px_#39FF14] sm:-left-[31px]"
                aria-hidden="true"
              />

              <div className="glass-panel neon-border-hover rounded-xl p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-tech text-sm font-bold tracking-[0.2em] text-[#00FF88] uppercase">
                      {slot.timing}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-[#39FF14]/40 bg-[#0A1710] px-2 py-0.5 font-tech text-[11px] font-bold tracking-[0.15em] text-[#39FF14] uppercase">
                      <CheckCircle2 className="h-3 w-3" /> Confirmed
                    </span>
                  </div>
                  <h3 className="font-display mt-1.5 text-xl font-extrabold tracking-[0.1em] text-[#F5F5F5] uppercase">
                    {slot.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#89918C]">{slot.theme}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
