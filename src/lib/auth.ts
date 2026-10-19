import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import pool from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'spn-scout-protective-network-secret-key-2026';
const COOKIE_NAME = 'spn_session';

export interface AuthSession {
  userId: string;
  email: string;
  roles: string[];
}

export interface UserDetails {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  city?: string;
  roles: string[];
  membership?: {
    id: string;
    member_id_code: string;
    category_name: string;
    chapter_name: string;
    status: string;
    valid_until: string;
  } | null;
}

export function signToken(payload: AuthSession): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): AuthSession | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthSession;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<AuthSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<UserDetails | null> {
  const session = await getSession();
  if (!session) return null;

  try {
    const userRes = await pool.query(
      `SELECT u.id, u.email, p.full_name, p.phone, p.city,
              COALESCE(ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') as roles
       FROM users u
       LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       WHERE u.id = $1 AND u.is_active = TRUE
       GROUP BY u.id, u.email, p.full_name, p.phone, p.city`,
      [session.userId]
    );

    if (userRes.rows.length === 0) return null;
    const row = userRes.rows[0];

    // Fetch active membership if any
    const memRes = await pool.query(
      `SELECT m.id, m.member_id_code, m.status, m.valid_until,
              mc.name as category_name, c.name as chapter_name
       FROM memberships m
       JOIN membership_categories mc ON mc.id = m.category_id
       LEFT JOIN chapters c ON c.id = m.chapter_id
       WHERE m.user_id = $1
       ORDER BY m.created_at DESC LIMIT 1`,
      [session.userId]
    );

    return {
      id: row.id,
      email: row.email,
      full_name: row.full_name || row.email.split('@')[0],
      phone: row.phone,
      city: row.city,
      roles: row.roles || [],
      membership: memRes.rows.length > 0 ? memRes.rows[0] : null,
    };
  } catch (err) {
    console.error('Error fetching current user:', err);
    return null;
  }
}

export function isAuthorized(userRoles: string[], allowedRoles: string[]): boolean {
  if (userRoles.includes('super_admin')) return true;
  return allowedRoles.some((role) => userRoles.includes(role));
}
