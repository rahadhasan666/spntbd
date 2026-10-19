import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy',
  description: 'Data protection policies, child privacy standards, and information retention controls at SPN.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-4">
        <Badge variant="mint">Data Privacy & Protection</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-xs text-[#64748B]">Last updated: January 2026 • Compliant with Child Protection & Data Privacy Standards</p>
      </div>

      <Card className="p-8 space-y-6 bg-white border border-[#CBD5E1] text-xs text-[#334155] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">1. Commitment to Youth & Member Privacy</h2>
          <p>
            Scout Protective Network is committed to safeguarding the privacy of all youth members, adult volunteers,
            and guardians. We adhere strictly to the principle of data minimization: we collect only information
            strictly required for event safety, emergency medical preparedness, and membership verification.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">2. Protection of Children’s Personal Data (Under 18)</h2>
          <p>
            For minor scouts, personal data is collected solely with verified parental or guardian consent.
            Under no circumstances will a minor’s home address, school, direct phone number, or photographic likeness
            be publicly disclosed without documented guardian release.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">3. Public Verification Sanitization Barrier</h2>
          <p>
            Our public membership verification service discloses ONLY: Member ID Code, Full Name, Category, Assigned Chapter,
            and Expiry Date. Sensitive PII (national identification numbers, birth dates, phone numbers, guardian details,
            residential addresses) is mathematically withheld from public APIs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">4. Safeguarding Report Confidentiality</h2>
          <p>
            Incident disclosures submitted through the Safeguarding Portal are stored in a segregated, role-restricted database table.
            Case narratives and reporter identities are accessible exclusively to certified Safeguarding Officers and are never
            exposed in administrative analytics or public activity logs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">5. Data Retention & Deletion Rights</h2>
          <p>
            Members and verified guardians have the right to inspect, correct, or request the deletion of their personal
            information at any time, subject to legal child welfare audit obligations. To request data deletion, contact{' '}
            <a href="mailto:privacy@spn.org" className="text-[#15803D] hover:underline">privacy@spn.org</a>.
          </p>
        </section>
      </Card>
    </div>
  );
}
