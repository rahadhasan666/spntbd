'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { CheckCircle2, Send, Mail } from 'lucide-react';

export function ContactForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, subject, message }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message');
      }

      setIsSuccess(true);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error submitting message.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <Card className="p-8 text-center space-y-4 bg-white border border-[#BBF7D0]">
        <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h4 className="text-xl font-bold text-[#166534]">Inquiry Received</h4>
        <p className="text-xs text-[#475569] max-w-md mx-auto">
          Thank you for reaching out to Scout Protective Network. Our secretariat team will review your message
          and respond within 2 business days.
        </p>
        <Button variant="outline" size="sm" onClick={() => setIsSuccess(false)}>
          Send Another Message
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8 bg-white border border-[#CBD5E1] space-y-6">
      {errorMessage && (
        <Alert variant="danger" title="Message Error">
          {errorMessage}
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Your Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Tanzim Ahmed"
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your.email@example.com"
          />
        </div>

        <Input
          label="Subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Chapter Charter Inquiry, Event Logistics"
        />

        <Textarea
          label="Message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Please describe your question or operational inquiry in detail."
          rows={5}
        />

        <Button type="submit" variant="primary" size="md" className="w-full" isLoading={isSubmitting}>
          <Send className="w-4 h-4 mr-2" />
          Send Official Inquiry
        </Button>
      </form>
    </Card>
  );
}
