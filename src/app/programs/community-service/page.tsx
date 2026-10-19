import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { HeartHandshake, CheckCircle2, ShieldAlert } from 'lucide-react';

export const metadata = {
  title: 'Community Service & Disaster Relief',
  description: 'Disaster response training, civic volunteering, and community assistance initiatives across Bangladesh.',
};

export default function CommunityServicePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="info">Program Pillar 2</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Community Service & Disaster Relief
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          In a country facing severe climate vulnerabilities, cyclones, and seasonal floods, SPN scouts are
          trained to be reliable, disciplined civic helpers and community relief volunteers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg border border-[#E2E8F0]">
          <Image
            src="/images/community_service.jpg"
            alt="Scouts engaged in community relief and environmental planting"
            width={720}
            height={440}
            className="w-full h-[360px] object-cover"
          />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-2xl font-bold text-[#1E293B]">Prepared for Rapid Civic Action</h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            Scouts participate in simulated disaster logistics drills, emergency water purification, first-aid
            triage assistance, and vulnerable population support during monsoon floods.
          </p>
          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
              <span>Certified disaster readiness training</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
              <span>Emergency dry-food packaging & flood relief</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
              <span>Blood donation network coordination</span>
            </div>
          </div>
          <div className="pt-4">
            <Link href="/volunteer">
              <Button variant="secondary">Volunteer with Our Patrols</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
