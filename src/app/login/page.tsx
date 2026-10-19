'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Lock, LogIn, KeyRound } from 'lucide-react';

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
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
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

  const autofill = (userEmail: string, userPass: string) => {
    setEmail(userEmail);
    setPassword(userPass);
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
            placeholder="member@spn.org"
          />

          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
          />

          <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
            <LogIn className="w-4 h-4 mr-2" />
            Sign In to Portal
          </Button>
        </form>

        <div className="text-center text-xs text-[#64748B]">
          Don't have an account yet?{' '}
          <Link href="/register" className="text-[#15803D] font-bold hover:underline">
            Register here
          </Link>
        </div>
      </Card>

      {/* Demo Test Accounts Helper */}
      <Card className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E293B]">
          <KeyRound className="w-3.5 h-3.5 text-[#15803D]" />
          Quick Test Accounts (Click to Autofill)
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => autofill('admin@spn.org', 'ScoutProtect2026!')}
            className="p-2 bg-white rounded-lg border border-[#CBD5E1] hover:border-[#15803D] text-left cursor-pointer"
          >
            <span className="font-bold text-[#1E293B] block">Super Admin</span>
            <span className="text-[10px] text-[#64748B] font-mono">admin@spn.org</span>
          </button>

          <button
            type="button"
            onClick={() => autofill('safeguarding@spn.org', 'ScoutProtect2026!')}
            className="p-2 bg-white rounded-lg border border-[#CBD5E1] hover:border-[#DC2626] text-left cursor-pointer"
          >
            <span className="font-bold text-[#DC2626] block">Safeguarding Lead</span>
            <span className="text-[10px] text-[#64748B] font-mono">safeguarding@spn.org</span>
          </button>

          <button
            type="button"
            onClick={() => autofill('leader@spn.org', 'ScoutProtect2026!')}
            className="p-2 bg-white rounded-lg border border-[#CBD5E1] hover:border-[#2563EB] text-left cursor-pointer"
          >
            <span className="font-bold text-[#2563EB] block">Scout Leader</span>
            <span className="text-[10px] text-[#64748B] font-mono">leader@spn.org</span>
          </button>

          <button
            type="button"
            onClick={() => autofill('member@spn.org', 'ScoutProtect2026!')}
            className="p-2 bg-white rounded-lg border border-[#CBD5E1] hover:border-[#15803D] text-left cursor-pointer"
          >
            <span className="font-bold text-[#15803D] block">Youth Member</span>
            <span className="text-[10px] text-[#64748B] font-mono">member@spn.org</span>
          </button>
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
