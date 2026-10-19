import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TreePine, CheckCircle2, Globe } from 'lucide-react';

export const metadata = {
  title: 'Environmental Protection & Climate Action',
  description: 'Mangrove afforestation, clean river initiatives, and Leave No Trace environmental conservation in Bangladesh.',
};

export default function EnvironmentalProtectionPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="warning">Program Pillar 3</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Environmental Protection & Climate Action
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          From the fragile mangrove eco-systems of the Sundarbans to tea garden hill forests in Sylhet,
          our scouts stand as frontline guardians of biodiversity and environmental health.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg border border-[#E2E8F0]">
          <Image
            src="/images/community_service.jpg"
            alt="Scouts planting native saplings in community conservation"
            width={720}
            height={440}
            className="w-full h-[360px] object-cover"
          />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-2xl font-bold text-[#1E293B]">Active Conservation Campaigns</h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            Every scout troop pledges minimum annual conservation hours, participating in native tree planting,
            wetland preservation, and plastic reduction drives across regional rivers and parks.
          </p>
          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
              <span>Coastal mangrove planting expeditions</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
              <span>Zero-waste camping & Leave No Trace principles</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#D97706]" />
              <span>Community water quality testing & education</span>
            </div>
          </div>
          <div className="pt-4">
            <Link href="/events">
              <Button variant="primary">Join Next Eco-Camp</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
