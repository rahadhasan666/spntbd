'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldAlert,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  ExternalLink,
  Heart,
  Globe,
} from 'lucide-react';
import { Button } from '../ui/Button';

export function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) {
      alert('Please check the consent box to subscribe.');
      return;
    }
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, consentAgreed: true }),
      });
      if (res.ok) {
        setSubscriptionStatus('Thank you for subscribing to verified SPN updates!');
        setNewsletterEmail('');
      } else {
        setSubscriptionStatus('Subscription could not be completed. Please try again.');
      }
    } catch {
      setSubscriptionStatus('Network error. Please try again later.');
    }
  };

  return (
    <footer className="bg-white border-t border-[#E2E8F0] pt-16 pb-12 text-[#334155]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Disclaimer Banner */}
        <div className="mb-12 p-6 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs space-y-3 leading-relaxed">
          <div className="flex items-center gap-2 text-[#15803D] font-bold text-sm">
            <ShieldAlert className="w-4 h-4 shrink-0 text-[#15803D]" />
            Official Transparency & Non-Affiliation Declaration
          </div>
          <p>
            <strong>Scout Protective Network (SPN)</strong> is an independent non-governmental youth development
            and scouting organization operating in Bangladesh with international outreach. SPN does{' '}
            <strong className="text-[#1E293B]">not imply official endorsement, charter, or affiliation</strong> with
            Bangladesh Scouts or the World Organization of the Scout Movement (WOSM) without formal documented
            authorization. All organizational programs operate under ethical scouting traditions and lawful youth
            welfare standards.
          </p>
          <p className="text-[#64748B]">
            <strong>Emergency Alert:</strong> This website is not an emergency dispatcher. In case of immediate physical
            danger, abuse, or urgent medical crisis, immediately dial{' '}
            <strong className="text-[#DC2626]">999</strong> (Bangladesh National Emergency Services) or{' '}
            <strong className="text-[#2563EB]">1098</strong> (National Child Helpline Bangladesh).
          </p>
        </div>

        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 relative rounded-full overflow-hidden border border-[#15803D]/20 shadow-xs">
                <Image
                  src="/images/spn_logo.png"
                  alt="SPN Crest"
                  width={48}
                  height={48}
                  className="object-contain"
                />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-[#15803D] leading-tight">
                  Scout Protective Network
                </h3>
                <p className="text-xs text-[#64748B]">Empowering Scouts. Protecting Every Journey.</p>
              </div>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              Fostering inclusive character development, outdoor campcraft, disaster readiness, environmental
              stewardship, and youth safety across Bangladesh and international chapters.
            </p>
            <div className="space-y-1.5 text-xs text-[#64748B]">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                Dhaka Secretariat: Dhanmondi Youth Complex, Dhaka 1205
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                Official Inquiries: <a href="mailto:info@spn.org" className="hover:underline">info@spn.org</a>
              </p>
              <p className="flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-[#DC2626]" />
                Safeguarding Office: <a href="mailto:safeguarding@spn.org" className="hover:underline text-[#DC2626] font-medium">safeguarding@spn.org</a>
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#1E293B] uppercase tracking-wider">Organization</h4>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li><Link href="/about" className="hover:text-[#15803D]">About SPN</Link></li>
              <li><Link href="/about/mission" className="hover:text-[#15803D]">Mission & Vision</Link></li>
              <li><Link href="/about/leadership" className="hover:text-[#15803D]">Leadership & Patrols</Link></li>
              <li><Link href="/about/governance" className="hover:text-[#15803D]">Governance</Link></li>
              <li><Link href="/chapters" className="hover:text-[#15803D]">Chapters Directory</Link></li>
              <li><Link href="/partners" className="hover:text-[#15803D]">Partners & Alliances</Link></li>
              <li><Link href="/donations" className="hover:text-[#15803D]">Donations & Support</Link></li>
            </ul>
          </div>

          {/* Programs & Membership */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#1E293B] uppercase tracking-wider">Programs & Safety</h4>
            <ul className="space-y-2 text-sm text-[#475569]">
              <li><Link href="/programs" className="hover:text-[#15803D]">All Programs</Link></li>
              <li><Link href="/membership" className="hover:text-[#15803D]">Membership Categories</Link></li>
              <li><Link href="/membership/apply" className="hover:text-[#15803D] font-medium text-[#15803D]">Apply Online</Link></li>
              <li><Link href="/membership/verify" className="hover:text-[#2563EB] font-medium text-[#2563EB]">Verify Membership ID</Link></li>
              <li><Link href="/representatives" className="hover:text-[#15803D] font-semibold text-[#15803D]">Representatives (প্রতিনিধি)</Link></li>
              <li><Link href="/events" className="hover:text-[#15803D]">Events & Camps</Link></li>
              <li><Link href="/training" className="hover:text-[#15803D]">Training Center</Link></li>
              <li><Link href="/awards" className="hover:text-[#15803D]">Badges & Awards</Link></li>
              <li><Link href="/safeguarding" className="hover:text-[#15803D] font-semibold text-[#15803D]">Safeguarding Center</Link></li>
              <li><Link href="/safeguarding/report" className="text-[#DC2626] hover:underline font-semibold">Report an Incident</Link></li>
            </ul>
          </div>

          {/* Newsletter & Legal */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-[#1E293B] uppercase tracking-wider">Newsletter & News</h4>
            <p className="text-xs text-[#64748B]">
              Subscribe for verified announcements, jamborees, and youth safety bulletins.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="w-full px-3 py-2 text-xs rounded-lg border border-[#CBD5E1] bg-white text-[#1E293B] focus:outline-none focus:border-[#15803D]"
              />
              <div className="flex items-start gap-2">
                <input
                  type="checkbox"
                  id="consentCheckbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 rounded border-[#CBD5E1] text-[#15803D] focus:ring-[#15803D]"
                />
                <label htmlFor="consentCheckbox" className="text-[11px] text-[#64748B] leading-tight cursor-pointer">
                  I consent to receive organizational updates in accordance with the Privacy Policy.
                </label>
              </div>
              <Button type="submit" variant="primary" size="sm" className="w-full text-xs">
                Subscribe
              </Button>
              {subscriptionStatus && (
                <p className="text-[11px] font-medium text-[#15803D]">{subscriptionStatus}</p>
              )}
            </form>

            <div className="pt-2">
              <h5 className="text-[11px] font-bold text-[#1E293B] uppercase tracking-wider mb-2">Legal & Ethics</h5>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#64748B]">
                <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
                <span>•</span>
                <Link href="/terms" className="hover:underline">Terms of Use</Link>
                <span>•</span>
                <Link href="/accessibility" className="hover:underline">Accessibility</Link>
                <span>•</span>
                <Link href="/faq" className="hover:underline">FAQ</Link>
                <span>•</span>
                <Link href="/contact" className="hover:underline">Contact</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] gap-4">
          <p>© 2026 Scout Protective Network (SPN). All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <span>Built with precision for youth empowerment and protection. Light theme only.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
