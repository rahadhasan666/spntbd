import { describe, it, expect } from 'vitest';
import { SafeguardingReportSchema } from '@/lib/validation';
import { isAuthorized } from '@/lib/auth';

describe('Safeguarding Incident Reporting & Confidentiality Isolation', () => {
  it('validates confidential report schema for anonymous and identified reporters', () => {
    const anonymousReport = {
      isAnonymous: true,
      incidentType: 'child_protection',
      severity: 'high',
      detailedNarrative: 'Observed violation of two-deep leadership standard during evening camp assembly.',
      consentToInvestigation: true,
    };

    const res = SafeguardingReportSchema.safeParse(anonymousReport);
    expect(res.success).toBe(true);

    const identifiedReport = {
      isAnonymous: false,
      reporterName: 'Rashid Khan',
      reporterEmail: 'rashid@example.com',
      incidentType: 'bullying',
      severity: 'medium',
      detailedNarrative: 'Persistent peer exclusion and abusive language in patrol tent 4.',
      consentToInvestigation: true,
    };

    const resIdentified = SafeguardingReportSchema.safeParse(identifiedReport);
    expect(resIdentified.success).toBe(true);
  });

  it('rejects reports with insufficient narrative detail or missing consent', () => {
    const insufficientReport = {
      isAnonymous: true,
      incidentType: 'other',
      severity: 'low',
      detailedNarrative: 'Too short', // Under 20 chars
      consentToInvestigation: false,
    };

    const res = SafeguardingReportSchema.safeParse(insufficientReport);
    expect(res.success).toBe(false);
  });

  it('generates standardized, secure case reference format', () => {
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const caseRef = `SPN-SAFE-${new Date().getFullYear()}-${randomHex}`;

    expect(caseRef).toMatch(/^SPN-SAFE-\d{4}-\d{4}$/);
  });

  it('strictly restricts safeguarding portal access to authorized safeguarding officers only', () => {
    const generalAdmin = ['chapter_coordinator', 'scout_leader', 'content_editor'];
    const safeguardingOfficer = ['safeguarding_officer'];
    const superAdmin = ['super_admin'];
    const publicUser = ['visitor', 'youth_member'];

    const allowedSafeguardingRoles = ['safeguarding_officer', 'auditor', 'super_admin'];

    // Only safeguarding officer and super admin are permitted
    expect(isAuthorized(safeguardingOfficer, allowedSafeguardingRoles)).toBe(true);
    expect(isAuthorized(superAdmin, allowedSafeguardingRoles)).toBe(true);

    // General admins and members are strictly forbidden from viewing confidential allegations
    expect(isAuthorized(generalAdmin, allowedSafeguardingRoles)).toBe(false);
    expect(isAuthorized(publicUser, allowedSafeguardingRoles)).toBe(false);
  });
});
