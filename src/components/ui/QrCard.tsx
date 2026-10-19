'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ShieldCheck, Download, ExternalLink } from 'lucide-react';
import { Button } from './Button';
import { TiltCard } from './TiltCard';

interface QrCardProps {
  memberId: string;
  fullName: string;
  category: string;
  chapter: string;
  validUntil: string;
  verificationUrl?: string;
  isDownloadable?: boolean;
}

export function QrCard({
  memberId,
  fullName,
  category,
  chapter,
  validUntil,
  verificationUrl,
  isDownloadable = true,
}: QrCardProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const targetUrl = verificationUrl || `https://spn.org/membership/verify/${memberId}`;

  useEffect(() => {
    QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 1.5,
      color: {
        dark: '#15803D',
        light: '#FFFFFF',
      },
    })
      .then((url) => setDataUrl(url))
      .catch((err) => console.error('QR generation error:', err));
  }, [targetUrl]);

  return (
    <TiltCard
      id={`member-card-${memberId}`}
      maxTilt={12}
      scaleHover={1.02}
      glareEffect={true}
      className="max-w-md w-full bg-gradient-to-br from-white via-[#F8FAFC] to-[#DCFCE7]/30 border-2 border-[#15803D]/40 rounded-3xl p-6 shadow-xl relative overflow-hidden text-[#334155]"
    >
      {/* Decorative background ribbons */}
      <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#FACC15]/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-[#2563EB]/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#15803D] flex items-center justify-center text-white font-bold text-sm shadow">
            SPN
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#166534] tracking-tight">
              Scout Protective Network
            </h4>
            <p className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold">
              Official Digital Credential
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-full border border-[#86EFAC]">
          <ShieldCheck className="w-3.5 h-3.5" />
          Active
        </div>
      </div>

      {/* Member Details & QR */}
      <div className="mt-5 grid grid-cols-5 gap-4 items-center">
        <div className="col-span-3 space-y-3">
          <div>
            <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
              Scout Member
            </span>
            <p className="text-base font-bold text-[#1E293B] leading-snug">{fullName}</p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
              Member ID
            </span>
            <p className="font-mono text-xs font-bold text-[#2563EB] bg-[#DBEAFE]/50 px-2 py-0.5 rounded inline-block">
              {memberId}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[10px] text-[#64748B] block">Category</span>
              <span className="font-medium text-[#1E293B]">{category}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] block">Chapter</span>
              <span className="font-medium text-[#1E293B] truncate block">{chapter}</span>
            </div>
          </div>

          <div>
            <span className="text-[10px] text-[#64748B] block">Valid Until</span>
            <span className="text-xs font-semibold text-[#15803D]">{validUntil}</span>
          </div>
        </div>

        <div className="col-span-2 flex flex-col items-center justify-center bg-white p-2.5 rounded-2xl border border-[#CBD5E1] shadow-xs">
          {dataUrl ? (
            <img src={dataUrl} alt={`QR code for ${memberId}`} className="w-28 h-28 object-contain" />
          ) : (
            <div className="w-28 h-28 bg-[#F1F5F9] animate-pulse rounded-lg" />
          )}
          <span className="text-[9px] text-[#64748B] mt-1 font-mono">Scan to Verify</span>
        </div>
      </div>

      {/* Card Actions */}
      {isDownloadable && (
        <div className="mt-5 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
          <a
            href={`/membership/verify/${memberId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Public Verification Link
          </a>
          {dataUrl && (
            <a
              href={dataUrl}
              download={`SPN-Card-${memberId}.png`}
              className="inline-flex items-center gap-1 text-[#15803D] hover:underline font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              Save QR Pass
            </a>
          )}
        </div>
      )}
    </TiltCard>
  );
}
