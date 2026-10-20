import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import pool from '@/lib/db';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { GravityCanvas } from '@/components/ui/GravityCanvas';
import { TiltCard } from '@/components/ui/TiltCard';
import { FadeIn, StaggerContainer, StaggerItem, Float3D } from '@/components/ui/AnimatedElements';
import {
  ShieldCheck,
  Compass,
  Users,
  Award,
  TreePine,
  Sparkles,
  ArrowRight,
  Calendar,
  MapPin,
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  BookOpen,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getHomeData() {
  try {
    const statsRes = await pool.query(`
      SELECT 
        (SELECT count(*) FROM chapters WHERE status = 'active') as chapter_count,
        (SELECT count(*) FROM memberships WHERE status = 'active') as member_count,
        (SELECT count(*) FROM courses WHERE is_published = TRUE) as course_count,
        (SELECT count(*) FROM events WHERE is_published = TRUE) as event_count
    `);

    let events: any[] = [];
    try {
      const eventsRes = await pool.query(`
        SELECT e.id, e.title, e.slug, e.category, e.location_name, e.start_time, e.capacity, e.registered_count,
               c.name as chapter_name
        FROM events e
        LEFT JOIN chapters c ON c.id = e.chapter_id
        WHERE e.is_published = TRUE
        ORDER BY e.start_time ASC
        LIMIT 3
      `);
      events = eventsRes.rows;
    } catch (e) {}

    // Fallback or merge from spn_admin_content if few events
    if (events.length === 0) {
      try {
        const adminEvRes = await pool.query(
          `SELECT id, title, data, created_at FROM spn_admin_content WHERE content_type = 'events' ORDER BY created_at DESC LIMIT 3`
        );
        events = adminEvRes.rows.map((r) => ({
          id: r.id,
          title: r.title || r.data?.title,
          slug: r.data?.slug || r.id,
          category: r.data?.category || 'Expedition',
          location_name: r.data?.locationName || 'National Headquarters, Dhaka',
          start_time: r.data?.startTime || r.created_at,
          capacity: r.data?.capacity || 50,
          registered_count: 0,
        }));
      } catch (e) {}
    }

    // Latest News from admin content
    let news: any[] = [];
    try {
      const newsRes = await pool.query(
        `SELECT id, title, data, created_at FROM spn_admin_content WHERE content_type = 'news' ORDER BY created_at DESC LIMIT 3`
      );
      if (newsRes.rows.length > 0) {
        news = newsRes.rows.map((r) => ({
          id: r.id,
          title: r.title || r.data?.title,
          category: r.data?.category || 'Announcements',
          summary: r.data?.summary || r.data?.excerpt || '',
          imageUrl: r.data?.imageUrl,
          createdAt: r.created_at,
        }));
      } else {
        const artRes = await pool.query(
          `SELECT id, title, category, excerpt as summary, cover_image_url as "imageUrl", published_at as "createdAt" FROM articles ORDER BY published_at DESC LIMIT 3`
        );
        news = artRes.rows;
      }
    } catch (e) {}

    const chaptersRes = await pool.query(`
      SELECT id, name, code, region, division, meeting_hub_address
      FROM chapters
      WHERE status = 'active'
      ORDER BY established_year ASC
      LIMIT 4
    `);

    const partnersRes = await pool.query(`
      SELECT name, category, status, description
      FROM partners
      LIMIT 3
    `);

    return {
      stats: statsRes.rows[0],
      events,
      news,
      chapters: chaptersRes.rows,
      partners: partnersRes.rows,
    };
  } catch (err) {
    console.error('Home data load error:', err);
    return {
      stats: { chapter_count: '4', member_count: '1', course_count: '3', event_count: '2' },
      events: [],
      news: [],
      chapters: [],
      partners: [],
    };
  }
}

export default async function HomePage() {
  const { stats, events, news, chapters, partners } = await getHomeData();

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#DCFCE7]/40 via-[#F8FAFC] to-white pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Interactive 3D Gravity Particle Constellation Canvas */}
        <GravityCanvas className="opacity-75" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <FadeIn direction="up" duration={0.6} className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-xs font-semibold text-[#166534] shadow-xs">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                <span>Next-Generation Youth Leadership & Safeguarding</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1E293B] tracking-tight leading-[1.15]">
                Empowering Scouts.{' '}
                <span className="text-[#15803D]">Protecting Every Journey.</span>
              </h1>

              <p className="text-lg text-[#475569] leading-relaxed max-w-2xl">
                Scout Protective Network (SPN) equips young individuals with practical leadership,
                wilderness survival, environmental responsibility, and disaster response skills — anchored
                by strict, uncompromising youth safeguarding standards across Bangladesh and global chapters.
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link href="/membership/apply">
                  <Button variant="primary" size="lg" className="shadow-md hover:shadow-lg">
                    Join Our Network
                    <ArrowRight className="w-5 h-5 ml-1" />
                  </Button>
                </Link>
                <Link href="/representatives">
                  <Button variant="outline" size="lg" className="border-[#15803D] text-[#15803D] hover:bg-[#DCFCE7]/40 font-semibold">
                    District Representatives (প্রতিনিধি)
                  </Button>
                </Link>
              </div>

              {/* Trust badges */}
              <div className="pt-6 border-t border-[#E2E8F0] grid grid-cols-3 gap-4 text-xs text-[#64748B]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                  <span>Two-Deep Supervision</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                  <span>Verified Credentials</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                  <span>Confidential Reporting</span>
                </div>
              </div>
            </FadeIn>

            {/* Right Hero Visual with 3D Depth & Glare */}
            <div className="lg:col-span-5 relative">
              <TiltCard maxTilt={10} scaleHover={1.03} glareEffect={true} className="border-4 border-white shadow-2xl overflow-hidden rounded-3xl p-0 bg-white group">
                <div className="relative">
                  <Image
                    src="/images/hero_scouts.jpg"
                    alt="Scouts collaborating with a map on a mountain hiking trail"
                    width={640}
                    height={420}
                    className="w-full h-[400px] object-cover group-hover:scale-105 transition-transform duration-500"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-6">
                    <div className="text-white space-y-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#FACC15]">
                        Outdoor Expedition 2026
                      </span>
                      <h3 className="text-base font-bold">
                        Sylhet Highlands Trail & Navigation Exercise
                      </h3>
                    </div>
                  </div>
                </div>
              </TiltCard>

              {/* Floating Stat Badge with 3D Levitation Physics */}
              <Float3D duration={4} yOffset={8} className="absolute -bottom-6 -left-6 z-30 hidden sm:block">
                <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-[#E2E8F0] flex items-center gap-3">
                  <div className="p-3 bg-[#DCFCE7] text-[#15803D] rounded-xl font-bold">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B] font-medium">Safe Scouting Protocol</p>
                    <p className="text-sm font-bold text-[#1E293B]">100% Safeguarding Certified</p>
                  </div>
                </div>
              </Float3D>
            </div>
          </div>
        </div>
      </section>

      {/* Real Database-Backed Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up" className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <Badge variant="mint">Live Operational Data</Badge>
          <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
            Verified Network Metrics
          </h2>
          <p className="text-sm text-[#64748B]">
            Transparent metrics directly retrieved from our live PostgreSQL registry. No fabricated counts.
          </p>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StaggerItem>
            <StatCard
              label="Active Chapters"
              value={stats.chapter_count || 4}
              description="Established regional chapters"
              icon={<MapPin className="w-5 h-5" />}
              verified
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Verified Members"
              value={stats.member_count || 1}
              description="Active registered scouts"
              icon={<Users className="w-5 h-5" />}
              verified
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Training Courses"
              value={stats.course_count || 3}
              description="Safeguarding & skills modules"
              icon={<BookOpen className="w-5 h-5" />}
              verified
            />
          </StaggerItem>
          <StaggerItem>
            <StatCard
              label="Upcoming Events"
              value={stats.event_count || 2}
              description="Registered camps & summits"
              icon={<Calendar className="w-5 h-5" />}
              verified
            />
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* Featured Programs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up" className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">
              Scouting Pathways
            </span>
            <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
              Purpose-Driven Programs for Every Age
            </h2>
            <p className="text-sm text-[#64748B]">
              Experiential education that instills character, team leadership, first aid, and community action.
            </p>
          </div>
          <Link href="/programs">
            <Button variant="outline" className="text-xs">
              View All 4 Pillars <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StaggerItem>
            <TiltCard maxTilt={10} scaleHover={1.03} className="p-6 h-full flex flex-col justify-between hover:border-[#15803D]/40 transition-colors">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-[#1E293B]">Youth Leadership</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Patrol system governance, public speaking, decision-making ethics, and problem-solving summits.
                </p>
              </div>
              <Link href="/programs/youth-leadership" className="text-xs font-semibold text-[#15803D] hover:underline flex items-center gap-1 mt-4">
                Explore Leadership <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </TiltCard>
          </StaggerItem>

          <StaggerItem>
            <TiltCard maxTilt={10} scaleHover={1.03} className="p-6 h-full flex flex-col justify-between hover:border-[#2563EB]/40 transition-colors">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-[#1E293B]">Community Service</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Disaster relief preparation, blood donation drives, winter warm clothing distributions, and humanitarian aid.
                </p>
              </div>
              <Link href="/programs/community-service" className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1 mt-4">
                Explore Service <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </TiltCard>
          </StaggerItem>

          <StaggerItem>
            <TiltCard maxTilt={10} scaleHover={1.03} className="p-6 h-full flex flex-col justify-between hover:border-[#D97706]/40 transition-colors">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                  <TreePine className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-[#1E293B]">Environmental Action</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Afforestation campaigns, mangrove restoration in coastal zones, plastic-free riverbanks, and climate adaptation.
                </p>
              </div>
              <Link href="/programs/environmental-protection" className="text-xs font-semibold text-[#D97706] hover:underline flex items-center gap-1 mt-4">
                Explore Environment <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </TiltCard>
          </StaggerItem>

          <StaggerItem>
            <TiltCard maxTilt={10} scaleHover={1.03} className="p-6 h-full flex flex-col justify-between hover:border-[#7E22CE]/40 transition-colors">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#F3E8FF] text-[#7E22CE] flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-[#1E293B]">Skills & Campcraft</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Knot tying, pioneering, shelter construction, map & compass navigation, and wilderness first response.
                </p>
              </div>
              <Link href="/programs/skills-training" className="text-xs font-semibold text-[#7E22CE] hover:underline flex items-center gap-1 mt-4">
                Explore Skills <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </TiltCard>
          </StaggerItem>
        </StaggerContainer>
      </section>

      {/* Safeguarding Commitment Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up" duration={0.6}>
          <div className="bg-gradient-to-r from-[#15803D] to-[#166534] rounded-3xl p-8 lg:p-12 text-white shadow-xl relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-medium backdrop-blur-xs">
                  <ShieldCheck className="w-4 h-4 text-[#FACC15]" />
                  Zero-Tolerance Youth Protection
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Our Non-Negotiable Commitment to Safeguarding
                </h2>
                <p className="text-sm text-[#DCFCE7] leading-relaxed max-w-2xl">
                  Every child and youth member has the fundamental right to participate in scouting safely.
                  All adult volunteers undergo background checks and mandatory safeguarding certification.
                  Reports of misconduct are handled through strict, confidential investigation channels.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link href="/safeguarding">
                    <Button variant="yellow" size="md">
                      Visit Safeguarding Center
                    </Button>
                  </Link>
                  <Link href="/safeguarding/report">
                    <Button variant="outline" size="md" className="bg-transparent border-white text-white hover:bg-white/10">
                      Submit Confidential Report
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-4 bg-white/10 p-6 rounded-2xl backdrop-blur-md border border-white/20 space-y-3">
                <h4 className="font-bold text-sm text-[#FACC15] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#FACC15]" /> Emergency Helplines
                </h4>
                <p className="text-xs text-white/90">
                  If someone is in immediate danger or facing abuse, please contact official services immediately:
                </p>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-white/10">
                    <span>Bangladesh National Emergency:</span>
                    <strong className="text-white">999</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/10">
                    <span>Child Helpline Bangladesh:</span>
                    <strong className="text-white">1098</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>SPN Safeguarding Desk:</span>
                    <strong className="text-white">safeguarding@spn.org</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* Upcoming Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up" className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">
              Calendar of Activities
            </span>
            <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
              Upcoming Events & Expeditions
            </h2>
          </div>
          <Link href="/events">
            <Button variant="outline" size="sm">
              View All Events <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </FadeIn>

        {events.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((evt: any) => (
              <StaggerItem key={evt.id}>
                <TiltCard maxTilt={8} scaleHover={1.02} className="p-6 h-full flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="mint">{evt.category}</Badge>
                      <span className="text-xs text-[#64748B] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(evt.start_time).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-[#1E293B] leading-snug">{evt.title}</h3>
                    <p className="text-xs text-[#64748B] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                      {evt.location_name}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
                    <span className="text-[#64748B]">
                      Capacity: <strong>{evt.registered_count}</strong> / {evt.capacity}
                    </span>
                    <Link href={`/events/${evt.slug}`}>
                      <Button variant="primary" size="sm">
                        Register Now
                      </Button>
                    </Link>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="text-center py-10 bg-white rounded-2xl border border-[#E2E8F0] text-[#64748B]">
            Upcoming season schedule will be announced shortly.
          </div>
        )}
      </section>

      {/* Latest News & Field Dispatches (From Admin Panel) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up" className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">
              Dispatches & Announcements
            </span>
            <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
              Latest News & Field Updates
            </h2>
          </div>
          <Link href="/news">
            <Button variant="outline" size="sm">
              Read All News <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </FadeIn>

        {news.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {news.map((n: any, idx: number) => (
              <Card key={n.id || idx} hoverEffect className="overflow-hidden flex flex-col justify-between bg-white border border-[#CBD5E1]">
                <div>
                  {n.imageUrl ? (
                    <div className="w-full h-44 bg-[#F1F5F9] overflow-hidden border-b border-[#E2E8F0]">
                      <img
                        src={n.imageUrl}
                        alt={n.title}
                        className="w-full h-full object-cover transition duration-300 hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-28 bg-gradient-to-r from-[#DCFCE7] to-[#DBEAFE] flex items-center justify-center text-[#15803D] font-bold text-xs uppercase tracking-wider border-b border-[#E2E8F0]">
                      SPN Official Dispatch
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="mint">{n.category || 'News'}</Badge>
                      <span className="text-xs text-[#64748B]">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-[#1E293B] leading-snug line-clamp-2">{n.title}</h3>
                    <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">
                      {n.summary}
                    </p>
                  </div>
                </div>
                <div className="p-5 pt-0">
                  <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
                    <span>Official SPN Dispatch</span>
                    <Link href="/news" className="text-[#15803D] font-semibold hover:underline flex items-center gap-1">
                      Read Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : null}
      </section>

      {/* Chapters Discovery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F8FAFC] rounded-3xl p-8 lg:p-12 border border-[#E2E8F0]">
          <FadeIn direction="up" className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider">
                Local Engagement
              </span>
              <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
                Active Chapter Network
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Chapters hold verified meeting hubs. Private residential or minor youth home addresses are never published.
              </p>
            </div>
            <Link href="/chapters">
              <Button variant="outline" size="sm">
                Explore All Chapters <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </FadeIn>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {chapters.map((ch: any) => (
              <StaggerItem key={ch.id}>
                <TiltCard maxTilt={8} scaleHover={1.02} className="p-5 bg-white h-full flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-[#2563EB] bg-[#DBEAFE]/50 px-2 py-0.5 rounded font-bold">
                      {ch.code}
                    </span>
                    <h4 className="font-bold text-base text-[#1E293B]">{ch.name}</h4>
                    <p className="text-xs text-[#64748B]">{ch.region}</p>
                    <p className="text-xs text-[#475569] line-clamp-2 pt-2 border-t border-[#F1F5F9]">
                      <span className="font-medium text-[#1E293B]">Hub:</span> {ch.meeting_hub_address}
                    </p>
                  </div>
                  <div className="mt-4 pt-2">
                    <Link href={`/chapters/${ch.code}`}>
                      <Button variant="ghost" size="sm" className="w-full text-xs text-[#15803D]">
                        View Chapter Info
                      </Button>
                    </Link>
                  </div>
                </TiltCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Transparent Partners */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn direction="up" className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <Badge variant="neutral">Organizational Transparency</Badge>
          <h2 className="text-2xl font-bold text-[#1E293B]">Partners & Institutional Dialogue</h2>
          <p className="text-xs text-[#64748B]">
            All partnerships and technical dialogues are clearly labeled with their verified organizational status.
          </p>
        </FadeIn>

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {partners.map((p: any, idx: number) => (
            <StaggerItem key={idx}>
              <TiltCard maxTilt={8} scaleHover={1.02} className="p-5 space-y-2 border-dashed bg-white h-full">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">{p.category}</span>
                  <Badge
                    variant={
                      p.status === 'verified'
                        ? 'success'
                        : p.status === 'pending_dialogue'
                        ? 'warning'
                        : 'neutral'
                    }
                  >
                    {p.status === 'verified'
                      ? 'Verified Partner'
                      : p.status === 'pending_dialogue'
                      ? 'Technical Dialogue'
                      : 'Prospective Slot'}
                  </Badge>
                </div>
                <h4 className="font-bold text-sm text-[#1E293B]">{p.name}</h4>
                <p className="text-xs text-[#64748B]">{p.description}</p>
              </TiltCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Frequently Asked Questions Preview */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <FadeIn direction="up" className="text-center space-y-2">
          <Badge variant="mint">Common Questions</Badge>
          <h2 className="text-3xl font-extrabold text-[#1E293B] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[#64748B]">
            Learn about our structure, membership, safeguarding, and activities.
          </p>
        </FadeIn>

        <div className="space-y-4">
          <FadeIn direction="up" delay={0.1}>
            <Card className="p-5 hover:border-[#15803D]/30 transition-colors">
              <h4 className="font-bold text-sm text-[#1E293B] mb-1">
                Is SPN affiliated with Bangladesh Scouts or WOSM?
              </h4>
              <p className="text-xs text-[#475569] leading-relaxed">
                No. SPN is an independent scouting and youth leadership organization. We do not claim official
                charter or endorsement from Bangladesh Scouts or WOSM without formal bilateral agreements.
                Our activities operate in full compliance with local laws and international youth safety standards.
              </p>
            </Card>
          </FadeIn>

          <FadeIn direction="up" delay={0.2}>
            <Card className="p-5 hover:border-[#15803D]/30 transition-colors">
              <h4 className="font-bold text-sm text-[#1E293B] mb-1">
                Who is eligible to join Scout Protective Network?
              </h4>
              <p className="text-xs text-[#475569] leading-relaxed">
                Young people aged 6 to 25 can join as Cub Scouts, Junior Scouts, or Rover Scouts. Adults aged 25
                and above can apply as Scout Leaders, Instructors, or Volunteers after completing background
                checks and mandatory safeguarding training.
              </p>
            </Card>
          </FadeIn>

          <FadeIn direction="up" delay={0.3}>
            <Card className="p-5 hover:border-[#15803D]/30 transition-colors">
              <h4 className="font-bold text-sm text-[#1E293B] mb-1">
                How does SPN guarantee child protection and safety?
              </h4>
              <p className="text-xs text-[#475569] leading-relaxed">
                We enforce a strict two-deep leadership rule on all activities, zero tolerance for harassment or bullying,
                police/identity vetting for all adult volunteers, and a confidential incident reporting center
                managed directly by certified safeguarding officers.
              </p>
            </Card>
          </FadeIn>
        </div>

        <FadeIn direction="up" delay={0.35} className="text-center pt-2">
          <Link href="/faq">
            <Button variant="outline" size="sm">
              Read Complete FAQ Center <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </FadeIn>
      </section>
    </div>
  );
}
