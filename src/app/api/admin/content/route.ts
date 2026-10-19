import { NextRequest, NextResponse } from 'next/server';
import { collection, doc, setDoc, getDocs, deleteDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import pool from '@/lib/db';
import { recordActivityLog } from '@/lib/activityLogger';

// Helper to get client IP
function getClientIp(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  return forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'news';

    const itemsMap = new Map<string, any>();

    // 1. Fetch from Local PostgreSQL dual-persistence
    try {
      const pgRes = await pool.query(
        `SELECT id, content_type, title, data, created_at, updated_at FROM spn_admin_content WHERE content_type = $1 ORDER BY created_at DESC`,
        [type]
      );
      for (const row of pgRes.rows) {
        itemsMap.set(row.id, {
          id: row.id,
          ...row.data,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        });
      }
    } catch (pgErr) {
      console.warn('Postgres read failed for spn_admin_content:', pgErr);
    }

    // 2. Fallback to native tables if empty
    if (itemsMap.size === 0) {
      if (type === 'events') {
        try {
          const evRes = await pool.query(`SELECT id, title, start_time as "startDate", end_time as "endDate", location, description FROM events ORDER BY start_time DESC LIMIT 20`);
          for (const ev of evRes.rows) {
            itemsMap.set(String(ev.id), { id: String(ev.id), ...ev });
          }
        } catch (e) {}
      } else if (type === 'news') {
        try {
          const artRes = await pool.query(`SELECT id, title, excerpt as summary, author_name as author, category, cover_image_url as "imageUrl", created_at as "createdAt" FROM articles ORDER BY created_at DESC LIMIT 20`);
          for (const art of artRes.rows) {
            itemsMap.set(String(art.id), { id: String(art.id), ...art });
          }
        } catch (e) {}
      }
    }

    // 3. Fetch from Firebase Firestore
    try {
      const colRef = collection(db, type);
      const q = query(colRef, orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      snap.forEach((d) => {
        itemsMap.set(d.id, { id: d.id, ...d.data() });
      });
    } catch (fsErr) {
      // Expected if firestore rules are not yet deployed in remote Firebase console
    }

    const items = Array.from(itemsMap.values());
    return NextResponse.json({ items });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'news';
    const body = await req.json();
    const clientIp = getClientIp(req);
    const id = body.id || `${type}_${Date.now()}`;

    const docData = {
      ...body,
      id,
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // 1. Save to Local PostgreSQL dual-persistence
    try {
      await pool.query(
        `INSERT INTO spn_admin_content (id, content_type, title, data, created_at, updated_at)
         VALUES ($1, $2, $3, $4, NOW(), NOW())
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, title = EXCLUDED.title, updated_at = NOW()`,
        [id, type, body.title || id, JSON.stringify(docData)]
      );
    } catch (pgErr) {
      console.warn('Postgres write error for spn_admin_content:', pgErr);
    }

    // 2. Save to Firestore
    try {
      await setDoc(doc(db, type, id), docData);
    } catch (fsErr) {
      console.warn('Firestore write notice (rules pending):', (fsErr as any)?.message);
    }

    // 3. Log Activity
    await recordActivityLog({
      user_email: body.authorEmail || 'admin@spnbd.com',
      ip_address: clientIp,
      action_type: `CREATE_${type.toUpperCase()}`,
      details: `Created new ${type} item: "${body.title || id}"`,
    });

    return NextResponse.json({ success: true, item: docData });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'news';
    const body = await req.json();
    const clientIp = getClientIp(req);

    if (!body.id) {
      return NextResponse.json({ error: 'Item ID is required for update' }, { status: 400 });
    }

    const docData = {
      ...body,
      updatedAt: new Date().toISOString(),
    };

    // 1. Update in Local PostgreSQL
    try {
      await pool.query(
        `UPDATE spn_admin_content SET title = $1, data = $2, updated_at = NOW() WHERE id = $3`,
        [body.title || body.id, JSON.stringify(docData), body.id]
      );
    } catch (pgErr) {
      console.warn('Postgres update error for spn_admin_content:', pgErr);
    }

    // 2. Update in Firestore
    try {
      await setDoc(doc(db, type, body.id), docData, { merge: true });
    } catch (fsErr) {
      console.warn('Firestore update notice (rules pending):', (fsErr as any)?.message);
    }

    // 3. Log Activity
    await recordActivityLog({
      user_email: body.authorEmail || 'admin@spnbd.com',
      ip_address: clientIp,
      action_type: `EDIT_${type.toUpperCase()}`,
      details: `Updated ${type} item: "${body.title || body.id}"`,
    });

    return NextResponse.json({ success: true, item: docData });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') || 'news';
    const id = searchParams.get('id');
    const clientIp = getClientIp(req);

    if (!id) {
      return NextResponse.json({ error: 'Item ID is required for delete' }, { status: 400 });
    }

    // 1. Delete in Local PostgreSQL
    try {
      await pool.query(`DELETE FROM spn_admin_content WHERE id = $1`, [id]);
    } catch (pgErr) {
      console.warn('Postgres delete error for spn_admin_content:', pgErr);
    }

    // 2. Delete in Firestore
    try {
      await deleteDoc(doc(db, type, id));
    } catch (fsErr) {
      console.warn('Firestore delete notice (rules pending):', (fsErr as any)?.message);
    }

    // 3. Log Activity
    await recordActivityLog({
      user_email: 'admin@spnbd.com',
      ip_address: clientIp,
      action_type: `DELETE_${type.toUpperCase()}`,
      details: `Deleted ${type} item with ID: ${id}`,
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
