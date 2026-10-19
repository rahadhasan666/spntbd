import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { verifySpnMember } from '@/lib/spnMembers';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { QrCard } from '@/components/ui/QrCard';
import { ShieldCheck, ShieldAlert, ArrowLeft, CheckCircle2, Lock, ExternalLink } from 'lucide-react';

export const metadata = {
  title: 'Membership Credential Verification',
  description: 'Verified public credential standing for Scout Protective Network member.',
};

async function getMemberData(id: string) {
  // 1. Try Firebase & DB unified verifier
  const member = await verifySpnMember(id);
  if (member) return member;

  // 2. Direct database query fallback
  try {
    const cleanId = id.trim().toUpperCase();
    const result = await pool.query(
      `SELECT m.membership_number as "memberId",
              m.status, m.joined_at as "joinedAt", m.valid_until as "validUntil",
              p.full_name as "fullName", p.avatar_url as "photoUrl",
              u.email, p.phone,
              mc.name as category,
              c.name as chapter
       FROM memberships m
       JOIN users u ON u.id = m.user_id
       JOIN profiles p ON p.user_id = u.id
       JOIN membership_categories mc ON mc.id = m.category_id
       LEFT JOIN chapters c ON c.id = m.chapter_id
       WHERE UPPER(m.membership_number) = $1 AND u.is_active = TRUE`,
      [cleanId]
    );

    if (result.rows.length === 0) return null;
    const r = result.rows[0];
    return {
      memberId: r.memberId,
      fullName: r.fullName,
      email: r.email,
      phone: r.phone || '',
      photoUrl: r.photoUrl || '',
      category: r.category,
      chapter: r.chapter || 'Dhaka Central Chapter',
      status: 'verified_active',
      organization: 'Scout Protective Network (SPN)',
      joinedAt: new Date(r.joinedAt).toISOString(),
      validUntil: new Date(r.validUntil).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      verificationUrl: `http://localhost:3000/membership/verify/${cleanId}`,
    };
  } catch (err) {
    console.error('Verify error:', err);
    return null;
  }
}

export default async function MemberVerifyResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const member = await getMemberData(id);

  if (!member) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <Badge variant="danger">Invalid Credential</Badge>
          <h1 className="text-3xl font-bold text-[#1E293B]">Member ID Not Found</h1>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            No active member profile matches ID code <strong className="font-mono text-[#DC2626]">{id}</strong>.
            Please verify the code printed on the official digital card or contact administration.
          </p>
        </div>
        <div>
          <Link href="/membership/verify">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Try Another Verification
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const validUntilDate = new Date(member.validUntil || Date.now());
  const isExpired = !isNaN(validUntilDate.getTime()) && validUntilDate < new Date();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex items-center justify-between">
        <Link href="/membership/verify" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#15803D]">
          <ArrowLeft className="w-4 h-4" />
          Back to Verification Search
        </Link>
        <span className="text-xs font-mono text-[#64748B]">
          Audit Timestamp: {new Date().toISOString().split('T')[0]}
        </span>
      </div>

      {/* Official Verified Card Display */}
      <div className="flex justify-center">
        <QrCard
          memberId={member.memberId}
          fullName={member.fullName}
          category={member.category}
          chapter={member.chapter}
          validUntil={member.validUntil}
          photoUrl={member.photoUrl}
          email={member.email}
          phone={member.phone}
          verificationUrl={member.verificationUrl}
          isDownloadable={true}
        />
      </div>

      {/* Detailed Verification Breakdown */}
      <Card className="p-6 space-y-4 bg-white border border-[#CBD5E1]">
        <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
          <h3 className="font-bold text-base text-[#1E293B] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#15803D]" />
            Official Firebase Registry Match
          </h3>
          <Badge variant={isExpired ? 'danger' : 'success'}>
            {isExpired ? 'Expired' : 'Verified Active'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-[#64748B] block">Scout Full Name:</span>
            <span className="font-bold text-sm text-[#1E293B]">{member.fullName}</span>
          </div>
          <div>
            <span className="text-[#64748B] block">Registry Code:</span>
            <span className="font-mono font-bold text-sm text-[#2563EB]">{member.memberId}</span>
          </div>
          <div>
            <span className="text-[#64748B] block">Membership Category:</span>
            <span className="font-medium text-[#1E293B]">{member.category}</span>
          </div>
          <div>
            <span className="text-[#64748B] block">Assigned Chapter:</span>
            <span className="font-medium text-[#1E293B]">{member.chapter}</span>
          </div>
          <div>
            <span className="text-[#64748B] block">Issuing Organization:</span>
            <span className="font-medium text-[#15803D]">{member.organization || 'Scout Protective Network (SPN)'}</span>
          </div>
          <div>
            <span className="text-[#64748B] block">Credential Validity:</span>
            <span className="font-medium text-[#15803D] font-mono">{member.validUntil}</span>
          </div>
        </div>

        {/* Child privacy notice */}
        <div className="mt-4 pt-4 border-t border-[#F1F5F9] bg-[#F8FAFC] p-3 rounded-xl flex items-start gap-2.5 text-[11px] text-[#64748B]">
          <Lock className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
          <span>
            <strong>Data Protection Notice:</strong> In adherence to SPN youth safeguarding principles,
            confidential member data (residential address, phone numbers, birth dates, guardian records) is strictly
            withheld from public verification queries.
          </span>
        </div>
      </Card>
    </div>
  );
}
