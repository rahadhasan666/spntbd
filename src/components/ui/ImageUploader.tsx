'use client';

import React, { useState, useRef } from 'react';
import { uploadImage } from '@/lib/imageHost';
import { Button } from './Button';
import { UploadCloud, Image as ImageIcon, X, Loader2, CheckCircle2 } from 'lucide-react';

interface ImageUploaderProps {
  label?: string;
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
  className?: string;
}

export function ImageUploader({
  label = 'Upload Image',
  value,
  onChange,
  folder = 'uploads',
  className = '',
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image file must be under 5MB.');
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const hostedUrl = await uploadImage(file, folder);
      onChange(hostedUrl);
    } catch (err: any) {
      setError(err.message || 'Image upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    onChange('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label className="block text-xs font-bold text-[#1E293B]">{label}</label>}

      {value ? (
        <div className="relative group rounded-2xl overflow-hidden border-2 border-[#15803D]/30 max-w-xs bg-white shadow-xs">
          <img
            src={value}
            alt="Uploaded preview"
            className="w-full h-44 object-cover"
          />
          <div className="absolute top-2 right-2 flex gap-1">
            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 bg-red-600/90 text-white rounded-full hover:bg-red-700 transition shadow"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-2 bg-[#DCFCE7]/60 text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Hosted & Ready</span>
          </div>
        </div>
      ) : (
        <div>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#CBD5E1] hover:border-[#15803D] bg-[#F8FAFC] hover:bg-[#DCFCE7]/10 rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 group"
          >
            {isUploading ? (
              <div className="flex flex-col items-center gap-2 py-4">
                <Loader2 className="w-8 h-8 text-[#15803D] animate-spin" />
                <span className="text-xs text-[#15803D] font-semibold">Uploading to cloud hosting...</span>
              </div>
            ) : (
              <>
                <div className="p-3 bg-white rounded-2xl shadow-xs border border-[#E2E8F0] group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-6 h-6 text-[#15803D]" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1E293B]">
                    Click or drag image to upload
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    Free instant cloud hosting (JPG, PNG, WebP up to 5MB)
                  </p>
                </div>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </div>
      )}

      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    </div>
  );
}
