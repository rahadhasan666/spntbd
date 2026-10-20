'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  ShieldAlert,
  UserCheck,
  Calendar,
  BookOpen,
  Award,
  Globe,
  Compass,
  Users,
  Lock,
  LogOut,
  User,
  MoreHorizontal,
  Star,
  MapPin,
  GraduationCap,
  TreePine,
  HeartHandshake,
  ShieldCheck,
  Newspaper,
  Layers,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Search,
} from 'lucide-react';
import { Button } from '../ui/Button';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSideDrawerOpen, setIsSideDrawerOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const pathname = usePathname();

  // Close menus on route change
  useEffect(() => {
    setIsOpen(false);
    setActiveDropdown(null);
    setIsSideDrawerOpen(false);
  }, [pathname]);

  // Check login state
  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setSessionUser(data.user);
        else setSessionUser(null);
      })
      .catch(() => setSessionUser(null));
  }, [pathname]);

  // Handle ESC key to close side drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSideDrawerOpen(false);
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleDropdown = (name: string) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Logo & Protected Brand Title (Never Squeezed) */}
            <Link href="/" className="flex items-center gap-3 group focus:outline-none shrink-0">
              <div className="w-12 h-12 relative rounded-full overflow-hidden border-2 border-[#15803D]/20 shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <Image
                  src="/images/spn_logo.png"
                  alt="Scout Protective Network Crest"
                  width={48}
                  height={48}
                  className="object-contain"
                  priority
                />
              </div>
              <div className="shrink-0 whitespace-nowrap">
                <span className="font-extrabold text-base sm:text-lg text-[#15803D] tracking-tight block leading-tight whitespace-nowrap">
                  Scout Protective Network
                </span>
                <span className="text-[10px] sm:text-[11px] font-semibold text-[#64748B] tracking-wider uppercase block whitespace-nowrap">
                  Bangladesh & International
                </span>
              </div>
            </Link>

            {/* Desktop Nav Items (Clean, uncluttered, representative inside Membership) */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-medium text-[#334155] whitespace-nowrap">
              <Link
                href="/"
                className={`px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap ${
                  pathname === '/' ? 'text-[#15803D] font-semibold bg-[#DCFCE7]/40' : ''
                }`}
              >
                Home
              </Link>

              {/* About Dropdown */}
              <div className="relative group">
                <button
                  onClick={() => toggleDropdown('about')}
                  onMouseEnter={() => setActiveDropdown('about')}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>About</span>
                  <ChevronDown className="w-4 h-4 opacity-70 group-hover:rotate-180 transition-transform" />
                </button>
                {activeDropdown === 'about' && (
                  <div
                    onMouseLeave={() => setActiveDropdown(null)}
                    className="absolute left-0 mt-1 w-56 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  >
                    <Link
                      href="/about"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      About SPN
                    </Link>
                    <Link
                      href="/about/mission"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Mission & Vision
                    </Link>
                    <Link
                      href="/about/leadership"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Leadership & Patrols
                    </Link>
                    <Link
                      href="/about/governance"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Governance & Structure
                    </Link>
                  </div>
                )}
              </div>

              {/* Programs Dropdown */}
              <div className="relative group">
                <button
                  onClick={() => toggleDropdown('programs')}
                  onMouseEnter={() => setActiveDropdown('programs')}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Programs</span>
                  <ChevronDown className="w-4 h-4 opacity-70 group-hover:rotate-180 transition-transform" />
                </button>
                {activeDropdown === 'programs' && (
                  <div
                    onMouseLeave={() => setActiveDropdown(null)}
                    className="absolute left-0 mt-1 w-64 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-2 z-50"
                  >
                    <Link
                      href="/programs"
                      className="block px-3 py-2 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/30 rounded-lg"
                    >
                      All Programs Overview
                    </Link>
                    <Link
                      href="/programs/youth-leadership"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Youth Leadership Summit
                    </Link>
                    <Link
                      href="/programs/community-service"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Community Service & Relief
                    </Link>
                    <Link
                      href="/programs/environmental-protection"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Environmental & Climate Action
                    </Link>
                    <Link
                      href="/programs/skills-training"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Outdoor Skills & Campcraft
                    </Link>
                  </div>
                )}
              </div>

              {/* Membership Dropdown (Houses Online Application, Verify, and Representatives) */}
              <div className="relative group">
                <button
                  onClick={() => toggleDropdown('membership')}
                  onMouseEnter={() => setActiveDropdown('membership')}
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap ${
                    pathname.startsWith('/membership') || pathname.startsWith('/representatives') || pathname.startsWith('/protinidhi')
                      ? 'text-[#15803D] font-semibold bg-[#DCFCE7]/40'
                      : ''
                  }`}
                >
                  <span>Membership</span>
                  <ChevronDown className="w-4 h-4 opacity-70 group-hover:rotate-180 transition-transform" />
                </button>
                {activeDropdown === 'membership' && (
                  <div
                    onMouseLeave={() => setActiveDropdown(null)}
                    className="absolute left-0 mt-1 w-64 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-2 z-50"
                  >
                    <Link
                      href="/membership"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Membership Categories
                    </Link>
                    <Link
                      href="/membership/apply"
                      className="block px-3 py-2 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/40 rounded-lg"
                    >
                      Online Application
                    </Link>
                    <Link
                      href="/membership/verify"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#2563EB]"
                    >
                      Public ID Verification
                    </Link>
                    <Link
                      href="/representatives"
                      className="block px-3 py-2 text-sm font-bold text-[#15803D] bg-[#DCFCE7]/50 hover:bg-[#DCFCE7] rounded-lg border border-[#86EFAC] mt-1"
                    >
                      ★ Representatives (প্রতিনিধি পরিষদ)
                    </Link>
                  </div>
                )}
              </div>

              <Link
                href="/chapters"
                className={`px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap ${
                  pathname.startsWith('/chapters') ? 'text-[#15803D] font-semibold bg-[#DCFCE7]/40' : ''
                }`}
              >
                Chapters
              </Link>

              <Link
                href="/events"
                className={`px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap ${
                  pathname.startsWith('/events') ? 'text-[#15803D] font-semibold bg-[#DCFCE7]/40' : ''
                }`}
              >
                Events
              </Link>

              <Link
                href="/training"
                className={`px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap ${
                  pathname.startsWith('/training') ? 'text-[#15803D] font-semibold bg-[#DCFCE7]/40' : ''
                }`}
              >
                Training
              </Link>

              {/* Safeguarding Dropdown */}
              <div className="relative group">
                <button
                  onClick={() => toggleDropdown('safeguarding')}
                  onMouseEnter={() => setActiveDropdown('safeguarding')}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-[#15803D] font-semibold hover:bg-[#DCFCE7]/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Safeguarding</span>
                  <ChevronDown className="w-4 h-4 opacity-70 group-hover:rotate-180 transition-transform" />
                </button>
                {activeDropdown === 'safeguarding' && (
                  <div
                    onMouseLeave={() => setActiveDropdown(null)}
                    className="absolute right-0 mt-1 w-64 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-2 z-50"
                  >
                    <Link
                      href="/safeguarding"
                      className="block px-3 py-2 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/30 rounded-lg"
                    >
                      Safeguarding Center
                    </Link>
                    <Link
                      href="/safeguarding/track"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#2563EB] font-medium"
                    >
                      Track Report Status (রিপোর্ট ট্র্যাকিং)
                    </Link>
                    <Link
                      href="/safeguarding/policies"
                      className="block px-3 py-2 text-sm rounded-lg hover:bg-[#F8FAFC] hover:text-[#15803D]"
                    >
                      Child Protection Policies
                    </Link>
                    <Link
                      href="/safeguarding/report"
                      className="block px-3 py-2 text-sm font-medium text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg mt-1"
                    >
                      Confidential Incident Report
                    </Link>
                  </div>
                )}
              </div>
            </nav>

            {/* Right Action Buttons + 3-Dot Drawer Trigger */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Authenticated / Guest Actions */}
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                {sessionUser ? (
                  <div className="flex items-center gap-2">
                    <Link
                      href={
                        sessionUser.roles.includes('super_admin') ||
                        sessionUser.roles.includes('safeguarding_officer')
                          ? '/admin'
                          : '/dashboard'
                      }
                    >
                      <Button variant="mint" size="sm" className="gap-1.5 text-xs">
                        <User className="w-3.5 h-3.5" />
                        <span>{sessionUser.full_name?.split(' ')[0] || 'Dashboard'}</span>
                      </Button>
                    </Link>
                    <button
                      onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' });
                        window.location.href = '/';
                      }}
                      className="p-2 text-[#64748B] hover:text-[#DC2626] rounded-lg hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                      title="Log out"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Link href="/login">
                      <Button variant="ghost" size="sm" className="text-xs">
                        Login
                      </Button>
                    </Link>
                    <Link href="/membership/apply">
                      <Button variant="primary" size="sm" className="text-xs shadow-xs">
                        Join SPN
                      </Button>
                    </Link>
                  </>
                )}
              </div>

              {/* 3-DOT MENU BUTTON: Opens Slide-in Drawer from the Right */}
              <button
                onClick={() => setIsSideDrawerOpen(true)}
                className="p-2 sm:p-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#15803D] hover:bg-[#DCFCE7]/30 text-[#1E293B] hover:text-[#15803D] transition-all cursor-pointer flex items-center justify-center shrink-0 group shadow-2xs"
                title="Open All Menus & Services Directory"
                aria-label="Open Full Navigation Drawer"
              >
                <MoreHorizontal className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </button>

              {/* Mobile hamburger button */}
              <div className="lg:hidden flex items-center">
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className="p-2 rounded-lg text-[#334155] hover:bg-[#F1F5F9] focus:outline-none"
                  aria-label="Toggle navigation menu"
                >
                  {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu (Under Header) */}
        {isOpen && (
          <div className="lg:hidden bg-white border-b border-[#E2E8F0] px-4 pt-3 pb-6 space-y-3 max-h-[80vh] overflow-y-auto">
            <div className="space-y-1">
              <Link
                href="/"
                className="block px-3 py-1.5 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC]"
              >
                Home
              </Link>
              <Link
                href="/about"
                className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
              >
                About SPN
              </Link>
              <Link
                href="/programs"
                className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
              >
                Programs Overview
              </Link>
              <Link
                href="/membership/apply"
                className="block px-3 py-1.5 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/30 rounded-lg"
              >
                Apply for Membership
              </Link>
              <Link
                href="/representatives"
                className="block px-3 py-1.5 text-sm font-bold text-[#15803D] bg-[#DCFCE7]/40 hover:bg-[#DCFCE7] rounded-lg"
              >
                ★ Representatives (প্রতিনিধি পরিষদ)
              </Link>
              <Link
                href="/membership/verify"
                className="block px-3 py-1.5 text-sm rounded-lg text-[#2563EB] hover:bg-[#EFF6FF]"
              >
                Verify Member Credential
              </Link>
              <Link
                href="/chapters"
                className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
              >
                Find Chapters
              </Link>
              <Link
                href="/events"
                className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
              >
                Events & Camps
              </Link>
              <Link
                href="/training"
                className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
              >
                Training Center
              </Link>
              <Link
                href="/safeguarding"
                className="block px-3 py-1.5 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/30 rounded-lg"
              >
                Safeguarding Center
              </Link>
            </div>

            <div className="pt-3 border-t border-[#F1F5F9] flex flex-col gap-2">
              <Link href="/safeguarding/report">
                <Button variant="danger" size="sm" className="w-full text-xs">
                  Confidential Incident Report
                </Button>
              </Link>
              {!sessionUser && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href="/login">
                    <Button variant="outline" size="sm" className="w-full text-xs">
                      Login
                    </Button>
                  </Link>
                  <Link href="/membership/apply">
                    <Button variant="primary" size="sm" className="w-full text-xs">
                      Join SPN
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 3-DOT SLIDE-IN RIGHT DRAWER: Ultra-smooth slide from right with all menus */}
      {/* ========================================================================= */}
      {isSideDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div
            onClick={() => setIsSideDrawerOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-300"
          />

          {/* Slide-in Panel from Right */}
          <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300 border-l border-[#CBD5E1]">
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between bg-gradient-to-r from-white via-[#F8FAFC] to-[#DCFCE7]/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 relative rounded-full overflow-hidden border border-[#15803D]/20 shadow-xs shrink-0">
                  <Image
                    src="/images/spn_logo.png"
                    alt="Scout Protective Network Logo"
                    width={40}
                    height={40}
                    className="object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-[#1E293B] leading-tight">
                    SPN Directory & Services
                  </h3>
                  <p className="text-[11px] text-[#15803D] font-bold">
                    Scout Protective Network
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsSideDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] hover:text-[#1E293B] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close menu drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body: All Menus Categorized with Icons */}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              {/* Category 1: Membership & Representatives */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                  Membership & Network
                </span>
                <div className="grid grid-cols-1 gap-1.5">
                  <Link
                    href="/representatives"
                    className="p-3 rounded-xl bg-gradient-to-r from-[#DCFCE7]/60 to-[#DBEAFE]/40 border border-[#86EFAC] hover:border-[#15803D] flex items-center justify-between group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#15803D] text-white flex items-center justify-center shadow-xs">
                        <Star className="w-4 h-4 fill-current" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-[#1E293B] group-hover:text-[#15803D]">
                          District Representatives (প্রতিনিধি পরিষদ)
                        </h4>
                        <p className="text-[10px] text-[#64748B]">
                          Verified district ambassadors & coordinators
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#15803D] group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    href="/membership/apply"
                    className="p-2.5 rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] flex items-center gap-3 transition-colors"
                  >
                    <UserCheck className="w-4 h-4 text-[#15803D]" />
                    <div>
                      <span className="font-semibold text-xs text-[#1E293B] block">Online Application & ID</span>
                      <span className="text-[10px] text-[#64748B]">Enroll and generate official digital card</span>
                    </div>
                  </Link>

                  <Link
                    href="/membership/verify"
                    className="p-2.5 rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] flex items-center gap-3 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                    <div>
                      <span className="font-semibold text-xs text-[#1E293B] block">Public Credential Verification</span>
                      <span className="text-[10px] text-[#64748B]">Verify membership ID authenticity</span>
                    </div>
                  </Link>

                  <Link
                    href="/chapters"
                    className="p-2.5 rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] flex items-center gap-3 transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-[#D97706]" />
                    <div>
                      <span className="font-semibold text-xs text-[#1E293B] block">Chapters & Meeting Hubs</span>
                      <span className="text-[10px] text-[#64748B]">Regional district meeting points</span>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Category 2: Programs & Events */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                  Programs & Field Activities
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/events"
                    className="p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] flex flex-col gap-1 transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-[#2563EB]" />
                    <span className="font-bold text-xs text-[#1E293B]">Events & Camps</span>
                    <span className="text-[10px] text-[#64748B]">Upcoming expeditions</span>
                  </Link>

                  <Link
                    href="/awards"
                    className="p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#FEF3C7] border border-[#E2E8F0] flex flex-col gap-1 transition-colors"
                  >
                    <Award className="w-4 h-4 text-[#D97706]" />
                    <span className="font-bold text-xs text-[#1E293B]">Badges & Awards</span>
                    <span className="text-[10px] text-[#64748B]">Rank progression</span>
                  </Link>

                  <Link
                    href="/training"
                    className="p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F0FDF4] border border-[#E2E8F0] flex flex-col gap-1 transition-colors"
                  >
                    <GraduationCap className="w-4 h-4 text-[#15803D]" />
                    <span className="font-bold text-xs text-[#1E293B]">Training Center</span>
                    <span className="text-[10px] text-[#64748B]">Skills & e-learning</span>
                  </Link>

                  <Link
                    href="/news"
                    className="p-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#FAF5FF] border border-[#E2E8F0] flex flex-col gap-1 transition-colors"
                  >
                    <Newspaper className="w-4 h-4 text-[#8B5CF6]" />
                    <span className="font-bold text-xs text-[#1E293B]">News & Dispatches</span>
                    <span className="text-[10px] text-[#64748B]">Field updates</span>
                  </Link>
                </div>
              </div>

              {/* Category 3: Safeguarding & Protection */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                  Safety & Safeguarding
                </span>
                <div className="space-y-1.5">
                  <Link
                    href="/safeguarding"
                    className="p-2.5 rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] flex items-center gap-3 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                    <div>
                      <span className="font-semibold text-xs text-[#1E293B] block">Safeguarding Standards</span>
                      <span className="text-[10px] text-[#64748B]">Child protection protocols</span>
                    </div>
                  </Link>

                  <Link
                    href="/safeguarding/track"
                    className="p-2.5 rounded-xl hover:bg-[#F8FAFC] border border-transparent hover:border-[#E2E8F0] flex items-center gap-3 transition-colors"
                  >
                    <Search className="w-4 h-4 text-[#2563EB]" />
                    <div>
                      <span className="font-semibold text-xs text-[#1E293B] block">Track Report Status (রিপোর্ট ট্র্যাকিং)</span>
                      <span className="text-[10px] text-[#64748B]">Check case review status with Tracking ID</span>
                    </div>
                  </Link>

                  <Link
                    href="/safeguarding/report"
                    className="p-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                      <div>
                        <span className="font-bold text-xs text-[#DC2626] block">Confidential Incident Report</span>
                        <span className="text-[10px] text-[#991B1B]">Direct to safeguarding officer</span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#DC2626]" />
                  </Link>
                </div>
              </div>

              {/* Category 4: About & Organization */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                  Organization
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs text-[#475569]">
                  <Link href="/about" className="hover:text-[#15803D] p-1">About SPN</Link>
                  <Link href="/about/mission" className="hover:text-[#15803D] p-1">Mission & Vision</Link>
                  <Link href="/about/leadership" className="hover:text-[#15803D] p-1">Leadership</Link>
                  <Link href="/about/governance" className="hover:text-[#15803D] p-1">Governance</Link>
                  <Link href="/partners" className="hover:text-[#15803D] p-1">Partners</Link>
                  <Link href="/donations" className="hover:text-[#15803D] p-1">Donations</Link>
                </div>
              </div>
            </div>

            {/* Drawer Footer: User Status & Portal Actions */}
            <div className="p-6 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
              {sessionUser ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748B]">Signed in as:</span>
                    <strong className="text-[#15803D]">{sessionUser.full_name}</strong>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={
                        sessionUser.roles.includes('super_admin') ||
                        sessionUser.roles.includes('safeguarding_officer')
                          ? '/admin'
                          : '/dashboard'
                      }
                      className="block"
                    >
                      <Button variant="primary" size="sm" className="w-full text-xs">
                        Open Portal
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' });
                        window.location.href = '/';
                      }}
                      className="w-full text-xs text-[#DC2626]"
                    >
                      Log Out
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" className="block">
                    <Button variant="outline" size="sm" className="w-full text-xs">
                      Login
                    </Button>
                  </Link>
                  <Link href="/membership/apply" className="block">
                    <Button variant="primary" size="sm" className="w-full text-xs">
                      Join SPN
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
