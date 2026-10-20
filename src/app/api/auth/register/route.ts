import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import { RegisterSchema } from '@/lib/validation';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { fullName, email, password, phone, city, roleInterest } = parsed.data;

    // Check if user already exists
    const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [email.toLowerCase()]);
    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'An account with this email address already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const userRes = await client.query(
        `INSERT INTO users (email, password_hash, email_verified, is_active)
         VALUES ($1, $2, TRUE, TRUE)
         RETURNING id, email`,
        [email.toLowerCase(), passwordHash]
      );
      const userId = userRes.rows[0].id;

      // Assign profile
      await client.query(
        `INSERT INTO profiles (user_id, full_name, phone, city, country)
         VALUES ($1, $2, $3, $4, 'Bangladesh')`,
        [userId, fullName, phone, city]
      );

      // Determine initial role
      const targetRoleName = roleInterest === 'guardian' ? 'guardian' : 'applicant';
      const roleRes = await client.query(`SELECT id FROM roles WHERE name = $1`, [targetRoleName]);
      const roleId = roleRes.rows.length > 0 ? roleRes.rows[0].id : 11;

      await client.query(
        `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [userId, roleId]
      );

      // Log audit
      await client.query(
        `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
         VALUES ($1, 'user_registered', 'user', $2, $3)`,
        [userId, userId, JSON.stringify({ email: email.toLowerCase(), role: targetRoleName })]
      );

      // Synchronize account to Firebase Authentication
      try {
        await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=AIzaSyAZ3ZXe4glnZZ6a6NTcZegeiYagWW6FRpQ`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: email.toLowerCase(),
              password,
              returnSecureToken: false,
            }),
          }
        );
      } catch (fbErr) {
        console.warn('Firebase Auth account sync notice:', fbErr);
      }

      await client.query('COMMIT');

      // Sign session token and set cookie
      const sessionPayload = {
        userId,
        email: email.toLowerCase(),
        roles: [targetRoleName],
      };
      const token = signToken(sessionPayload);

      const cookieStore = await cookies();
      cookieStore.set('spn_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });

      return NextResponse.json({
        success: true,
        message: 'Account registered successfully',
        user: { id: userId, email: email.toLowerCase(), fullName, roles: [targetRoleName] },
      });
    } catch (dbErr) {
      await client.query('ROLLBACK');
      throw dbErr;
    } finally {
      client.release();
    }
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
