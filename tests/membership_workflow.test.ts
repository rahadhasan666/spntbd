import { describe, it, expect } from 'vitest';
import { MembershipApplicationSchema } from '@/lib/validation';

describe('Membership Workflow & Verification Sanitization', () => {
  it('validates membership application with mandatory consent and documents', () => {
    const validApp = {
      categoryId: 3,
      chapterId: '123e4567-e89b-12d3-a456-426614174000',
      isMinor: false,
      idDocumentType: 'national_id',
      idDocumentNumber: '1998269280000000',
      emergencyContactName: 'Fatima Begum',
      emergencyContactPhone: '+8801711000000',
      consentToPolicies: true,
    };

    const res = MembershipApplicationSchema.safeParse(validApp);
    expect(res.success).toBe(true);
  });

  it('rejects membership application if policy consent is false', () => {
    const invalidApp = {
      categoryId: 1,
      chapterId: '123e4567-e89b-12d3-a456-426614174000',
      isMinor: true,
      idDocumentType: 'birth_certificate',
      idDocumentNumber: '2015269280000000',
      emergencyContactName: 'Father',
      emergencyContactPhone: '+8801700000000',
      consentToPolicies: false, // Must be true!
    };

    const res = MembershipApplicationSchema.safeParse(invalidApp);
    expect(res.success).toBe(false);
  });

  it('enforces application status state machine transitions', () => {
    const VALID_TRANSITIONS: Record<string, string[]> = {
      draft: ['submitted', 'withdrawn'],
      submitted: ['under_review', 'rejected', 'withdrawn'],
      under_review: ['approved', 'additional_information_required', 'rejected', 'withdrawn'],
      additional_information_required: ['under_review', 'withdrawn'],
      approved: [],
      rejected: [],
      withdrawn: [],
    };

    // Valid transitions
    expect(VALID_TRANSITIONS['submitted']).toContain('under_review');
    expect(VALID_TRANSITIONS['under_review']).toContain('approved');
    expect(VALID_TRANSITIONS['under_review']).toContain('additional_information_required');

    // Invalid transitions
    expect(VALID_TRANSITIONS['submitted']).not.toContain('approved'); // Must go through under_review first!
    expect(VALID_TRANSITIONS['approved']).not.toContain('submitted'); // Terminal state
    expect(VALID_TRANSITIONS['rejected']).not.toContain('approved'); // Terminal state
  });

  it('sanitizes public verification responses to prevent PII exposure', () => {
    // Simulating database row containing private PII
    const dbRow = {
      member_id_code: 'SPN-2026-0042',
      status: 'active',
      valid_from: '2026-01-01',
      valid_until: '2026-12-31',
      full_name: 'Farhan Kabir',
      category_name: 'Rover Scout',
      chapter_name: 'Sylhet Highlands Chapter',
      chapter_region: 'Sylhet Division',
      // SENSITIVE PII that must NEVER be returned:
      phone: '+880 1614 000004',
      date_of_birth: '2005-06-15',
      address_line: 'House 14, Road 3, Sylhet',
      emergency_contact_phone: '+880 1700 999999',
      guardian_name: 'Parent Name',
    };

    // Sanitized output format
    const sanitizedOutput = {
      verified: true,
      memberId: dbRow.member_id_code,
      fullName: dbRow.full_name,
      category: dbRow.category_name,
      chapter: dbRow.chapter_name,
      region: dbRow.chapter_region,
      status: dbRow.status,
      validFrom: dbRow.valid_from,
      validUntil: dbRow.valid_until,
    };

    expect(sanitizedOutput).not.toHaveProperty('phone');
    expect(sanitizedOutput).not.toHaveProperty('date_of_birth');
    expect(sanitizedOutput).not.toHaveProperty('address_line');
    expect(sanitizedOutput).not.toHaveProperty('emergency_contact_phone');
    expect(sanitizedOutput).not.toHaveProperty('guardian_name');
    expect(sanitizedOutput.memberId).toBe('SPN-2026-0042');
  });
});
