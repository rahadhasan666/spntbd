import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Award, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Outdoor Skills & Campcraft',
  description: 'Pioneering, knotcraft, wilderness navigation, map reading, and outdoor safety skills training.',
};

export default function SkillsTrainingPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Program Pillar 4</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Outdoor Skills, Campcraft & Safety
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Mastering the wilderness requires discipline, physical resilience, and technical craft: from tying
          complex lashings to orienteering across dense hills without digital signals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg border border-[#E2E8F0]">
          <Image
            src="/images/skills_training.jpg"
            alt="Scouts learning pioneering knot craft and first aid outdoors"
            width={720}
            height={440}
            className="w-full h-[360px] object-cover"
          />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-2xl font-bold text-[#1E293B]">Essential Craftsmanship</h3>
          <p className="text-sm text-[#475569] leading-relaxed">
            Our progressive curriculum teaches scouts practical survival and campcraft skills, enabling them
            to construct signal towers, safely handle cutting tools, navigate with compasses, and pitch weather-tight shelters.
          </p>
          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              <span>Pioneering knots, hitches, and timber lashings</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              <span>Topographic map reading & orienteering</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#334155]">
              <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
              <span>Wilderness first aid & stretcher construction</span>
            </div>
          </div>
          <div className="pt-4 flex gap-3">
            <Link href="/training">
              <Button variant="primary">Visit Training Center</Button>
            </Link>
            <Link href="/awards">
              <Button variant="outline">View Badges</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
