'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  BookOpen,
  MapPin,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Lock,
  ArrowRight,
  FileText,
  Activity,
} from 'lucide-react';

interface Props {
  initialApplications: any[];
  chapters: any[];
  events: any[];
  auditLogs: any[];
  userRoles: string[];
}

export function AdminClient({
  initialApplications,
  chapters,
  events,
  auditLogs,
  userRoles,
}: Props) {
  const [activeTab, setActiveTab] = useState<'applications' | 'chapters' | 'events' | 'audit'>('applications');
  const [applications, setApplications] = useState<any[]>(initialApplications);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const isSafeguardingStaff = userRoles.includes('safeguarding_officer') || userRoles.includes('super_admin');

  const handleStatusTransition = async (appId: string, nextStatus: string) => {
    setActionLoading(appId + nextStatus);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/applications/${appId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nextStatus,
          reviewNotes: reviewNotes[appId] || '',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update application');
      }

      setFeedback({ type: 'success', message: data.message });
      // Update local state
      setApplications((prev) =>
        prev.map((app) => (app.id === appId ? { ...app, status: nextStatus } : app))
      );
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Operation failed' });
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Notification / Alerts */}
      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'danger'} title="Review Operation">
          {feedback.message}
        </Alert>
      )}

      {/* Safeguarding Alert Card (Separately Secured) */}
      <Card className="p-6 bg-gradient-to-r from-[#FEF2F2] to-white border-2 border-[#FECACA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#FEE2E2] text-[#DC2626] rounded-2xl">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-base text-[#991B1B]">Safeguarding & Incident Management</h4>
            <p className="text-xs text-[#7F1D1D]">
              Restricted exclusively to Designated Safeguarding Officers. Ordinary admins cannot view confidential allegations.
            </p>
          </div>
        </div>

        {isSafeguardingStaff ? (
          <Link href="/admin/safeguarding">
            <Button variant="danger" size="sm">
              <Lock className="w-4 h-4 mr-1.5" />
              Open Safeguarding Officer Portal
            </Button>
          </Link>
        ) : (
          <Badge variant="neutral">Restricted to Safeguarding Officers</Badge>
        )}
      </Card>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3 text-sm font-medium">
        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'applications'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          Membership Applications ({applications.length})
        </button>
        <button
          onClick={() => setActiveTab('chapters')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'chapters'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          Chapters Directory ({chapters.length})
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'events'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          Events & Rosters ({events.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'audit'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          Audit Logs ({auditLogs.length})
        </button>
      </div>

      {/* Tab 1: Membership Applications Review */}
      {activeTab === 'applications' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-[#1E293B]">Applicant Verification & Review Roster</h3>
            <span className="text-xs text-[#64748B]">
              Enforces server-side application state machine
            </span>
          </div>

          {applications.length > 0 ? (
            <div className="space-y-4">
              {applications.map((app) => (
                <Card key={app.id} className="p-6 bg-white border border-[#CBD5E1] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-base text-[#1E293B]">{app.applicant_name}</h4>
                        <Badge
                          variant={
                            app.status === 'approved'
                              ? 'success'
                              : app.status === 'under_review'
                              ? 'warning'
                              : app.status === 'rejected'
                              ? 'danger'
                              : 'info'
                          }
                        >
                          {app.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {app.applicant_email} • {app.applicant_phone || 'No phone'} • {app.city}
                      </p>
                    </div>

                    <div className="text-right text-xs text-[#64748B]">
                      <span>Category: <strong className="text-[#1E293B]">{app.category_name}</strong></span>
                      <br />
                      <span>Chapter: <strong className="text-[#15803D]">{app.chapter_name || 'National'}</strong></span>
                    </div>
                  </div>

                  {/* Verification document metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                    <div>
                      <span className="text-[#64748B] block">ID Document:</span>
                      <strong className="text-[#1E293B]">
                        {app.documents_json?.documentType?.toUpperCase()} ({app.documents_json?.documentNumber})
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#64748B] block">Guardian Consent:</span>
                      <strong className="text-[#1E293B]">{app.guardian_consent_status}</strong>
                    </div>
                    <div>
                      <span className="text-[#64748B] block">Submitted Date:</span>
                      <strong className="text-[#1E293B]">
                        {new Date(app.submitted_at).toLocaleDateString()}
                      </strong>
                    </div>
                  </div>

                  {/* Review Notes Input */}
                  {app.status !== 'approved' && app.status !== 'rejected' && (
                    <div className="space-y-3 pt-2">
                      <Input
                        label="Reviewer Notes / Feedback (Sent to Applicant)"
                        placeholder="Add verification notes or reason for additional info..."
                        value={reviewNotes[app.id] || ''}
                        onChange={(e) =>
                          setReviewNotes({ ...reviewNotes, [app.id]: e.target.value })
                        }
                      />

                      <div className="flex flex-wrap gap-2 pt-1">
                        {app.status === 'submitted' && (
                          <Button
                            variant="outline"
                            size="sm"
                            isLoading={actionLoading === app.id + 'under_review'}
                            onClick={() => handleStatusTransition(app.id, 'under_review')}
                          >
                            Mark Under Review
                          </Button>
                        )}

                        {app.status === 'under_review' && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              isLoading={actionLoading === app.id + 'approved'}
                              onClick={() => handleStatusTransition(app.id, 'approved')}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                              Approve & Issue Member ID
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              isLoading={actionLoading === app.id + 'additional_information_required'}
                              onClick={() =>
                                handleStatusTransition(app.id, 'additional_information_required')
                              }
                            >
                              <HelpCircle className="w-4 h-4 mr-1" />
                              Request Additional Information
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              isLoading={actionLoading === app.id + 'rejected'}
                              onClick={() => handleStatusTransition(app.id, 'rejected')}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject Application
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center text-xs text-[#64748B] bg-white">
              No pending applications awaiting review.
            </Card>
          )}
        </div>
      )}

      {/* Tab 2: Chapters */}
      {activeTab === 'chapters' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-[#1E293B]">Active Chapters</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chapters.map((ch) => (
              <Card key={ch.id} className="p-4 bg-white border border-[#CBD5E1] space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs font-bold text-[#2563EB] bg-[#DBEAFE] px-2 py-0.5 rounded">
                    {ch.code}
                  </span>
                  <Badge variant="mint">{ch.region}</Badge>
                </div>
                <h4 className="font-bold text-base text-[#1E293B]">{ch.name}</h4>
                <p className="text-xs text-[#64748B]">{ch.meeting_hub_address}</p>
                <p className="text-xs text-[#15803D]">Email: {ch.contact_email}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Events */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-[#1E293B]">Registered Expeditions & Capacity</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((evt) => (
              <Card key={evt.id} className="p-4 bg-white border border-[#CBD5E1] space-y-2">
                <div className="flex justify-between items-center">
                  <Badge variant="mint">{evt.category}</Badge>
                  <span className="text-xs text-[#64748B]">
                    Capacity: <strong>{evt.registered_count}</strong> / {evt.capacity}
                  </span>
                </div>
                <h4 className="font-bold text-base text-[#1E293B]">{evt.title}</h4>
                <p className="text-xs text-[#64748B]">{evt.location_name}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Audit Logs */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-[#1E293B]">System Audit Trail</h3>
          <Card className="p-4 bg-white border border-[#CBD5E1]">
            <div className="divide-y divide-[#F1F5F9] text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="font-mono font-bold text-[#15803D] block">{log.action}</span>
                    <span className="text-[#64748B]">Entity: {log.entity_type} ({log.entity_id || 'N/A'})</span>
                  </div>
                  <span className="text-[#94A3B8] font-mono text-[10px]">
                    {new Date(log.created_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
