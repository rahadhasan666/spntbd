import { describe, it, expect } from 'vitest';
import bcrypt from 'bcryptjs';
import { signToken, verifyToken, isAuthorized } from '@/lib/auth';
import { RegisterSchema, LoginSchema } from '@/lib/validation';

describe('Authentication & Role-Based Access Control (RBAC)', () => {
  it('validates registration schema with correct inputs', () => {
    const validData = {
      fullName: 'Tanzim Ahmed',
      email: 'tanzim@spn.org',
      password: 'StrongPassword2026!',
      phone: '+8801711000000',
      city: 'Dhaka',
      roleInterest: 'youth_member',
    };

    const res = RegisterSchema.safeParse(validData);
    expect(res.success).toBe(true);
  });

  it('rejects registration with invalid email or weak password', () => {
    const invalidData = {
      fullName: 'A',
      email: 'not-an-email',
      password: '123',
      phone: '123',
      city: '',
      roleInterest: 'youth_member',
    };

    const res = RegisterSchema.safeParse(invalidData);
    expect(res.success).toBe(false);
  });

  it('signs and verifies JWT authentication sessions', () => {
    const payload = {
      userId: 'test-user-uuid-1234',
      email: 'member@spn.org',
      roles: ['youth_member'],
    };

    const token = signToken(payload);
    expect(typeof token).toBe('string');

    const decoded = verifyToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.userId).toBe(payload.userId);
    expect(decoded?.roles).toContain('youth_member');
  });

  it('enforces RBAC role boundaries correctly', () => {
    const youthRoles = ['youth_member'];
    const adminRoles = ['super_admin'];
    const leaderRoles = ['scout_leader'];
    const safeguardingRoles = ['safeguarding_officer'];

    // Super admin is authorized for everything
    expect(isAuthorized(adminRoles, ['safeguarding_officer'])).toBe(true);
    expect(isAuthorized(adminRoles, ['chapter_coordinator'])).toBe(true);

    // Safeguarding officer role check
    expect(isAuthorized(safeguardingRoles, ['safeguarding_officer'])).toBe(true);
    expect(isAuthorized(youthRoles, ['safeguarding_officer'])).toBe(false);

    // Scout leader role check
    expect(isAuthorized(leaderRoles, ['scout_leader', 'chapter_coordinator'])).toBe(true);
    expect(isAuthorized(youthRoles, ['scout_leader'])).toBe(false);
  });

  it('hashes passwords securely and verifies match', async () => {
    const plain = 'ScoutProtect2026!';
    const hashed = await bcrypt.hash(plain, 10);

    expect(await bcrypt.compare(plain, hashed)).toBe(true);
    expect(await bcrypt.compare('WrongPassword', hashed)).toBe(false);
  });
});
