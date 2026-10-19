'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ShieldCheck, UserCheck, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

interface Props {
  categories: any[];
  chapters: any[];
}

export function MembershipApplyForm({ categories, chapters }: Props) {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Form states
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id || 1);
  const [chapterId, setChapterId] = useState<string>(chapters[0]?.id || '');
  const [isMinor, setIsMinor] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [idDocumentType, setIdDocumentType] = useState('birth_certificate');
  const [idDocumentNumber, setIdDocumentNumber] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [consentToPolicies, setConsentToPolicies] = useState(false);

  // Guest registration state if not logged in
  const [guestFullName, setGuestFullName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPassword, setGuestPassword] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestCity, setGuestCity] = useState('Dhaka');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<any>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setCurrentUser(data.user);
      })
      .finally(() => setLoadingUser(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      // 1. If user is guest, register first
      if (!currentUser) {
        if (!guestFullName || !guestEmail || !guestPassword || !guestPhone) {
          throw new Error('Please fill in your account details to register your membership profile.');
        }

        const regRes = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: guestFullName,
            email: guestEmail,
            password: guestPassword,
            phone: guestPhone,
            city: guestCity,
            roleInterest: isMinor ? 'youth_member' : 'volunteer',
          }),
        });

        const regData = await regRes.json();
        if (!regRes.ok) {
          throw new Error(regData.error || 'Failed to create membership account');
        }
        setCurrentUser(regData.user);
      }

      // 2. Submit application
      const payload = {
        categoryId: Number(categoryId),
        chapterId,
        isMinor,
        guardianName: isMinor ? guardianName : undefined,
        guardianEmail: isMinor ? guardianEmail : undefined,
        guardianPhone: isMinor ? guardianPhone : undefined,
        idDocumentType,
        idDocumentNumber,
        medicalNotes,
        emergencyContactName,
        emergencyContactPhone,
        consentToPolicies,
      };

      const res = await fetch('/api/membership/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Application submission failed');
      }

      setSuccessResult(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successResult) {
    return (
      <Card className="p-8 text-center space-y-6 bg-white border border-[#BBF7D0]">
        <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[#166534]">Application Submitted Successfully!</h2>
          <p className="text-sm text-[#475569] max-w-lg mx-auto">
            Your application reference is <strong>{successResult.applicationId}</strong>. It has been routed to
            the Chapter Coordinator for verification. You can track status and complete online induction from your member portal.
          </p>
        </div>
        <div className="flex justify-center gap-4 pt-2">
          <Link href="/dashboard">
            <Button variant="primary">Go to Member Dashboard</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Return Home</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {errorMessage && (
        <Alert variant="danger" title="Submission Error">
          {errorMessage}
        </Alert>
      )}

      {/* Account Info (if not signed in) */}
      {!currentUser && !loadingUser && (
        <Card className="p-6 space-y-4 border-2 border-[#2563EB]/20 bg-[#EFF6FF]/30">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#1E3A8A]">Step 1: Your Account Profile</h3>
            <Link href="/login" className="text-xs text-[#2563EB] hover:underline font-medium">
              Already have an account? Sign in
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              value={guestFullName}
              onChange={(e) => setGuestFullName(e.target.value)}
              placeholder="e.g. Tanzim Ahmed"
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="e.g. tanzim@example.com"
            />
            <Input
              label="Choose Password"
              type="password"
              required
              value={guestPassword}
              onChange={(e) => setGuestPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />
            <Input
              label="Contact Phone"
              required
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              placeholder="+880 1711 000000"
            />
          </div>
        </Card>
      )}

      {/* Section 2: Scouting Preferences */}
      <Card className="p-6 space-y-6">
        <h3 className="font-bold text-base text-[#1E293B]">Membership & Chapter Selection</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Select
            label="Membership Category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            options={categories.map((c) => ({
              value: c.id,
              label: `${c.name} (${c.code}) — Ages ${c.age_min}–${c.age_max}`,
            }))}
          />

          <Select
            label="Local Chapter"
            required
            value={chapterId}
            onChange={(e) => setChapterId(e.target.value)}
            options={chapters.map((ch) => ({
              value: ch.id,
              label: `${ch.name} (${ch.region})`,
            }))}
          />
        </div>

        {/* Minor / Guardian toggle */}
        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isMinor}
              onChange={(e) => setIsMinor(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#15803D] focus:ring-[#15803D] h-4 w-4"
            />
            <span className="text-sm font-semibold text-[#1E293B]">
              The applicant is under 18 years of age (Requires Guardian Consent)
            </span>
          </label>

          {isMinor && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#E2E8F0] animate-in fade-in">
              <Input
                label="Parent/Guardian Full Name"
                required={isMinor}
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder="Parent's legal name"
              />
              <Input
                label="Guardian Email"
                type="email"
                required={isMinor}
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                placeholder="guardian@example.com"
              />
              <Input
                label="Guardian Emergency Phone"
                required={isMinor}
                value={guardianPhone}
                onChange={(e) => setGuardianPhone(e.target.value)}
                placeholder="+880 1700 000000"
              />
            </div>
          )}
        </div>
      </Card>

      {/* Section 3: Identity & Emergency Details */}
      <Card className="p-6 space-y-6">
        <h3 className="font-bold text-base text-[#1E293B]">Identification & Emergency Contacts</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Select
            label="Identity Document Type"
            required
            value={idDocumentType}
            onChange={(e) => setIdDocumentType(e.target.value)}
            options={[
              { value: 'birth_certificate', label: 'Birth Registration Certificate (Govt)' },
              { value: 'national_id', label: 'National Identity Card (NID)' },
              { value: 'passport', label: 'International Passport' },
              { value: 'student_id', label: 'Recognized School/College ID' },
            ]}
          />

          <Input
            label="Document / ID Number"
            required
            value={idDocumentNumber}
            onChange={(e) => setIdDocumentNumber(e.target.value)}
            placeholder="Official certificate or NID number"
          />

          <Input
            label="Emergency Contact Name"
            required
            value={emergencyContactName}
            onChange={(e) => setEmergencyContactName(e.target.value)}
            placeholder="Family member or primary contact"
          />

          <Input
            label="Emergency Contact Phone"
            required
            value={emergencyContactPhone}
            onChange={(e) => setEmergencyContactPhone(e.target.value)}
            placeholder="+880 1700 000000"
          />
        </div>

        <Textarea
          label="Medical Notes / Allergies (Optional)"
          value={medicalNotes}
          onChange={(e) => setMedicalNotes(e.target.value)}
          placeholder="List any known allergies, chronic conditions, or dietary constraints for expedition safety."
        />
      </Card>

      {/* Section 4: Ethics & Safeguarding Consent */}
      <Card className="p-6 space-y-4 bg-[#F8FAFC]">
        <h3 className="font-bold text-base text-[#1E293B]">Declaration & Policy Consent</h3>
        <p className="text-xs text-[#64748B] leading-relaxed">
          By submitting this application, you declare that all submitted personal details are truthful.
          You agree to abide by the Scout Law, the SPN Child Safeguarding Standards, and the Volunteer Code of Conduct.
        </p>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={consentToPolicies}
            onChange={(e) => setConsentToPolicies(e.target.checked)}
            className="mt-1 rounded border-[#CBD5E1] text-[#15803D] focus:ring-[#15803D] h-4 w-4"
          />
          <span className="text-xs text-[#334155] leading-relaxed">
            I confirm that I have reviewed the{' '}
            <Link href="/safeguarding/policies" target="_blank" className="text-[#15803D] font-medium underline">
              Child Protection Policy
            </Link>{' '}
            and{' '}
            <Link href="/terms" target="_blank" className="text-[#15803D] font-medium underline">
              Terms of Use
            </Link>
            , and I commit to upholding the values of Scout Protective Network.
          </span>
        </label>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          disabled={!consentToPolicies}
          className="w-full sm:w-auto"
        >
          Submit Membership Application <ArrowRight className="w-5 h-5 ml-1" />
        </Button>
      </div>
    </form>
  );
}
