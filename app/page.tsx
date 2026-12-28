import React, { Suspense } from 'react';
import { getPublicSiteData } from '@/lib/data/public';
import { HomeClientShell } from '@/components/HomeClientShell';

async function HomeContent() {
  const data = await getPublicSiteData();
  return <HomeClientShell data={data} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#030504] font-tech text-sm tracking-[0.26em] text-[#39FF14] uppercase">
          Initializing SINVERSE DOOMSDAY...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
