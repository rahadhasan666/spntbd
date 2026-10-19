import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TiltCard } from '@/components/ui/TiltCard';
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/ui/AnimatedElements';
import { MapPin, Mail, Calendar, Users, ArrowRight, ShieldCheck, Globe } from 'lucide-react';

export const metadata = {
  title: 'Chapters Directory',
  description: 'Discover Scout Protective Network local and international chapters across Bangladesh and global hubs.',
};

async function getChapters() {
  try {
    const res = await pool.query(
      `SELECT c.*, 
              (SELECT count(*) FROM chapter_members cm WHERE cm.chapter_id = c.id) as member_count,
              (SELECT count(*) FROM events e WHERE e.chapter_id = c.id AND e.is_published = TRUE) as event_count
       FROM chapters c
       WHERE c.status = 'active'
       ORDER BY c.country ASC, c.name ASC`
    );
    return res.rows;
  } catch (err) {
    console.error('Error fetching chapters:', err);
    return [];
  }
}

export default async function ChaptersDirectoryPage() {
  const chapters = await getChapters();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <FadeIn direction="up" className="max-w-3xl space-y-4">
        <Badge variant="mint">Global Chapters</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Chapters & Regional Network
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          SPN operates through decentralized local chapters in Bangladesh and international liaison hubs.
          All chapters meet at verified civic facilities — private youth residences are strictly never used as meeting hubs.
        </p>
      </FadeIn>

      {/* Chapters Grid with 3D Tilt */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {chapters.map((ch: any) => (
          <StaggerItem key={ch.id}>
            <TiltCard maxTilt={8} scaleHover={1.02} className="p-8 h-full flex flex-col justify-between space-y-6 bg-white border border-[#CBD5E1]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#2563EB] bg-[#DBEAFE] px-2.5 py-1 rounded-md">
                      {ch.code}
                    </span>
                    <Badge variant={ch.country === 'Bangladesh' ? 'mint' : 'info'}>
                      {ch.country}
                    </Badge>
                  </div>
                  <span className="text-xs text-[#64748B] font-medium">Est. {ch.established_year}</span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-[#1E293B]">{ch.name}</h3>
                  <p className="text-xs font-semibold text-[#15803D]">{ch.region} • {ch.division}</p>
                </div>

                <p className="text-sm text-[#475569] leading-relaxed">{ch.description}</p>

                <div className="space-y-2 pt-3 border-t border-[#F1F5F9] text-xs text-[#334155]">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <span>
                      <strong>Verified Meeting Hub:</strong> {ch.meeting_hub_address}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span>
                      <strong>Contact:</strong> <a href={`mailto:${ch.contact_email}`} className="hover:underline">{ch.contact_email}</a>
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 text-center text-xs">
                  <div className="bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2E8F0]">
                    <span className="block text-[11px] text-[#64748B]">Active Members</span>
                    <strong className="text-sm text-[#1E293B]">{ch.member_count}</strong>
                  </div>
                  <div className="bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2E8F0]">
                    <span className="block text-[11px] text-[#64748B]">Upcoming Events</span>
                    <strong className="text-sm text-[#1E293B]">{ch.event_count}</strong>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Link href={`/chapters/${ch.code}`}>
                  <Button variant="primary" size="md" className="w-full">
                    View Chapter Profile & Patrols <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </TiltCard>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* Start a chapter CTA */}
      <div className="p-8 rounded-3xl bg-[#F8FAFC] border border-[#CBD5E1] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <h3 className="text-xl font-bold text-[#1E293B]">Want to establish an SPN Chapter in your district?</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Eligible adult scout leaders who have completed background checks and safeguarding training can apply
            for an official chapter charter.
          </p>
        </div>
        <div>
          <Link href="/contact?topic=charter">
            <Button variant="outline">Apply for Chapter Charter</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
