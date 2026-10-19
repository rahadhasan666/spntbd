import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ContactForm } from './ContactForm';
import { MapPin, Mail, Phone, ShieldAlert, Clock } from 'lucide-react';

export const metadata = {
  title: 'Contact SPN',
  description: 'Official contact channels for Scout Protective Network headquarters and regional offices.',
};

export default function ContactPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Direct Inquiries</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Contact Scout Protective Network
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          We welcome inquiries regarding scout membership, regional chapter charters, school partnerships,
          and public relations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Contact Info */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 space-y-4 bg-white border border-[#CBD5E1]">
            <h3 className="font-bold text-lg text-[#1E293B]">Secretariat Headquarters</h3>
            <div className="space-y-3 text-xs text-[#334155]">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <span>
                  <strong>Dhaka Central Office:</strong> Dhanmondi Youth & Sports Complex, Road 8, Dhanmondi, Dhaka 1205, Bangladesh
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>
                  <strong>General Inquiries:</strong>{' '}
                  <a href="mailto:info@spn.org" className="hover:underline text-[#2563EB]">
                    info@spn.org
                  </a>
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#64748B] shrink-0" />
                <span>
                  <strong>Office Hours:</strong> Sunday – Thursday, 9:00 AM – 5:00 PM BST
                </span>
              </p>
            </div>
          </Card>

          {/* Urgent Safeguarding Notice */}
          <Card className="p-6 bg-[#FEF2F2] border border-[#FECACA] space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#DC2626] uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
              Safeguarding & Whistleblowing
            </div>
            <p className="text-xs text-[#7F1D1D] leading-relaxed">
              Do not use this general contact form for child protection allegations. Instead, use our strictly isolated
              and confidential reporting portal.
            </p>
            <Link href="/safeguarding/report" className="block pt-1">
              <span className="text-xs font-bold text-[#DC2626] hover:underline flex items-center gap-1">
                Open Confidential Safeguarding Portal →
              </span>
            </Link>
          </Card>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
