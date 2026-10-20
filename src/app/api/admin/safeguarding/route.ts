import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession, isAuthorized } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    // Strict isolation barrier: Only safeguarding_officer, auditor, or super_admin
    if (!session || !isAuthorized(session.roles, ['safeguarding_officer', 'auditor', 'super_admin'])) {
      return NextResponse.json(
        { error: 'Forbidden: Access restricted strictly to Designated Safeguarding Officers' },
        { status: 403 }
      );
    }

    const casesRes = await pool.query(
      `SELECT sc.id, sc.case_reference, sc.reporter_type, sc.reporter_name, sc.reporter_email, sc.reporter_phone,
              sc.incident_type, sc.severity, sc.status, sc.is_escalated, sc.escalation_notes, sc.detailed_narrative,
              sc.incident_date, sc.incident_location, sc.corrective_actions, sc.created_at, sc.updated_at,
              u.email as assigned_officer_email
       FROM safeguarding_cases sc
       LEFT JOIN users u ON u.id = sc.assigned_officer_id
       ORDER BY 
         CASE sc.severity 
           WHEN 'critical' THEN 1 
           WHEN 'high' THEN 2 
           WHEN 'medium' THEN 3 
           ELSE 4 
         END,
         sc.created_at DESC`
    );

    return NextResponse.json({ cases: casesRes.rows });
  } catch (err) {
    console.error('Safeguarding fetch error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['safeguarding_officer', 'super_admin'])) {
      return NextResponse.json(
        { error: 'Forbidden: Access restricted strictly to Designated Safeguarding Officers' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { caseId, status, correctiveActions, notes } = body;

    if (!caseId || !status) {
      return NextResponse.json({ error: 'Case ID and status are required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      await client.query(
        `UPDATE safeguarding_cases SET
          status = $1,
          corrective_actions = COALESCE($2, corrective_actions),
          updated_at = NOW()
         WHERE id = $3`,
        [status, correctiveActions !== undefined ? correctiveActions : null, caseId]
      );

      // Log event in immutable case audit trail
      try {
        const userCheck = await client.query('SELECT id FROM users WHERE id = $1', [session.userId]);
        const validActorId = userCheck.rows.length > 0 ? session.userId : null;

        await client.query(
          `INSERT INTO safeguarding_case_events (case_id, actor_id, action, notes)
           VALUES ($1, $2, $3, $4)`,
          [caseId, validActorId, `status_updated_to_${status}`, notes || `Status changed to ${status}`]
        );
      } catch (logErr) {
        console.warn('safeguarding_case_events log notice:', logErr);
      }

      // Log in general activity logs for auditing
      try {
        await client.query(
          `INSERT INTO activity_logs (user_id, user_email, action_type, details)
           VALUES ($1, $2, 'SAFEGUARDING_UPDATE', $3)`,
          [session.userId, session.email, `Safeguarding case ${caseId} updated to status: ${status}`]
        );
      } catch (logErr) {
        console.warn('activity_logs notice:', logErr);
      }

      await client.query('COMMIT');

      return NextResponse.json({ success: true, message: `Case status updated to "${status}" successfully` });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Safeguarding update error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['safeguarding_officer', 'super_admin'])) {
      return NextResponse.json(
        { error: 'Forbidden: Access restricted strictly to Designated Safeguarding Officers' },
        { status: 403 }
      );
    }

    const url = new URL(req.url);
    const idParam = url.searchParams.get('id');

    let caseId = idParam;
    if (!caseId) {
      try {
        const body = await req.json();
        caseId = body.caseId || body.id;
      } catch {
        // ignore body parse error if query param missing
      }
    }

    if (!caseId) {
      return NextResponse.json({ error: 'Case ID is required to delete' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Fetch case reference before deletion for audit record
      const prevRes = await client.query('SELECT case_reference FROM safeguarding_cases WHERE id = $1', [caseId]);
      const caseRef = prevRes.rows[0]?.case_reference || caseId;

      await client.query('DELETE FROM safeguarding_cases WHERE id = $1', [caseId]);

      // Log deletion in activity_logs
      try {
        await client.query(
          `INSERT INTO activity_logs (user_id, user_email, action_type, details)
           VALUES ($1, $2, 'SAFEGUARDING_DELETE', $3)`,
          [session.userId, session.email, `Safeguarding report reference: ${caseRef} deleted by admin`]
        );
      } catch (logErr) {
        console.warn('activity_logs delete notice:', logErr);
      }

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        message: `Safeguarding report "${caseRef}" has been deleted successfully.`,
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Safeguarding delete error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
