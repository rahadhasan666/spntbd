import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { HelpCircle, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers to common questions regarding Scout Protective Network membership, governance, and safeguarding.',
};

export default function FAQPage() {
  const faqs = [
    {
      q: 'Is Scout Protective Network affiliated with Bangladesh Scouts or WOSM?',
      a: 'No. SPN is an independent youth development and scouting organization. We do not claim official charter or endorsement from Bangladesh Scouts or the World Organization of the Scout Movement (WOSM) without formal documented bilateral agreements. We operate under universal scouting traditions and comply fully with national youth laws.',
    },
    {
      q: 'What age groups are eligible to join SPN?',
      a: 'We offer five distinct membership categories: Cub Scouts (Ages 6–10), Junior Scouts (Ages 11–15), Rover Scouts (Ages 16–25), Adult Leaders & Volunteers (Ages 25+), and International Associates.',
    },
    {
      q: 'How does SPN verify and protect youth members during outdoor camps?',
      a: 'Every camp requires an approved activity risk assessment and mandatory two-deep adult leadership. No adult is allowed alone with a minor scout. Every registered member has a verified digital ID card with real-time QR validation.',
    },
    {
      q: 'How do I report a safeguarding or child protection concern?',
      a: 'You can submit a confidential incident report online via our Safeguarding Portal (anonymously or with contact information). Reports are routed exclusively to certified Safeguarding Officers, completely isolated from ordinary administrators. For immediate emergencies, call 999 or 1098.',
    },
    {
      q: 'How are merit badges and awards validated?',
      a: 'Badges are never granted simply by clicking a website button. Scouts must complete documented requirements, log verified community service hours, and pass server-evaluated knowledge assessments in the Training Center.',
    },
    {
      q: 'Can our school or community group start an SPN chapter?',
      a: 'Yes. Eligible community leaders or certified adult scout leaders who pass identity and background checks can apply for a chapter charter through our Secretariat.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Help & Answers</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Clear, honest answers about our mission, organizational structure, membership rules, and safety commitments.
        </p>
      </div>

      <div className="space-y-6">
        {faqs.map((faq, idx) => (
          <Card key={idx} className="p-6 space-y-2 bg-white border border-[#CBD5E1]">
            <h3 className="font-bold text-base text-[#1E293B]">{faq.q}</h3>
            <p className="text-xs text-[#475569] leading-relaxed">{faq.a}</p>
          </Card>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-[#F8FAFC] border border-[#CBD5E1] text-center space-y-4">
        <h3 className="text-xl font-bold text-[#1E293B]">Have a question not addressed here?</h3>
        <p className="text-xs text-[#64748B]">Our secretariat team is happy to provide additional clarification.</p>
        <Link href="/contact">
          <Button variant="primary">Contact Our Team</Button>
        </Link>
      </div>
    </div>
  );
}
