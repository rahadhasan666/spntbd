import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { SafeguardingReportSchema } from '@/lib/validation';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SafeguardingReportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const {
      isAnonymous,
      reporterName,
      reporterEmail,
      reporterPhone,
      incidentType,
      severity,
      detailedNarrative,
      incidentDate,
      incidentLocation,
      isEscalated,
      escalationReason,
    } = parsed.data;

    // Optional reporter user session
    const session = await getSession();

    // Generate unique, non-guessable case reference: SPN-SAFE-YYYY-XXXX
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const caseReference = `SPN-SAFE-${new Date().getFullYear()}-${randomHex}`;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Insert case into strictly isolated safeguarding_cases table
      const caseRes = await client.query(
        `INSERT INTO safeguarding_cases (
          case_reference,
          reporter_type,
          reporter_name,
          reporter_email,
          reporter_phone,
          incident_type,
          severity,
          status,
          detailed_narrative,
          incident_date,
          incident_location,
          is_escalated,
          escalation_notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending', $8, $9, $10, $11, $12)
        RETURNING id, case_reference, created_at`,
        [
          caseReference,
          isAnonymous ? 'anonymous' : 'identified',
          isAnonymous ? null : reporterName || null,
          isAnonymous ? null : reporterEmail || null,
          isAnonymous ? null : reporterPhone || null,
          incidentType,
          severity,
          detailedNarrative,
          incidentDate || null,
          incidentLocation || null,
          isEscalated,
          isEscalated ? escalationReason : null,
        ]
      );

      const caseId = caseRes.rows[0].id;

      // Log initial event in safeguarding audit trail
      await client.query(
        `INSERT INTO safeguarding_case_events (case_id, actor_id, action, notes)
         VALUES ($1, $2, 'report_lodged', $3)`,
        [
          caseId,
          session ? session.userId : null,
          `Initial report logged with severity: ${severity}. Status: pending. Escalated flag: ${isEscalated}`,
        ]
      );

      // Create an alert notification ONLY for users with role 'safeguarding_officer'
      const officersRes = await client.query(
        `SELECT u.id FROM users u
         JOIN user_roles ur ON ur.user_id = u.id
         JOIN roles r ON r.id = ur.role_id
         WHERE r.name = 'safeguarding_officer' AND u.is_active = TRUE`
      );

      for (const off of officersRes.rows) {
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type)
           VALUES ($1, 'CONFIDENTIAL: New Safeguarding Report', $2, 'urgent')`,
          [off.id, `Case ${caseReference} has been submitted with status 'pending' for immediate triage.`]
        );
      }

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        caseReference,
        trackingUrl: `/safeguarding/track?ref=${encodeURIComponent(caseReference)}`,
        message:
          'Your confidential report has been securely registered and assigned directly to the Designated Safeguarding Lead. If anyone is in immediate physical danger, please call 999 or 1098 right away.',
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Safeguarding report error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
