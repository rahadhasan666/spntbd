import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession, isAuthorized } from '@/lib/auth';

const VALID_TRANSITIONS: Record<string, string[]> = {
  draft: ['submitted', 'withdrawn'],
  submitted: ['under_review', 'rejected', 'withdrawn'],
  under_review: ['approved', 'additional_information_required', 'rejected', 'withdrawn'],
  additional_information_required: ['under_review', 'withdrawn'],
  approved: [],
  rejected: [],
  withdrawn: [],
};

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['super_admin', 'scout_leader', 'chapter_coordinator'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { nextStatus, reviewNotes } = body;

    // Fetch current application
    const appRes = await pool.query(
      `SELECT ma.*, u.email as user_email
       FROM membership_applications ma
       JOIN users u ON u.id = ma.user_id
       WHERE ma.id = $1`,
      [id]
    );

    if (appRes.rows.length === 0) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    const currentApp = appRes.rows[0];
    const allowed = VALID_TRANSITIONS[currentApp.status] || [];

    if (!allowed.includes(nextStatus)) {
      return NextResponse.json(
        {
          error: `Invalid status transition from '${currentApp.status}' to '${nextStatus}'. Allowed: ${allowed.join(', ') || 'none'}`,
        },
        { status: 422 }
      );
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Update application
      await client.query(
        `UPDATE membership_applications SET
          status = $1,
          review_notes = $2,
          reviewed_by = $3,
          reviewed_at = NOW(),
          updated_at = NOW()
         WHERE id = $4`,
        [nextStatus, reviewNotes || null, session.userId, id]
      );

      // If approved, create official membership & promote role
      if (nextStatus === 'approved') {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        const memberIdCode = `SPN-2026-${randomNum}`;
        const validFrom = new Date();
        const validUntil = new Date();
        validUntil.setFullYear(validUntil.getFullYear() + 1);

        // Create membership
        await client.query(
          `INSERT INTO memberships (
            member_id_code, user_id, category_id, chapter_id, status, valid_from, valid_until, qr_code_data
          ) VALUES ($1, $2, $3, $4, 'active', $5, $6, $7)
          ON CONFLICT (user_id) DO UPDATE SET
            status = 'active', valid_until = EXCLUDED.valid_until`,
          [
            memberIdCode,
            currentApp.user_id,
            currentApp.category_id,
            currentApp.chapter_id,
            validFrom.toISOString().split('T')[0],
            validUntil.toISOString().split('T')[0],
            `https://spn.org/membership/verify/${memberIdCode}`,
          ]
        );

        // Assign user to chapter_members
        if (currentApp.chapter_id) {
          await client.query(
            `INSERT INTO chapter_members (chapter_id, user_id, role_in_chapter)
             VALUES ($1, $2, 'scout_member')
             ON CONFLICT (chapter_id, user_id) DO NOTHING`,
            [currentApp.chapter_id, currentApp.user_id]
          );
        }

        // Promote role to youth_member if currently applicant
        const youthRoleRes = await client.query(`SELECT id FROM roles WHERE name = 'youth_member'`);
        if (youthRoleRes.rows.length > 0) {
          await client.query(
            `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [currentApp.user_id, youthRoleRes.rows[0].id]
          );
        }

        // Create in-app notification
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type)
           VALUES ($1, 'Membership Approved!', $2, 'success')`,
          [
            currentApp.user_id,
            `Congratulations! Your membership has been approved. Your Member ID is ${memberIdCode}. Your digital card is now available in your portal.`,
          ]
        );
      } else {
        // Notification for other status changes
        await client.query(
          `INSERT INTO notifications (user_id, title, message, type)
           VALUES ($1, 'Application Status Update', $2, 'info')`,
          [
            currentApp.user_id,
            `Your membership application status has changed to '${nextStatus}'. Review notes: ${reviewNotes || 'None'}`,
          ]
        );
      }

      // Audit log
      await client.query(
        `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
         VALUES ($1, 'application_status_changed', 'membership_application', $2, $3)`,
        [
          session.userId,
          id,
          JSON.stringify({ from: currentApp.status, to: nextStatus, reviewer: session.email }),
        ]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        message: `Application status transitioned successfully to '${nextStatus}'.`,
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Update application status error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
