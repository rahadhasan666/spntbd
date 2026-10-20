'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import {
  ShieldAlert,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  FileText,
  Clock,
  UserCheck,
  Trash2,
  ExternalLink,
} from 'lucide-react';

interface Props {
  initialCases: any[];
}

export function SafeguardingClient({ initialCases }: Props) {
  const [cases, setCases] = useState<any[]>(initialCases);
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState<string>('pending');
  const [correctiveActions, setCorrectiveActions] = useState<string>('');
  const [caseNote, setCaseNote] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleDeleteCase = async (caseId: string, caseRef: string) => {
    if (!confirm(`Are you sure you want to permanently delete safeguarding report "${caseRef}"? This action cannot be reversed.`)) {
      return;
    }

    setIsDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/safeguarding?id=${caseId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete report');

      setFeedback({ type: 'success', message: `Report "${caseRef}" deleted successfully.` });
      setCases((prev) => prev.filter((c) => c.id !== caseId));
      if (selectedCase?.id === caseId) setSelectedCase(null);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error deleting report' });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleUpdateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;

    setIsUpdating(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/safeguarding', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: selectedCase.id,
          status: newStatus,
          correctiveActions: correctiveActions || undefined,
          notes: caseNote || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update case');
      }

      setFeedback({ type: 'success', message: 'Case status and audit event updated successfully.' });
      setCases((prev) =>
        prev.map((c) =>
          c.id === selectedCase.id
            ? { ...c, status: newStatus, corrective_actions: correctiveActions || c.corrective_actions }
            : c
        )
      );
      setSelectedCase((prev: any) => ({ ...prev, status: newStatus, corrective_actions: correctiveActions || prev.corrective_actions }));
      setCaseNote('');
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error updating case' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-8">
      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'danger'} title="Safeguarding Desk">
          {feedback.message}
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cases List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
            <h3 className="font-bold text-base text-[#1E293B]">Incident Dossiers ({cases.length})</h3>
            <span className="text-[11px] text-[#DC2626] font-bold uppercase tracking-wider flex items-center gap-1">
              <Lock className="w-3 h-3" /> Strictly Classified
            </span>
          </div>

          {cases.length > 0 ? (
            <div className="space-y-3">
              {cases.map((c) => (
                <div
                  key={c.id}
                  onClick={() => {
                    setSelectedCase(c);
                    setNewStatus(c.status);
                    setCorrectiveActions(c.corrective_actions || '');
                  }}
                  className={`p-4 rounded-2xl border text-xs cursor-pointer transition-all ${
                    selectedCase?.id === c.id
                      ? 'bg-[#FEF2F2] border-[#DC2626] shadow-sm'
                      : 'bg-white border-[#CBD5E1] hover:border-[#DC2626]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#DC2626]">{c.case_reference}</span>
                    <Badge
                      variant={
                        c.severity === 'critical'
                          ? 'danger'
                          : c.severity === 'high'
                          ? 'warning'
                          : 'neutral'
                      }
                    >
                      {c.severity.toUpperCase()}
                    </Badge>
                  </div>

                  <h4 className="font-bold text-sm text-[#1E293B] mt-1">
                    {c.incident_type?.replace('_', ' ').toUpperCase()}
                  </h4>
                  <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">
                    {c.detailed_narrative}
                  </p>

                  <div className="mt-3 pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>Status: <strong className="text-[#1E293B]">{c.status}</strong></span>
                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center text-xs text-[#64748B] bg-white">
              No confidential reports registered.
            </Card>
          )}
        </div>

        {/* Selected Case Detail & Actions */}
        <div className="lg:col-span-7">
          {selectedCase ? (
            <Card className="p-8 bg-white border border-[#CBD5E1] shadow-md space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E2E8F0]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-bold text-[#DC2626]">
                      {selectedCase.case_reference}
                    </span>
                    <Badge variant="danger">{selectedCase.severity.toUpperCase()}</Badge>
                    {selectedCase.is_escalated && (
                      <Badge variant="warning">ESCALATED TO SENIOR BOARD</Badge>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-[#1E293B] mt-1">
                    {selectedCase.incident_type?.replace('_', ' ').toUpperCase()}
                  </h3>
                </div>

                <Badge variant="neutral">
                  Reporter: {selectedCase.reporter_type.toUpperCase()}
                </Badge>
              </div>

              {/* Confidential Narrative */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider block">
                  Detailed Narrative
                </span>
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#1E293B] leading-relaxed whitespace-pre-line">
                  {selectedCase.detailed_narrative}
                </div>
              </div>

              {selectedCase.is_escalated && selectedCase.escalation_notes && (
                <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#78350F] space-y-1">
                  <strong>Independent Escalation Grounds:</strong>
                  <p>{selectedCase.escalation_notes}</p>
                </div>
              )}

              {/* Reporter Information (if identified) */}
              {selectedCase.reporter_type !== 'anonymous' && (
                <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] text-xs space-y-1">
                  <span className="font-bold text-[#166534] block">Identified Reporter Contact:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[#1E293B]">
                    <div><strong>Name:</strong> {selectedCase.reporter_name || 'N/A'}</div>
                    <div><strong>Email:</strong> {selectedCase.reporter_email || 'N/A'}</div>
                    <div><strong>Phone:</strong> {selectedCase.reporter_phone || 'N/A'}</div>
                  </div>
                </div>
              )}

              {/* Triage & Corrective Action Form */}
              <form onSubmit={handleUpdateCase} className="space-y-4 pt-4 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-[#1E293B]">Safeguarding Action & Status Update</h4>
                  <Link
                    href={`/safeguarding/track?ref=${encodeURIComponent(selectedCase.case_reference)}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-xs text-[#2563EB] hover:underline font-semibold"
                  >
                    Public Tracking Portal <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <Select
                  label="Case Investigation Status (স্ট্যাটাস)"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  options={[
                    { value: 'pending', label: 'Pending Review / অপেক্ষমাণ (Default)' },
                    { value: 'processing', label: 'Processing & Investigation / তদন্তাধীন' },
                    { value: 'approved', label: 'Approved & Resolved / গৃহীত ও কার্যকর' },
                    { value: 'rejected', label: 'Rejected / বাতিল' },
                    { value: 'reported', label: 'Reported (Legacy)' },
                    { value: 'triaged', label: 'Triaged (Legacy)' },
                    { value: 'investigating', label: 'Investigating (Legacy)' },
                    { value: 'action_taken', label: 'Action Taken (Legacy)' },
                    { value: 'closed', label: 'Closed (Legacy)' },
                  ]}
                />

                <Textarea
                  label="Documented Corrective Actions & Feedback (পাবলিক ট্র্যাকিং পেজে প্রদর্শন যোগ্য)"
                  value={correctiveActions}
                  onChange={(e) => setCorrectiveActions(e.target.value)}
                  placeholder="Detail protective measures taken or official resolution note that the user will see when tracking their report."
                />

                <Input
                  label="Audit Event Log Note"
                  value={caseNote}
                  onChange={(e) => setCaseNote(e.target.value)}
                  placeholder="Brief summary of action logged in immutable case audit trail"
                />

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Button type="submit" variant="danger" size="md" isLoading={isUpdating}>
                    Record Safeguarding Action
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={() => handleDeleteCase(selectedCase.id, selectedCase.case_reference)}
                    isLoading={isDeleting}
                    className="text-[#DC2626] border-[#FCA5A5] hover:bg-[#FEF2F2] gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Report (মুছে ফেলুন)
                  </Button>
                </div>
              </form>
            </Card>
          ) : (
            <Card className="p-12 text-center text-xs text-[#64748B] bg-white border border-[#CBD5E1]">
              Select a confidential incident dossier on the left to review narratives and record corrective actions.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
