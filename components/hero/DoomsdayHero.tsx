'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 192;
const INITIAL_PRELOAD_COUNT = 18;

function getFramePath(index: number): string {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(3, '0');
  return `/hero-frames/frame-${num}.webp?v=2`;
}

export function DoomsdayHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const currentFrameRef = useRef<number>(0);
  const targetFrameRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const drawFrame = (frameIndex: number) => {
      const imgs = imagesRef.current;
      let img = imgs[frameIndex];

      // Graceful fallback to nearest loaded frame if target frame is still streaming
      if (!img || !img.complete || img.naturalWidth === 0) {
        for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
          const prev = imgs[frameIndex - offset];
          if (prev && prev.complete && prev.naturalWidth > 0) {
            img = prev;
            break;
          }
          const next = imgs[frameIndex + offset];
          if (next && next.complete && next.naturalWidth > 0) {
            img = next;
            break;
          }
        }
      }

      if (!img || !img.complete || img.naturalWidth === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(1, Math.floor(rect.width * dpr));
      const ch = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(cw / iw, ch / ih);
      // Subtle camera-like zoom tied to scroll progression
      const progressZoom = 1 + (frameIndex / (TOTAL_FRAMES - 1)) * 0.06;
      const drawW = iw * scale * progressZoom;
      const drawH = ih * scale * progressZoom;
      const dx = (cw - drawW) / 2;
      const dy = (ch - drawH) / 2;

      ctx.fillStyle = '#030504';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, drawW, drawH);
    };

    const loadSingleFrame = (idx: number): Promise<void> => {
      return new Promise((resolve) => {
        if (cancelled || imagesRef.current[idx]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.src = getFramePath(idx);
        img.onload = () => {
          if (!cancelled) {
            imagesRef.current[idx] = img;
            if (idx === 0) {
              setFirstFrameReady(true);
              drawFrame(0);
            }
          }
          resolve();
        };
        img.onerror = () => resolve();
      });
    };

    // Preload initial frames immediately, then stream remaining frames in batches
    (async () => {
      const initialBatch = Array.from({ length: INITIAL_PRELOAD_COUNT }, (_, i) =>
        loadSingleFrame(i)
      );
      await Promise.all(initialBatch);

      const batchSize = 12;
      for (let start = INITIAL_PRELOAD_COUNT; start < TOTAL_FRAMES; start += batchSize) {
        if (cancelled) break;
        const chunk = [];
        for (let i = start; i < Math.min(TOTAL_FRAMES, start + batchSize); i++) {
          chunk.push(loadSingleFrame(i));
        }
        await Promise.all(chunk);
      }
    })();

    // Smooth rAF render loop only redrawing when frame index changes
    let lastDrawn = -1;
    const renderLoop = () => {
      if (cancelled) return;
      const target = targetFrameRef.current;
      if (lastDrawn !== target) {
        drawFrame(target);
        lastDrawn = target;
      }
      rafRef.current = requestAnimationFrame(renderLoop);
    };
    rafRef.current = requestAnimationFrame(renderLoop);

    const handleResize = () => {
      lastDrawn = -1;
      drawFrame(currentFrameRef.current);
    };
    window.addEventListener('resize', handleResize);

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=240%',
      pin: true,
      scrub: 0.35,
      anticipatePin: 1,
      onUpdate: (self) => {
        const idx = Math.min(
          TOTAL_FRAMES - 1,
          Math.max(0, Math.round(self.progress * (TOTAL_FRAMES - 1)))
        );
        currentFrameRef.current = idx;
        targetFrameRef.current = idx;
        setScrollPercent(Math.round(self.progress * 100));
      },
    });

    return () => {
      cancelled = true;
      st.kill();
      window.removeEventListener('resize', handleResize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#030504]"
      aria-label="SINVERSE DOOMSDAY Hero"
    >
      {/* Static Fallback Background (shown before first frame or under reduced motion) */}
      <img
        src="/assets/hero-fallback.webp?v=2"
        alt="SINVERSE DOOMSDAY wasteland horizon"
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          !reducedMotion && firstFrameReady ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Scroll-Controlled Canvas Sequence */}
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full block"
          aria-hidden="true"
        />
      )}

      {/* Cinematic Vignette & Contrast Scrims */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#030504]/80 via-[#030504]/35 to-[#030504]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-radial from-transparent via-[#030504]/25 to-[#030504]/85"
        aria-hidden="true"
      />

      {/* Animated Energy Lines */}
      <div
        className="pointer-events-none absolute inset-x-0 top-24 h-px bg-gradient-to-r from-transparent via-[#39FF14]/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-20 h-px bg-gradient-to-r from-transparent via-[#00FF88]/30 to-transparent"
        aria-hidden="true"
      />

      {/* Bottom Scroll Indicator & Timeline Scrub Telemetry */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2 px-4">
        <div className="flex items-center gap-3 font-tech text-[11px] font-semibold tracking-[0.26em] text-[#89918C] uppercase">
          <span>Scroll To Advance Timeline</span>
          {!reducedMotion && (
            <span className="rounded border border-[#39FF14]/30 bg-[#0A1710]/80 px-2 py-0.5 text-[#39FF14]">
              {scrollPercent}%
            </span>
          )}
        </div>
        <ChevronDown className="h-5 w-5 animate-bounce text-[#39FF14]" />
      </div>
    </section>
  );
}
