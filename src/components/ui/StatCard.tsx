import React from 'react';
import { Card } from './Card';
import { clsx } from 'clsx';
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
    <Card className="relative overflow-hidden border border-[#E2E8F0] bg-white">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#1E293B]">{value}</p>
        </div>
        {icon && (
          <div className="p-2.5 rounded-xl bg-[#DCFCE7] text-[#15803D]">
            {icon}
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-[#64748B] pt-3 border-t border-[#F1F5F9]">
        <span>{description || 'Live database verified'}</span>
        {verified && (
          <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
            <CheckCircle className="w-3.5 h-3.5" /> Verified
          </span>
        )}
      </div>
    </Card>
  );
}
