import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession, isAuthorized } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET: Fetch all event registrations with joined event and profile data
export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['super_admin', 'chapter_coordinator', 'safeguarding_officer'])) {
      return NextResponse.json({ error: 'Unauthorized access to registrations' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('eventId');

    let query = `
      SELECT 
        er.id,
        er.event_id,
        er.user_id,
        er.status,
        er.qr_ticket_code,
        er.emergency_phone_snapshot,
        er.guardian_consent_status,
        er.registered_at,
        er.checked_in_at,
        e.title as event_title,
        e.start_time as event_start_time,
        e.location_name as event_location,
        u.email as user_email,
        COALESCE(p.full_name, 'Member Attendee') as user_full_name,
        COALESCE(p.phone, er.emergency_phone_snapshot, 'N/A') as user_phone,
        COALESCE(p.bs_id, 'N/A') as user_bs_id,
        COALESCE(p.scout_unit, 'General Troop') as user_scout_unit,
        COALESCE(p.district, 'Dhaka') as user_district
      FROM event_registrations er
      LEFT JOIN events e ON e.id = er.event_id
      LEFT JOIN users u ON u.id = er.user_id
      LEFT JOIN profiles p ON p.user_id = er.user_id
    `;

    const params: any[] = [];
    if (eventId) {
      query += ` WHERE er.event_id = $1`;
      params.push(eventId);
    }

    query += ` ORDER BY er.registered_at DESC`;

    const res = await pool.query(query, params);
    return NextResponse.json({ registrations: res.rows });
  } catch (err: any) {
    console.error('Fetch registrations error:', err);
    return NextResponse.json({ error: err.message || 'Failed to fetch registrations' }, { status: 500 });
  }
}

// PATCH: Update registration status or attendee snapshot details
export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['super_admin', 'chapter_coordinator'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    const { id, status, emergencyPhone, guardianConsentStatus, isCheckedIn } = body;

    if (!id) {
      return NextResponse.json({ error: 'Registration ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const checkedInVal = isCheckedIn ? new Date() : (status === 'checked_in' ? new Date() : null);

      const updateRes = await client.query(
        `UPDATE event_registrations SET
          status = COALESCE($1, status),
          emergency_phone_snapshot = COALESCE($2, emergency_phone_snapshot),
          guardian_consent_status = COALESCE($3, guardian_consent_status),
          checked_in_at = CASE WHEN $4::timestamptz IS NOT NULL THEN $4::timestamptz ELSE checked_in_at END
         WHERE id = $5
         RETURNING *`,
        [status || null, emergencyPhone || null, guardianConsentStatus || null, checkedInVal, id]
      );

      if (updateRes.rowCount === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Registration not found' }, { status: 404 });
      }

      // Log in activity logs
      await client.query(
        `INSERT INTO activity_logs (user_id, user_email, action_type, details)
         VALUES ($1, $2, 'EVENT_REG_UPDATE', $3)`,
        [session.userId, session.email, `Updated registration ${id} status to: ${status || 'updated'}`]
      );

      await client.query('COMMIT');
      return NextResponse.json({ success: true, registration: updateRes.rows[0], message: 'Registration updated successfully' });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error('Update registration error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update registration' }, { status: 500 });
  }
}

// POST: Admin manually adds/joins a participant into an event
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['super_admin', 'chapter_coordinator'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    const { eventId, userId, emergencyPhone, status = 'confirmed', guardianConsentStatus = 'consented' } = body;

    if (!eventId) {
      return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Use target userId or admin's session user
      const targetUserId = userId || session.userId;

      // Check existing
      const existing = await client.query(
        `SELECT id FROM event_registrations WHERE event_id = $1 AND user_id = $2`,
        [eventId, targetUserId]
      );

      if (existing.rowCount && existing.rowCount > 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'User is already registered for this event.' }, { status: 400 });
      }

      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const ticketCode = `SPN-EVT-${new Date().getFullYear()}-${randomSuffix}`;

      const insertRes = await client.query(
        `INSERT INTO event_registrations (
          event_id, user_id, status, qr_ticket_code, emergency_phone_snapshot, guardian_consent_status, registered_at
        ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
        RETURNING *`,
        [eventId, targetUserId, status, ticketCode, emergencyPhone || '01700000000', guardianConsentStatus]
      );

      await client.query(
        `UPDATE events SET registered_count = registered_count + 1 WHERE id = $1`,
        [eventId]
      );

      await client.query(
        `INSERT INTO activity_logs (user_id, user_email, action_type, details)
         VALUES ($1, $2, 'EVENT_REG_ADD', $3)`,
        [session.userId, session.email, `Admin registered user ${targetUserId} for event ${eventId}`]
      );

      await client.query('COMMIT');
      return NextResponse.json({ success: true, registration: insertRes.rows[0], message: 'Participant joined event successfully' });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error('Register participant error:', err);
    return NextResponse.json({ error: err.message || 'Failed to register participant' }, { status: 500 });
  }
}

// DELETE: Cancel and remove an event registration
export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['super_admin', 'chapter_coordinator'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Registration ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const prev = await client.query(`SELECT event_id, status, qr_ticket_code FROM event_registrations WHERE id = $1`, [id]);
      if (prev.rowCount === 0) {
        await client.query('ROLLBACK');
        return NextResponse.json({ error: 'Registration not found' }, { status: 404 });
      }

      const { event_id, status, qr_ticket_code } = prev.rows[0];

      await client.query(`DELETE FROM event_registrations WHERE id = $1`, [id]);

      if (status !== 'cancelled' && status !== 'waitlisted') {
        await client.query(
          `UPDATE events SET registered_count = GREATEST(0, registered_count - 1) WHERE id = $1`,
          [event_id]
        );
      }

      await client.query(
        `INSERT INTO activity_logs (user_id, user_email, action_type, details)
         VALUES ($1, $2, 'EVENT_REG_DELETE', $3)`,
        [session.userId, session.email, `Deleted event registration ${qr_ticket_code}`]
      );

      await client.query('COMMIT');
      return NextResponse.json({ success: true, message: `Registration "${qr_ticket_code}" deleted successfully` });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err: any) {
    console.error('Delete registration error:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete registration' }, { status: 500 });
  }
}
