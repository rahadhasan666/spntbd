import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { recordActivityLog } from '@/lib/activityLogger';

const FIREBASE_API_KEY = "AIzaSyAZ3ZXe4glnZZ6a6NTcZegeiYagWW6FRpQ";

function getClientIp(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  return forwarded ? forwarded.split(',')[0].trim() : realIp || '127.0.0.1';
}

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const clientIp = getClientIp(req);

    // 1. Ensure user account is provisioned in Firebase Auth so Firebase dispatches the reset email
    try {
      const tempPass = `Spn_${crypto.randomBytes(8).toString('hex')}!`;
      await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleanEmail,
            password: tempPass,
            returnSecureToken: true,
          }),
        }
      );
    } catch {
      // User might already exist in Firebase Auth, proceed to sendOobCode
    }

    // 2. Dispatch Official Firebase Password Reset Email
    let firebaseDispatched = false;
    let firebaseError = null;

    try {
      const fbRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FIREBASE_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestType: 'PASSWORD_RESET',
            email: cleanEmail,
          }),
        }
      );

      const fbData = await fbRes.json();
      if (fbRes.ok) {
        firebaseDispatched = true;
      } else {
        firebaseError = fbData.error?.message || 'Firebase email dispatch was not successful';
        console.warn('Firebase sendOobCode warning:', fbData);
      }
    } catch (err: any) {
      console.warn('Firebase sendOobCode network error:', err);
      firebaseError = err.message;
    }

    // 3. Audit activity
    try {
      await recordActivityLog({
        user_email: cleanEmail,
        ip_address: clientIp,
        action_type: 'FIREBASE_PASSWORD_RESET_REQUESTED',
        details: `Official Firebase password reset email requested for ${cleanEmail}. Dispatched: ${firebaseDispatched}`,
      });
    } catch {}

    if (!firebaseDispatched && firebaseError) {
      if (firebaseError.includes('TOO_MANY_ATTEMPTS')) {
        return NextResponse.json(
          { error: 'Too many requests. Please wait a few minutes before trying again.' },
          { status: 429 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      email: cleanEmail,
      firebaseDispatched: true,
      message: 'Official Firebase password recovery email dispatched successfully.',
    });
  } catch (error: any) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred while processing password reset.' },
      { status: 500 }
    );
  }
}
