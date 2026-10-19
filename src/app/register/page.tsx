'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { UserPlus, ShieldCheck, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [roleInterest, setRoleInterest] = useState('youth_member');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          password,
          phone,
          city,
          roleInterest,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || 'Error creating account.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-8">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
          <UserPlus className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-[#1E293B]">Create SPN Account</h1>
        <p className="text-xs text-[#64748B]">
          Join our scouting community to access training, events, and membership passes.
        </p>
      </div>

      <Card className="p-8 bg-white border border-[#CBD5E1] shadow-lg space-y-6">
        {errorMessage && (
          <Alert variant="danger" title="Registration Alert">
            {errorMessage}
          </Alert>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <Input
            label="Full Legal Name"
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
            placeholder="scout@example.com"
          />

          <Input
            label="Create Secure Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />

          <Input
            label="Phone Number"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1711 000000"
          />

          <Input
            label="City / District"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Dhaka, Chittagong, Sylhet"
          />

          <Select
            label="Primary Role Interest"
            value={roleInterest}
            onChange={(e) => setRoleInterest(e.target.value)}
            options={[
              { value: 'youth_member', label: 'Youth / Rover Scout Member (Ages 6–25)' },
              { value: 'guardian', label: 'Parent or Legal Guardian' },
              { value: 'volunteer', label: 'Adult Volunteer / Service Helper (Ages 25+)' },
              { value: 'scout_leader', label: 'Experienced Scout Leader / Instructor' },
            ]}
          />

          <Button type="submit" variant="primary" size="lg" className="w-full" isLoading={isLoading}>
            Create Account & Continue <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </form>

        <div className="text-center text-xs text-[#64748B]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#15803D] font-bold hover:underline">
            Log in here
          </Link>
        </div>
      </Card>
    </div>
  );
}
