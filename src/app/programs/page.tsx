import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TiltCard } from '@/components/ui/TiltCard';
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/ui/AnimatedElements';
import { Compass, HeartHandshake, TreePine, Award, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Scouting Programs',
  description: 'Explore the 4 core program pillars of Scout Protective Network: Leadership, Community Service, Environmental Action, and Skills Training.',
};

export default function ProgramsHubPage() {
  const programs = [
    {
      slug: 'youth-leadership',
      title: 'Youth Leadership & Patrol Governance',
      desc: 'Developing self-confidence, ethical decision making, and teamwork through the traditional patrol system and leadership summits.',
      icon: <Compass className="w-6 h-6 text-[#15803D]" />,
      color: 'bg-[#DCFCE7]',
      features: ['Patrol system democracy', 'Public speaking & debate', 'Ethical leadership workshops', 'Annual Youth Parliament'],
    },
    {
      slug: 'community-service',
      title: 'Community Service & Disaster Relief',
      desc: 'Preparing scouts to be active, compassionate civic responders during local hardships, floods, cyclones, and humanitarian challenges.',
      icon: <HeartHandshake className="w-6 h-6 text-[#2563EB]" />,
      color: 'bg-[#DBEAFE]',
      features: ['Disaster readiness simulations', 'First response logistics', 'Winter relief distribution', 'Community health outreach'],
    },
    {
      slug: 'environmental-protection',
      title: 'Environmental Protection & Climate Action',
      desc: 'Hands-on conservation initiatives protecting Bangladesh’s unique river deltas, mangroves, and biodiversity hotspots.',
      icon: <TreePine className="w-6 h-6 text-[#D97706]" />,
      color: 'bg-[#FEF3C7]',
      features: ['Mangrove restoration patrols', 'Plastic-free waterway cleanups', 'Leave No Trace ethics', 'Native tree nurseries'],
    },
    {
      slug: 'skills-training',
      title: 'Outdoor Skills, Campcraft & Safety',
      desc: 'Pioneering, compass navigation, survival shelter building, and certified emergency first response.',
      icon: <Award className="w-6 h-6 text-[#7E22CE]" />,
      color: 'bg-[#F3E8FF]',
      features: ['Topographic map & compass navigation', 'Pioneering & knot craft', 'Wilderness first aid', 'Leave-no-trace campfire cooking'],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <FadeIn direction="up" className="max-w-3xl space-y-4">
        <Badge variant="mint">Curriculum & Pathways</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Core Scouting Programs
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Our four interconnected program pillars combine hands-on outdoor adventure with character building,
          community service, and rigorous safeguarding standards.
        </p>
      </FadeIn>

      {/* Program Pillars Grid with 3D Tilt */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {programs.map((prog) => (
          <StaggerItem key={prog.slug}>
            <TiltCard maxTilt={8} scaleHover={1.02} className="p-8 h-full flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl ${prog.color} flex items-center justify-center`}>
                    {prog.icon}
                  </div>
                  <h2 className="text-xl font-bold text-[#1E293B]">{prog.title}</h2>
                </div>
                <p className="text-sm text-[#475569] leading-relaxed">{prog.desc}</p>
                <div className="space-y-2 pt-2 border-t border-[#F1F5F9]">
                  {prog.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-[#334155]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Link href={`/programs/${prog.slug}`}>
                  <Button variant="primary" className="w-full">
                    Explore Pillar Details <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </TiltCard>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Banner */}
      <FadeIn direction="up">
        <div className="rounded-3xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] p-8 lg:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl">
            <h3 className="text-2xl font-bold">Ready to participate in an expedition?</h3>
            <p className="text-xs text-[#DBEAFE] leading-relaxed">
              Check the upcoming events calendar for field jamborees, wilderness navigation trails, and campcraft workshops.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/events">
              <Button variant="yellow" size="md">View Upcoming Events</Button>
            </Link>
            <Link href="/membership/apply">
              <Button variant="outline" size="md" className="bg-transparent border-white text-white hover:bg-white/10">
                Join as Scout
              </Button>
            </Link>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
