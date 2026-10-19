import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { NewsletterSchema } from '@/lib/validation';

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

    await pool.query(
      `INSERT INTO newsletter_subscriptions (email, consent_given_at, is_active)
       VALUES ($1, NOW(), TRUE)
       ON CONFLICT (email) DO UPDATE SET is_active = TRUE`,
      [email.toLowerCase()]
    );

    return NextResponse.json({
      success: true,
      message: 'Subscribed successfully with verified consent.',
    });
  } catch (err) {
    console.error('Newsletter error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
