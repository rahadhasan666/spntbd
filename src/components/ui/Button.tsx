'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'yellow' | 'mint';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    'relative inline-flex items-center justify-center font-medium rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer overflow-hidden select-none';

  const variants = {
    primary:
      'bg-[#15803D] hover:bg-[#166534] text-white focus-visible:ring-[#15803D] shadow-sm hover:shadow-md shadow-[#15803D]/20',
    secondary:
      'bg-[#2563EB] hover:bg-[#1D4ED8] text-white focus-visible:ring-[#2563EB] shadow-sm hover:shadow-md shadow-[#2563EB]/20',
    outline:
      'border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F8FAFC] hover:border-[#94A3B8] focus-visible:ring-[#15803D]',
    ghost:
      'bg-transparent text-[#334155] hover:bg-[#F1F5F9] focus-visible:ring-[#15803D]',
    danger:
      'bg-[#DC2626] hover:bg-[#B91C1C] text-white focus-visible:ring-[#DC2626] shadow-sm',
    yellow:
      'bg-[#FACC15] hover:bg-[#EAB308] text-[#1E293B] font-bold focus-visible:ring-[#FACC15] shadow-sm',
    mint:
      'bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#166534] font-bold focus-visible:ring-[#15803D] border border-[#86EFAC]',
  };

  const sizes = {
    sm: 'text-xs px-3.5 py-1.5 gap-1.5',
    md: 'text-sm px-4.5 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5 font-semibold',
  };

  return (
    <motion.button
      whileHover={disabled || isLoading ? {} : { scale: 1.025, y: -1 }}
      whileTap={disabled || isLoading ? {} : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
      disabled={disabled || isLoading}
      {...(props as any)}
    >
      {/* Subtle shine sweep on hover */}
      <span className="pointer-events-none absolute -inset-full top-0 block -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-opacity duration-500 hover:opacity-100" />

      {isLoading ? (
        <>
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            />
          </svg>
          <span>Loading...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}
