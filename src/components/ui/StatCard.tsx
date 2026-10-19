'use client';

import React from 'react';
import { TiltCard } from './TiltCard';
import { AnimatedCounter } from './AnimatedElements';
import { CheckCircle } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  verified?: boolean;
}

export function StatCard({ label, value, description, icon, verified = true }: StatCardProps) {
  return (
    <TiltCard
      maxTilt={10}
      scaleHover={1.03}
      className="relative overflow-hidden p-6 border border-[#CBD5E1] bg-white group cursor-default"
    >
      <div className="flex items-start justify-between">
        <div style={{ transform: 'translateZ(25px)' }}>
          <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#1E293B]">
            <AnimatedCounter target={value} />
          </p>
        </div>
        {icon && (
          <div
            style={{ transform: 'translateZ(30px)' }}
            className="p-3 rounded-2xl bg-[#DCFCE7] text-[#15803D] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-xs"
          >
            {icon}
          </div>
        )}
      </div>
      <div
        style={{ transform: 'translateZ(15px)' }}
        className="mt-4 flex items-center justify-between text-xs text-[#64748B] pt-3 border-t border-[#F1F5F9]"
      >
        <span>{description || 'Live database verified'}</span>
        {verified && (
          <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
            <CheckCircle className="w-3.5 h-3.5" /> Verified
          </span>
        )}
      </div>
    </TiltCard>
  );
}
