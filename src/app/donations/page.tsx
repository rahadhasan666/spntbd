import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Heart, ShieldCheck, Info, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Donations & Operational Support',
  description: 'Support youth scouting, disaster relief kits, and environmental conservation in Bangladesh.',
};

export default function DonationsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Sponsorship & Support</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Donations & Financial Transparency
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Financial contributions subsidize expedition fees for underprivileged youth, purchase certified first-aid equipment,
          and fund mangrove restoration nurseries across Bangladesh.
        </p>
      </div>

      {/* Regulatory Notice */}
      <div className="p-6 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#78350F] space-y-3">
        <div className="flex items-center gap-2 font-bold text-sm">
          <Info className="w-4 h-4 text-[#D97706]" />
          Statutory Compliance & Gateway Notice
        </div>
        <p className="leading-relaxed">
          In strict compliance with Bangladesh voluntary organization regulations and NGO transparency standards,
          Scout Protective Network accepts charitable donations only through documented institutional banking channels
          and approved financial instruments. Online credit card / mobile money processing is maintained in audited staging mode.
        </p>
      </div>

      {/* Impact Areas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-6 space-y-3 bg-white">
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
            <Heart className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-base text-[#1E293B]">Youth Camp Scholarships</h4>
          <p className="text-xs text-[#64748B] leading-relaxed">
            ৳2,500 BDT covers full registration, uniform neckerchief, and meals for one youth member at an outdoor jamboree.
          </p>
        </Card>

        <Card className="p-6 space-y-3 bg-white">
          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-base text-[#1E293B]">Disaster Response Kits</h4>
          <p className="text-xs text-[#64748B] leading-relaxed">
            ৳5,000 BDT supplies a scout patrol with heavy-duty first aid kits, emergency water filters, and safety ropes.
          </p>
        </Card>

        <Card className="p-6 space-y-3 bg-white">
          <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-base text-[#1E293B]">Mangrove Nurseries</h4>
          <p className="text-xs text-[#64748B] leading-relaxed">
            ৳10,000 BDT establishes a coastal nursery capable of germinating 1,000 mangrove saplings for riverbank protection.
          </p>
        </Card>
      </div>

      {/* Bank Transfer Instructions */}
      <Card className="p-8 bg-white border border-[#CBD5E1] space-y-4">
        <h3 className="text-xl font-bold text-[#1E293B]">Institutional Banking Information</h3>
        <p className="text-xs text-[#64748B]">
          For verified organizational grants, institutional CSR contributions, and official wire transfers:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0]">
          <div>
            <span className="text-[#64748B] block font-sans">Account Name:</span>
            <strong className="text-[#1E293B]">Scout Protective Network Trust</strong>
          </div>
          <div>
            <span className="text-[#64748B] block font-sans">Bank:</span>
            <strong className="text-[#1E293B]">Dhaka Bank Ltd. (Dhanmondi Branch)</strong>
          </div>
          <div>
            <span className="text-[#64748B] block font-sans">Account Number:</span>
            <strong className="text-[#2563EB]">0171-XXXX-XXXX-XXXX [Placeholder]</strong>
          </div>
          <div>
            <span className="text-[#64748B] block font-sans">Routing / Swift:</span>
            <strong className="text-[#1E293B]">DHAKBDDH [Placeholder]</strong>
          </div>
        </div>

        <p className="text-xs text-[#64748B]">
          Please email wire receipts with donor identification to <a href="mailto:finance@spn.org" className="text-[#15803D] hover:underline">finance@spn.org</a> for formal tax-deductible acknowledgment.
        </p>
      </Card>
    </div>
  );
}
