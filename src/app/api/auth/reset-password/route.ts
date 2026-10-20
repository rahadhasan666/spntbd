import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { recordActivityLog } from '@/lib/activityLogger';

const FIREBASE_API_KEY = "AIzaSyAZ3ZXe4glnZZ6a6NTcZegeiYagWW6FRpQ";

function getClientIp(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  return forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, newPassword, token, oobCode } = body;

    if (!newPassword || newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters in length.' },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(req);
    let resolvedEmail = email ? email.trim().toLowerCase() : '';

    // 1. If Firebase oobCode from email link is provided, verify and reset with Firebase Identity Toolkit
    if (oobCode) {
      try {
        const fbRes = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=${FIREBASE_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              oobCode,
              newPassword,
            }),
          }
        );
        const fbData = await fbRes.json();
        if (!fbRes.ok) {
          throw new Error(fbData.error?.message || 'Invalid or expired Firebase reset link.');
        }
        if (fbData.email) {
          resolvedEmail = fbData.email.toLowerCase();
        }
      } catch (fbErr: any) {
        return NextResponse.json(
          { error: fbErr.message || 'Firebase reset link verification failed.' },
          { status: 400 }
        );
      }
    }

    // 2. If token is provided, verify against stored token
    if (token && resolvedEmail) {
      try {
        const res = await pool.query(
          `SELECT data FROM spn_admin_content WHERE id = $1 AND content_type = 'password_resets'`,
          [`reset_${resolvedEmail}`]
        );
        if (res.rows.length === 0) {
          return NextResponse.json({ error: 'Reset session expired. Please request a new link.' }, { status: 400 });
        }
        const data = res.rows[0].data;
        if (data.token !== token) {
          return NextResponse.json({ error: 'Invalid verification token.' }, { status: 400 });
        }
        if (new Date(data.expiresAt) < new Date()) {
          return NextResponse.json({ error: 'Reset token has expired.' }, { status: 400 });
        }
      } catch (e) {}
    }

    if (!resolvedEmail) {
      return NextResponse.json({ error: 'Email address could not be verified.' }, { status: 400 });
    }

    // 3. Update password in PostgreSQL
    const passwordHash = await bcrypt.hash(newPassword, 10);
    try {
      await pool.query(
        `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE email = $2`,
        [passwordHash, resolvedEmail]
      );
    } catch (dbErr) {
      console.warn('Postgres password update warning:', dbErr);
    }

    // 4. Clean up password reset token
    try {
      await pool.query(`DELETE FROM spn_admin_content WHERE id = $1 AND content_type = 'password_resets'`, [
        `reset_${resolvedEmail}`,
      ]);
    } catch (e) {}

    // 5. Audit log
    try {
      await recordActivityLog({
        user_email: resolvedEmail,
        ip_address: clientIp,
        action_type: 'PASSWORD_RESET_COMPLETED',
        details: `Password was successfully updated for ${resolvedEmail}`,
      });
    } catch (e) {}

    return NextResponse.json({
      success: true,
      message: 'Password has been successfully updated! You can now sign in.',
    });
  } catch (err: any) {
    console.error('Password reset completion error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update password' }, { status: 500 });
  }
}
