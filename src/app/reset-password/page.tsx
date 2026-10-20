'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, Mail, ArrowLeft, ExternalLink } from 'lucide-react';

export default function ResetPasswordPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto shadow-xs">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#1E293B]">Password Reset Notice</h1>
        <p className="text-xs text-[#64748B]">
          Official Firebase Security Policy
        </p>
      </div>

      <Card className="p-8 bg-white border border-[#CBD5E1] shadow-lg space-y-6 text-center">
        <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs space-y-2 text-[#1E3A8A] text-left">
          <div className="font-bold text-[#1D4ED8] flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[#2563EB]" />
            ইমেইলের মাধ্যমে পাসওয়ার্ড পরিবর্তন বাধ্যতামূলক
          </div>
          <p className="leading-relaxed text-[#1E40AF]">
            নিরাপত্তার স্বার্থে ওয়েবসাইট থেকে সরাসরি পাসওয়ার্ড পরিবর্তন করা যাবে না।
            আপনার ইমেইলে <strong>Firebase</strong> থেকে যে ভেরিফিকেশন লিংক পাঠানো হয়েছে, সরাসরি সেই লিংকে ক্লিক করে আপনার নতুন পাসওয়ার্ড সেট করুন।
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <Link href="/forgot-password" className="block">
            <Button variant="primary" className="w-full text-xs">
              <Mail className="w-4 h-4 mr-1.5" />
              রিসেট লিংক পুনরায় পাঠান (Request Reset Email)
            </Button>
          </Link>

          <Link href="/login" className="block">
            <Button variant="outline" className="w-full text-xs">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              লগইন পেজে ফিরে যান (Return to Login)
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
