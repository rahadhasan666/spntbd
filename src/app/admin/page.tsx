import React from 'react';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import { getCurrentUser, isAuthorized } from '@/lib/auth';
import { AdminClient } from './AdminClient';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { ShieldCheck, Users, Calendar, MapPin, Activity } from 'lucide-react';

export const metadata = {
  title: 'Administration Dashboard',
  description: 'Scout Protective Network administrative portal for membership applications, chapters, and audit governance.',
};

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?redirect=/admin');
  }

  const allowedRoles = ['super_admin', 'scout_leader', 'chapter_coordinator', 'safeguarding_officer', 'auditor'];
  if (!isAuthorized(user.roles, allowedRoles)) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#DC2626]">Unauthorized Access</h1>
        <p className="text-sm text-[#64748B]">
          Your account does not possess authorized administrative privileges to view this portal.
        </p>
      </div>
    );
  }

  // Fetch applications
  const appRes = await pool.query(
    `SELECT ma.id, ma.status, ma.submitted_at, ma.reviewed_at, ma.guardian_consent_status,
            ma.guardian_name, ma.documents_json,
            u.email as applicant_email,
            p.full_name as applicant_name, p.phone as applicant_phone, p.city,
            mc.name as category_name, mc.code as category_code,
            c.name as chapter_name
     FROM membership_applications ma
     JOIN users u ON u.id = ma.user_id
     JOIN profiles p ON p.user_id = u.id
     JOIN membership_categories mc ON mc.id = ma.category_id
     LEFT JOIN chapters c ON c.id = ma.chapter_id
     ORDER BY ma.submitted_at DESC`
  );

  // Fetch chapters
  const chRes = await pool.query(`SELECT * FROM chapters WHERE status = 'active' ORDER BY name ASC`);

  // Fetch events
  const evRes = await pool.query(`SELECT * FROM events WHERE is_published = TRUE ORDER BY start_time ASC`);

  // Fetch recent audit logs
  const auditRes = await pool.query(
    `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 15`
  );

  // Live stats
  let stats = { total_users: '1', active_members: '1', total_subscribers: '0', total_news: '0' };
  try {
    const statsRes = await pool.query(`
      SELECT
        (SELECT count(*) FROM users WHERE is_active = TRUE) as total_users,
        (SELECT count(*) FROM memberships WHERE status = 'active') as active_members,
        (SELECT count(*) FROM newsletter_subscriptions WHERE is_active = TRUE) as total_subscribers,
        (SELECT count(*) FROM spn_admin_content WHERE content_type = 'news') as total_news
    `);
    if (statsRes.rows.length > 0) {
      stats = statsRes.rows[0];
    }
  } catch (e) {}

  // Fetch initial SPN members & representatives
  let initialMembers: any[] = [];
  try {
    const { getAllSpnMembers } = await import('@/lib/spnMembers');
    initialMembers = await getAllSpnMembers();
  } catch (e) {}

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="mint">Administrative Headquarters</Badge>
          <h1 className="text-3xl font-extrabold text-[#1E293B] tracking-tight mt-1">
            SPN Platform Management
          </h1>
          <p className="text-xs text-[#64748B]">
            Logged in as <strong>{user.full_name}</strong> ({user.roles.join(', ')})
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Registered Members"
          value={initialMembers.length || stats.total_users || 0}
          description="Members in central database"
          icon={<Users className="w-5 h-5" />}
        />
        <StatCard
          label="Official Representatives"
          value={initialMembers.filter((m) => m.isProtinidhi).length}
          description="Designated district protinidhi"
          icon={<ShieldCheck className="w-5 h-5 text-[#15803D]" />}
        />
        <StatCard
          label="Newsletter Subscribers"
          value={stats.total_subscribers || 0}
          description="Verified subscriber database"
          icon={<Activity className="w-5 h-5 text-[#15803D]" />}
        />
        <StatCard
          label="Published Dispatches"
          value={stats.total_news || 0}
          description="Live news articles"
          icon={<Calendar className="w-5 h-5" />}
        />
      </div>

      <AdminClient
        initialApplications={appRes.rows}
        chapters={chRes.rows}
        events={evRes.rows}
        auditLogs={auditRes.rows}
        userRoles={user.roles}
        initialMembers={initialMembers}
      />
    </div>
  );
}
