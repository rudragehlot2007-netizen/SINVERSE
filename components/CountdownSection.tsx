'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Clock } from 'lucide-react';
import type { EventConfig } from '@/types/database';

interface CountdownSectionProps {
  event: EventConfig;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getTargetDate(confirmedYear: number | null): Date {
  if (confirmedYear) {
    return new Date(`${confirmedYear}-01-31T10:00:00+05:30`);
  }
  const now = new Date();
  const thisYearTarget = new Date(`${now.getFullYear()}-01-31T10:00:00+05:30`);
  if (now.getTime() <= thisYearTarget.getTime()) {
    return thisYearTarget;
  }
  return new Date(`${now.getFullYear() + 1}-01-31T10:00:00+05:30`);
}

function computeRemaining(target: Date): TimeRemaining {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isPast: false };
}

export function CountdownSection({ event }: CountdownSectionProps) {
  const targetDate = useMemo(
    () => getTargetDate(event.confirmed_year),
    [event.confirmed_year]
  );

  const [time, setTime] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    setTime(computeRemaining(targetDate));
    const timer = setInterval(() => {
      setTime(computeRemaining(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const units = [
    { label: 'Days', value: time.days },
    { label: 'Hours', value: time.hours },
    { label: 'Minutes', value: time.minutes },
    { label: 'Seconds', value: time.seconds },
  ];

  return (
    <section className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="glass-panel relative overflow-hidden rounded-2xl px-6 py-10 text-center sm:px-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#39FF14]/35 bg-[#0A1710] px-4 py-1">
          <Clock className="h-3.5 w-3.5 text-[#39FF14]" />
          <span className="font-tech text-xs font-bold tracking-[0.26em] text-[#00FF88] uppercase">
            Doomsday Chronometer · {event.event_day}
            {event.confirmed_year ? ` ${event.confirmed_year}` : ' (Year To Be Confirmed)'}
          </span>
        </div>

        {time.isPast ? (
          <div className="mt-6 rounded-xl border border-[#39FF14]/40 bg-[#0A1710]/80 p-6">
            <h3 className="font-display text-2xl font-extrabold tracking-[0.14em] text-[#39FF14] uppercase">
              SINVERSE DOOMSDAY HAS ARRIVED
            </h3>
            <p className="mt-2 text-sm text-[#89918C]">
              Check the schedule or contact the organizers for live arena status.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {units.map((unit) => (
              <div
                key={unit.label}
                className="rounded-xl border border-[#252A27] bg-[#030504]/90 p-5 shadow-[inset_0_0_24px_rgba(57,255,20,0.05)]"
              >
                <div className="font-display text-4xl font-black tracking-[0.08em] text-[#39FF14] neon-glow-text sm:text-5xl">
                  {String(unit.value).padStart(2, '0')}
                </div>
                <div className="font-tech mt-2 text-xs font-bold tracking-[0.28em] text-[#89918C] uppercase">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
