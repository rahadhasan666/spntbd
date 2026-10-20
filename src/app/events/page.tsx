import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { TiltCard } from '@/components/ui/TiltCard';
import { FadeIn, StaggerContainer, StaggerItem } from '@/components/ui/AnimatedElements';
import { Calendar, MapPin, Users, Clock, ArrowRight, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'Events & Camps',
  description: 'Upcoming jamborees, wilderness expeditions, campcraft training, and youth leadership summits.',
};

async function getEvents() {
  const itemsMap = new Map<string, any>();

  // 1. Fetch from spn_admin_content
  try {
    const adminRes = await pool.query(
      `SELECT id, title, data, created_at FROM spn_admin_content WHERE content_type = 'events' ORDER BY created_at DESC`
    );
    for (const row of adminRes.rows) {
      itemsMap.set(row.id, {
        id: row.id,
        title: row.title || row.data?.title,
        slug: row.data?.slug || (row.title || row.id).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        category: row.data?.category || 'Expedition',
        location_name: row.data?.locationName || row.data?.location || 'National Headquarters, Dhaka',
        start_time: row.data?.startTime || row.data?.start_time || new Date().toISOString(),
        end_time: row.data?.endTime || row.data?.end_time || new Date(Date.now() + 86400000 * 2).toISOString(),
        capacity: Number(row.data?.capacity) || 50,
        registered_count: Number(row.data?.registered_count) || 0,
        description: row.data?.description || '',
        chapter_name: row.data?.chapter || 'SPN National Wing',
      });
    }
  } catch (err) {
    console.warn('Error fetching events from spn_admin_content:', err);
  }

  // 2. Fetch from events table
  try {
    const res = await pool.query(
      `SELECT e.*, c.name as chapter_name, c.region as chapter_region
       FROM events e
       LEFT JOIN chapters c ON c.id = e.chapter_id
       WHERE e.is_published = TRUE
       ORDER BY e.start_time ASC`
    );
    for (const ev of res.rows) {
      if (!itemsMap.has(String(ev.id))) {
        itemsMap.set(String(ev.id), ev);
      }
    }
  } catch (err) {
    console.error('Error fetching events:', err);
  }

  return Array.from(itemsMap.values());
}

export default async function EventsIndexPage() {
  const events = await getEvents();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <FadeIn direction="up" className="max-w-3xl space-y-4">
        <Badge variant="mint">Expeditions & Gatherings</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Events & Camp Expeditions
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          From wilderness survival weekends in the Sylhet hills to coastal environmental cleanups in the Sundarbans,
          explore safe outdoor adventures designed to build lifelong resilience.
        </p>
      </FadeIn>

      {/* Events List with 3D Tilt */}
      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {events.map((evt: any) => {
          const isFull = evt.registered_count >= evt.capacity;
          const isPast = new Date(evt.end_time) < new Date();

          return (
            <StaggerItem key={evt.id}>
              <TiltCard maxTilt={8} scaleHover={1.02} className="p-6 h-full flex flex-col justify-between space-y-6 bg-white border border-[#CBD5E1]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant={isFull ? 'warning' : 'mint'}>
                      {evt.category}
                    </Badge>
                    <span className="text-xs text-[#64748B] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(evt.start_time).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-[#1E293B] leading-snug">{evt.title}</h3>
                    <p className="text-xs font-semibold text-[#15803D]">{evt.chapter_name || 'National SPN Event'}</p>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">
                    {evt.description}
                  </p>

                  <div className="space-y-1.5 pt-3 border-t border-[#F1F5F9] text-xs text-[#334155]">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#15803D] shrink-0" />
                      <span>{evt.location_name}</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-[#64748B]">
                      <Users className="w-4 h-4 text-[#2563EB] shrink-0" />
                      <span>
                        Roster: <strong>{evt.registered_count}</strong> / {evt.capacity} registered
                        {isFull && <span className="text-[#D97706] font-medium ml-1">(Waitlist Active)</span>}
                      </span>
                    </p>
                  </div>
                </div>

                <div>
                  <Link href={`/events/${evt.slug}`}>
                    <Button variant={isFull ? 'secondary' : 'primary'} size="sm" className="w-full">
                      {isFull ? 'Join Priority Waitlist' : 'View Details & Register'}
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              </TiltCard>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </div>
  );
}
