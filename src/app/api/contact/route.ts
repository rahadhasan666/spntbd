import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { ContactSchema } from '@/lib/validation';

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

    // Record in audit_logs as contact inquiry
    await pool.query(
      `INSERT INTO audit_logs (action, entity_type, details)
       VALUES ('contact_inquiry', 'message', $1)`,
      [JSON.stringify({ fullName, email, subject, message: message.slice(0, 500) })]
    );

    return NextResponse.json({
      success: true,
      message: 'Your inquiry has been received. Our administrative team will respond within 2 business days.',
    });
  } catch (err) {
    console.error('Contact error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
