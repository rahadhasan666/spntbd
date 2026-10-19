import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, UserCheck, ArrowRight, CheckCircle2, QrCode } from 'lucide-react';

export const metadata = {
  title: 'Membership Categories & Overview',
  description: 'Explore scout membership pathways: Cub Scouts, Junior Scouts, Rover Scouts, Adult Volunteers, and International Associates.',
};

async function getCategories() {
  try {
    const res = await pool.query(
      `SELECT id, name, code, age_min, age_max, annual_dues_bdt, description
       FROM membership_categories ORDER BY age_min ASC`
    );
    return res.rows;
  } catch (err) {
    console.error('Failed to get categories:', err);
    return [];
  }
}

export default async function MembershipOverviewPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Membership System</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Join Scout Protective Network
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Membership in SPN provides access to certified scouting expeditions, progressive skill badges,
          verified digital credentials, disaster response training, and lifelong camaraderie.
        </p>
        <div className="flex gap-3 pt-2">
          <Link href="/membership/apply">
            <Button variant="primary" size="lg">
              Start Online Application <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          </Link>
          <Link href="/membership/verify">
            <Button variant="outline" size="lg">
              <QrCode className="w-5 h-5 mr-1 text-[#2563EB]" />
              Verify Member ID
            </Button>
          </Link>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#1E293B]">Membership Categories</h2>
          <p className="text-xs text-[#64748B]">Tailored for every developmental stage with age-appropriate leadership activities</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat: any) => (
            <Card key={cat.id} hoverEffect className="p-6 flex flex-col justify-between space-y-6 bg-white">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant="mint">{cat.code}</Badge>
                  <span className="text-xs font-semibold text-[#64748B]">
                    Ages {cat.age_min}–{cat.age_max}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-[#1E293B]">{cat.name}</h3>
                <p className="text-xs text-[#475569] leading-relaxed">{cat.description}</p>
                <div className="pt-2 border-t border-[#F1F5F9]">
                  <span className="text-xs text-[#64748B] block">Annual Network Dues</span>
                  <span className="text-lg font-bold text-[#15803D]">
                    {Number(cat.annual_dues_bdt) === 0 ? 'Free' : `৳${Number(cat.annual_dues_bdt).toLocaleString()} BDT / year`}
                  </span>
                </div>
              </div>

              <div>
                <Link href={`/membership/apply?category=${cat.id}`}>
                  <Button variant="outline" size="sm" className="w-full text-xs">
                    Apply for {cat.name} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Application Workflow Stepper */}
      <div className="p-8 rounded-3xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-6">
        <h3 className="text-2xl font-bold text-[#1E293B]">How the Application Process Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <span className="w-8 h-8 rounded-full bg-[#15803D] text-white flex items-center justify-center font-bold text-xs">1</span>
            <h4 className="font-bold text-sm text-[#1E293B]">Online Submission</h4>
            <p className="text-xs text-[#64748B]">Complete personal details, chapter selection, and guardian consent for minors.</p>
          </div>
          <div className="space-y-2">
            <span className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center font-bold text-xs">2</span>
            <h4 className="font-bold text-sm text-[#1E293B]">Vetting & Review</h4>
            <p className="text-xs text-[#64748B]">Chapter coordinator verifies identity documents and adult background clearances.</p>
          </div>
          <div className="space-y-2">
            <span className="w-8 h-8 rounded-full bg-[#D97706] text-white flex items-center justify-center font-bold text-xs">3</span>
            <h4 className="font-bold text-sm text-[#1E293B]">Safeguarding Induction</h4>
            <p className="text-xs text-[#64748B]">Complete the mandatory online child protection & code of conduct module.</p>
          </div>
          <div className="space-y-2">
            <span className="w-8 h-8 rounded-full bg-[#166534] text-white flex items-center justify-center font-bold text-xs">4</span>
            <h4 className="font-bold text-sm text-[#1E293B]">Digital Credential</h4>
            <p className="text-xs text-[#64748B]">Receive your official Member ID (SPN-YYYY-XXXX) and verifiable QR pass.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
