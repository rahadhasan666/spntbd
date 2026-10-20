import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Award, ShieldCheck, TreePine, HeartHandshake, Compass, Flame, ArrowRight } from 'lucide-react';

import pool from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Awards & Badges',
  description: 'Scout Protective Network merit badge catalog, progression ranks, and leadership honors.',
};

async function getBadges() {
  const itemsMap = new Map<string, any>();

  // 1. Fetch from spn_admin_content
  try {
    const adminRes = await pool.query(
      `SELECT id, title, data, created_at FROM spn_admin_content WHERE content_type = 'challenges' ORDER BY created_at DESC`
    );
    for (const row of adminRes.rows) {
      itemsMap.set(row.id, {
        id: row.id,
        title: row.title || row.data?.title,
        category: row.data?.category || 'Outdoor Skills',
        criteria: row.data?.criteria || row.data?.description || '',
        hours: row.data?.points || row.data?.requiredHours || 20,
        imageUrl: row.data?.imageUrl || row.data?.badgeUrl,
        badgeName: row.data?.badgeName || row.title,
        color: 'bg-[#DCFCE7]',
      });
    }
  } catch (err) {
    console.warn('Error fetching badges from spn_admin_content:', err);
  }

  // 2. Fetch from awards table
  try {
    const awRes = await pool.query(`SELECT * FROM awards ORDER BY id ASC`);
    for (const aw of awRes.rows) {
      if (!itemsMap.has(String(aw.id))) {
        itemsMap.set(String(aw.id), {
          id: String(aw.id),
          title: aw.title,
          category: aw.category,
          criteria: aw.criteria,
          hours: aw.required_hours || 15,
          color: 'bg-[#DBEAFE]',
        });
      }
    }
  } catch (e) {}

  return Array.from(itemsMap.values());
}

export default async function AwardsPage() {
  const dynamicBadges = await getBadges();

  const fallbackBadges = [
    {
      title: 'Wilderness First Responder',
      category: 'Health & Safety',
      color: 'bg-[#FEE2E2]',
      hours: 20,
      criteria: 'Demonstrated proficiency in CPR, spinal immobilization, shock management, and emergency transport under field conditions.',
    },
    {
      title: 'Environmental Guardian',
      category: 'Conservation',
      color: 'bg-[#DCFCE7]',
      hours: 25,
      criteria: 'Logged 25 verified community service hours in native mangrove/afforestation planting and wetland conservation.',
    },
    {
      title: 'Master Pioneer',
      category: 'Campcraft',
      color: 'bg-[#FEF3C7]',
      hours: 15,
      criteria: 'Built an aerial ropeway bridge and a 12-foot observation tower using traditional square and diagonal lashings.',
    },
    {
      title: 'Civic Relief Specialist',
      category: 'Community Service',
      color: 'bg-[#DBEAFE]',
      hours: 30,
      criteria: 'Organized community flood response logistics, water purification distribution, and elderly assistance during hardships.',
    },
    {
      title: 'Patrol Leadership Honor',
      category: 'Governance',
      color: 'bg-[#F3E8FF]',
      hours: 40,
      criteria: 'Successfully guided a patrol of 6 junior scouts through a 4-day backcountry expedition with zero safety infractions.',
    },
  ];

  const badges = dynamicBadges.length > 0 ? dynamicBadges : fallbackBadges;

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
        {badges.map((b: any, i: number) => (
          <Card key={b.id || i} hoverEffect className="p-6 flex flex-col justify-between space-y-4 bg-white border border-[#CBD5E1]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                {b.imageUrl ? (
                  <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#CBD5E1] bg-[#F8FAFC]">
                    <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className={`w-12 h-12 rounded-2xl ${b.color || 'bg-[#DCFCE7]'} flex items-center justify-center`}>
                    <Award className="w-6 h-6 text-[#15803D]" />
                  </div>
                )}
                <Badge variant="neutral">{b.hours} Service / Skill Points</Badge>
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
