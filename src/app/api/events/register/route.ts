import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { EventRegistrationSchema } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to register for an event' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = EventRegistrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { eventId, emergencyPhone, guardianConsentAgreed } = parsed.data;

    const eventRes = await pool.query(
      `SELECT id, title, capacity, registered_count, requires_guardian_consent, registration_deadline
       FROM events WHERE id = $1 AND is_published = TRUE`,
      [eventId]
    );

    if (eventRes.rows.length === 0) {
      return NextResponse.json({ error: 'Event not found or inactive' }, { status: 404 });
    }

    const event = eventRes.rows[0];

    // Check registration deadline
    if (new Date(event.registration_deadline) < new Date()) {
      return NextResponse.json(
        { error: 'The registration deadline for this event has passed' },
        { status: 400 }
      );
    }

    // Check existing registration
    const existing = await pool.query(
      `SELECT id, status, qr_ticket_code FROM event_registrations
       WHERE event_id = $1 AND user_id = $2`,
      [eventId, session.userId]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json({
        alreadyRegistered: true,
        registration: existing.rows[0],
        message: `You are already ${existing.rows[0].status} for this event.`,
      });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const isFull = event.registered_count >= event.capacity;
      const status = isFull ? 'waitlisted' : 'registered';

      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const ticketCode = `SPN-EVT-${new Date().getFullYear()}-${randomSuffix}`;

      const regRes = await client.query(
        `INSERT INTO event_registrations (
          event_id, user_id, status, qr_ticket_code, emergency_phone_snapshot, guardian_consent_status
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, status, qr_ticket_code, registered_at`,
        [
          eventId,
          session.userId,
          status,
          ticketCode,
          emergencyPhone,
          event.requires_guardian_consent
            ? guardianConsentAgreed
              ? 'consented'
              : 'pending_consent'
            : 'not_required',
        ]
      );

      if (!isFull) {
        await client.query(
          `UPDATE events SET registered_count = registered_count + 1 WHERE id = $1`,
          [eventId]
        );
      }

      // Notification
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES ($1, $2, $3, 'info')`,
        [
          session.userId,
          `Event Registration: ${event.title}`,
          isFull
            ? `You have been placed on the waitlist for ${event.title}.`
            : `Registration confirmed! Your QR check-in pass code is ${ticketCode}.`,
        ]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        registration: regRes.rows[0],
        status,
        message: isFull
          ? 'Event is at full capacity. You have been placed on the priority waitlist.'
          : 'Registration confirmed successfully!',
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Event register error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
