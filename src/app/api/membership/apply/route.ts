import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { MembershipApplicationSchema } from '@/lib/validation';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be logged in to submit a membership application' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = MembershipApplicationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const {
      categoryId,
      chapterId,
      isMinor,
      guardianName,
      guardianEmail,
      guardianPhone,
      idDocumentType,
      idDocumentNumber,
      medicalNotes,
      emergencyContactName,
      emergencyContactPhone,
    } = parsed.data;

    // Check if user already has an active or pending application
    const existing = await pool.query(
      `SELECT id, status FROM membership_applications
       WHERE user_id = $1 AND status IN ('submitted', 'under_review', 'approved')`,
      [session.userId]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        {
          error: `You already have an application in status '${existing.rows[0].status}'.`,
          applicationId: existing.rows[0].id,
        },
        { status: 409 }
      );
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update emergency contact on profile
      await client.query(
        `UPDATE profiles SET
          emergency_contact_name = $1,
          emergency_contact_phone = $2,
          bio = COALESCE(bio, '') || $3
         WHERE user_id = $4`,
        [
          emergencyContactName,
          emergencyContactPhone,
          medicalNotes ? ` [Medical: ${medicalNotes}]` : '',
          session.userId,
        ]
      );

      const documentsData = {
        documentType: idDocumentType,
        documentNumber: idDocumentNumber,
        submittedAt: new Date().toISOString(),
      };

      const appRes = await client.query(
        `INSERT INTO membership_applications (
          user_id,
          category_id,
          chapter_id,
          status,
          documents_json,
          guardian_consent_status,
          guardian_name,
          guardian_email,
          guardian_phone
        ) VALUES ($1, $2, $3, 'submitted', $4, $5, $6, $7, $8)
        RETURNING id, status, submitted_at`,
        [
          session.userId,
          categoryId,
          chapterId,
          JSON.stringify(documentsData),
          isMinor ? 'pending_guardian_verification' : 'not_applicable',
          guardianName || null,
          guardianEmail || null,
          guardianPhone || null,
        ]
      );

      // Create notification
      await client.query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES ($1, 'Membership Application Submitted', 'Your application is under administrative review.', 'success')`,
        [session.userId]
      );

      // Audit log
      await client.query(
        `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
         VALUES ($1, 'membership_application_submitted', 'membership_application', $2, $3)`,
        [session.userId, appRes.rows[0].id, JSON.stringify({ categoryId, chapterId })]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        applicationId: appRes.rows[0].id,
        status: 'submitted',
        message: 'Your membership application has been submitted successfully for verification.',
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Membership apply error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
