'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle2, QrCode, AlertCircle, ArrowRight } from 'lucide-react';

interface Props {
  eventId: string;
  eventTitle: string;
  isFull: boolean;
  requiresGuardianConsent: boolean;
}

export function EventRegisterForm({
  eventId,
  eventTitle,
  isFull,
  requiresGuardianConsent,
}: Props) {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  // Form inputs
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [guardianConsentAgreed, setGuardianConsentAgreed] = useState(false);
  const [dietaryRequirements, setDietaryRequirements] = useState('');

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registeredTicket, setRegisteredTicket] = useState<any>(null);
  const [ticketQrUrl, setTicketQrUrl] = useState<string>('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
          if (data.user.phone) setEmergencyPhone(data.user.phone);
        }
      })
      .finally(() => setLoadingUser(false));
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (!currentUser) {
        throw new Error('Please log in or register an account before signing up for events.');
      }

      if (requiresGuardianConsent && !guardianConsentAgreed) {
        throw new Error('This event requires parent/guardian consent confirmation.');
      }

      const res = await fetch('/api/events/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          emergencyPhone,
          guardianConsentAgreed,
          dietaryRequirements,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      const ticket = data.registration;
      setRegisteredTicket(ticket);

      // Generate ticket QR code
      const qr = await QRCode.toDataURL(ticket.qr_ticket_code, {
        width: 200,
        margin: 1.5,
        color: { dark: '#15803D', light: '#FFFFFF' },
      });
      setTicketQrUrl(qr);
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration could not be completed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (registeredTicket) {
    return (
      <Card className="p-6 bg-[#F0FDF4] border-2 border-[#15803D]/30 space-y-4 text-center">
        <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h4 className="text-xl font-bold text-[#166534]">
          {registeredTicket.status === 'waitlisted'
            ? 'Added to Priority Waitlist'
            : 'Registration Confirmed!'}
        </h4>
        <p className="text-xs text-[#334155]">
          Your authorized event check-in ticket code is:
        </p>
        <p className="font-mono text-sm font-bold bg-white px-3 py-1.5 rounded-lg border border-[#CBD5E1] inline-block text-[#2563EB]">
          {registeredTicket.qr_ticket_code}
        </p>

        {ticketQrUrl && (
          <div className="flex flex-col items-center justify-center pt-2">
            <img src={ticketQrUrl} alt="Event QR Ticket" className="w-36 h-36 rounded-xl border border-[#CBD5E1] bg-white p-2" />
            <span className="text-[10px] text-[#64748B] mt-1 font-mono">Present at Camp Check-in</span>
          </div>
        )}

        <div className="pt-2">
          <Link href="/dashboard">
            <Button variant="primary" size="sm">
              View in My Member Portal
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (!currentUser && !loadingUser) {
    return (
      <Card className="p-6 bg-white border border-[#CBD5E1] space-y-4 text-center">
        <h4 className="font-bold text-base text-[#1E293B]">Member Login Required</h4>
        <p className="text-xs text-[#64748B] leading-relaxed">
          Event registration requires an active or applicant member account to ensure emergency contact and medical records are safely handled.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href={`/login?redirect=/events/${eventId}`}>
            <Button variant="primary" size="sm">Log In to Register</Button>
          </Link>
          <Link href="/register">
            <Button variant="outline" size="sm">Create Free Account</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-white border border-[#CBD5E1] space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
        <h4 className="font-bold text-base text-[#1E293B]">
          {isFull ? 'Waitlist Registration' : 'Register for this Event'}
        </h4>
        <Badge variant={isFull ? 'warning' : 'success'}>
          {isFull ? 'Waitlist Only' : 'Spots Available'}
        </Badge>
      </div>

      {errorMessage && (
        <Alert variant="danger" title="Registration Error">
          {errorMessage}
        </Alert>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        <Input
          label="Confirmed Emergency Phone"
          required
          value={emergencyPhone}
          onChange={(e) => setEmergencyPhone(e.target.value)}
          placeholder="+880 1700 000000"
          hint="Direct phone reachable by expedition leaders 24/7"
        />

        <Input
          label="Dietary / Medical Needs (Optional)"
          value={dietaryRequirements}
          onChange={(e) => setDietaryRequirements(e.target.value)}
          placeholder="Vegetarian, allergies, or specific requirements"
        />

        {requiresGuardianConsent && (
          <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={guardianConsentAgreed}
                onChange={(e) => setGuardianConsentAgreed(e.target.checked)}
                className="mt-0.5 rounded border-[#CBD5E1] text-[#15803D] focus:ring-[#15803D]"
              />
              <span className="text-xs text-[#78350F] leading-relaxed">
                <strong>Parent / Guardian Consent:</strong> I confirm that the participant has parental or legal guardian consent to attend this outdoor expedition and participate in all scheduled scouting activities.
              </span>
            </label>
          </div>
        )}

        <Button
          type="submit"
          variant={isFull ? 'secondary' : 'primary'}
          size="md"
          className="w-full"
          isLoading={isSubmitting}
        >
          {isFull ? 'Join Priority Waitlist' : 'Confirm Registration & Get Ticket'}
        </Button>
      </form>
    </Card>
  );
}
