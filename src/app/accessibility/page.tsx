import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle2, Eye, ShieldCheck, Heart } from 'lucide-react';

export const metadata = {
  title: 'Accessibility Statement',
  description: 'Our commitment to digital accessibility conforming to WCAG 2.2 AA standards.',
};

export default function AccessibilityPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="space-y-4">
        <Badge variant="mint">Inclusion & Standards</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          Accessibility Statement
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          Scout Protective Network is committed to ensuring digital accessibility for all scouts, parents, and volunteers,
          including individuals with disabilities.
        </p>
      </div>

      <Card className="p-8 space-y-6 bg-white border border-[#CBD5E1] text-xs text-[#334155] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">1. Conformance Target</h2>
          <p>
            We target compliance with the <strong>Web Content Accessibility Guidelines (WCAG) 2.2 Level AA</strong>.
            These guidelines explain how to make web content more accessible for people with visual, hearing, cognitive,
            and motor impairments.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-[#1E293B]">2. Accessibility Measures Implemented</h2>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span><strong>Keyboard Navigation:</strong> All links, buttons, inputs, and modals are fully operable via standard keyboard tabs and keys.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span><strong>Visible Focus Indicators:</strong> High-contrast green focus rings are explicitly applied to all interactive elements.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span><strong>Skip-to-Content Link:</strong> A primary skip link is provided at the very top of each page for screen reader and keyboard efficiency.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span><strong>Color Contrast & Light Theme:</strong> Text colors (#334155 and #1E293B) meet or exceed the 4.5:1 contrast ratio against the pure white and warm backgrounds.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span><strong>Reduced Motion Support:</strong> The CSS system honors users’ system preference for reduced motion (`prefers-reduced-motion: reduce`).</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span><strong>Screen Reader Descriptions:</strong> Form inputs have descriptive programmatic labels, hints, and error alerts.</span>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#1E293B]">3. Feedback & Accommodation Requests</h2>
          <p>
            If you encounter any accessibility barriers on the SPN website or require materials in an alternative format,
            please reach out to our accessibility team at{' '}
            <a href="mailto:accessibility@spn.org" className="text-[#15803D] hover:underline font-medium">
              accessibility@spn.org
            </a>
            . We prioritize accessibility issues and aim to respond within 48 hours.
          </p>
        </section>
      </Card>
    </div>
  );
}
