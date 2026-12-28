'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, ShieldAlert, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Events', href: '#events' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'Register', href: '#register' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#39FF14]/20 bg-[#030504]/90 py-3 backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.7)]'
          : 'bg-gradient-to-b from-[#030504]/80 to-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="#home" aria-label="SINVERSE DOOMSDAY Home">
          <BrandLogo />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-tech text-sm font-semibold tracking-[0.18em] text-[#F5F5F5]/85 uppercase transition-colors hover:text-[#39FF14]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#252A27] bg-[#080D0A]/80 px-3 py-2 font-tech text-xs font-semibold tracking-[0.16em] text-[#89918C] uppercase transition-colors hover:border-[#39FF14]/40 hover:text-[#F5F5F5]"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-[#39FF14]" />
            Admin
          </Link>
          <a
            href="#register"
            className="font-display rounded-md border border-[#39FF14] bg-[#39FF14]/10 px-4 py-2 text-xs font-bold tracking-[0.18em] text-[#39FF14] uppercase shadow-[0_0_18px_rgba(57,255,20,0.2)] transition-all hover:bg-[#39FF14] hover:text-[#030504]"
          >
            Register
          </a>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-[#252A27] bg-[#080D0A]/90 p-2 text-[#F5F5F5] lg:hidden"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5 text-[#39FF14]" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#39FF14]/20 bg-[#030504]/95 px-4 py-5 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile Navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-md border border-transparent px-3 py-2 font-tech text-base font-semibold tracking-[0.2em] text-[#F5F5F5] uppercase hover:border-[#39FF14]/30 hover:bg-[#0A1710] hover:text-[#39FF14]"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 flex items-center gap-3 pt-2 border-t border-[#252A27]">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-md border border-[#252A27] bg-[#080D0A] px-4 py-2.5 text-center font-tech text-sm font-semibold tracking-[0.16em] text-[#89918C] uppercase"
              >
                Admin Portal
              </Link>
              <a
                href="#register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-md bg-[#39FF14] px-4 py-2.5 text-center font-display text-xs font-extrabold tracking-[0.16em] text-[#030504] uppercase"
              >
                Register Now
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
