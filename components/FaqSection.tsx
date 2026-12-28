'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import type { FaqItem } from '@/types/database';

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section id="faq" className="relative mx-auto max-w-4xl px-4 py-24 sm:px-6">
      <div className="mb-12 text-center">
        <span className="font-tech inline-flex items-center gap-2 rounded border border-[#39FF14]/35 bg-[#0A1710] px-3 py-1 text-xs font-bold tracking-[0.26em] text-[#39FF14] uppercase">
          <HelpCircle className="h-3.5 w-3.5" />
          Protocol Briefings
        </span>
        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[0.08em] text-[#F5F5F5] uppercase sm:text-5xl">
          FREQUENTLY ASKED <span className="text-[#39FF14] neon-glow-text">QUESTIONS</span>
        </h2>
      </div>

      <div className="space-y-3">
        {faqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className={`glass-panel rounded-xl transition-colors ${
                isOpen ? 'border-[#39FF14]/50' : ''
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
              >
                <span className="font-display text-sm font-bold tracking-[0.05em] text-[#F5F5F5] sm:text-base">
                  {item.question}
                </span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#39FF14] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="border-t border-[#252A27] px-6 py-4 text-sm leading-relaxed text-[#89918C]">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
