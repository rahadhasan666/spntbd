import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, FileText, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Safeguarding Policies & Code of Conduct',
  description: 'Official child protection policies, volunteer code of conduct, and activity risk assessments.',
};

async function getPolicies() {
  try {
    const res = await pool.query(
      `SELECT id, title, slug, category, version, summary, content_markdown, effective_date
       FROM policies ORDER BY title ASC`
    );
    return res.rows;
  } catch (err) {
    console.error('Error fetching policies:', err);
    return [];
  }
}

export default async function SafeguardingPoliciesPage() {
  const policies = await getPolicies();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <Link href="/safeguarding" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#15803D]">
        <ArrowLeft className="w-4 h-4" />
        Back to Safeguarding Center
      </Link>

      <div className="space-y-4">
        <Badge variant="mint">Institutional Standards</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          Safeguarding Policies & Regulations
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed max-w-3xl">
          All registered members, adult volunteers, trainers, and chapter leaders are legally bound by the terms
          of these policies. Every adult leader must sign policy acknowledgment during onboarding.
        </p>
      </div>

      <div className="space-y-8">
        {policies.map((p: any) => (
          <Card key={p.id} className="p-8 space-y-6 bg-white border border-[#CBD5E1]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#F1F5F9]">
              <div>
                <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">{p.category}</span>
                <h2 className="text-2xl font-bold text-[#1E293B]">{p.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="neutral">Version {p.version}</Badge>
                <Badge variant="mint">Effective {new Date(p.effective_date).toLocaleDateString()}</Badge>
              </div>
            </div>

            <p className="text-xs text-[#64748B] italic bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
              <strong>Summary:</strong> {p.summary}
            </p>

            <div className="text-xs text-[#334155] leading-relaxed whitespace-pre-line space-y-3 font-sans">
              {p.content_markdown}
            </div>
          </Card>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-between text-xs">
        <span className="text-[#1E3A8A]">Have a concern or need to report an incident regarding these policies?</span>
        <Link href="/safeguarding/report">
          <Button variant="danger" size="sm">File Confidential Report</Button>
        </Link>
      </div>
    </div>
  );
}
