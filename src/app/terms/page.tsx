import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const metadata = {
  title: 'Terms of Use',
  description: 'Terms of use, member obligations, code of conduct, and organizational rules of Scout Protective Network.',
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-4">
        <Badge variant="mint">Legal Agreements</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          Terms of Use & Member Code of Conduct
        </h1>
        <p className="text-xs text-[#64748B]">Effective Date: January 2026</p>
      </div>

      <Card className="p-8 space-y-6 bg-white border border-[#CBD5E1] text-xs text-[#334155] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">1. Acceptance of Terms</h2>
          <p>
            By accessing the Scout Protective Network (SPN) platform, enrolling as a member, or applying for leadership roles,
            you agree to abide by these Terms of Use, our Child Protection Policies, and the Scout Law.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">2. Notice of Non-Affiliation</h2>
          <p>
            Scout Protective Network is an independent scouting organization operating in Bangladesh and international communities.
            SPN does not claim official endorsement or charter from Bangladesh Scouts or the World Organization of the Scout Movement (WOSM)
            without documented bilateral authorization. Members must not misrepresent SPN credentials as WOSM or Bangladesh Scouts credentials.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">3. Member Obligations & Safety Conduct</h2>
          <p>
            All members and leaders must uphold mutual respect, honest conduct, and strict two-deep supervision rules.
            Bullying, hazing, harassment, abusive language, or discrimination will result in immediate suspension and revocation of membership.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">4. Credential Integrity</h2>
          <p>
            Official digital membership passes and certificates may only be issued by the SPN server registry.
            Any unauthorized forging, replication, or falsification of digital verification QR codes will be reported to legal authorities.
          </p>
        </section>
      </Card>
    </div>
  );
}
