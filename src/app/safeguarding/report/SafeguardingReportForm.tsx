'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { ShieldAlert, CheckCircle2, Lock, AlertTriangle, PhoneCall } from 'lucide-react';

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
      <Card className="p-8 text-center space-y-6 bg-white border-2 border-[#15803D]/30 shadow-xl">
        <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[#166534]">Confidential Report Registered</h2>
          <p className="text-xs text-[#64748B]">Case Reference Tracking Code:</p>
          <p className="font-mono text-xl font-bold text-[#2563EB] bg-[#DBEAFE] px-4 py-2 rounded-xl inline-block">
            {submittedCase.caseReference}
          </p>
          <p className="text-xs text-[#475569] max-w-lg mx-auto leading-relaxed pt-2">
            Your report has been directly and exclusively assigned to the Designated Safeguarding Lead.
            Keep this reference code secure. If anyone is in immediate physical danger, contact emergency services (999 or 1098) immediately.
          </p>
        </div>
        <div className="flex justify-center gap-4 pt-2">
          <Link href="/">
            <Button variant="primary">Return to Homepage</Button>
          </Link>
          <Link href="/safeguarding">
            <Button variant="outline">Safeguarding Center</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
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
