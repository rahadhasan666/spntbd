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
} from 'lucide-react';
import { Button } from '../ui/Button';

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const pathname = usePathname();

  // Close menus on route change
  useEffect(() => {
    setIsOpen(false);
    setActiveDropdown(null);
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

  const toggleDropdown = (name: string) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="w-12 h-12 relative rounded-full overflow-hidden border-2 border-[#15803D]/20 shadow-xs group-hover:scale-105 transition-transform">
              <Image
                src="/images/spn_logo.png"
                alt="Scout Protective Network Crest"
                width={48}
                height={48}
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="font-extrabold text-lg text-[#15803D] tracking-tight block leading-tight">
                Scout Protective Network
              </span>
              <span className="text-[11px] font-semibold text-[#64748B] tracking-wider uppercase block">
                Bangladesh & International
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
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

            {/* Membership Dropdown */}
            <div className="relative group">
              <button
                onClick={() => toggleDropdown('membership')}
                onMouseEnter={() => setActiveDropdown('membership')}
                className="flex items-center gap-1 px-3 py-2 rounded-lg hover:text-[#15803D] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Membership</span>
                <ChevronDown className="w-4 h-4 opacity-70 group-hover:rotate-180 transition-transform" />
              </button>
              {activeDropdown === 'membership' && (
                <div
                  onMouseLeave={() => setActiveDropdown(null)}
                  className="absolute left-0 mt-1 w-60 bg-white border border-[#E2E8F0] rounded-xl shadow-lg p-2 z-50"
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

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {sessionUser ? (
              <div className="flex items-center gap-2">
                <Link href={sessionUser.roles.includes('super_admin') || sessionUser.roles.includes('safeguarding_officer') ? '/admin' : '/dashboard'}>
                  <Button variant="mint" size="sm" className="gap-1.5">
                    <User className="w-4 h-4" />
                    <span>{sessionUser.full_name?.split(' ')[0] || 'Dashboard'}</span>
                  </Button>
                </Link>
                <button
                  onClick={async () => {
                    await fetch('/api/auth/logout', { method: 'POST' });
                    window.location.href = '/';
                  }}
                  className="p-2 text-[#64748B] hover:text-[#DC2626] rounded-lg hover:bg-[#FEF2F2] transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/membership/apply">
                  <Button variant="primary" size="sm">
                    Join SPN
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="lg:hidden flex items-center gap-2">
            <Link href="/safeguarding/report">
              <Button variant="danger" size="sm" className="px-2.5 py-1 text-xs">
                Report
              </Button>
            </Link>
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

      {/* Mobile Menu Drawer */}
      {isOpen && (
        <div className="lg:hidden bg-white border-b border-[#E2E8F0] px-4 pt-3 pb-6 space-y-3 max-h-[80vh] overflow-y-auto">
          <div className="space-y-1">
            <Link
              href="/"
              className="block px-3 py-2 text-base font-medium rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Home
            </Link>
            <div className="pt-2 pb-1 px-3 text-xs font-bold text-[#64748B] uppercase tracking-wider">
              About & Programs
            </div>
            <Link
              href="/about"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              About SPN
            </Link>
            <Link
              href="/about/mission"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Mission & Vision
            </Link>
            <Link
              href="/about/leadership"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Leadership
            </Link>
            <Link
              href="/about/governance"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Governance
            </Link>
            <Link
              href="/programs"
              className="block px-3 py-1.5 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/30 rounded-lg"
            >
              Programs Overview
            </Link>

            <div className="pt-2 pb-1 px-3 text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Membership & Network
            </div>
            <Link
              href="/membership"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Membership Categories
            </Link>
            <Link
              href="/membership/apply"
              className="block px-3 py-1.5 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/30 rounded-lg"
            >
              Apply for Membership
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
              href="/awards"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Awards & Badges
            </Link>

            <div className="pt-2 pb-1 px-3 text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Protection & Community
            </div>
            <Link
              href="/safeguarding"
              className="block px-3 py-1.5 text-sm font-semibold text-[#15803D] hover:bg-[#DCFCE7]/30 rounded-lg"
            >
              Safeguarding Center
            </Link>
            <Link
              href="/safeguarding/policies"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Child Protection Policies
            </Link>
            <Link
              href="/safeguarding/report"
              className="block px-3 py-2 text-sm font-bold text-[#DC2626] bg-[#FEF2F2] rounded-lg"
            >
              File Confidential Safeguarding Report
            </Link>
            <Link
              href="/volunteer"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Volunteer Opportunities
            </Link>
            <Link
              href="/news"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              News & Announcements
            </Link>
            <Link
              href="/resources"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Resources & Downloads
            </Link>
            <Link
              href="/contact"
              className="block px-3 py-1.5 text-sm rounded-lg text-[#334155] hover:bg-[#F8FAFC]"
            >
              Contact SPN
            </Link>
          </div>

          <div className="pt-4 border-t border-[#E2E8F0] flex flex-col gap-2">
            {sessionUser ? (
              <Link href={sessionUser.roles.includes('super_admin') ? '/admin' : '/dashboard'}>
                <Button variant="mint" className="w-full">
                  Go to Member Portal
                </Button>
              </Link>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login">
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/membership/apply">
                  <Button variant="primary" className="w-full">
                    Join SPN
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
