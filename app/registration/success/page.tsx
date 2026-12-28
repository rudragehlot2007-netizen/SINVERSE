import React, { Suspense } from 'react';
import { TicketSuccessView } from '@/components/registration/TicketSuccessView';

interface SuccessPageProps {
  searchParams: Promise<{ code?: string; email?: string }>;
}

async function SuccessContent({ searchParams }: SuccessPageProps) {
  const params = await searchParams;
  return (
    <TicketSuccessView
      initialCode={params.code ?? ''}
      initialEmail={params.email ?? ''}
    />
  );
}

export default function RegistrationSuccessPage(props: SuccessPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#030504] font-tech text-sm tracking-[0.25em] text-[#39FF14] uppercase">
          Loading Ticket Telemetry...
        </div>
      }
    >
      <SuccessContent searchParams={props.searchParams} />
    </Suspense>
  );
}
