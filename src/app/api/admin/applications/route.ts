import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getSession, isAuthorized } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || !isAuthorized(session.roles, ['super_admin', 'scout_leader', 'chapter_coordinator'])) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const result = await pool.query(
      `SELECT ma.id, ma.status, ma.submitted_at, ma.reviewed_at, ma.guardian_consent_status,
              ma.guardian_name, ma.documents_json,
              u.email as applicant_email,
              p.full_name as applicant_name, p.phone as applicant_phone, p.city,
              mc.name as category_name, mc.code as category_code,
              c.name as chapter_name
       FROM membership_applications ma
       JOIN users u ON u.id = ma.user_id
       JOIN profiles p ON p.user_id = u.id
       JOIN membership_categories mc ON mc.id = ma.category_id
       LEFT JOIN chapters c ON c.id = ma.chapter_id
       ORDER BY ma.submitted_at DESC`
    );

    return NextResponse.json({ applications: result.rows });
  } catch (err) {
    console.error('Fetch applications error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
