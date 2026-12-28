'use client';

import React, { useEffect, useState } from 'react';
import { Expand, X } from 'lucide-react';

const GALLERY_ITEMS = [
  {
    src: '/hero-frames/frame-001.webp',
    title: 'Horizon Zero — Signal Awakening',
    tag: 'Promotional Frame 001',
    aspect: 'aspect-video',
  },
  {
    src: '/hero-frames/frame-045.webp',
    title: 'Grid Surge — Powering the Core',
    tag: 'Promotional Frame 045',
    aspect: 'aspect-[4/3]',
  },
  {
    src: '/hero-frames/frame-088.webp',
    title: 'Neon Ruin — Sector Convergence',
    tag: 'Promotional Frame 088',
    aspect: 'aspect-video',
  },
  {
    src: '/hero-frames/frame-132.webp',
    title: 'Electric Storm — Arena Ignition',
    tag: 'Promotional Frame 132',
    aspect: 'aspect-[4/3]',
  },
  {
    src: '/hero-frames/frame-168.webp',
    title: 'Last Generation — Final Transmission',
    tag: 'Promotional Frame 168',
    aspect: 'aspect-video',
  },
  {
    src: '/hero-frames/frame-192.webp',
    title: 'The Sinverse Begins',
    tag: 'Promotional Frame 192',
    aspect: 'aspect-[4/3]',
  },
];

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section id="gallery" className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <div className="mb-12 text-center">
        <span className="font-tech inline-block rounded border border-[#39FF14]/35 bg-[#0A1710] px-3 py-1 text-xs font-bold tracking-[0.26em] text-[#39FF14] uppercase">
          Visual Archive
        </span>
        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[0.08em] text-[#F5F5F5] uppercase sm:text-5xl">
          DOOMSDAY <span className="text-[#39FF14] neon-glow-text">PROMOTIONAL ARTWORK</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#89918C]">
          Official SINVERSE DOOMSDAY visual keyframes. Click any frame to inspect in full-screen
          lightbox.
        </p>
      </div>

      <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
        {GALLERY_ITEMS.map((item, idx) => (
          <button
            key={item.src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group glass-panel neon-border-hover relative block w-full break-inside-avoid overflow-hidden rounded-2xl text-left"
          >
            <div className={`relative w-full overflow-hidden ${item.aspect}`}>
              <img
                src={item.src}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#030504] via-transparent to-transparent opacity-80" />
              <div className="absolute top-3 right-3 rounded-full border border-[#39FF14]/40 bg-[#030504]/80 p-2 opacity-0 transition-opacity group-hover:opacity-100">
                <Expand className="h-4 w-4 text-[#39FF14]" />
              </div>
              <div className="absolute bottom-3 left-4 right-4">
                <span className="font-tech text-[11px] font-bold tracking-[0.2em] text-[#00FF88] uppercase">
                  {item.tag}
                </span>
                <h3 className="font-display text-sm font-bold tracking-[0.06em] text-[#F5F5F5]">
                  {item.title}
                </h3>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#030504]/95 p-4 backdrop-blur-xl"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-[#39FF14]/40 bg-[#080D0A] p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 z-10 rounded-full border border-[#39FF14]/40 bg-[#030504]/90 p-2 text-[#F5F5F5] hover:text-[#39FF14]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={GALLERY_ITEMS[activeIndex].src}
              alt={GALLERY_ITEMS[activeIndex].title}
              className="w-full rounded-xl object-contain"
            />
            <div className="mt-3 flex items-center justify-between px-2 pb-1">
              <span className="font-display text-sm font-bold text-[#F5F5F5]">
                {GALLERY_ITEMS[activeIndex].title}
              </span>
              <span className="font-tech text-xs tracking-[0.2em] text-[#39FF14] uppercase">
                {GALLERY_ITEMS[activeIndex].tag}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
