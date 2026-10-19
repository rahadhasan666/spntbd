import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Target, Eye, Compass, Heart, Shield, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Mission & Vision',
  description: 'The core mission, vision, and organizational values driving Scout Protective Network.',
};

export default function MissionPage() {
  const values = [
    {
      title: 'Integrity & Honour',
      desc: 'Acting with truthfulness, accountability, and ethical consistency in every scouting circumstance.',
    },
    {
      title: 'Active Stewardship',
      desc: 'Protecting fragile ecosystems, rivers, forests, and public commons across Bangladesh.',
    },
    {
      title: 'Preparedness for Service',
      desc: 'Remaining trained, resilient, and ready to assist during emergencies and community hardships.',
    },
    {
      title: 'Inviolable Child Protection',
      desc: 'Ensuring every minor explorer is guarded against physical, emotional, or digital harm.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Strategic Foundations</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Mission, Vision & Core Values
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Guiding principles that steer our youth development curricula, volunteer troop activities, and community partnerships.
        </p>
      </div>

      {/* Mission & Vision Side by Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="p-8 border-2 border-[#15803D]/20 bg-gradient-to-br from-white to-[#DCFCE7]/20 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-[#1E293B]">Our Mission</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            To educate, inspire, and empower young people through value-based non-formal scouting education,
            equipping them with outdoor competence, civic courage, disaster readiness, and ethical leadership to build
            resilient, compassionate communities.
          </p>
        </Card>

        <Card className="p-8 border-2 border-[#2563EB]/20 bg-gradient-to-br from-white to-[#DBEAFE]/20 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center">
            <Eye className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-[#1E293B]">Our Vision</h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            A world where every scout journey is safe, empowering, and transformative — where young leaders from
            Bangladesh and across the globe champion environmental balance, emergency resilience, and human dignity.
          </p>
        </Card>
      </div>

      {/* Values Grid */}
      <div className="space-y-6">
        <div className="text-center max-w-xl mx-auto">
          <h3 className="text-2xl font-bold text-[#1E293B]">The SPN Scout Values</h3>
          <p className="text-xs text-[#64748B] mt-1">Four enduring tenets guiding every patrol and leader</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((v, i) => (
            <Card key={i} className="p-6 space-y-3">
              <div className="flex items-center gap-2 text-[#15803D] font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                {v.title}
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">{v.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Call to action */}
      <div className="p-8 rounded-3xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <h4 className="font-bold text-lg text-[#1E293B]">Ready to live these values?</h4>
          <p className="text-xs text-[#64748B]">Enroll in an active chapter or apply as an adult scout leader.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/membership/apply">
            <Button variant="primary">Apply for Membership</Button>
          </Link>
          <Link href="/programs">
            <Button variant="outline">Explore Programs</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
