import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Award, ShieldCheck, TreePine, HeartHandshake, Compass, Flame, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Awards & Badges',
  description: 'Scout Protective Network merit badge catalog, progression ranks, and leadership honors.',
};

export default function AwardsPage() {
  const badges = [
    {
      title: 'Wilderness First Responder',
      category: 'Health & Safety',
      icon: <Award className="w-6 h-6 text-[#DC2626]" />,
      color: 'bg-[#FEE2E2]',
      hours: 20,
      criteria: 'Demonstrated proficiency in CPR, spinal immobilization, shock management, and emergency transport under field conditions.',
    },
    {
      title: 'Environmental Guardian',
      category: 'Conservation',
      icon: <TreePine className="w-6 h-6 text-[#15803D]" />,
      color: 'bg-[#DCFCE7]',
      hours: 25,
      criteria: 'Logged 25 verified community service hours in native mangrove/afforestation planting and wetland conservation.',
    },
    {
      title: 'Master Pioneer',
      category: 'Campcraft',
      icon: <Flame className="w-6 h-6 text-[#D97706]" />,
      color: 'bg-[#FEF3C7]',
      hours: 15,
      criteria: 'Built an aerial ropeway bridge and a 12-foot observation tower using traditional square and diagonal lashings.',
    },
    {
      title: 'Civic Relief Specialist',
      category: 'Community Service',
      icon: <HeartHandshake className="w-6 h-6 text-[#2563EB]" />,
      color: 'bg-[#DBEAFE]',
      hours: 30,
      criteria: 'Organized community flood response logistics, water purification distribution, and elderly assistance during hardships.',
    },
    {
      title: 'Patrol Leadership Honor',
      category: 'Governance',
      icon: <Compass className="w-6 h-6 text-[#7E22CE]" />,
      color: 'bg-[#F3E8FF]',
      hours: 40,
      criteria: 'Successfully guided a patrol of 6 junior scouts through a 4-day backcountry expedition with zero safety infractions.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Merit Recognition</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Awards & Merit Badges
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          SPN recognition badges are earned through verifiable practical skill demonstrations, approved community service
          hours, and rigorous assessor evaluation. Never granted by simply clicking a button.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {badges.map((b, i) => (
          <Card key={i} hoverEffect className="p-6 flex flex-col justify-between space-y-4 bg-white border border-[#CBD5E1]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className={`w-12 h-12 rounded-2xl ${b.color} flex items-center justify-center`}>
                  {b.icon}
                </div>
                <Badge variant="neutral">{b.hours} Service Hours Required</Badge>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#64748B] block">{b.category}</span>
                <h3 className="text-xl font-bold text-[#1E293B]">{b.title}</h3>
              </div>

              <p className="text-xs text-[#475569] leading-relaxed border-t border-[#F1F5F9] pt-3">
                <strong>Requirements:</strong> {b.criteria}
              </p>
            </div>

            <div className="pt-2">
              <Link href="/dashboard">
                <Button variant="outline" size="sm" className="w-full text-xs">
                  Submit Evidence for Assessor Review
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
