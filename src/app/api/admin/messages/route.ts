import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { recordActivityLog } from '@/lib/activityLogger';

export async function GET() {
  try {
    const itemsMap = new Map<string, any>();

    // 1. Fetch from spn_admin_content
    try {
      const res = await pool.query(
        `SELECT id, title, data, created_at FROM spn_admin_content WHERE content_type = 'contact_messages' ORDER BY created_at DESC`
      );
      for (const row of res.rows) {
        itemsMap.set(row.id, {
          id: row.id,
          ...row.data,
          createdAt: row.created_at,
        });
      }
    } catch (e) {}

    // 2. Fetch from Firestore
    try {
      const snap = await getDocs(collection(db, 'contact_messages'));
      snap.forEach((d) => {
        if (!itemsMap.has(d.id)) {
          itemsMap.set(d.id, { id: d.id, ...d.data() });
        }
      });
    } catch (e) {}

    const messages = Array.from(itemsMap.values());
    return NextResponse.json({ messages });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch messages' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Message ID is required' }, { status: 400 });
    }

    // 1. Delete from PostgreSQL
    try {
      await pool.query(`DELETE FROM spn_admin_content WHERE id = $1`, [id]);
    } catch (e) {}

    // 2. Delete from Firestore
    try {
      await deleteDoc(doc(db, 'contact_messages', id));
    } catch (e) {}

    // 3. Log Activity
    await recordActivityLog({
      user_email: 'admin@spnbd.com',
      ip_address: req.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1',
      action_type: 'DELETE_MESSAGE',
      details: `Admin deleted contact message ID: ${id}`,
    });

    return NextResponse.json({ success: true, message: `Message ${id} deleted.` });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
