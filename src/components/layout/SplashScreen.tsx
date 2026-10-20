'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Volume2, VolumeX, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';

export function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const [currentTimeFormatted, setCurrentTimeFormatted] = useState('0:00');
  const [videoFailed, setVideoFailed] = useState(false);
  const [showUnmuteHint, setShowUnmuteHint] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    // If splash screen was already viewed in this browser session and not forced, hide immediately
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const forceSplash = urlParams.get('splash') === 'true';
      const alreadySeen = sessionStorage.getItem('spn_splash_seen');

      if (alreadySeen && !forceSplash) {
        setIsVisible(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // Handle Escape or Space to skip intro
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        handleDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    // Safety fallback: 10s video + 3s buffer = 13 seconds max
    const safetyTimer = setTimeout(() => {
      handleDismiss();
    }, 13000);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(safetyTimer);
    };
  }, [isVisible]);

  const handleDismiss = () => {
    setIsFadingOut(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('spn_splash_seen', 'true');
    }
    setTimeout(() => {
      setIsVisible(false);
    }, 700);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration) {
      const cur = videoRef.current.currentTime;
      const dur = videoRef.current.duration;
      const progress = (cur / dur) * 100;
      setVideoProgress(progress);

      const mins = Math.floor(cur / 60);
      const secs = Math.floor(cur % 60);
      setCurrentTimeFormatted(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      const nextMuted = !videoRef.current.muted;
      videoRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
      setShowUnmuteHint(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div
      id="spn-splash-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Scout Protective Network"
      className={`fixed inset-0 z-[99999] bg-[#020D06] flex flex-col justify-between items-center px-4 py-4 sm:py-6 sm:px-8 select-none transition-all duration-700 ${
        isFadingOut ? 'opacity-0 scale-102 pointer-events-none blur-xs' : 'opacity-100 scale-100'
      }`}
      style={{ willChange: 'opacity, transform, filter' }}
    >
      {/* Background ambient lighting */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#15803D]/25 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#047857]/20 via-transparent to-transparent pointer-events-none" />

      {/* TOP HEADER: Branding & Skip Button */}
      <header className="w-full max-w-5xl flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-[#86EFAC]/50 shadow-md bg-white/10 backdrop-blur-md p-1 shrink-0 flex items-center justify-center">
            <Image
              src="/images/spn_logo.png"
              alt="SPN Logo"
              width={40}
              height={40}
              className="object-contain"
              priority
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-white font-extrabold text-xs sm:text-base tracking-tight leading-none">
                Scout Protective Network
              </h2>
              <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#15803D]/60 text-[#86EFAC] border border-[#86EFAC]/30">
                Official
              </span>
            </div>
            <p className="text-[10px] sm:text-xs text-[#86EFAC]/90 font-medium tracking-wide mt-0.5">
              Youth Safeguarding & Scouting Leadership
            </p>
          </div>
        </div>

        {/* Skip Button */}
        <button
          onClick={handleDismiss}
          className="flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white text-[11px] sm:text-xs font-bold border border-white/20 backdrop-blur-md transition-all cursor-pointer shadow-lg group"
          title="Skip to homepage"
        >
          <span>Skip</span>
          <span className="hidden sm:inline text-white/70 font-normal">Intro</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#86EFAC] group-hover:translate-x-1 transition-transform" />
        </button>
      </header>

      {/* CENTER STAGE: Mobile + Desktop Responsive Video Player */}
      <main className="w-full max-w-4xl my-auto flex flex-col items-center justify-center relative z-10 py-2 sm:py-4">
        <div className="relative w-full aspect-video rounded-2xl sm:rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(21,128,61,0.35)] border border-[#15803D]/60 bg-black flex items-center justify-center">
          {!videoFailed ? (
            <>
              <video
                ref={videoRef}
                src="/videos/splash.mp4"
                autoPlay
                muted={isMuted}
                playsInline
                preload="auto"
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleDismiss}
                onError={() => setVideoFailed(true)}
                className="w-full h-full object-contain sm:object-cover bg-black"
              />

              {/* Sound / Unmute Overlay Pill */}
              <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 hover:bg-black/90 active:scale-95 text-white text-xs border border-white/20 backdrop-blur-md transition-all cursor-pointer shadow-lg"
                  title={isMuted ? 'Click to play with sound' : 'Mute sound'}
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-4 h-4 text-amber-400" />
                      <span className="text-[11px] font-semibold text-white/90">
                        {showUnmuteHint ? 'শব্দ শুনুন (Unmute)' : 'Sound Off'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#86EFAC]" />
                      <span className="text-[11px] font-semibold text-[#86EFAC]">Sound On</span>
                    </>
                  )}
                </button>
              </div>

              {/* Time Indicator (Top Right of Player) */}
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white/80 font-mono text-[10px] sm:text-xs border border-white/10">
                  {currentTimeFormatted} / 0:10
                </span>
              </div>
            </>
          ) : (
            /* Fallback Animation if video file fails or codec unsupported */
            <div className="flex flex-col items-center justify-center p-6 sm:p-10 text-center space-y-4">
              <div className="relative">
                <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#15803D]/30 animate-ping absolute inset-0" />
                <div className="w-20 h-20 sm:w-28 sm:h-28 relative rounded-full border-2 border-[#86EFAC] p-3 bg-white/5 backdrop-blur-md flex items-center justify-center shadow-lg">
                  <Image
                    src="/images/spn_logo.png"
                    alt="SPN Crest"
                    width={80}
                    height={80}
                    className="object-contain"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-base sm:text-xl font-extrabold text-white">
                  Scout Protective Network
                </h3>
                <p className="text-xs text-[#86EFAC] font-medium max-w-sm mx-auto">
                  Protecting Scouts. Empowering Communities.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Video Progress Bar */}
        <div className="w-full mt-3 h-1.5 bg-white/15 rounded-full overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-[#15803D] via-[#22C55E] to-[#86EFAC] transition-all duration-150 rounded-full"
            style={{ width: `${videoProgress}%` }}
          />
        </div>
      </main>

      {/* FOOTER: Status Tag & Enter Platform Action */}
      <footer className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-white/70 z-10 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#86EFAC] animate-pulse" />
          <span className="text-[11px] sm:text-xs font-medium text-white/80">
            Scout Protective Network (SPN) • Official Portal
          </span>
        </div>

        <button
          onClick={handleDismiss}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#86EFAC] hover:text-white transition-colors cursor-pointer group"
        >
          <span>ওয়েবসাইটে প্রবেশ করুন (Enter Website)</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </footer>
    </div>
  );
}
