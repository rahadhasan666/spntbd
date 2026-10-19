'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ShieldCheck, Search, QrCode, Lock, CheckCircle2 } from 'lucide-react';

export default function MembershipVerifyIndexPage() {
  const router = useRouter();
  const [memberId, setMemberId] = useState('');

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = memberId.trim().toUpperCase();
    if (clean) {
      router.push(`/membership/verify/${clean}`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <Badge variant="mint">Public Credential Registry</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          Verify Scout Credential
        </h1>
        <p className="text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
          Verify the authenticity and standing of any Scout Protective Network member ID.
          This public endpoint provides cryptographic verification without exposing confidential private data.
        </p>
      </div>

      {/* Lookup Card */}
      <Card className="p-8 shadow-md border border-[#CBD5E1] bg-white space-y-6">
        <form onSubmit={handleVerify} className="space-y-4">
          <Input
            label="Enter Member ID Code"
            placeholder="e.g. SPN-2026-0042"
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            required
            className="text-base font-mono uppercase"
          />

          <Button type="submit" variant="primary" size="lg" className="w-full">
            <Search className="w-5 h-5 mr-2" />
            Verify Membership Credential
          </Button>
        </form>

        <div className="pt-4 border-t border-[#F1F5F9] flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] gap-3">
          <span>Example registered IDs to test:</span>
          <button
            type="button"
            onClick={() => {
              setMemberId('SPN-2026-0042');
              router.push('/membership/verify/SPN-2026-0042');
            }}
            className="font-mono text-[#2563EB] hover:underline font-bold"
          >
            SPN-2026-0042 (Youth Member Demo)
          </button>
        </div>
      </Card>

      {/* Privacy Protection Assurance */}
      <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#15803D] uppercase tracking-wider">
          <Lock className="w-4 h-4 text-[#15803D]" />
          Strict Privacy & Child Data Protection Safeguards
        </div>
        <p className="text-xs text-[#64748B] leading-relaxed">
          In strict compliance with international child privacy standards, this public registry verifies only
          the validity of the credential, full name, assigned chapter, and membership category. Personal home addresses,
          birth dates, phone numbers, guardian details, and uploaded documentation are mathematically excluded from
          public transmission.
        </p>
      </div>
    </div>
  );
}
