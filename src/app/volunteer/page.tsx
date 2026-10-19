import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Users, HeartHandshake, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Volunteer Opportunities',
  description: 'Apply as an adult scout leader, outdoor skills instructor, or youth safeguarding mentor.',
};

export default function VolunteerPage() {
  const roles = [
    {
      title: 'Scout Troop Leader / Mentor',
      type: 'Weekly Mentorship',
      commitment: '4–6 hours / week',
      requirements: 'Age 25+, clear background vetting, completion of SPN Safeguarding Module, passion for youth character development.',
      desc: 'Guide a patrol of junior or rover scouts through campcraft, navigation, and community service projects.',
    },
    {
      title: 'Field Medical Volunteer / First Responder',
      type: 'Event-Based',
      commitment: 'During seasonal camp jamborees',
      requirements: 'Medical/Nursing background or certified First Aid / CPR qualification.',
      desc: 'Manage camp first-aid stations, conduct wellness checks, and supervise field hydration & outdoor safety.',
    },
    {
      title: 'Environmental Campaign Coordinator',
      type: 'Project-Based',
      commitment: '2–3 weekends / month',
      requirements: 'Background in environmental science, forestry, or community civic organizing.',
      desc: 'Organize mangrove restoration expeditions, plastic-free river initiatives, and local sapling planting.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Adult Leadership</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Volunteer & Adult Leadership Opportunities
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Adult volunteers are the backbone of safe scouting. We welcome dedicated adults who uphold the Scout Promise
          and are willing to undergo mandatory background checks and safeguarding certification.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {roles.map((r, i) => (
          <Card key={i} hoverEffect className="p-6 flex flex-col justify-between space-y-6 bg-white border border-[#CBD5E1]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="mint">{r.type}</Badge>
                <span className="text-xs font-semibold text-[#64748B]">{r.commitment}</span>
              </div>
              <h3 className="text-xl font-bold text-[#1E293B]">{r.title}</h3>
              <p className="text-xs text-[#475569] leading-relaxed">{r.desc}</p>
              <div className="pt-3 border-t border-[#F1F5F9] text-xs text-[#64748B]">
                <strong>Requirements:</strong> {r.requirements}
              </div>
            </div>

            <div>
              <Link href="/membership/apply?category=4">
                <Button variant="primary" size="sm" className="w-full text-xs">
                  Apply for this Role <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-2 text-xs text-[#1E3A8A]">
        <h4 className="font-bold text-sm">Mandatory Safe Recruitment Guidance</h4>
        <p>
          All adult volunteer applicants must provide government identity verification, two character references,
          police clearance where applicable, and pass the SPN Safeguarding Assessment before any contact with youth members.
        </p>
      </div>
    </div>
  );
}
