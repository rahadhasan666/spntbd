import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ContactSchema } from '@/lib/validation';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { recordActivityLog } from '@/lib/activityLogger';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ContactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid form input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { fullName, email, subject, message } = parsed.data;
    const msgId = `msg_${Date.now()}`;

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';

    const messagePayload = {
      id: msgId,
      fullName,
      email,
      subject,
      message,
      clientIp,
      createdAt: new Date().toISOString(),
      status: 'unread',
    };

    // 1. Save to spn_admin_content table
    try {
      await pool.query(
        `INSERT INTO spn_admin_content (id, content_type, title, data, created_at, updated_at)
         VALUES ($1, 'contact_messages', $2, $3, NOW(), NOW())`,
        [msgId, `[${subject}] ${fullName} (${email})`, JSON.stringify(messagePayload)]
      );
    } catch (dbErr) {
      console.warn('DB contact message error:', dbErr);
    }

    // 2. Save to Firebase Firestore collection `contact_messages`
    try {
      await setDoc(doc(db, 'contact_messages', msgId), messagePayload);
    } catch (fsErr) {
      console.warn('Firestore contact message write error:', fsErr);
    }

    // 3. Record Activity Log
    await recordActivityLog({
      user_email: email,
      ip_address: clientIp,
      action_type: 'CONTACT_MESSAGE',
      details: `New public message from ${fullName} (${email}): "${subject}"`,
    });

    return NextResponse.json({
      success: true,
      message: 'Your inquiry has been received. Our administrative team will review it and respond shortly.',
    });
  } catch (err) {
    console.error('Contact error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
