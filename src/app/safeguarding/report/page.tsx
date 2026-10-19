import React from 'react';
import Link from 'next/link';
import { SafeguardingReportForm } from './SafeguardingReportForm';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';

export const metadata = {
  title: 'Confidential Incident Reporting',
  description: 'Confidential reporting portal for child protection, volunteer misconduct, or safety violations.',
};

export default function SafeguardingReportPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <Link href="/safeguarding" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#15803D]">
        <ArrowLeft className="w-4 h-4" />
        Back to Safeguarding Center
      </Link>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="danger">Confidential Channel</Badge>
          <span className="text-xs text-[#DC2626] font-semibold flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> End-to-End Restricted Access
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          Confidential Safeguarding Incident Report
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          Use this secure channel to report concerns regarding child welfare, adult leader misconduct,
          harassment, or serious activity safety breaches. Cases are routed exclusively to certified Safeguarding Officers.
        </p>
      </div>

      <SafeguardingReportForm />
    </div>
  );
}
