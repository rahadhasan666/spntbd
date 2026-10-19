'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { QrCard } from '@/components/ui/QrCard';
import { ShieldCheck, UserCheck, CheckCircle2, ArrowRight, Award, ExternalLink, Download } from 'lucide-react';

interface Props {
  categories: any[];
  chapters: any[];
}

export function MembershipApplyForm({ categories, chapters }: Props) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Core Member Information
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [categoryName, setCategoryName] = useState(categories[0]?.name || 'Junior Scout');
  const [chapterName, setChapterName] = useState(chapters[0]?.name || 'Dhaka Central Chapter');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [consentToPolicies, setConsentToPolicies] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [enrolledMember, setEnrolledMember] = useState<any | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
          setFullName(data.user.full_name || '');
          setEmail(data.user.email || '');
        }
      })
      .finally(() => setLoadingUser(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!consentToPolicies) {
      setErrorMessage('You must acknowledge and accept SPN Scouting & Safeguarding policies.');
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. If not logged in, register account
      if (!currentUser && password) {
        try {
          await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fullName,
              email,
              password,
              phone,
              city: chapterName.split(' ')[0] || 'Dhaka',
              roleInterest: 'youth_member',
            }),
          });
        } catch (e) {}
      }

      // 2. Submit to Firebase member enrollment API
      const res = await fetch('/api/firebase/member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          photoUrl,
          category: categoryName,
          chapter: chapterName,
          emergencyContact,
          bloodGroup,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Enrollment submission failed');
      }

      setEnrolledMember(data.member);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS SCREEN: Display Generated Official SPN Digital Card with QR Code
  if (enrolledMember) {
    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        <Card className="p-8 bg-gradient-to-br from-white via-[#F8FAFC] to-[#DCFCE7]/20 border-2 border-[#15803D]/30 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#15803D] text-white flex items-center justify-center shadow-md">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-[#1E293B]">Membership Enrolled Successfully!</h2>
                <p className="text-xs text-[#15803D] font-bold">
                  Data recorded to Firebase Cloud Registry • Official ID Generated
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#64748B] block">Unique SPN Member ID</span>
              <span className="text-lg font-mono font-black text-[#2563EB] bg-[#DBEAFE]/60 px-3 py-1 rounded-lg border border-[#BFDBFE]">
                {enrolledMember.memberId}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Generated Card Display */}
            <div className="lg:col-span-7 flex justify-center">
              <QrCard
                memberId={enrolledMember.memberId}
                fullName={enrolledMember.fullName}
                category={enrolledMember.category}
                chapter={enrolledMember.chapter}
                validUntil={enrolledMember.validUntil}
                photoUrl={enrolledMember.photoUrl}
                email={enrolledMember.email}
                phone={enrolledMember.phone}
                verificationUrl={enrolledMember.verificationUrl}
              />
            </div>

            {/* Next Steps & Verification Details */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-[#CBD5E1] shadow-xs space-y-3">
                <h4 className="font-bold text-sm text-[#1E293B] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  Verified Credential Information
                </h4>
                <div className="text-xs text-[#475569] space-y-2">
                  <p>
                    <strong>Full Name:</strong> {enrolledMember.fullName}
                  </p>
                  <p>
                    <strong>Email:</strong> {enrolledMember.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {enrolledMember.phone}
                  </p>
                  <p>
                    <strong>Assigned Chapter:</strong> {enrolledMember.chapter}
                  </p>
                  <p>
                    <strong>Scouting Category:</strong> {enrolledMember.category}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  href={`/membership/verify/${enrolledMember.memberId}`}
                  target="_blank"
                  className="block"
                >
                  <Button variant="primary" className="w-full text-xs">
                    <ExternalLink className="w-3.5 h-3.5 mr-1" />
                    Open Public Verification Page
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  className="w-full text-xs"
                  onClick={() => window.print()}
                >
                  Print / Save ID Card
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {errorMessage && (
        <Alert variant="danger" title="Submission Error">
          {errorMessage}
        </Alert>
      )}

      {/* Step 1: Member Personal & Photo Information */}
      <Card className="p-6 space-y-6 bg-white border border-[#CBD5E1] shadow-xs">
        <div className="border-b border-[#F1F5F9] pb-3">
          <h3 className="font-bold text-base text-[#1E293B] flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#15803D]" />
            1. Member Information & Profile Photo
          </h3>
          <p className="text-xs text-[#64748B]">
            Your photo and personal details will appear directly on your official SPN Digital ID Card.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5">
            <ImageUploader
              label="Member Photo (Displayed on ID Card)"
              value={photoUrl}
              onChange={setPhotoUrl}
              folder="members"
            />
          </div>

          <div className="md:col-span-7 space-y-4">
            <Input
              label="Full Legal Name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Tanzim Ahmed"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email Address (For Notifications & Passwords)"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
              />

              <Input
                label="Contact Phone Number"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1700-000000"
              />
            </div>

            {!currentUser && (
              <Input
                label="Create Account Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
              />
            )}
          </div>
        </div>
      </Card>

      {/* Step 2: Scouting Category & Chapter Selection */}
      <Card className="p-6 space-y-4 bg-white border border-[#CBD5E1] shadow-xs">
        <div className="border-b border-[#F1F5F9] pb-3">
          <h3 className="font-bold text-base text-[#1E293B] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#2563EB]" />
            2. Scouting Pathway & Regional Hub
          </h3>
          <p className="text-xs text-[#64748B]">
            Select your membership rank and local chapter hub.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">Scouting Category</label>
            <select
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              {categories.length > 0 ? (
                categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="Cub Scout">Cub Scout (Ages 6-10)</option>
                  <option value="Junior Scout">Junior Scout (Ages 11-17)</option>
                  <option value="Rover Scout">Rover Scout (Ages 18-25)</option>
                  <option value="Adult Leader">Adult Leader / Volunteer (25+)</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">Assigned Chapter</label>
            <select
              value={chapterName}
              onChange={(e) => setChapterName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              {chapters.length > 0 ? (
                chapters.map((ch) => (
                  <option key={ch.id} value={ch.name}>
                    {ch.name} ({ch.region})
                  </option>
                ))
              ) : (
                <>
                  <option value="Dhaka Central Chapter">Dhaka Central Chapter</option>
                  <option value="Sylhet Highlands Chapter">Sylhet Highlands Chapter</option>
                  <option value="Chattogram Coastal Chapter">Chattogram Coastal Chapter</option>
                  <option value="Rajshahi Chapter">Rajshahi Chapter</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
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

        <Input
          label="Emergency Contact Name & Phone"
          value={emergencyContact}
          onChange={(e) => setEmergencyContact(e.target.value)}
          placeholder="e.g. Md. Rafiqul Islam (Father) - +880 1800-000000"
        />
      </Card>

      {/* Step 3: Safeguarding Consent */}
      <Card className="p-6 space-y-4 bg-[#F8FAFC] border border-[#CBD5E1]">
        <h4 className="font-bold text-sm text-[#1E293B]">Safeguarding & Identity Policy Acknowledgment</h4>
        <div className="space-y-2 text-xs text-[#475569]">
          <p>
            1. I affirm that the information submitted above is truthful and authentic.
          </p>
          <p>
            2. I agree to abide by the Scout Protective Network Code of Conduct and Child Safeguarding Standards.
          </p>
        </div>

        <label className="flex items-start gap-2 pt-2 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={consentToPolicies}
            onChange={(e) => setConsentToPolicies(e.target.checked)}
            className="mt-0.5 rounded border-[#CBD5E1] text-[#15803D] focus:ring-[#15803D]"
          />
          <span className="text-xs text-[#1E293B] font-medium">
            I confirm and accept the SPN Membership Charter, Code of Conduct, and Child Safeguarding Protocols.
          </span>
        </label>
      </Card>

      <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isSubmitting}>
        Submit Enrollment & Generate Official SPN ID Card
        <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </form>
  );
}
