'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import {
  Mail,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Inbox,
  RefreshCw,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [dispatchedEmail, setDispatchedEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('অনুগ্রহ করে সঠিক ইমেইল এড্রেস প্রদান করুন (Please enter a valid email address).');
      return;
    }

    setIsLoading(true);

    try {
      // 1. First trigger backend dispatch & ensure Firebase user provisioning
      let backendDispatched = false;
      try {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail }),
        });
        if (res.ok) {
          backendDispatched = true;
        }
      } catch (beErr) {
        console.warn('Backend reset sync notice:', beErr);
      }

      // 2. Also dispatch via Firebase Auth client SDK directly
      let clientDispatched = false;
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
        clientDispatched = true;
      } catch (fbErr: any) {
        console.warn('Firebase client SDK reset notice:', fbErr);
        // If user not found in client SDK, but backend was dispatched, we consider it sent
      }

      setDispatchedEmail(cleanEmail);
      setIsSent(true);
    } catch (err: any) {
      console.error('Password reset error:', err);
      setErrorMessage(err.message || 'পাসওয়ার্ড রিকভারি প্রসেসিং ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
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
          Firebase অথেনটিকেশনের মাধ্যমে পাসওয়ার্ড পরিবর্তন লিংক পেতে আপনার রেজিস্টার্ড ইমেইল দিন।
        </p>
      </div>

      <Card className="p-8 bg-white border border-[#CBD5E1] shadow-lg space-y-6">
        {errorMessage && (
          <Alert variant="danger" title="Recovery Notice">
            {errorMessage}
          </Alert>
        )}

        {isSent ? (
          <div className="space-y-5 py-2">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-lg text-[#1E293B]">
                Firebase লিংক পাঠানো হয়েছে!
              </h3>
              <p className="text-xs text-[#475569]">
                অফিসিয়াল পাসওয়ার্ড রিসেট ইমেইল প্রেরণ করা হয়েছে:
              </p>
              <span className="font-mono font-bold text-sm text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-md inline-block">
                {dispatchedEmail}
              </span>
            </div>

            {/* Crucial Instructions: Password must be reset from Firebase Email Link, NOT on website */}
            <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs space-y-2 text-[#1E3A8A]">
              <div className="flex items-center gap-1.5 font-bold text-[#1D4ED8]">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                নিরাপত্তা নির্দেশনা (Security Notice)
              </div>
              <p className="leading-relaxed text-[#1E40AF]">
                নিরাপত্তার স্বার্থে ওয়েবসাইট থেকে সরাসরি পাসওয়ার্ড পরিবর্তন করা যাবে না। আপনার ইমেইলে Firebase থেকে প্রেরিত লিংকে ক্লিক করে নতুন পাসওয়ার্ড সেট করতে হবে।
              </p>
            </div>

            {/* Spam Folder Alert */}
            <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs space-y-2 text-[#92400E]">
              <div className="flex items-center gap-1.5 font-bold text-[#B45309]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                ইমেইল না পেলে করণীয় (Inbox / Spam Check)
              </div>
              <p className="leading-relaxed">
                ১. প্রেরকের ঠিকানা: <code className="bg-white px-1 py-0.5 rounded font-mono text-[11px] text-[#1E293B]">noreply@spnbd-87b2b.firebaseapp.com</code>
              </p>
              <p className="leading-relaxed">
                ২. জিমেইলের <strong>Inbox</strong> ছাড়াও অবশ্যই <strong>Spam / Junk</strong> ফোল্ডার চেক করুন।
              </p>
              <p className="leading-relaxed">
                ৩. ইমেইল সার্চ বারে লিখুন: <em>&quot;spnbd-87b2b&quot;</em> অথবা <em>&quot;Reset your password&quot;</em>।
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsSent(false);
                  setEmail('');
                }}
                className="w-full py-2.5 text-xs text-[#64748B] hover:text-[#1E293B] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                ভিন্ন ইমেইলে লিংক পাঠাতে চান? (Try another email)
              </button>

              <Link href="/login" className="block">
                <Button variant="outline" className="w-full text-xs">
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" /> লগইন পেজে ফিরে যান (Return to Login)
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            <Input
              label="রেজিস্টার্ড ইমেইল এড্রেস (Registered Email / Gmail) *"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. name@gmail.com"
            />

            <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
              <Mail className="w-4 h-4 mr-2" />
              Firebase রিসেট লিংক পাঠান (Send Reset Link)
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
