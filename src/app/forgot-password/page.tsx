'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Mail, ArrowLeft, CheckCircle2, ShieldCheck, KeyRound } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);

      // Record activity log
      fetch('/api/admin/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_email: email,
          action_type: 'PASSWORD_RESET_REQUESTED',
          details: `Password reset email dispatched to Gmail/inbox for ${email}`,
        }),
      }).catch(() => {});
    } catch (err: any) {
      console.error('Password reset error:', err);
      // Friendly message for Firebase Auth errors
      if (err.code === 'auth/user-not-found') {
        setErrorMessage('No registered account found with this email address.');
      } else if (err.code === 'auth/invalid-email') {
        setErrorMessage('Please enter a valid email address.');
      } else {
        setErrorMessage(err.message || 'Failed to dispatch password reset email. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto shadow-xs">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-[#1E293B]">Reset Password</h1>
        <p className="text-xs text-[#64748B]">
          Enter your registered Gmail or email address to receive a secure password recovery link.
        </p>
      </div>

      <Card className="p-8 bg-white border border-[#CBD5E1] shadow-lg space-y-6">
        {errorMessage && (
          <Alert variant="danger" title="Error">
            {errorMessage}
          </Alert>
        )}

        {success ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-lg text-[#1E293B]">Reset Email Sent!</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                We have dispatched a password reset link to <strong>{email}</strong>.
                Please check your Gmail inbox (and spam folder) and click the link to set your new password.
              </p>
            </div>
            <div className="pt-2">
              <Link href="/login">
                <Button variant="primary" className="w-full">
                  Return to Login
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              label="Registered Email / Gmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. yourname@gmail.com"
            />

            <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
              <Mail className="w-4 h-4 mr-2" />
              Send Recovery Email to Gmail
            </Button>
          </form>
        )}

        <div className="text-center pt-2 border-t border-[#F1F5F9]">
          <Link href="/login" className="text-xs text-[#15803D] hover:underline font-bold inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
        </div>
      </Card>
    </div>
  );
}
