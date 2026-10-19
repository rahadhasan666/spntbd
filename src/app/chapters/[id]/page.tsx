import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { MapPin, Mail, Calendar, ArrowLeft, ArrowRight, ShieldCheck, Users } from 'lucide-react';

export const metadata = {
  title: 'Chapter Profile',
  description: 'Detailed information, meeting hub location, and activities for Scout Protective Network chapter.',
};

async function getChapterByCode(code: string) {
  try {
    const res = await pool.query(
      `SELECT c.*,
              (SELECT count(*) FROM chapter_members cm WHERE cm.chapter_id = c.id) as member_count
       FROM chapters c
       WHERE UPPER(c.code) = $1 OR c.id::text = $1`,
      [code.trim().toUpperCase()]
    );
    if (res.rows.length === 0) return null;

    const chapter = res.rows[0];

    const eventsRes = await pool.query(
      `SELECT id, title, slug, category, start_time, location_name
       FROM events
       WHERE chapter_id = $1 AND is_published = TRUE
       ORDER BY start_time ASC`,
      [chapter.id]
    );

    return { chapter, events: eventsRes.rows };
  } catch (err) {
    console.error('Error fetching chapter:', err);
    return null;
  }
}

export default async function ChapterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getChapterByCode(id);

  if (!data) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1E293B]">Chapter Not Found</h1>
        <p className="text-xs text-[#64748B]">No chapter matches code {id}.</p>
        <Link href="/chapters">
          <Button variant="outline">Back to Chapters Directory</Button>
        </Link>
      </div>
    );
  }

  const { chapter, events } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <Link href="/chapters" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#15803D]">
        <ArrowLeft className="w-4 h-4" />
        Back to Chapters
      </Link>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold text-[#2563EB] bg-[#DBEAFE] px-3 py-1 rounded-md">
            {chapter.code}
          </span>
          <Badge variant="mint">{chapter.country}</Badge>
          <Badge variant="neutral">Est. {chapter.established_year}</Badge>
        </div>

        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight">{chapter.name}</h1>
        <p className="text-sm font-semibold text-[#15803D]">{chapter.region} • {chapter.division}</p>
        <p className="text-base text-[#475569] leading-relaxed max-w-3xl">{chapter.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 md:col-span-2 space-y-4 bg-white">
          <h3 className="font-bold text-lg text-[#1E293B]">Meeting Hub & Local Operations</h3>
          <div className="space-y-3 text-xs text-[#334155]">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span>
                <strong>Official Physical Hub:</strong> {chapter.meeting_hub_address}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
              <span>
                <strong>Coordinator Email:</strong>{' '}
                <a href={`mailto:${chapter.contact_email}`} className="hover:underline text-[#2563EB]">
                  {chapter.contact_email}
                </a>
              </span>
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
              <span>
                <strong>Safety Verification:</strong> Chapter operates under verified two-deep adult leadership standard.
              </span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] flex gap-3">
            <Link href={`/membership/apply?chapter=${chapter.id}`}>
              <Button variant="primary">Join This Chapter</Button>
            </Link>
            <Link href={`/contact?chapter=${chapter.code}`}>
              <Button variant="outline">Contact Coordinator</Button>
            </Link>
          </div>
        </Card>

        <Card className="p-6 space-y-4 bg-[#F8FAFC]">
          <h4 className="font-bold text-sm text-[#1E293B]">Chapter Events</h4>
          {events.length > 0 ? (
            <div className="space-y-3">
              {events.map((evt: any) => (
                <div key={evt.id} className="p-3 bg-white rounded-xl border border-[#E2E8F0] space-y-1">
                  <span className="text-[10px] text-[#15803D] font-bold block">{evt.category}</span>
                  <Link href={`/events/${evt.slug}`} className="font-bold text-xs text-[#1E293B] hover:underline block">
                    {evt.title}
                  </Link>
                  <span className="text-[10px] text-[#64748B] block">
                    {new Date(evt.start_time).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#64748B]">No chapter-specific events currently scheduled.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
