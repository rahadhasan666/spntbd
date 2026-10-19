import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import { getCurrentUser, isAuthorized } from '@/lib/auth';
import { SafeguardingClient } from './SafeguardingClient';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, ShieldAlert, Lock, AlertOctagon } from 'lucide-react';

export const metadata = {
  title: 'Safeguarding Officer Portal',
  description: 'Confidential incident case management and child protection triage.',
};

export default async function SafeguardingAdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?redirect=/admin/safeguarding');
  }

  // Strict role barrier: safeguarding_officer, auditor, or super_admin
  const allowed = ['safeguarding_officer', 'auditor', 'super_admin'];
  if (!isAuthorized(user.roles, allowed)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mx-auto">
          <AlertOctagon className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-[#991B1B]">Restricted Safeguarding Portal</h1>
        <p className="text-xs text-[#7F1D1D] leading-relaxed">
          Access to confidential child protection files is strictly limited to Designated Safeguarding Officers.
          General administrators, coordinators, and leaders are prohibited from querying sensitive incident records.
        </p>
        <div className="pt-2">
          <Link href="/admin">
            <span className="text-xs text-[#2563EB] hover:underline font-bold">
              ← Return to General Administration Dashboard
            </span>
          </Link>
        </div>
      </div>
    );
  }

  const casesRes = await pool.query(
    `SELECT sc.id, sc.case_reference, sc.reporter_type, sc.incident_type, sc.severity,
            sc.status, sc.is_escalated, sc.escalation_notes, sc.detailed_narrative,
            sc.incident_date, sc.incident_location, sc.corrective_actions, sc.created_at,
            u.email as assigned_officer_email
     FROM safeguarding_cases sc
     LEFT JOIN users u ON u.id = sc.assigned_officer_id
     ORDER BY 
       CASE sc.severity 
         WHEN 'critical' THEN 1 
         WHEN 'high' THEN 2 
         WHEN 'medium' THEN 3 
         ELSE 4 
       END,
       sc.created_at DESC`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#15803D]">
        <ArrowLeft className="w-4 h-4" />
        Back to General Administration
      </Link>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Badge variant="danger">Restricted Security Domain</Badge>
          <span className="text-xs text-[#DC2626] font-bold flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Designated Safeguarding Officers Only
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
          Safeguarding Incident Triage & Corrective Action Desk
        </h1>
        <p className="text-xs text-[#475569] leading-relaxed max-w-3xl">
          Authorized personnel: <strong>{user.full_name}</strong>. In accordance with organizational rules,
          allegations must be thoroughly triaged, investigated by trained personnel, and logged with corrective measures.
          AI is never used to determine the veracity of reports or automatically close cases.
        </p>
      </div>

      <SafeguardingClient initialCases={casesRes.rows} />
    </div>
  );
}
