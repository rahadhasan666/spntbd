'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ShieldAlert, CheckCircle2, Lock, AlertTriangle, PhoneCall, Copy, Check, Search, ArrowRight, Clock } from 'lucide-react';

export function SafeguardingReportForm() {
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');

  const [incidentType, setIncidentType] = useState('child_protection');
  const [severity, setSeverity] = useState('high');
  const [detailedNarrative, setDetailedNarrative] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [incidentLocation, setIncidentLocation] = useState('');

  const [isEscalated, setIsEscalated] = useState(false);
  const [escalationReason, setEscalationReason] = useState('');
  const [consentToInvestigation, setConsentToInvestigation] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedCase, setSubmittedCase] = useState<any>(null);
  const [hasCopied, setHasCopied] = useState(false);

  const handleCopyCode = () => {
    if (submittedCase?.caseReference) {
      navigator.clipboard.writeText(submittedCase.caseReference);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (detailedNarrative.length < 20) {
      setErrorMessage('Please provide sufficient factual detail (at least 20 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/safeguarding/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isAnonymous,
          reporterName: isAnonymous ? undefined : reporterName,
          reporterEmail: isAnonymous ? undefined : reporterEmail,
          reporterPhone: isAnonymous ? undefined : reporterPhone,
          incidentType,
          severity,
          detailedNarrative,
          incidentDate,
          incidentLocation,
          isEscalated,
          escalationReason: isEscalated ? escalationReason : undefined,
          consentToInvestigation,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit safeguarding report');
      }

      setSubmittedCase(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error lodging confidential report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedCase) {
    return (
      <Card className="p-8 text-center space-y-6 bg-white border-2 border-[#15803D]/30 shadow-xl max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D]">
            <Clock className="w-3.5 h-3.5 text-[#D97706]" />
            Status: Pending Review (অপেক্ষমাণ)
          </span>

          <h2 className="text-2xl font-extrabold text-[#166534]">Confidential Report Registered</h2>
          <p className="text-xs text-[#64748B]">Your Official Case Tracking Code:</p>

          <div className="flex items-center justify-center gap-2">
            <p className="font-mono text-xl sm:text-2xl font-extrabold text-[#2563EB] bg-[#DBEAFE] px-5 py-2.5 rounded-xl border border-[#93C5FD]">
              {submittedCase.caseReference}
            </p>
            <button
              onClick={handleCopyCode}
              className="p-2.5 rounded-xl border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#64748B] transition-colors"
              title="Copy Tracking ID"
            >
              {hasCopied ? <Check className="w-5 h-5 text-[#15803D]" /> : <Copy className="w-5 h-5" />}
            </button>
          </div>

          <p className="text-xs text-[#475569] max-w-lg mx-auto leading-relaxed pt-2">
            Your report has been securely registered in the confidential database and assigned directly to the Designated Safeguarding Lead.
            Keep this tracking reference code safe to check real-time investigation progress and official review notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <Link href={`/safeguarding/track?ref=${encodeURIComponent(submittedCase.caseReference)}`}>
            <Button variant="primary" size="md" className="gap-2 shadow-xs">
              <Search className="w-4 h-4" />
              Track Report Status Now (রিপোর্ট ট্র্যাক করুন)
            </Button>
          </Link>
          <Link href="/safeguarding">
            <Button variant="outline" size="md">Safeguarding Center</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Top Tracking Shortcut Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#DCFCE7]/70 via-[#DBEAFE]/50 to-white border border-[#CBD5E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-white text-[#15803D] shadow-2xs">
            <Search className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[#1E293B]">Already submitted an incident report?</h4>
            <p className="text-[11px] text-[#64748B]">Use your unique tracking ID to check review status and administrative actions.</p>
          </div>
        </div>
        <Link href="/safeguarding/track">
          <Button variant="outline" size="sm" type="button" className="gap-1.5 text-xs bg-white shrink-0">
            Track Status (রিপোর্ট ট্র্যাকিং) <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      {errorMessage && (
        <Alert variant="danger" title="Validation Alert">
          {errorMessage}
        </Alert>
      )}

      {/* Emergency Disclaimer Banner */}
      <Alert variant="danger" title="Immediate Danger Notice">
        This platform is not an emergency response hotline. If a child or vulnerable person is in immediate physical peril,
        call <strong className="underline">999 (National Emergency)</strong> or <strong className="underline">1098 (Child Helpline)</strong> immediately.
      </Alert>

      {/* Anonymity Preferences */}
      <Card className="p-6 space-y-4 bg-white border border-[#CBD5E1]">
        <h3 className="font-bold text-base text-[#1E293B] flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#15803D]" />
          Confidentiality & Reporter Identity
        </h3>
        <p className="text-xs text-[#64748B] leading-relaxed">
          You may submit this report anonymously, or choose to provide your contact details so our Safeguarding Officers can follow up for protective action.
        </p>

        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="rounded border-[#CBD5E1] text-[#15803D] focus:ring-[#15803D] h-4 w-4"
          />
          <span className="text-xs font-semibold text-[#1E293B]">
            Submit this report completely anonymously (No personal details recorded)
          </span>
        </label>

        {!isAnonymous && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 animate-in fade-in">
            <Input
              label="Your Full Name"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="e.g. Ayesha Siddiqa"
            />
            <Input
              label="Contact Email"
              type="email"
              value={reporterEmail}
              onChange={(e) => setReporterEmail(e.target.value)}
              placeholder="reporter@example.com"
            />
            <Input
              label="Contact Phone"
              value={reporterPhone}
              onChange={(e) => setReporterPhone(e.target.value)}
              placeholder="+880 1700 000000"
            />
          </div>
        )}
      </Card>

      {/* Incident Details */}
      <Card className="p-6 space-y-6 bg-white border border-[#CBD5E1]">
        <h3 className="font-bold text-base text-[#1E293B]">Incident Description</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Select
            label="Type of Incident / Concern"
            required
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            options={[
              { value: 'child_protection', label: 'Child Protection / Physical or Emotional Safety' },
              { value: 'harassment', label: 'Harassment / Discrimination / Inappropriate Conduct' },
              { value: 'bullying', label: 'Peer Bullying / Hazing / Exclusion' },
              { value: 'safe_recruitment', label: 'Volunteer Vetting / Adult Misconduct' },
              { value: 'outdoor_safety', label: 'Campcraft Hazard / Severe Safety Breach' },
              { value: 'financial_misconduct', label: 'Misappropriation of Scout Funds' },
              { value: 'other', label: 'Other Serious Welfare Concern' },
            ]}
          />

          <Select
            label="Urgency & Severity Level"
            required
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            options={[
              { value: 'critical', label: 'Critical — Imminent risk or physical harm' },
              { value: 'high', label: 'High — Severe policy breach or behavioral abuse' },
              { value: 'medium', label: 'Medium — Unresolved safety or conduct dispute' },
              { value: 'low', label: 'Low — Advisory observation or procedural concern' },
            ]}
          />

          <Input
            label="Approximate Date of Incident"
            type="date"
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
          />

          <Input
            label="Location / Event / Chapter Hub"
            value={incidentLocation}
            onChange={(e) => setIncidentLocation(e.target.value)}
            placeholder="e.g. Gazipur Camp, Dhanmondi Hub"
          />
        </div>

        <Textarea
          label="Detailed Narrative of What Occurred"
          required
          value={detailedNarrative}
          onChange={(e) => setDetailedNarrative(e.target.value)}
          placeholder="Please describe facts, persons involved, circumstances, and any witnesses. Do not speculate; state what was directly observed or disclosed."
          hint="Minimum 20 characters required"
        />

        {/* Independent Escalation Mechanism */}
        <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isEscalated}
              onChange={(e) => setIsEscalated(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#D97706] focus:ring-[#D97706] h-4 w-4"
            />
            <span className="text-xs font-bold text-[#78350F]">
              Independent Escalation Flag (Check if allegation involves Senior Leaders or Chapter Coordinators)
            </span>
          </label>

          {isEscalated && (
            <div className="pt-2">
              <Textarea
                label="Reason for Independent Escalation"
                value={escalationReason}
                onChange={(e) => setEscalationReason(e.target.value)}
                placeholder="State why this report requires independent external or senior board oversight."
              />
            </div>
          )}
        </div>
      </Card>

      {/* Confirmation Declaration */}
      <Card className="p-6 space-y-3 bg-[#F8FAFC]">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={consentToInvestigation}
            onChange={(e) => setConsentToInvestigation(e.target.checked)}
            className="mt-1 rounded border-[#CBD5E1] text-[#DC2626] focus:ring-[#DC2626] h-4 w-4"
          />
          <span className="text-xs text-[#334155] leading-relaxed">
            I confirm that this report is submitted in good faith and represents factual observations to the best of my knowledge.
            I understand that Scout Protective Network will treat this matter with strict confidentiality in accordance with child safeguarding laws.
          </span>
        </label>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="danger"
          size="lg"
          isLoading={isSubmitting}
          disabled={!consentToInvestigation}
          className="w-full sm:w-auto"
        >
          <ShieldAlert className="w-5 h-5 mr-2" />
          Submit Confidential Safeguarding Report
        </Button>
      </div>
    </form>
  );
}
