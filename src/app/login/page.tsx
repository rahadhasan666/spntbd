'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Lock, LogIn } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      // 1. Detect public IP if available
      let clientPublicIp = '';
      try {
        const ipRes = await fetch('https://api.ipify.org?format=json', { signal: AbortSignal.timeout(1200) });
        if (ipRes.ok) {
          const ipJson = await ipRes.json();
          clientPublicIp = ipJson.ip || '';
        }
      } catch (e) { }

      // 2. Authenticate with server API session
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, clientPublicIp }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // 2. Also authenticate client-side Firebase Auth
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (fbErr) {
        console.warn('Firebase client sign-in notice (server session is active):', fbErr);
      }

      const roles = data.user?.roles || [];
      if (roles.includes('super_admin') || roles.includes('safeguarding_officer') || roles.includes('chapter_coordinator')) {
        router.push('/admin');
      } else {
        router.push(redirectUrl);
      }
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication error.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-8 bg-white border border-[#CBD5E1] shadow-lg space-y-6">
        {errorMessage && (
          <Alert variant="danger" title="Login Failed">
            {errorMessage}
          </Alert>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-[#1E293B]">Password</label>
              <Link
                href="/forgot-password"
                className="text-xs text-[#2563EB] hover:text-[#1D4ED8] hover:underline font-semibold"
              >
                Forgot password? (Reset via Gmail)
              </Link>
            </div>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
            />
          </div>

          <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
            <LogIn className="w-4 h-4 mr-2" />
            Sign In to Portal
          </Button>
        </form>

        <div className="flex items-center justify-between text-xs text-[#64748B] pt-2 border-t border-[#F1F5F9]">
          <span>Don't have an account yet?</span>
          <Link href="/membership/apply" className="text-[#15803D] font-bold hover:underline">
            Join SPN & Get ID Card
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-[#1E293B]">Member Login</h1>
        <p className="text-xs text-[#64748B]">
          Access your digital scout pass, certificates, event tickets, and chapter tools.
        </p>
      </div>

      <Suspense fallback={<div className="p-8 text-center text-xs text-[#64748B]">Loading login form...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
