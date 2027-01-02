'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  color: string;
}

export function AtmosphericBackdrop() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total > 0) {
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / total)));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Lightweight atmospheric particle field (emerald motes & embers)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = width < 768 ? 24 : 44;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35,
      radius: 0.8 + Math.random() * 1.8,
      alpha: 0.15 + Math.random() * 0.45,
      color: i % 3 === 0 ? '0, 255, 136' : '57, 255, 20',
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <>
      {/* Top Neon Scroll Progress Bar */}
      <div
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-[#252A27]/40 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#39FF14] via-[#00FF88] to-[#39FF14] shadow-[0_0_12px_#39FF14]"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* Global Atmospheric Fog, Volumetric Beams, Noise & Particles */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[#030504]" />
        <div className="absolute inset-0 cyber-grid opacity-25" />

        {/* Volumetric Light Shafts */}
        <div className="volumetric-beam absolute -top-24 left-[15%] h-[70vh] w-[55vw]" />
        <div className="volumetric-beam absolute -top-20 right-[10%] h-[65vh] w-[45vw] opacity-75" />

        {/* Ambient Radial Fog */}
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[#39FF14]/[0.05] blur-[140px]" />
        <div className="absolute top-1/2 -right-32 h-[480px] w-[480px] rounded-full bg-[#00FF88]/[0.045] blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-[#0A1710]/80 blur-[120px]" />

        {/* Floating Energy Particles */}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* Procedural Surface Noise & Scanlines */}
        <div className="absolute inset-0 noise-overlay" />
        <div className="absolute inset-0 scanline-overlay opacity-35" />
      </div>
    </>
  );
}
