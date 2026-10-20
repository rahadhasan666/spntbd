import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { NewsletterSchema } from '@/lib/validation';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { recordActivityLog } from '@/lib/activityLogger';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = NewsletterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid email or consent missing' },
        { status: 400 }
      );
    }

    const { email } = parsed.data;
    const cleanEmail = email.toLowerCase().trim();

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const clientIp = forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';

    // 1. Save to local PostgreSQL newsletter_subscriptions
    try {
      await pool.query(
        `INSERT INTO newsletter_subscriptions (email, consent_given_at, is_active)
         VALUES ($1, NOW(), TRUE)
         ON CONFLICT (email) DO UPDATE SET is_active = TRUE`,
        [cleanEmail]
      );
    } catch (e) {
      console.warn('Postgres newsletter error:', e);
    }

    // 2. Save to spn_admin_content table
    try {
      await pool.query(
        `INSERT INTO spn_admin_content (id, content_type, title, data, created_at, updated_at)
         VALUES ($1, 'newsletter_subscribers', $2, $3, NOW(), NOW())
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
        [
          `sub_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`,
          cleanEmail,
          JSON.stringify({ email: cleanEmail, subscribedAt: new Date().toISOString(), status: 'active' }),
        ]
      );
    } catch (e) {}

    // 3. Save to Firebase Firestore collection `newsletter_subscribers`
    try {
      await setDoc(doc(db, 'newsletter_subscribers', cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')), {
        email: cleanEmail,
        subscribedAt: new Date().toISOString(),
        status: 'active',
        consentAgreed: true,
      });
    } catch (fsErr) {
      console.warn('Firestore subscriber write error:', fsErr);
    }

    // 4. Record Activity Log
    await recordActivityLog({
      user_email: cleanEmail,
      ip_address: clientIp,
      action_type: 'NEWSLETTER_SUBSCRIBE',
      details: `New subscriber joined verified newsletter list: ${cleanEmail}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Subscribed successfully with verified consent. Your email has been added to our official database.',
    });
  } catch (err) {
    console.error('Newsletter error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
