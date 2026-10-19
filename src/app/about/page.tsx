import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, Target, Users, BookOpen, ArrowRight, HeartHandshake, CheckCircle } from 'lucide-react';

export const metadata = {
  title: 'About SPN',
  description: 'Learn about the history, guiding values, and organizational philosophy of Scout Protective Network.',
};

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Organizational Profile</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          About Scout Protective Network
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Scout Protective Network (SPN) is a dedicated youth-development organization formed to deliver
          principled scouting leadership, wilderness safety, and community service across Bangladesh while
          fostering international youth participation.
        </p>
      </div>

      {/* Hero Visual with Quote */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden shadow-lg border border-[#E2E8F0]">
          <Image
            src="/images/hero_scouts.jpg"
            alt="Scouts exploring the natural trails of Bangladesh"
            width={720}
            height={440}
            className="w-full h-[380px] object-cover"
          />
        </div>
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-[#DCFCE7]/30 border-[#86EFAC]/50 p-6 space-y-3">
            <h3 className="font-bold text-lg text-[#166534]">Our Guiding Scout Promise</h3>
            <blockquote className="text-sm italic text-[#334155] leading-relaxed border-l-2 border-[#15803D] pl-4">
              "On my honour, I promise to do my duty to society and our shared environment, to help other people at all times,
              to obey the Scout Law, and to protect the wellbeing and dignity of every youth explorer."
            </blockquote>
          </Card>
          <div className="space-y-3 text-sm text-[#475569] leading-relaxed">
            <p>
              SPN operates under modern youth welfare principles, combining time-tested scouting traditions with
              contemporary child protection protocols.
            </p>
            <p>
              We prioritize practical education: first aid, disaster readiness, environmental afforestation, and ethical
              patrol leadership.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/about/mission">
              <Button variant="primary">Mission & Values</Button>
            </Link>
            <Link href="/about/governance">
              <Button variant="outline">Governance</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#1E293B]">Uncompromising Safety</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Every troop excursion and meeting strictly adheres to two-deep adult leadership and vetted safeguarding standards.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#1E293B]">Inclusive Fellowship</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Open to youth from all backgrounds regardless of origin, creed, or economic standing. Merit badges earned on skill.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center font-bold">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-[#1E293B]">Civic & Disaster Relief</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Training youth to be active civic first responders during floodings, cyclones, heatwaves, and community emergencies.
          </p>
        </Card>
      </div>

      {/* Transparent Disclaimer Box */}
      <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#64748B] space-y-2">
        <h4 className="font-bold text-[#1E293B] text-sm">Transparency Regarding Organizational Status</h4>
        <p>
          Scout Protective Network is an independent non-governmental organization registered under applicable civil
          societies statutes in Bangladesh. SPN maintains no formal endorsement or institutional affiliation with
          Bangladesh Scouts or the World Organization of the Scout Movement (WOSM) unless confirmed by public bilateral decree.
        </p>
      </div>
    </div>
  );
}
