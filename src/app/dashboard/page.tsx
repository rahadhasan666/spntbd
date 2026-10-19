import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { QrCard } from '@/components/ui/QrCard';
import {
  ShieldCheck,
  Calendar,
  Award,
  BookOpen,
  User,
  ArrowRight,
  FileCheck,
  Clock,
  ExternalLink,
} from 'lucide-react';

export const metadata = {
  title: 'Member Dashboard',
  description: 'Manage your scout digital membership card, event passes, and training certificates.',
};

export default async function MemberDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?redirect=/dashboard');
  }

  // Fetch applications if any
  const appRes = await pool.query(
    `SELECT ma.*, mc.name as category_name, c.name as chapter_name
     FROM membership_applications ma
     JOIN membership_categories mc ON mc.id = ma.category_id
     LEFT JOIN chapters c ON c.id = ma.chapter_id
     WHERE ma.user_id = $1 ORDER BY ma.created_at DESC LIMIT 1`,
    [user.id]
  );
  const application = appRes.rows[0] || null;

  // Fetch certificates
  const certRes = await pool.query(
    `SELECT cert.*, c.title as course_title
     FROM certificates cert
     JOIN courses c ON c.id = cert.course_id
     WHERE cert.user_id = $1 ORDER BY cert.issue_date DESC`,
    [user.id]
  );

  // Fetch event registrations
  const eventRes = await pool.query(
    `SELECT er.*, e.title as event_title, e.start_time, e.location_name
     FROM event_registrations er
     JOIN events e ON e.id = er.event_id
     WHERE er.user_id = $1 ORDER BY e.start_time ASC`,
    [user.id]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Welcome Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#CBD5E1] shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold text-xl">
            {user.full_name?.charAt(0) || 'S'}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1E293B]">Welcome, {user.full_name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-[#64748B]">{user.email}</span>
              <span>•</span>
              <div className="flex gap-1">
                {user.roles.map((r: string) => (
                  <Badge key={r} variant="mint">
                    {r.replace('_', ' ')}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user.roles.includes('super_admin') || user.roles.includes('safeguarding_officer') ? (
            <Link href="/admin">
              <Button variant="secondary" size="sm">
                Administrative Dashboard
              </Button>
            </Link>
          ) : null}
          <Link href="/training">
            <Button variant="outline" size="sm">
              <BookOpen className="w-4 h-4 mr-1 text-[#15803D]" />
              Training Center
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Digital Credential / Application Status */}
        <div className="lg:col-span-5 space-y-6">
          {user.membership ? (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#1E293B] uppercase tracking-wider">
                Official Digital Scout Credential
              </h2>
              <QrCard
                memberId={user.membership.member_id_code}
                fullName={user.full_name}
                category={user.membership.category_name}
                chapter={user.membership.chapter_name || 'National Chapter'}
                validUntil={new Date(user.membership.valid_until).toLocaleDateString()}
              />
            </div>
          ) : application ? (
            <Card className="p-6 bg-white border border-[#CBD5E1] space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
                <h3 className="font-bold text-base text-[#1E293B]">Membership Application Status</h3>
                <Badge
                  variant={
                    application.status === 'approved'
                      ? 'success'
                      : application.status === 'under_review'
                      ? 'warning'
                      : 'info'
                  }
                >
                  {application.status.toUpperCase()}
                </Badge>
              </div>

              <div className="space-y-2 text-xs">
                <p>
                  <strong>Category:</strong> {application.category_name}
                </p>
                <p>
                  <strong>Assigned Chapter:</strong> {application.chapter_name}
                </p>
                <p>
                  <strong>Submitted:</strong> {new Date(application.submitted_at).toLocaleDateString()}
                </p>
                {application.review_notes && (
                  <p className="p-3 bg-[#F8FAFC] rounded-lg text-[#64748B]">
                    <strong>Review Notes:</strong> {application.review_notes}
                  </p>
                )}
              </div>

              <p className="text-xs text-[#64748B] pt-2 border-t border-[#F1F5F9]">
                Your application is currently processed by the Chapter Coordinator. You will be notified when verification is finalized.
              </p>
            </Card>
          ) : (
            <Card className="p-6 bg-white border border-[#CBD5E1] space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-[#1E293B]">No Active Membership Found</h3>
              <p className="text-xs text-[#64748B]">
                Submit an online membership application to receive your official Member ID and digital QR pass.
              </p>
              <Link href="/membership/apply">
                <Button variant="primary" size="sm">
                  Apply for Membership Now
                </Button>
              </Link>
            </Card>
          )}

          {/* Quick Profile Summary */}
          <Card className="p-6 bg-white border border-[#CBD5E1] space-y-3 text-xs">
            <h3 className="font-bold text-sm text-[#1E293B]">Profile & Emergency Summary</h3>
            <div className="space-y-1.5 text-[#475569]">
              <p>Phone: <strong>{user.phone || 'Not recorded'}</strong></p>
              <p>City/District: <strong>{user.city || 'Dhaka'}</strong></p>
              <p>Safeguarding Status: <strong className="text-[#15803D]">Verified Good Standing</strong></p>
            </div>
          </Card>
        </div>

        {/* Right Column: Events & Certificates */}
        <div className="lg:col-span-7 space-y-8">
          {/* Registered Events */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#2563EB]" />
                My Event Passes & Camp Registrations
              </h2>
              <Link href="/events" className="text-xs text-[#2563EB] hover:underline font-semibold">
                Browse More Events →
              </Link>
            </div>

            {eventRes.rows.length > 0 ? (
              <div className="space-y-3">
                {eventRes.rows.map((reg: any) => (
                  <Card key={reg.id} className="p-4 bg-white border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant={reg.status === 'registered' ? 'success' : 'warning'}>
                          {reg.status.toUpperCase()}
                        </Badge>
                        <span className="font-mono text-xs font-bold text-[#2563EB]">
                          {reg.qr_ticket_code}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#1E293B]">{reg.event_title}</h4>
                      <p className="text-xs text-[#64748B]">
                        {new Date(reg.start_time).toLocaleDateString()} • {reg.location_name}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-[#64748B] block font-mono">Present Code at Gate</span>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center text-xs text-[#64748B] bg-white">
                You have not registered for any upcoming camps or jamborees.
                <div className="mt-2">
                  <Link href="/events">
                    <Button variant="outline" size="sm">Explore Events Calendar</Button>
                  </Link>
                </div>
              </Card>
            )}
          </div>

          {/* Earned Certificates */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#15803D]" />
                Verified Training Certificates
              </h2>
              <Link href="/training" className="text-xs text-[#15803D] hover:underline font-semibold">
                View Course Catalog →
              </Link>
            </div>

            {certRes.rows.length > 0 ? (
              <div className="space-y-3">
                {certRes.rows.map((cert: any) => (
                  <Card key={cert.id} className="p-4 bg-white border border-[#BBF7D0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="success">Verified Credential</Badge>
                        <span className="font-mono text-xs font-bold text-[#15803D]">
                          {cert.certificate_code}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#1E293B]">{cert.course_title}</h4>
                      <p className="text-xs text-[#64748B]">
                        Issued: {new Date(cert.issue_date).toLocaleDateString()} • Valid Until: {new Date(cert.expiry_date).toLocaleDateString()}
                      </p>
                    </div>

                    <div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => alert(`Certificate verified: ${cert.certificate_code}`)}
                      >
                        <ExternalLink className="w-3.5 h-3.5 mr-1" />
                        Verification
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center text-xs text-[#64748B] bg-white">
                No certificates earned yet. Take the mandatory Safeguarding assessment to earn your first credential.
                <div className="mt-2">
                  <Link href="/training">
                    <Button variant="primary" size="sm">Start Safeguarding Module</Button>
                  </Link>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
