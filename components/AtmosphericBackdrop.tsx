'use client';

import React, { useEffect, useState } from 'react';

export function AtmosphericBackdrop() {
  const [scrollProgress, setScrollProgress] = useState(0);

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

      {/* Global Atmospheric Fog & Grid */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[#030504]" />
        <div className="absolute inset-0 cyber-grid opacity-30" />
        <div className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full bg-[#39FF14]/[0.045] blur-[140px]" />
        <div className="absolute top-1/2 -right-32 h-[480px] w-[480px] rounded-full bg-[#00FF88]/[0.04] blur-[150px]" />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full bg-[#0A1710]/70 blur-[120px]" />
        <div className="absolute inset-0 scanline-overlay opacity-40" />
      </div>
    </>
  );
}
