import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, Scale, FileText, CheckCircle, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Governance & Structure',
  description: 'Organizational bylaws, audit protocols, safeguarding oversight, and democratic accountability.',
};

export default function GovernancePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Institutional Framework</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Governance & Accountability
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Scout Protective Network is built on democratic accountability, transparent financial records,
          uncompromising youth protection oversight, and open audit trails.
        </p>
      </div>

      {/* Governance Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
            <Scale className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-[#1E293B]">Board & Executive Council</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Responsible for strategic vision, legal compliance with Bangladesh non-profit laws, financial auditing,
            and chapter charter authorizations.
          </p>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-[#DC2626]">Independent Safeguarding Body</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Empowered with autonomous authority over child protection incidents. Reports directly to regulatory
            bodies without interference from ordinary administrators.
          </p>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center font-bold">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-[#1E293B]">Annual Independent Audit</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            All dues, volunteer contributions, and event fees are subject to certified independent accounting audits,
            with full summaries made accessible to verified members.
          </p>
        </Card>
      </div>

      {/* Key Governance Documents */}
      <div className="space-y-4">
        <h3 className="text-2xl font-bold text-[#1E293B]">Core Institutional Policies</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-4 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-[#1E293B]">SPN Child Protection Policy v2.1</h4>
              <p className="text-xs text-[#64748B]">Updated 2026 • Mandatory for all registered leaders</p>
            </div>
            <Link href="/safeguarding/policies">
              <Button variant="outline" size="sm">Read Policy</Button>
            </Link>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm text-[#1E293B]">Volunteer & Leader Code of Conduct</h4>
              <p className="text-xs text-[#64748B]">Bylaws governing adult volunteer interaction with youth</p>
            </div>
            <Link href="/safeguarding/policies">
              <Button variant="outline" size="sm">Read Code</Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
