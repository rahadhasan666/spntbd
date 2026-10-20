import React, { Suspense } from 'react';
import Link from 'next/link';
import { SafeguardingTrackerClient } from './SafeguardingTrackerClient';
import { ShieldCheck, ArrowLeft, Lock } from 'lucide-react';

export const metadata = {
  title: 'Track Safeguarding Report Status | Scout Protective Network',
  description: 'Confidential online verification and tracking of incident disclosures and child protection cases.',
};

export default function SafeguardingTrackPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/safeguarding"
          className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#15803D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Safeguarding Center
        </Link>

        <span className="text-[11px] font-bold text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full flex items-center gap-1">
          <Lock className="w-3 h-3" />
          256-Bit Encrypted Audit Chain
        </span>
      </div>

      {/* Main Interactive Tracker with Suspense for useSearchParams */}
      <Suspense
        fallback={
          <div className="p-12 text-center text-xs text-[#64748B] bg-white rounded-2xl border border-[#CBD5E1]">
            Loading tracking verification portal...
          </div>
        }
      >
        <SafeguardingTrackerClient />
      </Suspense>
    </div>
  );
}
