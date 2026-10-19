'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FileText, Download, ShieldCheck, BookOpen, Compass } from 'lucide-react';

export default function ResourcesPage() {
  const resources = [
    {
      title: 'SPN Youth Safeguarding Handbook 2026',
      category: 'Safeguarding',
      size: '1.8 MB PDF',
      desc: 'Complete guide on boundary standards, safe communication, mandatory reporting, and adult vetting.',
    },
    {
      title: 'Outdoor Expedition Risk Assessment Matrix',
      category: 'Campcraft',
      size: '420 KB PDF',
      desc: 'Standardized checklist for camp coordinators to assess weather, water safety, wildlife, and medical access.',
    },
    {
      title: 'Patrol System Logbook & Duty Roster',
      category: 'Leadership',
      size: '650 KB PDF',
      desc: 'Printable worksheets for patrol leaders to plan camp menus, manage equipment, and record duty rotations.',
    },
    {
      title: 'Wilderness Navigation & Knot Reference Card',
      category: 'Skills',
      size: '2.1 MB PDF',
      desc: 'Pocket-sized printable reference covering 16 essential scouting knots, lashings, and compass bearing formulas.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Field Documentation</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Resources & Downloads
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Access official field manuals, inspection checklists, patrol logbooks, and safeguarding standards
          designed for scout leaders, youth patrols, and parents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {resources.map((res, i) => (
          <Card key={i} hoverEffect className="p-6 flex flex-col justify-between space-y-4 bg-white border border-[#CBD5E1]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="info">{res.category}</Badge>
                <span className="text-xs font-mono text-[#64748B]">{res.size}</span>
              </div>
              <h3 className="text-lg font-bold text-[#1E293B]">{res.title}</h3>
              <p className="text-xs text-[#475569] leading-relaxed">{res.desc}</p>
            </div>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs"
                onClick={() => alert(`Downloading verified document: ${res.title}`)}
              >
                <Download className="w-3.5 h-3.5 mr-1 text-[#15803D]" />
                Download Document
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
