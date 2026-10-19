import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EventRegisterForm } from './EventRegisterForm';
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  ArrowLeft,
  ShieldCheck,
  FileCheck,
  AlertTriangle,
} from 'lucide-react';

export const metadata = {
  title: 'Event Details & Registration',
  description: 'Detailed expedition logistics, capacity, risk assessment, and registration portal.',
};

async function getEventBySlug(slug: string) {
  try {
    const res = await pool.query(
      `SELECT e.*, c.name as chapter_name, c.region as chapter_region
       FROM events e
       LEFT JOIN chapters c ON c.id = e.chapter_id
       WHERE e.slug = $1 OR e.id::text = $1`,
      [slug]
    );

    if (res.rows.length === 0) return null;
    return res.rows[0];
  } catch (err) {
    console.error('Error fetching event by slug:', err);
    return null;
  }
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1E293B]">Event Not Found</h1>
        <p className="text-xs text-[#64748B]">No expedition matches slug {slug}.</p>
        <Link href="/events">
          <Button variant="outline">Back to Events Calendar</Button>
        </Link>
      </div>
    );
  }

  const isFull = event.registered_count >= event.capacity;
  const isPast = new Date(event.end_time) < new Date();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <Link href="/events" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#15803D]">
        <ArrowLeft className="w-4 h-4" />
        Back to Events Calendar
      </Link>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Badge variant="mint">{event.category}</Badge>
          <Badge variant={isFull ? 'warning' : 'success'}>
            {isFull ? 'Waitlist Active' : `${event.capacity - event.registered_count} Spaces Remaining`}
          </Badge>
          <Badge variant="neutral">
            Risk Assessment: {event.risk_assessment_status?.toUpperCase()}
          </Badge>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          {event.title}
        </h1>
        <p className="text-sm font-semibold text-[#15803D]">
          Hosted by {event.chapter_name || 'SPN National Directorate'} • {event.chapter_region || 'Bangladesh'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Logistics */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6 space-y-4 bg-white border border-[#CBD5E1]">
            <h3 className="font-bold text-lg text-[#1E293B]">Expedition Overview</h3>
            <p className="text-sm text-[#475569] leading-relaxed whitespace-pre-line">
              {event.description}
            </p>

            <div className="space-y-3 pt-4 border-t border-[#F1F5F9] text-xs text-[#334155]">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <strong>Start Schedule:</strong>{' '}
                  {new Date(event.start_time).toLocaleString('en-US', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}
                  <br />
                  <strong>Conclusion:</strong>{' '}
                  {new Date(event.end_time).toLocaleString('en-US', {
                    dateStyle: 'full',
                    timeStyle: 'short',
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
                <div>
                  <strong>Assembly Point:</strong> {event.location_name}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#D97706] shrink-0" />
                <div>
                  <strong>Registration Deadline:</strong>{' '}
                  {new Date(event.registration_deadline).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </div>
              </div>
            </div>
          </Card>

          {/* Safety & Supervision Standards */}
          <Card className="p-6 bg-[#F8FAFC] space-y-3 border border-[#E2E8F0]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#15803D] uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
              Outdoor Health & Safety Protocols
            </div>
            <ul className="text-xs text-[#475569] space-y-2 list-disc list-inside leading-relaxed">
              <li>Certified Wilderness First Responder and First Aid Station on site.</li>
              <li>Strict two-deep adult leadership enforced throughout all trail activities.</li>
              <li>Emergency medical evacuation plan approved by local medical facilities.</li>
              <li>Personal gear list and hydration standards distributed upon confirmed registration.</li>
            </ul>
          </Card>
        </div>

        {/* Right Registration Column */}
        <div className="lg:col-span-5 sticky top-28">
          <EventRegisterForm
            eventId={event.id}
            eventTitle={event.title}
            isFull={isFull}
            requiresGuardianConsent={Boolean(event.requires_guardian_consent)}
          />
        </div>
      </div>
    </div>
  );
}
