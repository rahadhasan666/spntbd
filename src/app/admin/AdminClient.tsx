'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { generateActivityLogPdf } from '@/lib/pdfReport';
import { ActivityLog } from '@/lib/activityLogger';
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
  Plus,
  Trash2,
  Edit,
  Download,
  Newspaper,
  Award,
  Globe,
  Search,
  Sparkles,
  Mail,
  MessageSquare,
  RefreshCw,
  FileDown,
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
  chapters: initialChapters,
  events: initialEvents,
  auditLogs: initialAuditLogs,
  userRoles,
}: Props) {
  const [activeTab, setActiveTab] = useState<'news' | 'challenges' | 'events' | 'subscribers' | 'messages' | 'applications' | 'chapters' | 'audit'>('news');
  const [applications, setApplications] = useState<any[]>(initialApplications);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Content Collections State
  const [newsList, setNewsList] = useState<any[]>([]);
  const [challengesList, setChallengesList] = useState<any[]>([]);
  const [eventsList, setEventsList] = useState<any[]>(initialEvents || []);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [subscribersList, setSubscribersList] = useState<any[]>([]);
  const [messagesList, setMessagesList] = useState<any[]>([]);
  const [detectedIp, setDetectedIp] = useState<string>('Detecting IP...');
  const [logSearchQuery, setLogSearchQuery] = useState('');
  const [subSearchQuery, setSubSearchQuery] = useState('');
  const [msgSearchQuery, setMsgSearchQuery] = useState('');

  // News Form Modal State
  const [isEditingNews, setIsEditingNews] = useState<boolean>(false);
  const [newsForm, setNewsForm] = useState({
    id: '',
    title: '',
    category: 'Announcements',
    summary: '',
    content: '',
    imageUrl: '',
  });

  // Challenges Form State
  const [isEditingChallenge, setIsEditingChallenge] = useState<boolean>(false);
  const [challengeForm, setChallengeForm] = useState({
    id: '',
    title: '',
    category: 'Outdoor Skills',
    points: 100,
    difficulty: 'Intermediate',
    badgeName: '',
    description: '',
    imageUrl: '',
  });

  // Events Form State
  const [isEditingEvent, setIsEditingEvent] = useState<boolean>(false);
  const [eventForm, setEventForm] = useState({
    id: '',
    title: '',
    category: 'Expedition',
    locationName: 'Sylhet Highlands',
    capacity: 50,
    startTime: new Date().toISOString().slice(0, 16),
    description: '',
  });

  const isSafeguardingStaff = userRoles.includes('safeguarding_officer') || userRoles.includes('super_admin');

  // Load News, Challenges, Events, Logs, Subscribers, Messages, and Client IP
  const loadAllData = () => {
    fetch('/api/admin/content?type=news')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setNewsList(d.items || []))
      .catch(() => {});

    fetch('/api/admin/content?type=challenges')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setChallengesList(d.items || []))
      .catch(() => {});

    fetch('/api/admin/content?type=events')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setEventsList(d.items || []))
      .catch(() => {});

    fetch('/api/admin/logs')
      .then((r) => (r.ok ? r.json() : { logs: [] }))
      .then((d) => setActivityLogs(d.logs || []))
      .catch(() => {});

    fetch('/api/admin/subscribers')
      .then((r) => (r.ok ? r.json() : { subscribers: [] }))
      .then((d) => setSubscribersList(d.subscribers || []))
      .catch(() => {});

    fetch('/api/admin/messages')
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((d) => setMessagesList(d.messages || []))
      .catch(() => {});

    // Live public IP detection
    fetch('https://api.ipify.org?format=json')
      .then((r) => (r.ok ? r.json() : { ip: '127.0.0.1' }))
      .then((d) => setDetectedIp(d.ip || '127.0.0.1'))
      .catch(() => setDetectedIp('127.0.0.1 (Localhost / Development)'));
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Subscribers Handlers
  const handleDeleteSubscriber = async (email: string) => {
    if (!confirm(`Remove ${email} from verified subscriber database?`)) return;
    try {
      const res = await fetch(`/api/admin/subscribers?email=${encodeURIComponent(email)}`, { method: 'DELETE' });
      if (res.ok) {
        setSubscribersList((prev) => prev.filter((s) => s.email.toLowerCase() !== email.toLowerCase()));
        setFeedback({ type: 'success', message: `Subscriber ${email} deleted.` });
      }
    } catch (e: any) {
      setFeedback({ type: 'error', message: e.message });
    }
  };

  const handleExportSubscribersCsv = () => {
    if (subscribersList.length === 0) {
      alert('No subscribers to export.');
      return;
    }
    const headers = ['Email', 'Subscribed At', 'Status'];
    const rows = subscribersList.map((s) => [s.email, s.subscribedAt, s.status || 'active']);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `spn_newsletter_subscribers_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Messages Handlers
  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Delete this message?')) return;
    try {
      const res = await fetch(`/api/admin/messages?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMessagesList((prev) => prev.filter((m) => m.id !== id));
        setFeedback({ type: 'success', message: 'Message removed.' });
      }
    } catch (e: any) {
      setFeedback({ type: 'error', message: e.message });
    }
  };

  // Application Status Transition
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
      setApplications((prev) =>
        prev.map((app) => (app.id === appId ? { ...app, status: nextStatus } : app))
      );
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Operation failed' });
    } finally {
      setActionLoading(null);
    }
  };

  // NEWS CRUD
  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading('saveNews');
    try {
      const method = newsForm.id ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/content?type=news', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newsForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save news');

      setFeedback({ type: 'success', message: `News post "${newsForm.title}" saved successfully!` });
      setIsEditingNews(false);
      setNewsForm({ id: '', title: '', category: 'Announcements', summary: '', content: '', imageUrl: '' });

      // Refresh list
      const updated = await fetch('/api/admin/content?type=news').then((r) => r.json());
      setNewsList(updated.items || []);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteNews = async (id: string) => {
    if (!confirm('Are you sure you want to delete this news article?')) return;
    try {
      await fetch(`/api/admin/content?type=news&id=${id}`, { method: 'DELETE' });
      setNewsList((prev) => prev.filter((item) => item.id !== id));
      setFeedback({ type: 'success', message: 'News post removed successfully.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  // CHALLENGES CRUD
  const handleSaveChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading('saveChallenge');
    try {
      const method = challengeForm.id ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/content?type=challenges', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(challengeForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save challenge');

      setFeedback({ type: 'success', message: `Challenge "${challengeForm.title}" saved successfully!` });
      setIsEditingChallenge(false);
      setChallengeForm({ id: '', title: '', category: 'Outdoor Skills', points: 100, difficulty: 'Intermediate', badgeName: '', description: '', imageUrl: '' });

      const updated = await fetch('/api/admin/content?type=challenges').then((r) => r.json());
      setChallengesList(updated.items || []);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteChallenge = async (id: string) => {
    if (!confirm('Delete this challenge?')) return;
    try {
      await fetch(`/api/admin/content?type=challenges&id=${id}`, { method: 'DELETE' });
      setChallengesList((prev) => prev.filter((item) => item.id !== id));
      setFeedback({ type: 'success', message: 'Challenge removed.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  // EVENTS CRUD
  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading('saveEvent');
    try {
      const method = eventForm.id ? 'PUT' : 'POST';
      const res = await fetch('/api/admin/content?type=events', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save event');

      setFeedback({ type: 'success', message: `Event "${eventForm.title}" saved successfully!` });
      setIsEditingEvent(false);
      setEventForm({ id: '', title: '', category: 'Expedition', locationName: 'Sylhet Highlands', capacity: 50, startTime: new Date().toISOString().slice(0, 16), description: '' });

      const updated = await fetch('/api/admin/content?type=events').then((r) => r.json());
      setEventsList(updated.items || []);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Delete this event?')) return;
    try {
      await fetch(`/api/admin/content?type=events&id=${id}`, { method: 'DELETE' });
      setEventsList((prev) => prev.filter((item) => item.id !== id));
      setFeedback({ type: 'success', message: 'Event removed.' });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  // Filtered Logs
  const filteredLogs = activityLogs.filter((l) => {
    const q = logSearchQuery.toLowerCase();
    return (
      (l.user_email || '').toLowerCase().includes(q) ||
      (l.ip_address || '').toLowerCase().includes(q) ||
      (l.action_type || '').toLowerCase().includes(q) ||
      (l.details || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      {/* Top Notification / Alerts */}
      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'danger'} title="Operation Notice">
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
              Restricted exclusively to Designated Safeguarding Officers. Ordinary staff cannot access confidential disclosures.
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

      {/* Live Admin Session & Network IP Status Banner */}
      <div className="bg-gradient-to-r from-[#DCFCE7] via-[#DBEAFE] to-white p-5 rounded-2xl border border-[#CBD5E1] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#15803D] animate-pulse"></span>
            <span className="text-xs font-bold text-[#166534] uppercase tracking-wider">
              Live Verified Admin Session
            </span>
          </div>
          <div className="text-sm font-bold text-[#1E293B] flex flex-wrap items-center gap-3">
            <span>Admin: <strong className="text-[#15803D]">admin@spnbd.com</strong></span>
            <span className="text-[#CBD5E1]">•</span>
            <span>Role: <Badge variant="mint">Super Administrator</Badge></span>
            <span className="text-[#CBD5E1]">•</span>
            <span>
              Client IP: <span className="font-mono bg-white px-2.5 py-0.5 rounded-md border border-[#94A3B8] text-[#2563EB] font-bold text-xs">{detectedIp}</span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadAllData}
            className="gap-1.5 text-xs bg-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh All Content
          </Button>
          <Link href="/news" target="_blank">
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-[#2563EB]">
              View Live Website <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3 text-sm font-medium">
        <button
          onClick={() => setActiveTab('news')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'news'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <Newspaper className="w-4 h-4" />
          News & Announcements ({newsList.length})
        </button>

        <button
          onClick={() => setActiveTab('challenges')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'challenges'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <Award className="w-4 h-4" />
          Challenges & Badges ({challengesList.length})
        </button>

        <button
          onClick={() => setActiveTab('events')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'events'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Events & Expeditions ({eventsList.length})
        </button>

        <button
          onClick={() => setActiveTab('subscribers')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'subscribers'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <Mail className="w-4 h-4" />
          Subscribers ({subscribersList.length})
        </button>

        <button
          onClick={() => setActiveTab('messages')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'messages'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Messages ({messagesList.length})
        </button>

        <button
          onClick={() => setActiveTab('applications')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'applications'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <Users className="w-4 h-4" />
          Applications ({applications.length})
        </button>

        <button
          onClick={() => setActiveTab('chapters')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'chapters'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Chapters ({initialChapters.length})
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'audit'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <Activity className="w-4 h-4" />
          IP & Activity Logs ({activityLogs.length})
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: NEWS POSTS CRUD (Create, Read, Edit, Delete with Free Image Host) */}
      {/* ========================================================================= */}
      {activeTab === 'news' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B]">News & Announcements Hub</h3>
              <p className="text-xs text-[#64748B]">
                Publish articles, updates, and photos to the website and Firebase Cloud database.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setNewsForm({ id: '', title: '', category: 'Announcements', summary: '', content: '', imageUrl: '' });
                setIsEditingNews(true);
              }}
            >
              <Plus className="w-4 h-4 mr-1" />
              Write New Article
            </Button>
          </div>

          {/* News Editor Modal / Form */}
          {isEditingNews && (
            <Card className="p-6 bg-gradient-to-br from-white to-[#F8FAFC] border-2 border-[#15803D]/40 space-y-4 shadow-md">
              <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-3">
                <h4 className="font-bold text-base text-[#1E293B]">
                  {newsForm.id ? 'Edit News Post' : 'Create New News Post'}
                </h4>
                <Button variant="ghost" size="sm" onClick={() => setIsEditingNews(false)}>
                  Cancel
                </Button>
              </div>

              <form onSubmit={handleSaveNews} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Article Title"
                    required
                    value={newsForm.title}
                    onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                    placeholder="e.g. National Youth Scout Jamboree 2026 Announced"
                  />

                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">Category</label>
                    <select
                      value={newsForm.category}
                      onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:ring-2 focus:ring-[#15803D]"
                    >
                      <option value="Announcements">Announcements</option>
                      <option value="Community Service">Community Service</option>
                      <option value="Expedition">Expedition</option>
                      <option value="Awards & Badges">Awards & Badges</option>
                      <option value="Safeguarding">Safeguarding Bulletin</option>
                    </select>
                  </div>
                </div>

                {/* Free Image Hoster */}
                <ImageUploader
                  label="Featured Article Photo (Free Hosted Cloud Image)"
                  value={newsForm.imageUrl}
                  onChange={(url) => setNewsForm({ ...newsForm, imageUrl: url })}
                  folder="news"
                />

                <Input
                  label="Short Summary"
                  required
                  value={newsForm.summary}
                  onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                  placeholder="One sentence summary of the article..."
                />

                <Textarea
                  label="Full Article Content (Markdown / Text)"
                  required
                  rows={6}
                  value={newsForm.content}
                  onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                  placeholder="Write the full content of the announcement here..."
                />

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditingNews(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" isLoading={actionLoading === 'saveNews'}>
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    Publish to Website & Firebase
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* News List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {newsList.length > 0 ? (
              newsList.map((item) => (
                <Card key={item.id} className="p-5 bg-white border border-[#CBD5E1] flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    {item.imageUrl && (
                      <div className="h-44 w-full rounded-xl overflow-hidden bg-[#F1F5F9] border border-[#E2E8F0]">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <Badge variant="mint">{item.category}</Badge>
                      <span className="text-[11px] text-[#64748B]">
                        {new Date(item.createdAt || Date.now()).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-lg text-[#1E293B] leading-snug">{item.title}</h4>
                    <p className="text-xs text-[#64748B] line-clamp-2">{item.summary || item.content}</p>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        setNewsForm({
                          id: item.id,
                          title: item.title,
                          category: item.category || 'Announcements',
                          summary: item.summary || '',
                          content: item.content || '',
                          imageUrl: item.imageUrl || '',
                        });
                        setIsEditingNews(true);
                      }}
                    >
                      <Edit className="w-3.5 h-3.5 mr-1" />
                      Edit Post
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      className="text-xs"
                      onClick={() => handleDeleteNews(item.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-2 text-center py-12 bg-white rounded-2xl border border-[#CBD5E1] text-[#64748B] space-y-3">
                <Newspaper className="w-10 h-10 text-[#CBD5E1] mx-auto" />
                <p className="text-sm font-semibold">No news articles published yet.</p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setNewsForm({ id: '', title: '', category: 'Announcements', summary: '', content: '', imageUrl: '' });
                    setIsEditingNews(true);
                  }}
                >
                  Create First Post
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SCOUT CHALLENGES & BADGES CRUD */}
      {/* ========================================================================= */}
      {activeTab === 'challenges' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B]">Scout Challenges & Achievement Badges</h3>
              <p className="text-xs text-[#64748B]">
                Create, edit, and reward youth skill challenges and badges across chapters.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setChallengeForm({ id: '', title: '', category: 'Outdoor Skills', points: 100, difficulty: 'Intermediate', badgeName: '', description: '', imageUrl: '' });
                setIsEditingChallenge(true);
              }}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add New Challenge
            </Button>
          </div>

          {/* Challenge Form Modal */}
          {isEditingChallenge && (
            <Card className="p-6 bg-gradient-to-br from-white to-[#F8FAFC] border-2 border-[#2563EB]/40 space-y-4 shadow-md">
              <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-3">
                <h4 className="font-bold text-base text-[#1E293B]">
                  {challengeForm.id ? 'Edit Challenge' : 'Create New Scout Challenge'}
                </h4>
                <Button variant="ghost" size="sm" onClick={() => setIsEditingChallenge(false)}>
                  Cancel
                </Button>
              </div>

              <form onSubmit={handleSaveChallenge} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    label="Challenge Title"
                    required
                    value={challengeForm.title}
                    onChange={(e) => setChallengeForm({ ...challengeForm, title: e.target.value })}
                    placeholder="e.g. Mangrove Pioneer 20km Trek"
                  />

                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">Category</label>
                    <select
                      value={challengeForm.category}
                      onChange={(e) => setChallengeForm({ ...challengeForm, category: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="Outdoor Skills">Outdoor Skills</option>
                      <option value="Youth Leadership">Youth Leadership</option>
                      <option value="Environmental Action">Environmental Action</option>
                      <option value="Disaster Readiness">Disaster Readiness & First Aid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">Difficulty</label>
                    <select
                      value={challengeForm.difficulty}
                      onChange={(e) => setChallengeForm({ ...challengeForm, difficulty: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced (Rover / Leader)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Awarded Badge Name"
                    required
                    value={challengeForm.badgeName}
                    onChange={(e) => setChallengeForm({ ...challengeForm, badgeName: e.target.value })}
                    placeholder="e.g. Forest Explorer Star"
                  />

                  <Input
                    label="XP / Merit Points Awarded"
                    type="number"
                    required
                    value={challengeForm.points}
                    onChange={(e) => setChallengeForm({ ...challengeForm, points: Number(e.target.value) })}
                    placeholder="100"
                  />
                </div>

                {/* Badge Image Uploader */}
                <ImageUploader
                  label="Badge Graphic (Free Hosted Cloud Image)"
                  value={challengeForm.imageUrl}
                  onChange={(url) => setChallengeForm({ ...challengeForm, imageUrl: url })}
                  folder="badges"
                />

                <Textarea
                  label="Challenge Criteria & Requirements"
                  required
                  rows={4}
                  value={challengeForm.description}
                  onChange={(e) => setChallengeForm({ ...challengeForm, description: e.target.value })}
                  placeholder="Describe step-by-step requirements for scouts to complete this challenge..."
                />

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditingChallenge(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" isLoading={actionLoading === 'saveChallenge'}>
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    Save Challenge
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Challenges List */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {challengesList.length > 0 ? (
              challengesList.map((ch) => (
                <Card key={ch.id} className="p-5 bg-white border border-[#CBD5E1] flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="mint">{ch.category}</Badge>
                      <span className="text-xs font-bold text-[#D97706]">+{ch.points} PTS</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {ch.imageUrl ? (
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#FEF3C7] shrink-0 border border-[#FDE68A]">
                          <img src={ch.imageUrl} alt={ch.badgeName} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold shrink-0">
                          <Award className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-base text-[#1E293B] leading-snug">{ch.title}</h4>
                        <span className="text-[11px] text-[#64748B] block">Badge: <strong>{ch.badgeName}</strong></span>
                      </div>
                    </div>

                    <p className="text-xs text-[#64748B] line-clamp-3">{ch.description}</p>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        setChallengeForm({
                          id: ch.id,
                          title: ch.title,
                          category: ch.category || 'Outdoor Skills',
                          points: ch.points || 100,
                          difficulty: ch.difficulty || 'Intermediate',
                          badgeName: ch.badgeName || '',
                          description: ch.description || '',
                          imageUrl: ch.imageUrl || '',
                        });
                        setIsEditingChallenge(true);
                      }}
                    >
                      <Edit className="w-3.5 h-3.5 mr-1" />
                      Edit
                    </Button>

                    <Button
                      variant="danger"
                      size="sm"
                      className="text-xs"
                      onClick={() => handleDeleteChallenge(ch.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-3 text-center py-12 bg-white rounded-2xl border border-[#CBD5E1] text-[#64748B] space-y-3">
                <Award className="w-10 h-10 text-[#CBD5E1] mx-auto" />
                <p className="text-sm font-semibold">No challenges configured yet.</p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setChallengeForm({ id: '', title: '', category: 'Outdoor Skills', points: 100, difficulty: 'Intermediate', badgeName: '', description: '', imageUrl: '' });
                    setIsEditingChallenge(true);
                  }}
                >
                  Create First Challenge
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: EVENTS & EXPEDITIONS CRUD */}
      {/* ========================================================================= */}
      {activeTab === 'events' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B]">Events & Expeditions Management</h3>
              <p className="text-xs text-[#64748B]">
                Create and organize jamborees, camps, and summits with capacity control.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEventForm({ id: '', title: '', category: 'Expedition', locationName: 'Sylhet Highlands', capacity: 50, startTime: new Date().toISOString().slice(0, 16), description: '' });
                setIsEditingEvent(true);
              }}
            >
              <Plus className="w-4 h-4 mr-1" />
              Schedule Event
            </Button>
          </div>

          {/* Event Form Modal */}
          {isEditingEvent && (
            <Card className="p-6 bg-gradient-to-br from-white to-[#F8FAFC] border-2 border-[#15803D]/40 space-y-4 shadow-md">
              <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-3">
                <h4 className="font-bold text-base text-[#1E293B]">
                  {eventForm.id ? 'Edit Event' : 'Create New Event'}
                </h4>
                <Button variant="ghost" size="sm" onClick={() => setIsEditingEvent(false)}>
                  Cancel
                </Button>
              </div>

              <form onSubmit={handleSaveEvent} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Event Title"
                    required
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    placeholder="e.g. Sylhet Wilderness Trail 2026"
                  />

                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">Category</label>
                    <select
                      value={eventForm.category}
                      onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:ring-2 focus:ring-[#15803D]"
                    >
                      <option value="Expedition">Expedition</option>
                      <option value="Campcraft">Campcraft</option>
                      <option value="Community Service">Community Service</option>
                      <option value="Leadership Summit">Leadership Summit</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Location Name"
                    required
                    value={eventForm.locationName}
                    onChange={(e) => setEventForm({ ...eventForm, locationName: e.target.value })}
                    placeholder="e.g. Sreemangal Eco Trail, Sylhet"
                  />

                  <Input
                    label="Attendee Capacity"
                    type="number"
                    required
                    value={eventForm.capacity}
                    onChange={(e) => setEventForm({ ...eventForm, capacity: Number(e.target.value) })}
                    placeholder="50"
                  />
                </div>

                <Textarea
                  label="Event Description & Itinerary"
                  required
                  rows={4}
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  placeholder="Outline activities, required gear, and meeting instructions..."
                />

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditingEvent(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" isLoading={actionLoading === 'saveEvent'}>
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    Save Event
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Events List */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {eventsList.map((evt) => (
              <Card key={evt.id} className="p-5 bg-white border border-[#CBD5E1] flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Badge variant="mint">{evt.category}</Badge>
                    <span className="text-xs text-[#64748B]">
                      Capacity: <strong>{evt.registered_count || 0}</strong> / {evt.capacity}
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-[#1E293B]">{evt.title}</h4>
                  <p className="text-xs text-[#64748B] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                    {evt.location_name || evt.locationName}
                  </p>
                  <p className="text-xs text-[#475569] line-clamp-2">{evt.description}</p>
                </div>

                <div className="pt-3 border-t border-[#F1F5F9] flex justify-between items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      setEventForm({
                        id: evt.id,
                        title: evt.title,
                        category: evt.category || 'Expedition',
                        locationName: evt.location_name || evt.locationName || '',
                        capacity: evt.capacity || 50,
                        startTime: evt.start_time || new Date().toISOString(),
                        description: evt.description || '',
                      });
                      setIsEditingEvent(true);
                    }}
                  >
                    <Edit className="w-3.5 h-3.5 mr-1" />
                    Edit
                  </Button>

                  <Button
                    variant="danger"
                    size="sm"
                    className="text-xs"
                    onClick={() => handleDeleteEvent(evt.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB: NEWSLETTER SUBSCRIBERS MANAGEMENT */}
      {/* ========================================================================= */}
      {activeTab === 'subscribers' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
                <span>Verified Newsletter Subscribers</span>
                <Badge variant="mint">{subscribersList.length} Active</Badge>
              </h3>
              <p className="text-xs text-[#64748B]">
                All emails submitted via the homepage and footer subscription form are securely stored in the database.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={handleExportSubscribersCsv}
                className="gap-2"
              >
                <FileDown className="w-4 h-4" />
                Export Subscribers (CSV)
              </Button>
            </div>
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-[#CBD5E1] shadow-2xs">
            <Search className="w-4 h-4 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search subscribers by email address..."
              value={subSearchQuery}
              onChange={(e) => setSubSearchQuery(e.target.value)}
              className="w-full text-xs bg-transparent focus:outline-none"
            />
            {subSearchQuery && (
              <button
                onClick={() => setSubSearchQuery('')}
                className="text-xs text-[#64748B] hover:text-[#DC2626]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Subscribers Table */}
          <Card className="p-0 overflow-hidden bg-white border border-[#CBD5E1] shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569] font-bold">
                  <tr>
                    <th className="p-3.5">Subscriber Email</th>
                    <th className="p-3.5">Subscribed Date</th>
                    <th className="p-3.5">Consent & Status</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {subscribersList
                    .filter((s) => (s.email || '').toLowerCase().includes(subSearchQuery.toLowerCase()))
                    .map((sub, idx) => (
                      <tr key={sub.id || idx} className="hover:bg-[#F8FAFC] transition">
                        <td className="p-3.5 font-bold text-[#1E293B]">
                          {sub.email}
                        </td>
                        <td className="p-3.5 text-[#64748B]">
                          {new Date(sub.subscribedAt).toLocaleString()}
                        </td>
                        <td className="p-3.5">
                          <span className="bg-[#DCFCE7] text-[#15803D] font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-[#86EFAC]">
                            Verified Active
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <Button
                            variant="danger"
                            size="sm"
                            className="text-xs py-1 px-2.5"
                            onClick={() => handleDeleteSubscriber(sub.email)}
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  {subscribersList.length === 0 && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-[#64748B]">
                        No subscribers registered in database yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB: CONTACT MESSAGES MANAGEMENT */}
      {/* ========================================================================= */}
      {activeTab === 'messages' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
                <span>Public Inquiries & Contact Messages</span>
                <Badge variant="mint">{messagesList.length} Total</Badge>
              </h3>
              <p className="text-xs text-[#64748B]">
                Messages sent through the official contact portal are stored securely with sender details and client IP.
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-[#CBD5E1] shadow-2xs">
            <Search className="w-4 h-4 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search messages by name, email, or subject..."
              value={msgSearchQuery}
              onChange={(e) => setMsgSearchQuery(e.target.value)}
              className="w-full text-xs bg-transparent focus:outline-none"
            />
            {msgSearchQuery && (
              <button
                onClick={() => setMsgSearchQuery('')}
                className="text-xs text-[#64748B] hover:text-[#DC2626]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Messages List */}
          <div className="space-y-4">
            {messagesList
              .filter((m) => {
                const q = msgSearchQuery.toLowerCase();
                return (
                  (m.fullName || '').toLowerCase().includes(q) ||
                  (m.email || '').toLowerCase().includes(q) ||
                  (m.subject || '').toLowerCase().includes(q) ||
                  (m.message || '').toLowerCase().includes(q)
                );
              })
              .map((msg, idx) => (
                <Card key={msg.id || idx} className="p-6 bg-white border border-[#CBD5E1] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-base text-[#1E293B]">{msg.subject || 'General Inquiry'}</h4>
                        <span className="font-mono text-[10px] text-[#2563EB] bg-[#DBEAFE] px-2 py-0.5 rounded border border-[#BFDBFE]">
                          IP: {msg.clientIp || '127.0.0.1'}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        From: <strong className="text-[#1E293B]">{msg.fullName}</strong> ({msg.email}) • {new Date(msg.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDeleteMessage(msg.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Delete Message
                    </Button>
                  </div>
                  <p className="text-xs text-[#334155] leading-relaxed whitespace-pre-wrap bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0]">
                    {msg.message}
                  </p>
                </Card>
              ))}

            {messagesList.length === 0 && (
              <div className="text-center py-12 bg-white rounded-2xl border border-[#CBD5E1] text-[#64748B] text-xs">
                No contact inquiries received yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: MEMBERSHIP APPLICATIONS REVIEW */}
      {/* ========================================================================= */}
      {activeTab === 'applications' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-[#1E293B]">Applicant Verification & Review Roster</h3>
            <span className="text-xs text-[#64748B]">
              Enforces server-side application state machine & ID issuance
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

                  {/* Document and submission info */}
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

      {/* ========================================================================= */}
      {/* TAB 5: CHAPTERS */}
      {/* ========================================================================= */}
      {activeTab === 'chapters' && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-[#1E293B]">Active Chapters Directory</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {initialChapters.map((ch) => (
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

      {/* ========================================================================= */}
      {/* TAB 6: SECURITY & IP ACTIVITY LOGS WITH PDF DOWNLOAD */}
      {/* ========================================================================= */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B]">Security & IP Activity Log Screen</h3>
              <p className="text-xs text-[#64748B]">
                Real-time tracking of administrator & member logins, client IP addresses, and database mutations.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => generateActivityLogPdf(activityLogs)}
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Download Activity Log (PDF)
            </Button>
          </div>

          {/* Search / Filter Bar */}
          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-[#CBD5E1] shadow-2xs">
            <Search className="w-4 h-4 text-[#64748B]" />
            <input
              type="text"
              placeholder="Filter by IP address (e.g. 192.168, 127.0.0.1) or email or action..."
              value={logSearchQuery}
              onChange={(e) => setLogSearchQuery(e.target.value)}
              className="w-full text-xs bg-transparent focus:outline-none"
            />
            {logSearchQuery && (
              <button
                onClick={() => setLogSearchQuery('')}
                className="text-xs text-[#64748B] hover:text-[#DC2626]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Activity Logs Table */}
          <Card className="p-0 overflow-hidden bg-white border border-[#CBD5E1] shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#475569] font-bold">
                  <tr>
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">User Email</th>
                    <th className="p-3.5">Client IP Address</th>
                    <th className="p-3.5">Action Type</th>
                    <th className="p-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredLogs.length > 0 ? (
                    filteredLogs.map((log, idx) => (
                      <tr key={log.id || idx} className="hover:bg-[#F8FAFC] transition">
                        <td className="p-3.5 font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="p-3.5 font-semibold text-[#1E293B]">
                          {log.user_email}
                        </td>
                        <td className="p-3.5">
                          <span className="font-mono text-xs font-bold text-[#2563EB] bg-[#DBEAFE]/60 px-2.5 py-1 rounded-md border border-[#BFDBFE]">
                            {log.ip_address}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            log.action_type?.includes('LOGIN')
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : log.action_type?.includes('DELETE')
                              ? 'bg-[#FEE2E2] text-[#DC2626]'
                              : 'bg-[#EFF6FF] text-[#2563EB]'
                          }`}>
                            {log.action_type}
                          </span>
                        </td>
                        <td className="p-3.5 text-[#475569] max-w-xs truncate">
                          {log.details}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-[#64748B]">
                        No activity records found matching query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
