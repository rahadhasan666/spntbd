import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Shield, User, Award, ArrowRight, Info } from 'lucide-react';

export const metadata = {
  title: 'Leadership & Patrols',
  description: 'Organizational leadership, interim executive committee, and youth patrol leadership structure.',
};

export default function LeadershipPage() {
  const leadershipRoster = [
    {
      role: 'Designated Safeguarding Officer (DSL)',
      name: 'Dr. Nusrat Jahan',
      credentials: 'MBBS, Certified Child Safeguarding Specialist',
      responsibility: 'Direct oversight of child protection standards, confidential investigations, and leader background vetting.',
      status: 'Appointed Lead',
    },
    {
      role: 'National Program & Expedition Director',
      name: 'Tanzim Ahmed',
      credentials: 'Senior Scout Wood Badge (Holder), Wilderness First Responder',
      responsibility: 'Field expedition safety protocols, national jamborees, and youth leadership training curriculum.',
      status: 'Appointed Lead',
    },
    {
      role: 'Head of Youth Council & Patrol Governance',
      name: '[Youth Council Chair - Annual Election Slot]',
      credentials: 'Elected Rover Scout Representative (Ages 18-25)',
      responsibility: 'Ensuring youth voice and scout council proposals directly inform executive decisions.',
      status: 'Annual Youth Election',
    },
    {
      role: 'International Relations & Fellowship Officer',
      name: '[Open Selection / Expatriate Liaison Slot]',
      credentials: 'International Scout Fellowship Coordinator',
      responsibility: 'Cross-border scout exchanges, disaster readiness best practices, and diaspora chapter coordination.',
      status: 'Selection Open',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Organizational Roster</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Leadership & Patrol Governance
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          SPN is governed by a merit-based, safeguarding-certified leadership team alongside an independent youth council.
        </p>
      </div>

      {/* Notice regarding placeholders */}
      <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E3A8A] flex items-start gap-3">
        <Info className="w-4 h-4 shrink-0 text-[#2563EB] mt-0.5" />
        <div>
          <strong>Transparency Notice:</strong> In adherence to our strict governance policy, unverified or fabricated
          officers are never published. Leadership positions below reflect currently appointed interim officers and
          verified open election slots.
        </div>
      </div>

      {/* Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {leadershipRoster.map((leader, i) => (
          <Card key={i} className="p-6 space-y-4 bg-white border border-[#E2E8F0]">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#1E293B]">{leader.name}</h3>
                  <p className="text-xs font-semibold text-[#15803D]">{leader.role}</p>
                </div>
              </div>
              <Badge variant={leader.status.includes('Appointed') ? 'success' : 'neutral'}>
                {leader.status}
              </Badge>
            </div>
            <p className="text-xs text-[#64748B]">
              <strong>Qualifications:</strong> {leader.credentials}
            </p>
            <p className="text-xs text-[#475569] leading-relaxed border-t border-[#F1F5F9] pt-3">
              {leader.responsibility}
            </p>
          </Card>
        ))}
      </div>

      {/* Youth Patrol System */}
      <Card className="p-8 bg-gradient-to-br from-white to-[#DCFCE7]/20 border border-[#86EFAC]/40 space-y-4">
        <h3 className="text-2xl font-bold text-[#166534]">The Youth Patrol Leadership System</h3>
        <p className="text-sm text-[#475569] leading-relaxed max-w-3xl">
          At the chapter level, scouting operates through patrols: small groups of 6 to 8 scouts led by an elected
          Patrol Leader (PL) and Assistant Patrol Leader (APL). This system fosters peer responsibility, democratic decision
          making, and hands-on organizational governance from an early age.
        </p>
        <div className="pt-2">
          <Link href="/programs/youth-leadership">
            <Button variant="primary" size="sm">
              Learn How Patrol Leadership Works <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
