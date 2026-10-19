import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'danger';
  title?: string;
}

export function Alert({
  className,
  variant = 'info',
  title,
  children,
  ...props
}: AlertProps) {
  const icons = {
    info: <Info className="h-5 w-5 text-[#2563EB] shrink-0" />,
    success: <CheckCircle2 className="h-5 w-5 text-[#15803D] shrink-0" />,
    warning: <AlertTriangle className="h-5 w-5 text-[#D97706] shrink-0" />,
    danger: <AlertCircle className="h-5 w-5 text-[#DC2626] shrink-0" />,
  };

  const variants = {
    info: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]',
    success: 'bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D]',
    warning: 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]',
    danger: 'bg-[#FEF2F2] border-[#FECACA] text-[#7F1D1D]',
  };

  return (
    <div
      role="alert"
      className={twMerge(
        clsx('flex gap-3 p-4 rounded-xl border text-sm', variants[variant], className)
      )}
      {...props}
    >
      {icons[variant]}
      <div className="flex-1 space-y-1">
        {title && <h5 className="font-semibold leading-none tracking-tight">{title}</h5>}
        <div className="text-sm opacity-90 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
