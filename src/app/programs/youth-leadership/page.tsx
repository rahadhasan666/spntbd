import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Compass, Users, CheckCircle2, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Youth Leadership Program',
  description: 'Empowering young scouts through democratic patrol leadership, conflict resolution, and self-governance.',
};

export default function YouthLeadershipPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Program Pillar 1</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Youth Leadership & Patrol Governance
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          The heart of scouting is empowering young individuals to lead themselves and their peers with empathy,
          humility, and ethical backbone.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg border border-[#E2E8F0]">
          <Image
            src="/images/hero_scouts.jpg"
            alt="Scout patrol leading expedition"
            width={720}
            height={440}
            className="w-full h-[360px] object-cover"
          />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-2xl font-bold text-[#1E293B]">The Patrol Method in Action</h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            Instead of adult-directed instruction, scouting places youth into self-reliant patrols of 6–8 members.
            Each patrol elects its own leader, plans meals, maintains equipment, and resolves challenges collaboratively.
          </p>
          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              <span>Democratic election of Patrol Leaders</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              <span>Conflict mediation & communication workshops</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              <span>Youth representation on Chapter Leadership Councils</span>
            </div>
          </div>
          <div className="pt-4">
            <Link href="/membership/apply">
              <Button variant="primary">Join as Youth Member</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
