'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  ArrowRight,
  PhoneCall,
  Calendar,
  MapPin,
  Copy,
  Check,
  RefreshCw,
  FileText,
  HelpCircle,
} from 'lucide-react';

interface CaseData {
  caseReference: string;
  status: 'pending' | 'processing' | 'approved' | 'rejected';
  rawStatus: string;
  statusDescription: { en: string; bn: string };
  incidentType: string;
  severity: string;
  incidentDate: string | null;
  incidentLocation: string | null;
  isEscalated: boolean;
  correctiveActions: string | null;
  createdAt: string;
  updatedAt: string;
}

export function SafeguardingTrackerClient() {
  const searchParams = useSearchParams();
  const [trackingId, setTrackingId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [hasCopied, setHasCopied] = useState(false);

  const fetchCase = async (idToSearch: string) => {
    const clean = idToSearch.trim();
    if (!clean) {
      setError('Please enter a valid Case Reference ID (e.g. SPN-SAFE-2026-1234).');
      return;
    }

    setIsLoading(true);
    setError(null);
    setCaseData(null);

    try {
      const res = await fetch(`/api/safeguarding/track?ref=${encodeURIComponent(clean)}`);
      const data = await res.json();

      if (!res.ok || !data.found) {
        throw new Error(data.error || 'No case found matching this Tracking ID.');
      }

      setCaseData(data.case);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve tracking details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initialRef = searchParams.get('ref') || searchParams.get('trackingId');
    if (initialRef) {
      setTrackingId(initialRef);
      fetchCase(initialRef);
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCase(trackingId);
  };

  const handleCopy = () => {
    if (caseData?.caseReference) {
      navigator.clipboard.writeText(caseData.caseReference);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]">
            <span className="w-2 h-2 rounded-full bg-[#D97706] animate-pulse" />
            Pending Review (অপেক্ষমাণ)
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#DBEAFE] text-[#1E40AF] border border-[#93C5FD]">
            <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-ping" />
            Processing & Investigation (তদন্তাধীন / প্রক্রিয়াধীন)
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#DCFCE7] text-[#166534] border border-[#86EFAC]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
            Approved & Resolved (গৃহীত ও কার্যকর)
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5]">
            <XCircle className="w-3.5 h-3.5 text-[#DC2626]" />
            Rejected / Dismissed (বাতিল)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#F1F5F9] text-[#475569]">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Search Header Card */}
      <Card className="p-6 sm:p-8 bg-white border border-[#CBD5E1] shadow-md">
        <form onSubmit={handleSearch} className="space-y-4 max-w-2xl mx-auto">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Confidential Verification Vault
            </div>
            <h2 className="text-2xl font-extrabold text-[#1E293B] tracking-tight">
              Track Incident Report Status
            </h2>
            <p className="text-xs text-[#64748B]">
              Enter the unique Case Tracking Reference provided upon submission to check real-time progress and official review notes.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Input
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="Enter Reference ID (e.g., SPN-SAFE-2026-2253)"
                className="font-mono text-sm uppercase pl-10"
              />
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isLoading}
              className="gap-2 shrink-0"
            >
              <Search className="w-4 h-4" />
              Track Status (ট্র্যাক করুন)
            </Button>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1 px-1">
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3 text-[#15803D]" />
              Zero Public Identification Policy
            </span>
            <Link
              href="/safeguarding/report"
              className="text-[#2563EB] hover:underline font-semibold"
            >
              Need to lodge a new report?
            </Link>
          </div>
        </form>
      </Card>

      {/* Error Message */}
      {error && (
        <Alert variant="danger" title="Tracking Search Notice">
          <div className="space-y-1">
            <p>{error}</p>
            <p className="text-[11px] opacity-80">
              Please ensure you typed the reference exactly as shown on your submission receipt (format: <code>SPN-SAFE-YYYY-XXXX</code>).
            </p>
          </div>
        </Alert>
      )}

      {/* Case Details Result */}
      {caseData && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Main Status Banner */}
          <Card
            className={`p-6 sm:p-8 border-2 shadow-lg transition-all ${
              caseData.status === 'approved'
                ? 'bg-gradient-to-r from-[#F0FDF4] via-white to-[#DCFCE7]/30 border-[#86EFAC]'
                : caseData.status === 'processing'
                ? 'bg-gradient-to-r from-[#EFF6FF] via-white to-[#DBEAFE]/30 border-[#93C5FD]'
                : caseData.status === 'rejected'
                ? 'bg-gradient-to-r from-[#FEF2F2] via-white to-[#FEE2E2]/30 border-[#FCA5A5]'
                : 'bg-gradient-to-r from-[#FFFBEB] via-white to-[#FEF3C7]/30 border-[#FCD34D]'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                  Official Tracking Dossier
                </span>
                <div className="flex items-center gap-3">
                  <h3 className="font-mono text-2xl font-extrabold text-[#1E293B]">
                    {caseData.caseReference}
                  </h3>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#64748B] transition-colors"
                    title="Copy Tracking ID"
                  >
                    {hasCopied ? (
                      <Check className="w-4 h-4 text-[#15803D]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>{getStatusBadge(caseData.status)}</div>
            </div>

            {/* Bilingual Status Narrative */}
            <div className="pt-6 space-y-3">
              <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs space-y-2">
                <div className="flex items-start gap-2">
                  <div className="mt-0.5">
                    {caseData.status === 'approved' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                    ) : caseData.status === 'processing' ? (
                      <Clock className="w-5 h-5 text-[#2563EB]" />
                    ) : caseData.status === 'rejected' ? (
                      <XCircle className="w-5 h-5 text-[#DC2626]" />
                    ) : (
                      <HelpCircle className="w-5 h-5 text-[#D97706]" />
                    )}
                  </div>
                  <div className="space-y-1 flex-1">
                    <p className="text-xs sm:text-sm font-semibold text-[#1E293B]">
                      {caseData.statusDescription.en}
                    </p>
                    <p className="text-xs text-[#64748B] font-medium leading-relaxed">
                      {caseData.statusDescription.bn}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Step Timeline */}
            <div className="pt-8">
              <span className="text-xs font-bold text-[#475569] uppercase tracking-wider block mb-4">
                Case Progression Lifecycle
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Step 1: Lodged */}
                <div className="p-4 rounded-xl border bg-white border-[#86EFAC] shadow-2xs">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-6 h-6 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center text-xs font-bold">
                      ✓
                    </div>
                    <span className="font-bold text-xs text-[#1E293B]">1. Report Lodged</span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    Securely registered on {new Date(caseData.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {/* Step 2: Investigation */}
                <div
                  className={`p-4 rounded-xl border shadow-2xs ${
                    caseData.status === 'processing'
                      ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#93C5FD]'
                      : caseData.status === 'approved' || caseData.status === 'rejected'
                      ? 'bg-white border-[#86EFAC]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        caseData.status === 'processing'
                          ? 'bg-[#2563EB] text-white animate-pulse'
                          : caseData.status === 'approved' || caseData.status === 'rejected'
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {caseData.status === 'approved' || caseData.status === 'rejected' ? '✓' : '2'}
                    </div>
                    <span className="font-bold text-xs text-[#1E293B]">2. Formal Review</span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    {caseData.status === 'pending'
                      ? 'Awaiting officer assignment'
                      : caseData.status === 'processing'
                      ? 'Active investigative review in progress'
                      : 'Formal evaluation completed'}
                  </p>
                </div>

                {/* Step 3: Decision */}
                <div
                  className={`p-4 rounded-xl border shadow-2xs ${
                    caseData.status === 'approved'
                      ? 'bg-[#F0FDF4] border-[#15803D] ring-2 ring-[#86EFAC]'
                      : caseData.status === 'rejected'
                      ? 'bg-[#FEF2F2] border-[#DC2626] ring-2 ring-[#FCA5A5]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        caseData.status === 'approved'
                          ? 'bg-[#15803D] text-white'
                          : caseData.status === 'rejected'
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      3
                    </div>
                    <span className="font-bold text-xs text-[#1E293B]">
                      3. {caseData.status === 'rejected' ? 'Case Dismissed' : 'Resolution & Action'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    {caseData.status === 'approved'
                      ? 'Measures enacted & enforced'
                      : caseData.status === 'rejected'
                      ? 'Closed following assessment'
                      : 'Pending final determination'}
                  </p>
                </div>
              </div>
            </div>

            {/* Documented Corrective Actions / Officer Note */}
            {caseData.correctiveActions && (
              <div className="mt-8 pt-6 border-t border-[#E2E8F0]">
                <div className="p-5 rounded-2xl bg-[#F0FDF4] border border-[#86EFAC] space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#166534] uppercase tracking-wider">
                    <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                    Official Safeguarding Officer Communication / ব্যবস্থার বিবরণ
                  </div>
                  <p className="text-xs sm:text-sm text-[#1E293B] leading-relaxed whitespace-pre-line font-medium">
                    {caseData.correctiveActions}
                  </p>
                </div>
              </div>
            )}

            {/* Metadata Summary Grid */}
            <div className="mt-8 pt-6 border-t border-[#E2E8F0] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[#64748B] block text-[10px] uppercase font-bold">Category</span>
                <span className="font-semibold text-[#1E293B] capitalize">
                  {caseData.incidentType}
                </span>
              </div>

              <div>
                <span className="text-[#64748B] block text-[10px] uppercase font-bold">Severity Level</span>
                <span className="font-semibold text-[#1E293B] capitalize">
                  {caseData.severity}
                </span>
              </div>

              <div>
                <span className="text-[#64748B] block text-[10px] uppercase font-bold">Submitted At</span>
                <span className="font-semibold text-[#1E293B]">
                  {new Date(caseData.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div>
                <span className="text-[#64748B] block text-[10px] uppercase font-bold">Last Updated</span>
                <span className="font-semibold text-[#1E293B]">
                  {new Date(caseData.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </Card>

          {/* Emergency Helplines Notice */}
          <Card className="p-6 bg-gradient-to-r from-[#FEF2F2] to-white border border-[#FECACA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-[#991B1B] flex items-center gap-2">
                <PhoneCall className="w-4 h-4" />
                Immediate Crisis or Physical Danger?
              </h4>
              <p className="text-xs text-[#7F1D1D]">
                If a child or person is in immediate physical peril, contact emergency authorities immediately.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="tel:999"
                className="px-3.5 py-2 bg-[#DC2626] text-white rounded-xl text-xs font-bold hover:bg-[#B91C1C] transition-colors"
              >
                Call 999 (Police)
              </a>
              <a
                href="tel:1098"
                className="px-3.5 py-2 bg-[#1E293B] text-white rounded-xl text-xs font-bold hover:bg-black transition-colors"
              >
                Child Helpline 1098
              </a>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
