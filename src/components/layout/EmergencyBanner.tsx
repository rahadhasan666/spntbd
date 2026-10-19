'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PhoneCall, ShieldAlert, X } from 'lucide-react';

export function EmergencyBanner() {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  return (
    <div className="bg-[#1E293B] text-white text-xs py-2 px-4 border-b border-[#334155] relative z-50">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EF4444] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#DC2626]"></span>
          </span>
          <span className="font-semibold text-[#FACC15]">Safety Notice:</span>
          <span>
            SPN is not an emergency service. In urgent crisis or immediate danger, call{' '}
            <strong className="text-white underline">999 (National Emergency)</strong> or{' '}
            <strong className="text-white underline">1098 (Child Helpline Bangladesh)</strong>.
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/safeguarding/report"
            className="inline-flex items-center gap-1.5 font-medium text-[#FACC15] hover:text-[#FEF08A] transition-colors underline"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            File Confidential Safeguarding Report
          </Link>
          <button
            onClick={() => setIsDismissed(true)}
            className="text-[#94A3B8] hover:text-white p-0.5"
            aria-label="Dismiss emergency notice banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
