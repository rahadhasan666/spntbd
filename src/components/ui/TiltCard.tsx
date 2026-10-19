'use client';

import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTilt?: number;
  scaleHover?: number;
  glareEffect?: boolean;
}

export function TiltCard({
  children,
  className,
  maxTilt = 12,
  scaleHover = 1.02,
  glareEffect = true,
  ...props
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth gravity-based spring physics
  const mouseXSpring = useSpring(x, { stiffness: 260, damping: 20, mass: 0.5 });
  const mouseYSpring = useSpring(y, { stiffness: 260, damping: 20, mass: 0.5 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], [maxTilt, -maxTilt]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const glareOpacity = useTransform(mouseYSpring, [-0.5, 0.5], [0.15, 0.35]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;

    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      animate={{
        scale: isHovered ? scaleHover : 1,
      }}
      transition={{ duration: 0.2 }}
      className={twMerge(
        clsx(
          'relative rounded-2xl bg-white border border-[#E2E8F0] shadow-xs transition-shadow duration-300',
          isHovered && 'shadow-xl border-[#CBD5E1]',
          className
        )
      )}
      {...(props as any)}
    >
      {/* Dynamic 3D Glare Reflection */}
      {glareEffect && isHovered && (
        <motion.div
          style={{ opacity: glareOpacity }}
          className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-tr from-white/0 via-[#DCFCE7]/20 to-[#2563EB]/15 z-20"
        />
      )}

      {/* Card Content with 3D depth */}
      <div style={{ transform: 'translateZ(20px)' }} className="relative z-10 h-full">
        {children}
      </div>
    </motion.div>
  );
}
