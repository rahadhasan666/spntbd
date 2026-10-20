import React from 'react';
import { getProtinidhiList } from '@/lib/spnMembers';
import { RepresentativeListClient } from './RepresentativeListClient';
import { ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Official Representatives (প্রতিনিধি পরিষদ) - SPN',
  description:
    'Verified District Representatives and Regional Ambassadors of Scout Protective Network across Bangladesh.',
};

export default async function RepresentativesPage() {
  const representatives = await getProtinidhiList();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-bold border border-[#86EFAC]">
          <ShieldCheck className="w-4 h-4" />
          Official SPN Field Network • ভেরিফায়েড প্রতিনিধি পরিষদ
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#1E293B] tracking-tight">
          District Representatives (প্রতিনিধি)
        </h1>
        <p className="text-sm text-[#64748B] leading-relaxed">
          Authorized Scout Protective Network representatives coordinating youth development, community patrols, safeguarding enforcement, and local chapter initiatives across all 64 districts of Bangladesh.
        </p>
      </div>

      <RepresentativeListClient initialRepresentatives={representatives} />
    </div>
  );
}
