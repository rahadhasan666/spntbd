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
  photoUrl?: string;
  email?: string;
  phone?: string;
  verificationUrl?: string;
  isDownloadable?: boolean;
}

export function QrCard({
  memberId,
  fullName,
  category,
  chapter,
  validUntil,
  photoUrl,
  email,
  phone,
  verificationUrl,
  isDownloadable = true,
}: QrCardProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const targetUrl =
    verificationUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/membership/verify/${memberId}`
      : `https://spn.org/membership/verify/${memberId}`);

  useEffect(() => {
    QRCode.toDataURL(targetUrl, {
      width: 260,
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
          VERIFIED ACTIVE
        </div>
      </div>

      {/* Member Photo & Basic Info Banner */}
      <div className="mt-4 flex items-center gap-3 bg-white/80 p-3 rounded-2xl border border-[#E2E8F0] shadow-2xs">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F1F5F9] border-2 border-[#15803D]/30 shrink-0">
          {photoUrl ? (
            <img src={photoUrl} alt={fullName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#15803D] font-bold text-xl bg-[#DCFCE7]/60">
              {fullName?.charAt(0) || 'S'}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider block">
            Registered Member
          </span>
          <p className="text-base font-bold text-[#1E293B] truncate leading-tight">{fullName}</p>
          {email && <p className="text-[11px] text-[#64748B] truncate mt-0.5">{email}</p>}
          {phone && <p className="text-[11px] text-[#15803D] font-medium truncate">{phone}</p>}
        </div>
      </div>

      {/* Member Details & QR */}
      <div className="mt-4 grid grid-cols-5 gap-3 items-center">
        <div className="col-span-3 space-y-2 text-xs">
          <div>
            <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-semibold">
              Unique Member ID
            </span>
            <p className="font-mono text-sm font-extrabold text-[#2563EB] bg-[#DBEAFE]/60 px-2.5 py-1 rounded-md inline-block border border-[#BFDBFE]">
              {memberId}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] text-[#64748B] block">Category</span>
              <span className="font-semibold text-[#1E293B] block truncate">{category}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#64748B] block">Chapter</span>
              <span className="font-semibold text-[#1E293B] block truncate">{chapter}</span>
            </div>
          </div>

          <div>
            <span className="text-[10px] text-[#64748B] block">Valid Until</span>
            <span className="text-xs font-bold text-[#15803D]">{validUntil}</span>
          </div>
        </div>

        <div className="col-span-2 flex flex-col items-center justify-center bg-white p-2.5 rounded-2xl border border-[#CBD5E1] shadow-xs">
          {dataUrl ? (
            <img src={dataUrl} alt={`QR code for ${memberId}`} className="w-28 h-28 object-contain" />
          ) : (
            <div className="w-28 h-28 bg-[#F1F5F9] animate-pulse rounded-lg" />
          )}
          <span className="text-[9px] text-[#15803D] font-bold mt-1 font-mono tracking-tight text-center">
            Scan to Verify
          </span>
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
