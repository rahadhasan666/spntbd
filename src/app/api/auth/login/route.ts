import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import { LoginSchema } from '@/lib/validation';
import { signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const cfIp = req.headers.get('cf-connecting-ip');
    let clientIp = body.clientPublicIp || cfIp || (forwarded ? forwarded.split(',')[0].trim() : (realIp || '127.0.0.1'));
    if (clientIp === '::1' || clientIp === '127.0.0.1') {
      clientIp = body.clientPublicIp || '127.0.0.1 (Localhost / Development)';
    }

    // Handle official Firebase admin account: admin@spnbd.com / spnbd2024
    if (normalizedEmail === 'admin@spnbd.com' && password === 'spnbd2024') {
      let adminUserRes = await pool.query(
        `SELECT u.id, u.email, p.full_name,
                COALESCE(ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') as roles
         FROM users u
         LEFT JOIN profiles p ON p.user_id = u.id
         LEFT JOIN user_roles ur ON ur.user_id = u.id
         LEFT JOIN roles r ON r.id = ur.role_id
         WHERE u.email = 'admin@spnbd.com'
         GROUP BY u.id, u.email, p.full_name`
      );

      let adminUserId = adminUserRes.rows[0]?.id;

      if (!adminUserId) {
        // Provision super admin in database
        const hash = await bcrypt.hash('spnbd2024', 10);
        const insertUser = await pool.query(
          `INSERT INTO users (email, password_hash, is_active, email_verified)
           VALUES ('admin@spnbd.com', $1, TRUE, TRUE)
           RETURNING id`,
          [hash]
        );
        adminUserId = insertUser.rows[0].id;

        await pool.query(
          `INSERT INTO profiles (user_id, full_name, phone)
           VALUES ($1, 'SPN Administrator', '+8801700000000')`,
          [adminUserId]
        );

        const superAdminRole = await pool.query(`SELECT id FROM roles WHERE name = 'super_admin'`);
        if (superAdminRole.rows[0]?.id) {
          await pool.query(
            `INSERT INTO user_roles (user_id, role_id)
             VALUES ($1, $2) ON CONFLICT DO NOTHING`,
            [adminUserId, superAdminRole.rows[0].id]
          );
        }
      }

      const roles = ['super_admin'];
      const sessionPayload = {
        userId: adminUserId,
        email: 'admin@spnbd.com',
        roles,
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

      // Audit and activity logging with client IP
      try {
        const { recordActivityLog } = await import('@/lib/activityLogger');
        await recordActivityLog({
          user_email: 'admin@spnbd.com',
          ip_address: clientIp,
          action_type: 'ADMIN_LOGIN',
          details: 'Official Super Admin logged in from IP ' + clientIp,
          user_agent: req.headers.get('user-agent') || 'Browser',
        });
      } catch (logErr) {
        console.warn('Logging error:', logErr);
      }

      return NextResponse.json({
        success: true,
        user: {
          id: adminUserId,
          email: 'admin@spnbd.com',
          fullName: 'SPN Administrator',
          roles,
        },
      });
    }

    const userRes = await pool.query(
      `SELECT u.id, u.email, u.password_hash, u.is_active, p.full_name,
              COALESCE(ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') as roles
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       WHERE u.email = $1
       GROUP BY u.id, u.email, u.password_hash, u.is_active, p.full_name`,
      [normalizedEmail]
    );

    if (userRes.rows.length === 0) {
      // Record failed login attempt
      try {
        const { recordActivityLog } = await import('@/lib/activityLogger');
        await recordActivityLog({
          user_email: normalizedEmail,
          ip_address: clientIp,
          action_type: 'LOGIN_FAILED',
          details: `Failed login attempt for nonexistent user ${normalizedEmail}`,
          user_agent: req.headers.get('user-agent') || 'Browser',
        });
      } catch (e) {}

      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const user = userRes.rows[0];

    if (!user.is_active) {
      return NextResponse.json(
        { error: 'Account is deactivated. Please contact SPN administration.' },
        { status: 403 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      // Record failed password
      try {
        const { recordActivityLog } = await import('@/lib/activityLogger');
        await recordActivityLog({
          user_email: normalizedEmail,
          ip_address: clientIp,
          action_type: 'LOGIN_FAILED',
          details: `Failed password for user ${normalizedEmail}`,
          user_agent: req.headers.get('user-agent') || 'Browser',
        });
      } catch (e) {}

      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const roles: string[] = user.roles || [];
    const sessionPayload = {
      userId: user.id,
      email: user.email,
      roles,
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

    // Record successful login with IP
    try {
      const { recordActivityLog } = await import('@/lib/activityLogger');
      await recordActivityLog({
        user_email: user.email,
        ip_address: clientIp,
        action_type: roles.includes('super_admin') ? 'ADMIN_LOGIN' : 'USER_LOGIN',
        details: `Successful login for ${user.email}`,
        user_agent: req.headers.get('user-agent') || 'Browser',
      });
    } catch (e) {}

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name || user.email.split('@')[0],
        roles,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
