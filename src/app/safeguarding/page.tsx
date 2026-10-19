import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  ShieldCheck,
  ShieldAlert,
  FileCheck,
  Users,
  AlertTriangle,
  PhoneCall,
  Lock,
  ArrowRight,
} from 'lucide-react';

export const metadata = {
  title: 'Safeguarding & Youth Protection Center',
  description: 'Uncompromising child protection standards, confidential incident reporting, and mandatory volunteer vetting.',
};

export default function SafeguardingCenterPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Inviolable Standard</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Safeguarding & Youth Protection Center
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          At Scout Protective Network, the physical, psychological, and emotional safety of every young person is our
          highest organizational imperative. Every leader is vetted, every camp is risk-assessed, and all reports are treated with absolute confidentiality.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/safeguarding/report">
            <Button variant="danger" size="lg">
              <ShieldAlert className="w-5 h-5 mr-2" />
              File Confidential Report
            </Button>
          </Link>
          <Link href="/safeguarding/policies">
            <Button variant="outline" size="lg">
              <FileCheck className="w-5 h-5 mr-2" />
              Read Child Protection Policies
            </Button>
          </Link>
        </div>
      </div>

      {/* Hero Visual with Mentorship */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg border border-[#E2E8F0]">
          <Image
            src="/images/safeguarding_mentor.jpg"
            alt="Adult scout leader mentoring youth safely in outdoor setting"
            width={720}
            height={440}
            className="w-full h-[380px] object-cover"
          />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 bg-[#FEF2F2] border border-[#FECACA] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DC2626] uppercase tracking-wider">
              <PhoneCall className="w-4 h-4 text-[#DC2626]" />
              Emergency Services Disclaimer
            </div>
            <p className="text-xs text-[#7F1D1D] leading-relaxed">
              <strong>Notice:</strong> This platform is not a 24/7 crisis dispatch service. If you suspect an ongoing
              act of child abuse, physical peril, or life-threatening emergency, immediately call the official services:
            </p>
            <div className="space-y-1 text-xs text-[#1E293B] font-semibold">
              <p>• Bangladesh National Emergency: <span className="text-[#DC2626] font-bold">999</span></p>
              <p>• Bangladesh National Child Helpline: <span className="text-[#2563EB] font-bold">1098</span></p>
            </div>
          </Card>

          <div className="space-y-3 text-xs text-[#475569] leading-relaxed">
            <h4 className="font-bold text-sm text-[#1E293B]">Our Core Protection Protocols:</h4>
            <p>
              1. <strong>Mandatory Two-Deep Leadership:</strong> An adult leader is never permitted to be alone with a single youth member outside the visual presence of another verified adult.
            </p>
            <p>
              2. <strong>Vetted Recruitment:</strong> Background checks, character references, and identity verification are prerequisites before any adult volunteer receives troop assignment.
            </p>
            <p>
              3. <strong>Strict Incident Confidentiality:</strong> Reports go directly to the Designated Safeguarding Lead and remain inaccessible to general staff or public logs.
            </p>
          </div>
        </div>
      </div>

      {/* 4 Pillars of Protection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 space-y-3 bg-white">
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#1E293B]">Zero Tolerance on Abuse</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Any act or allegation of physical abuse, emotional bullying, sexual exploitation, or discrimination
            results in immediate suspension pending formal statutory investigation.
          </p>
        </Card>

        <Card className="p-6 space-y-3 bg-white">
          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center font-bold">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#1E293B]">Confidential Whistleblowing</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Scouts, parents, and volunteers can submit reports anonymously or with contact details.
            Whistleblowers are strictly protected against retaliation.
          </p>
        </Card>

        <Card className="p-6 space-y-3 bg-white">
          <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center font-bold">
            <FileCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#1E293B]">Independent Escalation</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            If an allegation involves senior leadership, reports are independently routed to external legal counsel
            and statutory child protection authorities.
          </p>
        </Card>
      </div>
    </div>
  );
}
