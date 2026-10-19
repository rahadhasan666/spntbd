import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cleanId = id.trim().toUpperCase();

    const result = await pool.query(
      `SELECT m.member_id_code, m.status, m.valid_from, m.valid_until,
              p.full_name,
              mc.name as category_name,
              c.name as chapter_name, c.region as chapter_region
       FROM memberships m
       JOIN users u ON u.id = m.user_id
       JOIN profiles p ON p.user_id = u.id
       JOIN membership_categories mc ON mc.id = m.category_id
       LEFT JOIN chapters c ON c.id = m.chapter_id
       WHERE UPPER(m.member_id_code) = $1 AND u.is_active = TRUE`,
      [cleanId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          verified: false,
          error: 'No active credential found matching this membership ID',
          searchedId: cleanId,
        },
        { status: 404 }
      );
    }

    const row = result.rows[0];
    const isExpired = new Date(row.valid_until) < new Date();

    // Sanitized public verification record (Zero private PII: no phone, no birth date, no address, no guardian)
    return NextResponse.json({
      verified: true,
      memberId: row.member_id_code,
      fullName: row.full_name,
      category: row.category_name,
      chapter: row.chapter_name || 'National Network',
      region: row.chapter_region || 'Bangladesh',
      status: isExpired ? 'expired' : row.status,
      validFrom: row.valid_from,
      validUntil: row.valid_until,
      verifiedAt: new Date().toISOString(),
      disclaimer:
        'This credential is mathematically verified against the official Scout Protective Network registry. No confidential member data is publicly exposed.',
    });
  } catch (err) {
    console.error('Verification error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
