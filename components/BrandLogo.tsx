'use client';

import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-11 sm:h-12 w-auto',
  md: 'h-14 sm:h-16 w-auto',
  lg: 'h-24 sm:h-28 w-auto',
};

export function BrandLogo({ className = '', size = 'sm' }: BrandLogoProps) {
  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/assets/sinverse-logo.webp?v=3"
        alt="SIN School of AI — SINVERSE DOOMSDAY"
        className={`${SIZE_CLASSES[size]} object-contain drop-shadow-[0_0_16px_rgba(57,255,20,0.28)]`}
      />
    </div>
  );
}
