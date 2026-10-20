import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { recordActivityLog } from '@/lib/activityLogger';

export async function GET() {
  try {
    const itemsMap = new Map<string, any>();

    // 1. Fetch from PostgreSQL newsletter_subscriptions
    try {
      const pgRes = await pool.query(
        `SELECT id, email, consent_given_at as "subscribedAt", is_active as "isActive"
         FROM newsletter_subscriptions
         ORDER BY consent_given_at DESC`
      );
      for (const row of pgRes.rows) {
        itemsMap.set(row.email.toLowerCase(), {
          id: String(row.id),
          email: row.email,
          subscribedAt: row.subscribedAt,
          status: row.isActive ? 'active' : 'unsubscribed',
        });
      }
    } catch (e) {
      console.warn('Postgres subscribers read error:', e);
    }

    // 2. Fetch from spn_admin_content
    try {
      const contentRes = await pool.query(
        `SELECT id, title, data, created_at FROM spn_admin_content WHERE content_type = 'newsletter_subscribers' ORDER BY created_at DESC`
      );
      for (const row of contentRes.rows) {
        const em = (row.title || row.data?.email || '').toLowerCase();
        if (em && !itemsMap.has(em)) {
          itemsMap.set(em, {
            id: row.id,
            email: em,
            subscribedAt: row.data?.subscribedAt || row.created_at,
            status: row.data?.status || 'active',
          });
        }
      }
    } catch (e) {}

    // 3. Fetch from Firestore
    try {
      const snap = await getDocs(collection(db, 'newsletter_subscribers'));
      snap.forEach((d) => {
        const data = d.data();
        const em = (data.email || '').toLowerCase();
        if (em && !itemsMap.has(em)) {
          itemsMap.set(em, {
            id: d.id,
            email: em,
            subscribedAt: data.subscribedAt || new Date().toISOString(),
            status: data.status || 'active',
          });
        }
      });
    } catch (e) {}

    const subscribers = Array.from(itemsMap.values());
    return NextResponse.json({ subscribers });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch subscribers' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const cleanEmail = email.toLowerCase().trim();

    // 1. Delete in PostgreSQL
    try {
      await pool.query(`DELETE FROM newsletter_subscriptions WHERE LOWER(email) = $1`, [cleanEmail]);
      await pool.query(
        `DELETE FROM spn_admin_content WHERE content_type = 'newsletter_subscribers' AND (LOWER(title) = $1 OR id = $2)`,
        [cleanEmail, `sub_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`]
      );
    } catch (e) {}

    // 2. Delete in Firestore
    try {
      await deleteDoc(doc(db, 'newsletter_subscribers', cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')));
    } catch (e) {}

    // 3. Log Activity
    await recordActivityLog({
      user_email: 'admin@spnbd.com',
      ip_address: req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1',
      action_type: 'DELETE_SUBSCRIBER',
      details: `Admin deleted newsletter subscriber: ${cleanEmail}`,
    });

    return NextResponse.json({ success: true, message: `Subscriber ${cleanEmail} removed.` });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
