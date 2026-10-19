import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession, isAuthorized } from '@/lib/auth';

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
      `SELECT sc.id, sc.case_reference, sc.reporter_type, sc.incident_type, sc.severity,
              sc.status, sc.is_escalated, sc.escalation_notes, sc.detailed_narrative,
              sc.incident_date, sc.incident_location, sc.corrective_actions, sc.created_at,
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
        [status, correctiveActions || null, caseId]
      );

      // Log event in immutable case audit trail
      await client.query(
        `INSERT INTO safeguarding_case_events (case_id, actor_id, action, notes)
         VALUES ($1, $2, $3, $4)`,
        [caseId, session.userId, `status_updated_to_${status}`, notes || `Status changed to ${status}`]
      );

      await client.query('COMMIT');

      return NextResponse.json({ success: true, message: 'Case updated successfully' });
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
