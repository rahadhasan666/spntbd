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
import Image from 'next/image';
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
  UserCheck,
  UserPlus,
  Star,
  Phone,
  GraduationCap,
  Eye,
  Home,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { BANGLADESH_LOCATIONS, COUNTRIES, EDUCATION_LEVELS } from '@/lib/bangladeshLocations';

interface Props {
  initialApplications: any[];
  chapters: any[];
  events: any[];
  auditLogs: any[];
  userRoles: string[];
  initialMembers?: any[];
}

export function AdminClient({
  initialApplications,
  chapters: initialChapters,
  events: initialEvents,
  auditLogs: initialAuditLogs,
  userRoles,
  initialMembers = [],
}: Props) {
  const [activeTab, setActiveTab] = useState<'users' | 'safeguarding' | 'news' | 'challenges' | 'events' | 'subscribers' | 'messages' | 'applications' | 'chapters' | 'audit'>('users');
  const [applications, setApplications] = useState<any[]>(initialApplications);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Members & Users Management State
  const [membersList, setMembersList] = useState<any[]>(initialMembers || []);
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [memberFilterTab, setMemberFilterTab] = useState<'all' | 'protinidhi' | 'regular'>('all');
  const [isEditingMember, setIsEditingMember] = useState(false);
  const [memberForm, setMemberForm] = useState<any>({
    memberId: '',
    fullName: '',
    email: '',
    phone: '',
    photoUrl: '',
    country: 'Bangladesh',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    address: '',
    scoutUnit: '',
    bsId: '',
    educationLevel: EDUCATION_LEVELS[5] || "Bachelor's Degree (Honours / Pass)",
    isProtinidhi: false,
    category: 'Junior Scout',
    chapter: initialChapters[0]?.name || 'Dhaka Central Chapter',
    emergencyContact: '',
    bloodGroup: 'A+',
  });

  // Safeguarding Cases Management State
  const [safeguardingList, setSafeguardingList] = useState<any[]>([]);
  const [safeguardingSearch, setSafeguardingSearch] = useState('');
  const [safeguardingFilter, setSafeguardingFilter] = useState<'all' | 'pending' | 'processing' | 'approved' | 'rejected'>('all');
  const [selectedSafeCase, setSelectedSafeCase] = useState<any | null>(null);
  const [safeNewStatus, setSafeNewStatus] = useState<string>('pending');
  const [safeCorrectiveActions, setSafeCorrectiveActions] = useState<string>('');
  const [safeNote, setSafeNote] = useState<string>('');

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

  // Event Registrations State
  const [eventRegistrations, setEventRegistrations] = useState<any[]>([]);
  const [registrationSearch, setRegistrationSearch] = useState('');
  const [registrationStatusFilter, setRegistrationStatusFilter] = useState<string>('all');
  const [registrationEventFilter, setRegistrationEventFilter] = useState<string>('all');
  const [eventSubTab, setEventSubTab] = useState<'events' | 'registrations'>('events');
  const [isEditingRegistration, setIsEditingRegistration] = useState(false);
  const [registrationForm, setRegistrationForm] = useState<any>({
    id: '',
    status: 'registered',
    emergencyPhone: '',
    guardianConsentStatus: 'not_required',
    isCheckedIn: false,
    userFullName: '',
    eventTitle: '',
  });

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

  // Load News, Challenges, Events, Logs, Subscribers, Messages, Members, and Client IP
  const loadAllData = () => {
    fetch('/api/firebase/member?all=true')
      .then((r) => (r.ok ? r.json() : { members: [] }))
      .then((d) => setMembersList(d.members || []))
      .catch(() => {});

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

    // Safeguarding cases fetch
    fetch('/api/admin/safeguarding')
      .then((r) => (r.ok ? r.json() : { cases: [] }))
      .then((d) => setSafeguardingList(d.cases || []))
      .catch(() => {});

    // Event registrations fetch
    fetch('/api/admin/event-registrations')
      .then((r) => (r.ok ? r.json() : { registrations: [] }))
      .then((d) => setEventRegistrations(d.registrations || []))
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

  // Event Registration Handlers
  const handleUpdateRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading('update_registration');
    try {
      const res = await fetch('/api/admin/event-registrations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: registrationForm.id,
          status: registrationForm.status,
          emergencyPhone: registrationForm.emergencyPhone,
          guardianConsentStatus: registrationForm.guardianConsentStatus,
          isCheckedIn: registrationForm.status === 'checked_in',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update registration');

      setEventRegistrations((prev) =>
        prev.map((r) =>
          r.id === registrationForm.id
            ? {
                ...r,
                status: registrationForm.status,
                emergency_phone_snapshot: registrationForm.emergencyPhone,
                guardian_consent_status: registrationForm.guardianConsentStatus,
                checked_in_at: registrationForm.status === 'checked_in' ? new Date().toISOString() : r.checked_in_at,
              }
            : r
        )
      );
      setFeedback({ type: 'success', message: 'Attendee registration updated successfully.' });
      setIsEditingRegistration(false);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleQuickCheckIn = async (regItem: any) => {
    setActionLoading(`checkin_${regItem.id}`);
    try {
      const res = await fetch('/api/admin/event-registrations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: regItem.id,
          status: 'checked_in',
          isCheckedIn: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to check in attendee');

      setEventRegistrations((prev) =>
        prev.map((r) =>
          r.id === regItem.id
            ? { ...r, status: 'checked_in', checked_in_at: new Date().toISOString() }
            : r
        )
      );
      setFeedback({
        type: 'success',
        message: `${regItem.user_full_name} is now checked into ${regItem.event_title}!`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteRegistration = async (id: string, ticketCode: string) => {
    if (!confirm(`Are you sure you want to permanently delete registration "${ticketCode}"?`)) return;

    setActionLoading(`del_reg_${id}`);
    try {
      const res = await fetch(`/api/admin/event-registrations?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete registration');

      setEventRegistrations((prev) => prev.filter((r) => r.id !== id));
      setFeedback({ type: 'success', message: `Registration "${ticketCode}" removed.` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  // Safeguarding Handlers
  const handleUpdateSafeguardingCase = async (caseId: string, status: string, actionsText: string, noteText: string) => {
    setActionLoading(`safe_update_${caseId}`);
    try {
      const res = await fetch('/api/admin/safeguarding', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          status,
          correctiveActions: actionsText,
          notes: noteText || `Status updated to ${status}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update case');

      setSafeguardingList((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? { ...c, status, corrective_actions: actionsText, updated_at: new Date().toISOString() }
            : c
        )
      );
      if (selectedSafeCase?.id === caseId) {
        setSelectedSafeCase((prev: any) => ({ ...prev, status, corrective_actions: actionsText }));
      }
      setFeedback({ type: 'success', message: `Report status updated to "${status}" successfully!` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteSafeguardingReport = async (caseItem: any) => {
    if (!confirm(`Are you sure you want to permanently delete safeguarding report "${caseItem.case_reference}"? This cannot be undone.`)) return;

    setActionLoading(`safe_del_${caseItem.id}`);
    try {
      const res = await fetch(`/api/admin/safeguarding?id=${caseItem.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete report');

      setSafeguardingList((prev) => prev.filter((c) => c.id !== caseItem.id));
      if (selectedSafeCase?.id === caseItem.id) setSelectedSafeCase(null);
      setFeedback({ type: 'success', message: data.message || `Report "${caseItem.case_reference}" deleted successfully.` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  // Members Management Handlers
  const handleToggleProtinidhi = async (member: any) => {
    const nextStatus = !member.isProtinidhi;
    try {
      setActionLoading(`protinidhi_${member.memberId}`);
      const res = await fetch('/api/firebase/member', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: member.memberId,
          isProtinidhi: nextStatus,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update representative status');

      setMembersList((prev) =>
        prev.map((m) => (m.memberId === member.memberId ? { ...m, isProtinidhi: nextStatus } : m))
      );
      setFeedback({
        type: 'success',
        message: nextStatus
          ? `Member "${member.fullName}" is now appointed as an Official SPN Protinidhi (Representative)!`
          : `Representative status revoked for "${member.fullName}".`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const openEditMemberModal = (member: any) => {
    setMemberForm({
      memberId: member.memberId || '',
      fullName: member.fullName || '',
      email: member.email || '',
      phone: member.phone || '',
      photoUrl: member.photoUrl || '',
      country: member.country || 'Bangladesh',
      division: member.division || 'Dhaka',
      district: member.district || 'Dhaka',
      upazila: member.upazila || '',
      address: member.address || '',
      scoutUnit: member.scoutUnit || '',
      bsId: member.bsId || member.memberId || '',
      educationLevel: member.educationLevel || EDUCATION_LEVELS[5],
      isProtinidhi: Boolean(member.isProtinidhi),
      category: member.category || 'Junior Scout',
      chapter: member.chapter || initialChapters[0]?.name || 'Dhaka Central Chapter',
      emergencyContact: member.emergencyContact || '',
      bloodGroup: member.bloodGroup || 'A+',
    });
    setIsEditingMember(true);
  };

  const openCreateMemberModal = () => {
    setMemberForm({
      memberId: '',
      fullName: '',
      email: '',
      phone: '',
      photoUrl: '',
      country: 'Bangladesh',
      division: 'Dhaka',
      district: 'Dhaka',
      upazila: 'Dhanmondi',
      address: '',
      scoutUnit: '',
      bsId: '',
      educationLevel: EDUCATION_LEVELS[5],
      isProtinidhi: false,
      category: 'Junior Scout',
      chapter: initialChapters[0]?.name || 'Dhaka Central Chapter',
      emergencyContact: '',
      bloodGroup: 'A+',
    });
    setIsEditingMember(true);
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberForm.fullName.trim() || !memberForm.email.trim() || !memberForm.phone.trim()) {
      setFeedback({ type: 'error', message: 'Name, email, and phone number are required.' });
      return;
    }

    try {
      setActionLoading('save_member');
      const isNew = !memberForm.memberId;
      const method = isNew ? 'POST' : 'PATCH';
      const res = await fetch('/api/firebase/member', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(memberForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save member details');

      if (isNew && data.member) {
        setMembersList((prev) => [data.member, ...prev]);
        setFeedback({
          type: 'success',
          message: `New member "${memberForm.fullName}" registered successfully with ID ${data.member.memberId}.`,
        });
      } else {
        setMembersList((prev) =>
          prev.map((m) => (m.memberId === memberForm.memberId ? { ...m, ...memberForm } : m))
        );
        setFeedback({
          type: 'success',
          message: `Member profile "${memberForm.fullName}" updated successfully.`,
        });
      }
      setIsEditingMember(false);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteMember = async (memberId: string, fullName: string) => {
    if (!window.confirm(`Permanently remove member "${fullName}" (${memberId}) from database?`)) {
      return;
    }
    try {
      setActionLoading(`delete_${memberId}`);
      const res = await fetch(`/api/firebase/member?id=${encodeURIComponent(memberId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete member');
      setMembersList((prev) => prev.filter((m) => m.memberId !== memberId));
      setFeedback({ type: 'success', message: `Member "${fullName}" removed.` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  // Cascading location handlers for member editing
  const memberDivisions = Object.keys(BANGLADESH_LOCATIONS);
  const memberDistricts =
    memberForm.country === 'Bangladesh' && BANGLADESH_LOCATIONS[memberForm.division]
      ? Object.keys(BANGLADESH_LOCATIONS[memberForm.division])
      : [];
  const memberUpazilas =
    memberForm.country === 'Bangladesh' &&
    BANGLADESH_LOCATIONS[memberForm.division] &&
    BANGLADESH_LOCATIONS[memberForm.division][memberForm.district]
      ? BANGLADESH_LOCATIONS[memberForm.division][memberForm.district]
      : [];

  const handleMemberDivisionChange = (div: string) => {
    const districtsForDiv = Object.keys(BANGLADESH_LOCATIONS[div] || {});
    const firstDist = districtsForDiv[0] || '';
    const upazilasForDist = BANGLADESH_LOCATIONS[div]?.[firstDist] || [];
    setMemberForm((prev: any) => ({
      ...prev,
      division: div,
      district: firstDist,
      upazila: upazilasForDist[0] || '',
    }));
  };

  const handleMemberDistrictChange = (dist: string) => {
    const upazilasForDist = BANGLADESH_LOCATIONS[memberForm.division]?.[dist] || [];
    setMemberForm((prev: any) => ({
      ...prev,
      district: dist,
      upazila: upazilasForDist[0] || '',
    }));
  };

  const filteredMembers = membersList.filter((m) => {
    const q = memberSearchQuery.toLowerCase().trim();
    if (q) {
      const match =
        (m.fullName && m.fullName.toLowerCase().includes(q)) ||
        (m.phone && m.phone.toLowerCase().includes(q)) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        (m.bsId && m.bsId.toLowerCase().includes(q)) ||
        (m.memberId && m.memberId.toLowerCase().includes(q)) ||
        (m.district && m.district.toLowerCase().includes(q)) ||
        (m.division && m.division.toLowerCase().includes(q)) ||
        (m.scoutUnit && m.scoutUnit.toLowerCase().includes(q)) ||
        (m.address && m.address.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (memberFilterTab === 'protinidhi') return Boolean(m.isProtinidhi);
    if (memberFilterTab === 'regular') return !m.isProtinidhi;
    return true;
  });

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

  // Filtered Safeguarding Reports
  const filteredSafeguardingCases = safeguardingList.filter((c) => {
    if (safeguardingFilter === 'pending' && c.status !== 'pending' && c.status !== 'reported') return false;
    if (safeguardingFilter === 'processing' && c.status !== 'processing' && c.status !== 'triaged' && c.status !== 'investigating') return false;
    if (safeguardingFilter === 'approved' && c.status !== 'approved' && c.status !== 'action_taken' && c.status !== 'closed') return false;
    if (safeguardingFilter === 'rejected' && c.status !== 'rejected' && c.status !== 'dismissed') return false;

    const q = safeguardingSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.case_reference || '').toLowerCase().includes(q) ||
      (c.reporter_name || '').toLowerCase().includes(q) ||
      (c.reporter_phone || '').toLowerCase().includes(q) ||
      (c.reporter_email || '').toLowerCase().includes(q) ||
      (c.incident_type || '').toLowerCase().includes(q) ||
      (c.severity || '').toLowerCase().includes(q) ||
      (c.status || '').toLowerCase().includes(q) ||
      (c.detailed_narrative || '').toLowerCase().includes(q) ||
      (c.corrective_actions || '').toLowerCase().includes(q)
    );
  });

  // Filtered Event Registrations
  const filteredRegistrations = eventRegistrations.filter((r) => {
    if (registrationStatusFilter !== 'all' && r.status !== registrationStatusFilter) return false;
    if (registrationEventFilter !== 'all' && r.event_id !== registrationEventFilter) return false;
    const q = registrationSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (r.user_full_name || '').toLowerCase().includes(q) ||
      (r.user_email || '').toLowerCase().includes(q) ||
      (r.user_phone || '').toLowerCase().includes(q) ||
      (r.user_bs_id || '').toLowerCase().includes(q) ||
      (r.qr_ticket_code || '').toLowerCase().includes(q) ||
      (r.event_title || '').toLowerCase().includes(q) ||
      (r.status || '').toLowerCase().includes(q)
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
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="danger"
              size="sm"
              onClick={() => setActiveTab('safeguarding')}
            >
              <ShieldAlert className="w-4 h-4 mr-1.5" />
              Manage Reports ({safeguardingList.length})
            </Button>
            <Link href="/admin/safeguarding">
              <Button variant="outline" size="sm" className="bg-white text-xs">
                <Lock className="w-3.5 h-3.5 mr-1" />
                Officer Portal
              </Button>
            </Link>
          </div>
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
            <span>Session: <strong className="text-[#15803D]">Authenticated Staff</strong></span>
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
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'users'
              ? 'bg-[#15803D] text-white shadow-xs font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          Users & Protinidhi ({membersList.length})
        </button>

        <button
          onClick={() => setActiveTab('safeguarding')}
          className={`px-4 py-2 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'safeguarding'
              ? 'bg-[#DC2626] text-white shadow-xs font-semibold'
              : 'text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2]'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          Safeguarding Reports ({safeguardingList.length})
        </button>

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
          Events & Attendees ({eventsList.length} / {eventRegistrations.length})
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
      {/* TAB 0: USERS & PROTINIDHI MANAGEMENT (Read, Write, Search, Make Protinidhi) */}
      {/* ========================================================================= */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[#1E293B]">Members & Official Representatives</h3>
              <p className="text-xs text-[#64748B]">
                Full read/write control over registered members. Search by phone number, name, email, or BS ID and appoint district representatives (প্রতিনিধি).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/representatives" target="_blank">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <ExternalLink className="w-3.5 h-3.5 text-[#15803D]" />
                  View Public Directory
                </Button>
              </Link>
              <Button
                variant="primary"
                size="sm"
                onClick={openCreateMemberModal}
              >
                <UserPlus className="w-4 h-4 mr-1" />
                Enroll New Member
              </Button>
            </div>
          </div>

          {/* Search, Filter Bar and Stats */}
          <Card className="p-5 bg-white border border-[#CBD5E1] shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-7 relative">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={memberSearchQuery}
                  onChange={(e) => setMemberSearchQuery(e.target.value)}
                  placeholder="Search user by Phone (+880...), Name, Email, BS ID, Unit, or District..."
                  className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              <div className="sm:col-span-5 flex items-center justify-end gap-1.5 flex-wrap">
                <button
                  onClick={() => setMemberFilterTab('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    memberFilterTab === 'all'
                      ? 'bg-[#1E293B] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  All ({membersList.length})
                </button>
                <button
                  onClick={() => setMemberFilterTab('protinidhi')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1 ${
                    memberFilterTab === 'protinidhi'
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
                  }`}
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  Protinidhi ({membersList.filter((m) => m.isProtinidhi).length})
                </button>
                <button
                  onClick={() => setMemberFilterTab('regular')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    memberFilterTab === 'regular'
                      ? 'bg-[#1E293B] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
                  }`}
                >
                  General ({membersList.filter((m) => !m.isProtinidhi).length})
                </button>
              </div>
            </div>
          </Card>

          {/* Members Table / List */}
          {filteredMembers.length === 0 ? (
            <Card className="p-12 text-center bg-white border border-[#CBD5E1]">
              <Users className="w-10 h-10 text-[#94A3B8] mx-auto mb-2" />
              <h4 className="font-bold text-[#1E293B] text-sm">No Members Matching Search</h4>
              <p className="text-xs text-[#64748B] mt-1">
                Try searching with another name, phone number, email address, or BS ID.
              </p>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <Card
                  key={member.memberId}
                  className={`p-5 bg-white border transition-all ${
                    member.isProtinidhi ? 'border-[#86EFAC] bg-gradient-to-r from-white via-white to-[#F0FDF4]' : 'border-[#CBD5E1]'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Member Details */}
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#CBD5E1] bg-[#F8FAFC] shrink-0">
                        {member.photoUrl ? (
                          <Image
                            src={member.photoUrl}
                            alt={member.fullName}
                            width={56}
                            height={56}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-[#15803D] bg-[#DCFCE7] text-base">
                            {member.fullName.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-base text-[#1E293B]">{member.fullName}</h4>
                          <span className="text-xs font-mono font-bold text-[#2563EB] bg-[#DBEAFE] px-2 py-0.5 rounded">
                            {member.memberId}
                          </span>
                          {member.isProtinidhi ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D] bg-[#DCFCE7] px-2.5 py-0.5 rounded-full border border-[#86EFAC]">
                              <Star className="w-3 h-3 fill-current text-[#15803D]" />
                              Official Protinidhi (প্রতিনিধি)
                            </span>
                          ) : (
                            <span className="text-[11px] text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded-full">
                              General Member
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1 text-xs text-[#475569] pt-1">
                          <p className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-[#15803D]" />
                            <strong>Phone:</strong> {member.phone}
                          </p>
                          <p className="flex items-center gap-1 truncate" title={member.email}>
                            <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                            <strong>Email:</strong> {member.email}
                          </p>
                          <p className="flex items-center gap-1">
                            <Award className="w-3.5 h-3.5 text-[#D97706]" />
                            <strong>BS ID:</strong> {member.bsId || member.memberId}
                          </p>
                          <p className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#8B5CF6]" />
                            <strong>Location:</strong> {member.upazila ? `${member.upazila}, ` : ''}{member.district}, {member.division}
                          </p>
                          <p className="flex items-center gap-1 truncate" title={member.scoutUnit}>
                            <Users className="w-3.5 h-3.5 text-[#059669]" />
                            <strong>Unit:</strong> {member.scoutUnit || 'General Member'}
                          </p>
                          <p className="flex items-center gap-1 truncate" title={member.educationLevel}>
                            <GraduationCap className="w-3.5 h-3.5 text-[#4F46E5]" />
                            <strong>Edu:</strong> {member.educationLevel || 'N/A'}
                          </p>
                        </div>

                        {member.address && (
                          <p className="text-[11px] text-[#64748B] pt-0.5 flex items-center gap-1">
                            <Home className="w-3 h-3 text-[#94A3B8]" />
                            <strong>Address:</strong> {member.address}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2 self-start lg:self-center shrink-0 flex-wrap">
                      {/* One-Click Protinidhi Toggle */}
                      {member.isProtinidhi ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleProtinidhi(member)}
                          isLoading={actionLoading === `protinidhi_${member.memberId}`}
                          className="text-xs bg-[#FFFBEB] text-[#B45309] border-[#FCD34D] hover:bg-[#FEF3C7]"
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" />
                          Remove Protinidhi
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleToggleProtinidhi(member)}
                          isLoading={actionLoading === `protinidhi_${member.memberId}`}
                          className="text-xs bg-[#15803D] hover:bg-[#166534]"
                        >
                          <Star className="w-3.5 h-3.5 mr-1 fill-current" />
                          Make as Protinidhi
                        </Button>
                      )}

                      {/* Edit Profile */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditMemberModal(member)}
                        className="text-xs text-[#2563EB] hover:bg-[#EFF6FF]"
                      >
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        Edit Profile
                      </Button>

                      {/* Verify Public Card */}
                      <Link href={`/membership/verify/${member.memberId}`} target="_blank">
                        <Button variant="ghost" size="sm" className="text-xs text-[#64748B] p-2" title="View Public Credential">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </Link>

                      {/* Delete */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteMember(member.memberId, member.fullName)}
                        isLoading={actionLoading === `delete_${member.memberId}`}
                        className="text-xs text-[#DC2626] hover:bg-[#FEF2F2] p-2"
                        title="Delete Member"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Member Profile Edit Modal */}
          {isEditingMember && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
              <Card className="max-w-2xl w-full p-6 bg-white border border-[#CBD5E1] shadow-2xl rounded-2xl max-h-[90vh] overflow-y-auto space-y-5">
                <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
                  <div>
                    <h3 className="font-extrabold text-lg text-[#1E293B]">
                      {memberForm.memberId ? `Edit Member Profile (${memberForm.memberId})` : 'Enroll New Member Account'}
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      Update user credentials, cascading location, and representative standing.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsEditingMember(false)}
                    className="text-[#64748B] hover:text-[#1E293B] text-xl font-bold cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveMember} className="space-y-4">
                  {/* Photo Uploader */}
                  <ImageUploader
                    label="Official Profile Photo"
                    value={memberForm.photoUrl}
                    onChange={(url) => setMemberForm({ ...memberForm, photoUrl: url })}
                    folder="members"
                  />

                  {/* Name, Email, Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input
                      label="Full Legal Name *"
                      required
                      value={memberForm.fullName}
                      onChange={(e) => setMemberForm({ ...memberForm, fullName: e.target.value })}
                      placeholder="e.g. Tanzim Ahmed"
                    />
                    <Input
                      label="Email Address *"
                      type="email"
                      required
                      value={memberForm.email}
                      onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                      placeholder="name@example.com"
                    />
                    <Input
                      label="Phone Number *"
                      type="tel"
                      required
                      value={memberForm.phone}
                      onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                      placeholder="+880 1700-000000"
                    />
                  </div>

                  {/* Cascading Location: Country -> Division -> District -> Upazila */}
                  <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-3">
                    <h4 className="font-bold text-xs text-[#1E293B] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                      Cascading Regional Location (Auto-Updated)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#1E293B] mb-1">Country</label>
                        <select
                          value={memberForm.country}
                          onChange={(e) => setMemberForm({ ...memberForm, country: e.target.value })}
                          className="w-full text-xs p-2 rounded-lg border border-[#CBD5E1] bg-white"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#1E293B] mb-1">Division</label>
                        {memberForm.country === 'Bangladesh' ? (
                          <select
                            value={memberForm.division}
                            onChange={(e) => handleMemberDivisionChange(e.target.value)}
                            className="w-full text-xs p-2 rounded-lg border border-[#CBD5E1] bg-white"
                          >
                            {memberDivisions.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={memberForm.division}
                            onChange={(e) => setMemberForm({ ...memberForm, division: e.target.value })}
                            className="w-full text-xs p-2 rounded-lg border border-[#CBD5E1] bg-white"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#1E293B] mb-1">District</label>
                        {memberForm.country === 'Bangladesh' ? (
                          <select
                            value={memberForm.district}
                            onChange={(e) => handleMemberDistrictChange(e.target.value)}
                            className="w-full text-xs p-2 rounded-lg border border-[#CBD5E1] bg-white"
                          >
                            {memberDistricts.map((dst) => (
                              <option key={dst} value={dst}>{dst}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={memberForm.district}
                            onChange={(e) => setMemberForm({ ...memberForm, district: e.target.value })}
                            className="w-full text-xs p-2 rounded-lg border border-[#CBD5E1] bg-white"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#1E293B] mb-1">Thana / Upazila</label>
                        {memberForm.country === 'Bangladesh' && memberUpazilas.length > 0 ? (
                          <select
                            value={memberForm.upazila}
                            onChange={(e) => setMemberForm({ ...memberForm, upazila: e.target.value })}
                            className="w-full text-xs p-2 rounded-lg border border-[#CBD5E1] bg-white"
                          >
                            {memberUpazilas.map((u) => (
                              <option key={u} value={u}>{u}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={memberForm.upazila}
                            onChange={(e) => setMemberForm({ ...memberForm, upazila: e.target.value })}
                            className="w-full text-xs p-2 rounded-lg border border-[#CBD5E1] bg-white"
                          />
                        )}
                      </div>
                    </div>

                    <Input
                      label="Physical Street / House Address *"
                      required
                      value={memberForm.address}
                      onChange={(e) => setMemberForm({ ...memberForm, address: e.target.value })}
                      placeholder="e.g. House #14, Road #5, Dhanmondi, Dhaka-1205"
                    />
                  </div>

                  {/* Scout Unit, BS ID, Education Level */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Input
                      label="BS ID / Scout ID *"
                      value={memberForm.bsId}
                      onChange={(e) => setMemberForm({ ...memberForm, bsId: e.target.value })}
                      placeholder="e.g. BS-849201"
                    />
                    <Input
                      label="Scout Unit / Group *"
                      value={memberForm.scoutUnit}
                      onChange={(e) => setMemberForm({ ...memberForm, scoutUnit: e.target.value })}
                      placeholder="e.g. 1st Dhaka Rover Crew"
                    />
                    <div>
                      <label className="block text-[11px] font-bold text-[#1E293B] mb-1">Education Level</label>
                      <select
                        value={memberForm.educationLevel}
                        onChange={(e) => setMemberForm({ ...memberForm, educationLevel: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white"
                      >
                        {EDUCATION_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>{lvl}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Chapter, Category, Blood Group */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#1E293B] mb-1">Chapter Hub</label>
                      <select
                        value={memberForm.chapter}
                        onChange={(e) => setMemberForm({ ...memberForm, chapter: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white"
                      >
                        {initialChapters.map((ch) => (
                          <option key={ch.id} value={ch.name}>{ch.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#1E293B] mb-1">Category</label>
                      <select
                        value={memberForm.category}
                        onChange={(e) => setMemberForm({ ...memberForm, category: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white"
                      >
                        <option value="Cub Scout">Cub Scout</option>
                        <option value="Junior Scout">Junior Scout</option>
                        <option value="Rover Scout">Rover Scout</option>
                        <option value="Adult Leader">Adult Leader / Volunteer</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#1E293B] mb-1">Blood Group</label>
                      <select
                        value={memberForm.bloodGroup}
                        onChange={(e) => setMemberForm({ ...memberForm, bloodGroup: e.target.value })}
                        className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white"
                      >
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                      </select>
                    </div>
                  </div>

                  {/* PROTINIDHI CHECKBOX */}
                  <div className="p-3 bg-[#DCFCE7]/40 border border-[#86EFAC] rounded-xl flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="isProtinidhiCheckbox"
                      checked={memberForm.isProtinidhi}
                      onChange={(e) => setMemberForm({ ...memberForm, isProtinidhi: e.target.checked })}
                      className="w-4 h-4 text-[#15803D] rounded border-[#CBD5E1] focus:ring-[#15803D]"
                    />
                    <label htmlFor="isProtinidhiCheckbox" className="text-xs font-bold text-[#15803D] cursor-pointer">
                      ★ Appoint as Official SPN Protinidhi (Publicly displayed in District Representative Directory)
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F1F5F9]">
                    <Button
                      variant="outline"
                      type="button"
                      size="sm"
                      onClick={() => setIsEditingMember(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      type="submit"
                      size="sm"
                      isLoading={actionLoading === 'save_member'}
                    >
                      Save Member Details
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SAFEGUARDING REPORTS TAB: View, Status Update (pending/processing/approved/rejected), Delete */}
      {/* ========================================================================= */}
      {activeTab === 'safeguarding' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-[#FEE2E2] text-[#DC2626]">
                  <ShieldAlert className="w-5 h-5" />
                </span>
                <h3 className="text-xl font-bold text-[#1E293B]">Safeguarding & Incident Reports</h3>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Confidential incident management desk. Review disclosures, update investigation statuses, record corrective measures, or permanently delete reports.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link href="/safeguarding/track" target="_blank">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs bg-white">
                  <Search className="w-3.5 h-3.5" />
                  Public Tracker <ExternalLink className="w-3 h-3" />
                </Button>
              </Link>
              <Link href="/admin/safeguarding">
                <Button variant="danger" size="sm" className="gap-1.5 text-xs">
                  <Lock className="w-3.5 h-3.5" />
                  Officer Portal
                </Button>
              </Link>
            </div>
          </div>

          {/* KPI Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-xl bg-white border border-[#CBD5E1] shadow-2xs">
              <span className="text-[10px] font-bold text-[#64748B] uppercase block">Total Cases</span>
              <span className="text-xl font-extrabold text-[#1E293B]">{safeguardingList.length}</span>
            </div>
            <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] shadow-2xs">
              <span className="text-[10px] font-bold text-[#92400E] uppercase block">Pending</span>
              <span className="text-xl font-extrabold text-[#D97706]">
                {safeguardingList.filter((c) => c.status === 'pending' || c.status === 'reported').length}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#93C5FD] shadow-2xs">
              <span className="text-[10px] font-bold text-[#1E40AF] uppercase block">Processing</span>
              <span className="text-xl font-extrabold text-[#2563EB]">
                {safeguardingList.filter((c) => c.status === 'processing' || c.status === 'triaged' || c.status === 'investigating').length}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] shadow-2xs">
              <span className="text-[10px] font-bold text-[#166534] uppercase block">Approved</span>
              <span className="text-xl font-extrabold text-[#15803D]">
                {safeguardingList.filter((c) => c.status === 'approved' || c.status === 'action_taken' || c.status === 'closed').length}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] shadow-2xs">
              <span className="text-[10px] font-bold text-[#991B1B] uppercase block">Rejected</span>
              <span className="text-xl font-extrabold text-[#DC2626]">
                {safeguardingList.filter((c) => c.status === 'rejected' || c.status === 'dismissed').length}
              </span>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-[#CBD5E1] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Input
                value={safeguardingSearch}
                onChange={(e) => setSafeguardingSearch(e.target.value)}
                placeholder="Search by Tracking ID (e.g. SPN-SAFE-...), name, phone, email, severity, or narrative..."
                className="text-xs pl-9"
              />
              <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(['all', 'pending', 'processing', 'approved', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setSafeguardingFilter(st)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer capitalize ${
                    safeguardingFilter === st
                      ? 'bg-[#15803D] text-white shadow-2xs'
                      : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Safeguarding Cases Cards */}
          <div className="grid grid-cols-1 gap-4">
            {filteredSafeguardingCases.length === 0 ? (
              <Card className="p-12 text-center text-xs text-[#64748B] bg-white border border-[#CBD5E1]">
                No incident reports found matching your search or filter.
              </Card>
            ) : (
              filteredSafeguardingCases.map((c) => {
                const isSelected = selectedSafeCase?.id === c.id;
                return (
                  <Card
                    key={c.id}
                    className={`p-6 transition-all border ${
                      isSelected
                        ? 'border-[#DC2626] ring-2 ring-[#FECACA] bg-[#FEF2F2]/10'
                        : 'border-[#CBD5E1] hover:border-[#94A3B8] bg-white'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      {/* Left: Summary */}
                      <div className="space-y-3 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-base font-extrabold text-[#DC2626] bg-[#FEF2F2] px-2.5 py-1 rounded-lg border border-[#FECACA]">
                            {c.case_reference}
                          </span>
                          <Badge
                            variant={
                              c.severity === 'critical'
                                ? 'danger'
                                : c.severity === 'high'
                                ? 'warning'
                                : 'neutral'
                            }
                          >
                            {c.severity?.toUpperCase()} SEVERITY
                          </Badge>
                          {c.is_escalated && (
                            <Badge variant="warning">ESCALATED TO BOARD</Badge>
                          )}
                          <span className="text-[11px] text-[#64748B] font-medium">
                            Submitted: {new Date(c.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-extrabold text-base text-[#1E293B]">
                            {c.incident_type ? c.incident_type.replace(/_/g, ' ').toUpperCase() : 'GENERAL SAFEGUARDING INCIDENT'}
                          </h4>
                          <p className="text-xs text-[#475569] leading-relaxed mt-1 whitespace-pre-line bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
                            {c.detailed_narrative}
                          </p>
                        </div>

                        {/* Incident details & reporter info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs pt-1">
                          <div className="p-2.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]">
                            <span className="text-[10px] text-[#64748B] uppercase font-bold block">Reporter Identity</span>
                            {c.reporter_type === 'anonymous' ? (
                              <span className="text-[#64748B] font-semibold flex items-center gap-1">
                                <Lock className="w-3 h-3 text-[#15803D]" /> Anonymous Reporter
                              </span>
                            ) : (
                              <div className="space-y-0.5 text-[#1E293B]">
                                <div className="font-bold">{c.reporter_name || 'Name not provided'}</div>
                                <div className="text-[11px] text-[#64748B]">{c.reporter_phone}</div>
                                <div className="text-[11px] text-[#64748B]">{c.reporter_email}</div>
                              </div>
                            )}
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]">
                            <span className="text-[10px] text-[#64748B] uppercase font-bold block">Date & Location</span>
                            <div className="font-medium text-[#1E293B]">
                              {c.incident_date ? new Date(c.incident_date).toLocaleDateString() : 'Unspecified Date'}
                            </div>
                            <div className="text-[11px] text-[#64748B] truncate">
                              {c.incident_location || 'Unspecified Location'}
                            </div>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]">
                            <span className="text-[10px] text-[#64748B] uppercase font-bold block">Current Status</span>
                            <div className="pt-0.5">
                              {c.status === 'pending' || c.status === 'reported' ? (
                                <Badge variant="warning">Pending Review / অপেক্ষমাণ</Badge>
                              ) : c.status === 'processing' || c.status === 'triaged' || c.status === 'investigating' ? (
                                <Badge variant="mint">Processing / তদন্তাধীন</Badge>
                              ) : c.status === 'approved' || c.status === 'action_taken' || c.status === 'closed' ? (
                                <Badge variant="success">Approved & Resolved / গৃহীত</Badge>
                              ) : (
                                <Badge variant="danger">Rejected / বাতিল</Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Documented Corrective Actions */}
                        {c.corrective_actions && (
                          <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] text-xs">
                            <span className="font-bold text-[#166534] block flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Official Corrective Actions / Officer Note (Visible to Reporter):
                            </span>
                            <p className="text-[#1E293B] mt-1 whitespace-pre-line">{c.corrective_actions}</p>
                          </div>
                        )}
                      </div>

                      {/* Right: Actions Box */}
                      <div className="lg:w-80 shrink-0 space-y-3 bg-[#F8FAFC] p-4 rounded-xl border border-[#CBD5E1]">
                        <span className="text-xs font-bold text-[#1E293B] block pb-1 border-b border-[#E2E8F0]">
                          Manage Status & Actions
                        </span>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-[#64748B] block">Change Status (স্ট্যাটাস)</label>
                          <select
                            value={isSelected ? safeNewStatus : (c.status === 'reported' ? 'pending' : (c.status === 'triaged' || c.status === 'investigating' ? 'processing' : (c.status === 'action_taken' || c.status === 'closed' ? 'approved' : c.status)))}
                            onChange={(e) => {
                              setSelectedSafeCase(c);
                              setSafeNewStatus(e.target.value);
                              setSafeCorrectiveActions(c.corrective_actions || '');
                            }}
                            className="w-full text-xs font-semibold px-3 py-2 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#15803D]"
                          >
                            <option value="pending">Pending Review (অপেক্ষমাণ)</option>
                            <option value="processing">Processing & Investigation (তদন্তাধীন)</option>
                            <option value="approved">Approved & Resolved (গৃহীত ও কার্যকর)</option>
                            <option value="rejected">Rejected / Dismissed (বাতিল)</option>
                          </select>
                        </div>

                        {isSelected && (
                          <div className="space-y-2 pt-2 animate-in fade-in duration-150">
                            <label className="text-[11px] font-bold text-[#64748B] block">
                              Resolution Note / Corrective Action (ইউজার পাবলিক ট্র্যাকিংয়ে দেখতে পারবে)
                            </label>
                            <textarea
                              rows={3}
                              value={safeCorrectiveActions}
                              onChange={(e) => setSafeCorrectiveActions(e.target.value)}
                              placeholder="Write update note or protective actions taken..."
                              className="w-full text-xs p-2.5 bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#15803D]"
                            />
                            <Button
                              variant="primary"
                              size="sm"
                              className="w-full text-xs"
                              isLoading={actionLoading === `safe_update_${c.id}`}
                              onClick={() => handleUpdateSafeguardingCase(c.id, safeNewStatus, safeCorrectiveActions, safeNote)}
                            >
                              Save Status & Notes
                            </Button>
                          </div>
                        )}

                        <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#E2E8F0]">
                          <Link
                            href={`/safeguarding/track?ref=${encodeURIComponent(c.case_reference)}`}
                            target="_blank"
                            className="text-[11px] text-[#2563EB] hover:underline font-bold flex items-center gap-1"
                          >
                            Track Publicly <ExternalLink className="w-3 h-3" />
                          </Link>

                          <Button
                            variant="ghost"
                            size="sm"
                            isLoading={actionLoading === `safe_del_${c.id}`}
                            onClick={() => handleDeleteSafeguardingReport(c)}
                            className="text-[#DC2626] hover:bg-[#FEF2F2] p-1.5 text-xs h-auto"
                            title="Delete Report"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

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
              <h3 className="text-xl font-bold text-[#1E293B]">Events & Attendees Management</h3>
              <p className="text-xs text-[#64748B]">
                Create expeditions, manage participant registrations, take attendance, and control capacities.
              </p>
            </div>
            {eventSubTab === 'events' && (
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
            )}
          </div>

          {/* Sub-tab Switcher: Scheduled Events vs Attendee Registrations */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-2">
            <button
              onClick={() => setEventSubTab('events')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                eventSubTab === 'events'
                  ? 'bg-[#15803D] text-white shadow-2xs'
                  : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Events Schedule ({eventsList.length})
            </button>

            <button
              onClick={() => setEventSubTab('registrations')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                eventSubTab === 'registrations'
                  ? 'bg-[#2563EB] text-white shadow-2xs'
                  : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Joined Attendees & Registrations ({eventRegistrations.length})
            </button>
          </div>

          {/* SUB-TAB 1: EVENTS SCHEDULE */}
          {eventSubTab === 'events' && (
            <div className="space-y-6">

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

      {/* SUB-TAB 2: EVENT ATTENDEES & REGISTRATIONS */}
      {eventSubTab === 'registrations' && (
        <div className="space-y-6">
          {/* Metrics summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <Card className="p-4 bg-white border border-[#CBD5E1]">
              <span className="text-xs text-[#64748B] block font-medium">Total Registered</span>
              <span className="text-2xl font-bold text-[#1E293B]">{eventRegistrations.length}</span>
            </Card>
            <Card className="p-4 bg-white border border-[#CBD5E1]">
              <span className="text-xs text-[#15803D] block font-medium">Confirmed</span>
              <span className="text-2xl font-bold text-[#15803D]">
                {eventRegistrations.filter((r) => r.status === 'confirmed').length}
              </span>
            </Card>
            <Card className="p-4 bg-white border border-[#CBD5E1]">
              <span className="text-xs text-[#2563EB] block font-medium">Checked In</span>
              <span className="text-2xl font-bold text-[#2563EB]">
                {eventRegistrations.filter((r) => r.status === 'checked_in').length}
              </span>
            </Card>
            <Card className="p-4 bg-white border border-[#CBD5E1]">
              <span className="text-xs text-[#D97706] block font-medium">Waitlisted / Pending</span>
              <span className="text-2xl font-bold text-[#D97706]">
                {eventRegistrations.filter((r) => ['waitlisted', 'registered'].includes(r.status)).length}
              </span>
            </Card>
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-3 rounded-2xl border border-[#CBD5E1] shadow-2xs">
            <div className="md:col-span-6 flex items-center gap-2">
              <Search className="w-4 h-4 text-[#64748B] shrink-0" />
              <input
                type="text"
                value={registrationSearch}
                onChange={(e) => setRegistrationSearch(e.target.value)}
                placeholder="Search by attendee name, email, phone, BS ID, ticket..."
                className="w-full text-xs text-[#1E293B] outline-none bg-transparent placeholder-[#94A3B8]"
              />
              {registrationSearch && (
                <button
                  type="button"
                  onClick={() => setRegistrationSearch('')}
                  className="text-xs text-[#64748B] hover:text-[#0F172A]"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <select
                value={registrationEventFilter}
                onChange={(e) => setRegistrationEventFilter(e.target.value)}
                className="w-full text-xs p-2 rounded-xl border border-[#CBD5E1] bg-white text-[#1E293B] focus:ring-2 focus:ring-[#15803D]"
              >
                <option value="all">All Events ({eventsList.length})</option>
                {eventsList.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={registrationStatusFilter}
                onChange={(e) => setRegistrationStatusFilter(e.target.value)}
                className="w-full text-xs p-2 rounded-xl border border-[#CBD5E1] bg-white text-[#1E293B] focus:ring-2 focus:ring-[#15803D]"
              >
                <option value="all">All Statuses</option>
                <option value="confirmed">Confirmed</option>
                <option value="checked_in">Checked In</option>
                <option value="registered">Registered</option>
                <option value="waitlisted">Waitlisted</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Edit Attendee Registration Modal */}
          {isEditingRegistration && (
            <Card className="p-6 bg-gradient-to-br from-white to-[#F8FAFC] border-2 border-[#2563EB]/40 space-y-4 shadow-md">
              <div className="flex justify-between items-center border-b border-[#E2E8F0] pb-3">
                <div>
                  <h4 className="font-bold text-base text-[#1E293B]">
                    Edit Attendee Registration
                  </h4>
                  <p className="text-xs text-[#64748B]">
                    Ticket ID: <span className="font-mono font-bold text-[#15803D]">{registrationForm.ticketCode}</span>
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setIsEditingRegistration(false)}>
                  Cancel
                </Button>
              </div>

              <form onSubmit={handleUpdateRegistration} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">
                      Registration Status
                    </label>
                    <select
                      value={registrationForm.status}
                      onChange={(e) => setRegistrationForm({ ...registrationForm, status: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white text-[#1E293B] focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="registered">Registered (Pending Confirmation)</option>
                      <option value="confirmed">Confirmed / Approved</option>
                      <option value="checked_in">Checked In (At Venue)</option>
                      <option value="waitlisted">Waitlisted</option>
                      <option value="cancelled">Cancelled / Voided</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1E293B] mb-1">
                      Guardian Consent Status
                    </label>
                    <select
                      value={registrationForm.guardianConsentStatus}
                      onChange={(e) => setRegistrationForm({ ...registrationForm, guardianConsentStatus: e.target.value })}
                      className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white text-[#1E293B] focus:ring-2 focus:ring-[#2563EB]"
                    >
                      <option value="not_required">Not Required (Adult)</option>
                      <option value="granted">Consent Granted & Verified</option>
                      <option value="pending">Consent Pending</option>
                      <option value="rejected">Consent Rejected</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Input
                    label="Emergency Contact Phone"
                    type="tel"
                    value={registrationForm.emergencyPhone}
                    onChange={(e) => setRegistrationForm({ ...registrationForm, emergencyPhone: e.target.value })}
                    placeholder="+880 1700-000000"
                  />
                  <p className="text-[11px] text-[#64748B] mt-1">
                    Emergency phone snapshot verified at the time of registration.
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditingRegistration(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" isLoading={actionLoading === 'update_registration'}>
                    <CheckCircle2 className="w-4 h-4 mr-1.5" />
                    Save Registration
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#CBD5E1] shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#CBD5E1] text-[#475569]">
                    <th className="p-3 font-semibold">Attendee</th>
                    <th className="p-3 font-semibold">Event</th>
                    <th className="p-3 font-semibold">Ticket & Unit</th>
                    <th className="p-3 font-semibold">Emergency / Consent</th>
                    <th className="p-3 font-semibold">Status</th>
                    <th className="p-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredRegistrations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[#64748B]">
                        No event registrations found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredRegistrations.map((reg) => (
                      <tr key={reg.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="p-3">
                          <div className="font-bold text-[#1E293B] text-sm">{reg.user_full_name}</div>
                          <div className="text-xs text-[#64748B] flex items-center gap-1.5 mt-0.5">
                            <Mail className="w-3 h-3 text-[#94A3B8]" />
                            {reg.user_email}
                          </div>
                          {reg.user_phone && (
                            <div className="text-[11px] text-[#64748B] flex items-center gap-1.5 mt-0.5">
                              <Phone className="w-3 h-3 text-[#94A3B8]" />
                              {reg.user_phone}
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-[#1E293B]">{reg.event_title}</div>
                          <div className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-[#15803D]" />
                            {reg.event_location || 'Designated Venue'}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="font-mono font-bold text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0] inline-block">
                            {reg.qr_ticket_code}
                          </div>
                          {reg.user_bs_id && (
                            <div className="text-[11px] text-[#475569] mt-1 font-mono">
                              BS ID: <strong>{reg.user_bs_id}</strong>
                            </div>
                          )}
                          {reg.user_scout_unit && (
                            <div className="text-[11px] text-[#64748B] truncate max-w-[150px]">
                              {reg.user_scout_unit}
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="text-xs text-[#1E293B]">
                            {reg.emergency_phone_snapshot ? (
                              <span className="font-mono">{reg.emergency_phone_snapshot}</span>
                            ) : (
                              <span className="text-[#94A3B8] italic">No phone</span>
                            )}
                          </div>
                          <div className="mt-1">
                            {reg.guardian_consent_status === 'granted' && (
                              <Badge variant="mint">Consent Granted</Badge>
                            )}
                            {reg.guardian_consent_status === 'pending' && (
                              <Badge variant="warning">Consent Pending</Badge>
                            )}
                            {reg.guardian_consent_status === 'not_required' && (
                              <Badge variant="neutral">Adult (N/A)</Badge>
                            )}
                            {reg.guardian_consent_status === 'rejected' && (
                              <Badge variant="danger">Consent Rejected</Badge>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          {reg.status === 'confirmed' && (
                            <Badge variant="mint">Confirmed</Badge>
                          )}
                          {reg.status === 'checked_in' && (
                            <div className="space-y-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                                <CheckCircle2 className="w-3 h-3 text-[#2563EB]" />
                                Checked In
                              </span>
                              {reg.checked_in_at && (
                                <div className="text-[10px] text-[#64748B]">
                                  {new Date(reg.checked_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              )}
                            </div>
                          )}
                          {reg.status === 'registered' && (
                            <Badge variant="warning">Registered</Badge>
                          )}
                          {reg.status === 'waitlisted' && (
                            <Badge variant="neutral">Waitlisted</Badge>
                          )}
                          {reg.status === 'cancelled' && (
                            <Badge variant="danger">Cancelled</Badge>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {reg.status !== 'checked_in' && (
                              <Button
                                variant="primary"
                                size="sm"
                                className="text-xs bg-[#2563EB] hover:bg-[#1D4ED8]"
                                isLoading={actionLoading === `checkin_${reg.id}`}
                                onClick={() => handleQuickCheckIn(reg)}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                Check In
                              </Button>
                            )}

                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs"
                              onClick={() => {
                                setRegistrationForm({
                                  id: reg.id,
                                  status: reg.status,
                                  emergencyPhone: reg.emergency_phone_snapshot || '',
                                  guardianConsentStatus: reg.guardian_consent_status || 'not_required',
                                  ticketCode: reg.qr_ticket_code,
                                });
                                setIsEditingRegistration(true);
                              }}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>

                            <Button
                              variant="danger"
                              size="sm"
                              className="text-xs"
                              isLoading={actionLoading === `del_reg_${reg.id}`}
                              onClick={() => handleDeleteRegistration(reg.id, reg.qr_ticket_code)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredRegistrations.length === 0 ? (
              <Card className="p-6 text-center text-[#64748B] bg-white border border-[#CBD5E1]">
                No event registrations found matching your criteria.
              </Card>
            ) : (
              filteredRegistrations.map((reg) => (
                <Card key={reg.id} className="p-4 bg-white border border-[#CBD5E1] space-y-3 shadow-2xs">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-[#1E293B]">{reg.user_full_name}</h4>
                      <p className="text-xs text-[#64748B]">{reg.user_email}</p>
                      {reg.user_phone && <p className="text-xs text-[#64748B] font-mono">{reg.user_phone}</p>}
                    </div>
                    <div>
                      {reg.status === 'confirmed' && <Badge variant="mint">Confirmed</Badge>}
                      {reg.status === 'checked_in' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                          <CheckCircle2 className="w-3 h-3" /> Checked In
                        </span>
                      )}
                      {reg.status === 'registered' && <Badge variant="warning">Registered</Badge>}
                      {reg.status === 'waitlisted' && <Badge variant="neutral">Waitlisted</Badge>}
                      {reg.status === 'cancelled' && <Badge variant="danger">Cancelled</Badge>}
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-1 text-xs">
                    <div className="font-semibold text-[#1E293B] flex items-center justify-between">
                      <span>{reg.event_title}</span>
                      <span className="font-mono text-[11px] text-[#15803D] bg-white px-2 py-0.5 rounded border border-[#CBD5E1]">
                        {reg.qr_ticket_code}
                      </span>
                    </div>
                    {reg.user_bs_id && (
                      <div className="text-[11px] text-[#64748B]">
                        BS ID: <strong className="text-[#1E293B]">{reg.user_bs_id}</strong>
                      </div>
                    )}
                    {reg.emergency_phone_snapshot && (
                      <div className="text-[11px] text-[#64748B]">
                        Emergency Phone: <span className="font-mono text-[#1E293B]">{reg.emergency_phone_snapshot}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => {
                          setRegistrationForm({
                            id: reg.id,
                            status: reg.status,
                            emergencyPhone: reg.emergency_phone_snapshot || '',
                            guardianConsentStatus: reg.guardian_consent_status || 'not_required',
                            ticketCode: reg.qr_ticket_code,
                          });
                          setIsEditingRegistration(true);
                        }}
                      >
                        <Edit className="w-3.5 h-3.5 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        className="text-xs"
                        isLoading={actionLoading === `del_reg_${reg.id}`}
                        onClick={() => handleDeleteRegistration(reg.id, reg.qr_ticket_code)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    {reg.status !== 'checked_in' && (
                      <Button
                        variant="primary"
                        size="sm"
                        className="text-xs bg-[#2563EB] hover:bg-[#1D4ED8]"
                        isLoading={actionLoading === `checkin_${reg.id}`}
                        onClick={() => handleQuickCheckIn(reg)}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        Check In
                      </Button>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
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
