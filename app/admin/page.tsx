import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/admin';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

async function AdminGuard() {
  const admin = await requireAdmin();
  if (!admin) {
    redirect('/admin/login');
  }
  return <AdminDashboardClient />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#030504] font-tech text-sm tracking-[0.25em] text-[#39FF14] uppercase">
          Verifying Admin Clearance...
        </div>
      }
    >
      <AdminGuard />
    </Suspense>
  );
}
