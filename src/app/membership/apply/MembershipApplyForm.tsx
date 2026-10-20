'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { QrCard } from '@/components/ui/QrCard';
import {
  BANGLADESH_LOCATIONS,
  COUNTRIES,
  EDUCATION_LEVELS,
} from '@/lib/bangladeshLocations';
import {
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  ArrowRight,
  Award,
  ExternalLink,
  MapPin,
  GraduationCap,
  Globe2,
  Building2,
  Phone,
  Mail,
  Home,
} from 'lucide-react';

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

  // Location Cascading State
  const [country, setCountry] = useState('Bangladesh');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('Dhaka');
  const [upazila, setUpazila] = useState('Dhanmondi');
  const [address, setAddress] = useState('');

  // Scout & Academic Information
  const [scoutUnit, setScoutUnit] = useState('');
  const [bsId, setBsId] = useState('');
  const [educationLevel, setEducationLevel] = useState(EDUCATION_LEVELS[5]); // Bachelor's Degree
  const [categoryName, setCategoryName] = useState(categories[0]?.name || 'Junior Scout');
  const [chapterName, setChapterName] = useState(chapters[0]?.name || 'Dhaka Central Chapter');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [consentToPolicies, setConsentToPolicies] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [enrolledMember, setEnrolledMember] = useState<any | null>(null);

  // Available Divisions for Bangladesh
  const availableDivisions = Object.keys(BANGLADESH_LOCATIONS);

  // Available Districts based on selected Division
  const availableDistricts =
    country === 'Bangladesh' && BANGLADESH_LOCATIONS[division]
      ? Object.keys(BANGLADESH_LOCATIONS[division])
      : [];

  // Available Upazilas/Thanas based on selected District
  const availableUpazilas =
    country === 'Bangladesh' &&
    BANGLADESH_LOCATIONS[division] &&
    BANGLADESH_LOCATIONS[division][district]
      ? BANGLADESH_LOCATIONS[division][district]
      : [];

  // Cascading effect when Division changes
  const handleDivisionChange = (newDivision: string) => {
    setDivision(newDivision);
    const districtsForDiv = Object.keys(BANGLADESH_LOCATIONS[newDivision] || {});
    const firstDistrict = districtsForDiv[0] || '';
    setDistrict(firstDistrict);

    const upazilasForDistrict = BANGLADESH_LOCATIONS[newDivision]?.[firstDistrict] || [];
    setUpazila(upazilasForDistrict[0] || '');
  };

  // Cascading effect when District changes
  const handleDistrictChange = (newDistrict: string) => {
    setDistrict(newDistrict);
    const upazilasForDistrict = BANGLADESH_LOCATIONS[division]?.[newDistrict] || [];
    setUpazila(upazilasForDistrict[0] || '');
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
          setFullName(data.user.full_name || '');
          setEmail(data.user.email || '');
          if (data.user.phone) setPhone(data.user.phone);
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

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setErrorMessage('Full name, email address, and phone number are required.');
      return;
    }

    if (!address.trim()) {
      setErrorMessage('Detailed physical address is required for verification and representative credentials.');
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
              city: district || division || 'Dhaka',
              roleInterest: 'youth_member',
            }),
          });
        } catch (e) {}
      }

      // 2. Submit to Member enrollment API
      const res = await fetch('/api/firebase/member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          photoUrl,
          country,
          division,
          district,
          upazila,
          address,
          scoutUnit,
          bsId: bsId.trim(),
          educationLevel,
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
                  Data recorded to SPN Registry • Official Credential Generated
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
                    <strong>BS ID / Scout ID:</strong> {enrolledMember.bsId || enrolledMember.memberId}
                  </p>
                  <p>
                    <strong>Scout Unit:</strong> {enrolledMember.scoutUnit || 'General Member'}
                  </p>
                  <p>
                    <strong>Education Level:</strong> {enrolledMember.educationLevel || 'N/A'}
                  </p>
                  <p>
                    <strong>Location:</strong> {enrolledMember.upazila}, {enrolledMember.district}, {enrolledMember.division}
                  </p>
                  <p>
                    <strong>Address:</strong> {enrolledMember.address}
                  </p>
                  <p>
                    <strong>Assigned Chapter:</strong> {enrolledMember.chapter}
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
        <Alert variant="danger" title="Registration Error">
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
            Your photo and identity details will be verified by administration and printed on your official SPN ID Card.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5">
            <ImageUploader
              label="Official Member Photo"
              value={photoUrl}
              onChange={setPhotoUrl}
              folder="members"
            />
          </div>

          <div className="md:col-span-7 space-y-4">
            <Input
              label="Full Legal Name *"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Tanzim Ahmed"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Email Address *"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
              />

              <Input
                label="Contact Phone Number *"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1700-000000"
              />
            </div>

            {!currentUser && (
              <Input
                label="Create Account Password *"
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

      {/* Step 2: Cascading Geographical Location (Country -> Division -> District -> Thana/Upazila) */}
      <Card className="p-6 space-y-5 bg-white border border-[#CBD5E1] shadow-xs">
        <div className="border-b border-[#F1F5F9] pb-3">
          <h3 className="font-bold text-base text-[#1E293B] flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#2563EB]" />
            2. Regional Geographical Location (Auto-Cascading)
          </h3>
          <p className="text-xs text-[#64748B]">
            Selecting your Country and Division automatically filters District and Upazila / Thana.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Country Selection */}
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5 flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5 text-[#2563EB]" /> Country *
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Division Selection */}
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#15803D]" /> Division *
            </label>
            {country === 'Bangladesh' ? (
              <select
                value={division}
                onChange={(e) => handleDivisionChange(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                {availableDivisions.map((div) => (
                  <option key={div} value={div}>
                    {div} Division
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={division}
                onChange={(e) => setDivision(e.target.value)}
                placeholder="State / Province"
                className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            )}
          </div>

          {/* District Selection */}
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D97706]" /> District (জেলা) *
            </label>
            {country === 'Bangladesh' ? (
              <select
                value={district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District / City"
                className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            )}
          </div>

          {/* Thana / Upazila Selection */}
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-[#8B5CF6]" /> Thana / Upazila (উপজেলা) *
            </label>
            {country === 'Bangladesh' && availableUpazilas.length > 0 ? (
              <select
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                {availableUpazilas.map((upa) => (
                  <option key={upa} value={upa}>
                    {upa}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                placeholder="Thana / Upazila Name"
                className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            )}
          </div>
        </div>

        {/* Detailed Physical Address */}
        <div>
          <Input
            label="Detailed Physical Address (Village / Road / House / Sector) *"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. House #14, Road #5, Dhanmondi R/A, Dhaka-1205"
          />
          <p className="text-[11px] text-[#64748B] mt-1">
            Note: If appointed as an official representative (প্রতিনিধি), this address and your contact details will appear in the SPN Public Representative Directory.
          </p>
        </div>
      </Card>

      {/* Step 3: Scout Unit, BS ID & Education Level */}
      <Card className="p-6 space-y-5 bg-white border border-[#CBD5E1] shadow-xs">
        <div className="border-b border-[#F1F5F9] pb-3">
          <h3 className="font-bold text-base text-[#1E293B] flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-[#8B5CF6]" />
            3. Scout Unit, BS ID & Academic Background
          </h3>
          <p className="text-xs text-[#64748B]">
            Provide your Scout troop/crew name, Bangladesh Scouts ID (if applicable), and education level.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Scout Unit / Group Name *"
            required
            value={scoutUnit}
            onChange={(e) => setScoutUnit(e.target.value)}
            placeholder="e.g. 1st Dhaka Open Rover Scout Group"
          />

          <Input
            label="BS ID (Scout ID / Roll Number) *"
            required
            value={bsId}
            onChange={(e) => setBsId(e.target.value)}
            placeholder="e.g. BS-849201 or SPN Scout ID"
          />

          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">Education Level *</label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">Scouting Category</label>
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
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">Assigned Chapter Hub</label>
            <select
              value={chapterName}
              onChange={(e) => setChapterName(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              {chapters.length > 0 ? (
                chapters.map((ch) => (
                  <option key={ch.id} value={ch.name}>
                    {ch.name} ({ch.region || ch.division})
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
            <label className="block text-xs font-bold text-[#1E293B] mb-1.5">Blood Group</label>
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

      {/* Step 4: Safeguarding Consent */}
      <Card className="p-6 space-y-4 bg-[#F8FAFC] border border-[#CBD5E1]">
        <h4 className="font-bold text-sm text-[#1E293B] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#15803D]" />
          Safeguarding & Identity Policy Acknowledgment
        </h4>
        <div className="space-y-2 text-xs text-[#475569]">
          <p>
            1. I affirm that the information submitted above (including BS ID, unit, and contact details) is truthful and authentic.
          </p>
          <p>
            2. I understand that SPN management reserves the right to appoint, review, or withdraw official representative (প্রতিনিধি) accreditation based on background checks.
          </p>
          <p>
            3. I agree to abide by the Scout Protective Network Code of Conduct and Child Safeguarding Standards.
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
