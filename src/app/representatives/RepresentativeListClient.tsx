'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SpnMember } from '@/lib/spnMembers';
import { BANGLADESH_LOCATIONS } from '@/lib/bangladeshLocations';
import {
  ShieldCheck,
  Search,
  MapPin,
  Phone,
  Mail,
  GraduationCap,
  Award,
  ExternalLink,
  Users,
  Building2,
  Home,
  CheckCircle2,
  X,
  Filter,
} from 'lucide-react';

interface Props {
  initialRepresentatives: SpnMember[];
}

export function RepresentativeListClient({ initialRepresentatives }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  const divisions = useMemo(() => Object.keys(BANGLADESH_LOCATIONS), []);

  const availableDistricts = useMemo(() => {
    if (selectedDivision === 'all') {
      const all: string[] = [];
      for (const div of Object.keys(BANGLADESH_LOCATIONS)) {
        all.push(...Object.keys(BANGLADESH_LOCATIONS[div]));
      }
      return Array.from(new Set(all)).sort();
    }
    return Object.keys(BANGLADESH_LOCATIONS[selectedDivision] || {});
  }, [selectedDivision]);

  // Handle Division change
  const handleDivisionChange = (div: string) => {
    setSelectedDivision(div);
    setSelectedDistrict('all');
  };

  // Filtered representatives
  const filteredRepresentatives = useMemo(() => {
    return initialRepresentatives.filter((rep) => {
      // 1. Division filter
      if (selectedDivision !== 'all') {
        if (!rep.division || rep.division.toLowerCase() !== selectedDivision.toLowerCase()) {
          return false;
        }
      }

      // 2. District filter
      if (selectedDistrict !== 'all') {
        if (!rep.district || rep.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
          return false;
        }
      }

      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = rep.fullName && rep.fullName.toLowerCase().includes(q);
        const matchesPhone = rep.phone && rep.phone.toLowerCase().includes(q);
        const matchesEmail = rep.email && rep.email.toLowerCase().includes(q);
        const matchesDistrict = rep.district && rep.district.toLowerCase().includes(q);
        const matchesDivision = rep.division && rep.division.toLowerCase().includes(q);
        const matchesBsId = rep.bsId && rep.bsId.toLowerCase().includes(q);
        const matchesUnit = rep.scoutUnit && rep.scoutUnit.toLowerCase().includes(q);
        const matchesAddress = rep.address && rep.address.toLowerCase().includes(q);

        if (
          !matchesName &&
          !matchesPhone &&
          !matchesEmail &&
          !matchesDistrict &&
          !matchesDivision &&
          !matchesBsId &&
          !matchesUnit &&
          !matchesAddress
        ) {
          return false;
        }
      }

      return true;
    });
  }, [initialRepresentatives, selectedDivision, selectedDistrict, searchQuery]);

  const uniqueDistrictsCovered = useMemo(() => {
    const districts = new Set(
      initialRepresentatives.map((r) => r.district).filter(Boolean)
    );
    return districts.size;
  }, [initialRepresentatives]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedDivision('all');
    setSelectedDistrict('all');
  };

  return (
    <div className="space-y-10">
      {/* Metric Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="p-6 bg-gradient-to-br from-white to-[#F0FDF4] border border-[#BBF7D0] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D] text-white flex items-center justify-center shadow-xs">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-black text-[#1E293B]">
              {initialRepresentatives.length}
            </span>
            <span className="block text-xs font-semibold text-[#15803D]">
              Verified Representatives (প্রতিনিধি)
            </span>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-white to-[#EFF6FF] border border-[#BFDBFE] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-black text-[#1E293B]">
              {uniqueDistrictsCovered} / 64
            </span>
            <span className="block text-xs font-semibold text-[#2563EB]">
              Districts Active in Bangladesh
            </span>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-white to-[#FAF5FF] border border-[#E9D5FF] shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6] text-white flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-black text-[#1E293B]">100% Vetted</span>
            <span className="block text-xs font-semibold text-[#8B5CF6]">
              Safeguarding & Identity Verified
            </span>
          </div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-6 bg-white border border-[#CBD5E1] shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap border-b border-[#F1F5F9] pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
            <Filter className="w-4 h-4 text-[#15803D]" />
            Search & District Filtering (জেলা অনুযায়ী প্রতিনিধি ফিল্টার)
          </div>

          {(selectedDivision !== 'all' || selectedDistrict !== 'all' || searchQuery) && (
            <button
              onClick={resetFilters}
              className="text-xs text-[#DC2626] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Reset All Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search Input */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Name, Phone, Email, BS ID, Unit, or Address..."
              className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>

          {/* Division Filter Dropdown */}
          <div className="md:col-span-3">
            <select
              value={selectedDivision}
              onChange={(e) => handleDivisionChange(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              <option value="all">All Divisions (সকল বিভাগ)</option>
              {divisions.map((div) => (
                <option key={div} value={div}>
                  {div} Division
                </option>
              ))}
            </select>
          </div>

          {/* District Filter Dropdown */}
          <div className="md:col-span-3">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full text-xs p-2.5 rounded-xl border border-[#CBD5E1] bg-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              <option value="all">All Districts (সকল জেলা)</option>
              {availableDistricts.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Summary */}
        <div className="text-xs text-[#64748B] flex items-center justify-between pt-1">
          <span>
            Showing <strong>{filteredRepresentatives.length}</strong> representative{filteredRepresentatives.length !== 1 ? 's' : ''}
            {selectedDistrict !== 'all' && ` in ${selectedDistrict} District`}
            {selectedDivision !== 'all' && ` (${selectedDivision} Division)`}
          </span>
          {initialRepresentatives.length > 0 && (
            <span className="text-[#15803D] font-medium">
              Directory updated live via SPN Central Admin
            </span>
          )}
        </div>
      </Card>

      {/* Representatives Cards Grid */}
      {filteredRepresentatives.length === 0 ? (
        <Card className="p-12 text-center bg-white border border-[#CBD5E1] space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#1E293B]">No Representatives Found</h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              No official SPN representatives match your selected criteria. Try adjusting your district or search query, or contact administration to represent your district.
            </p>
          </div>
          {(selectedDivision !== 'all' || selectedDistrict !== 'all' || searchQuery) && (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset Filters
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRepresentatives.map((rep) => (
            <Card
              key={rep.memberId}
              className="bg-white border border-[#CBD5E1] hover:border-[#15803D] hover:shadow-lg transition-all rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              {/* Card Top: Photo & Verified Badge */}
              <div>
                <div className="p-6 bg-gradient-to-br from-[#F8FAFC] to-[#DCFCE7]/20 border-b border-[#F1F5F9] flex items-start gap-4">
                  <div className="relative shrink-0">
                    <div className="w-18 h-18 rounded-2xl overflow-hidden border-2 border-[#15803D] bg-white shadow-xs">
                      {rep.photoUrl ? (
                        <Image
                          src={rep.photoUrl}
                          alt={rep.fullName}
                          width={72}
                          height={72}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#DCFCE7] text-[#15803D] font-black text-xl">
                          {rep.fullName.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#15803D] text-white flex items-center justify-center shadow-xs border-2 border-white">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div className="space-y-1 flex-1 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-full border border-[#86EFAC]">
                      ★ SPN Representative
                    </span>
                    <h3 className="font-extrabold text-base text-[#1E293B] truncate" title={rep.fullName}>
                      {rep.fullName}
                    </h3>
                    <p className="text-xs font-semibold text-[#2563EB] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      {rep.district}, {rep.division}
                    </p>
                  </div>
                </div>

                {/* Card Details: BS ID, Unit, Education, Address, Contact */}
                <div className="p-6 space-y-3.5 text-xs text-[#334155]">
                  {/* BS ID / Scout ID */}
                  <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
                    <span className="text-[#64748B] flex items-center gap-1.5 font-medium">
                      <Award className="w-3.5 h-3.5 text-[#2563EB]" /> BS ID / Scout ID:
                    </span>
                    <span className="font-mono font-bold text-[#1E293B] bg-[#F1F5F9] px-2 py-0.5 rounded">
                      {rep.bsId || rep.memberId}
                    </span>
                  </div>

                  {/* Scout Unit */}
                  {rep.scoutUnit && (
                    <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#F1F5F9]">
                      <span className="text-[#64748B] flex items-center gap-1.5 font-medium shrink-0">
                        <Users className="w-3.5 h-3.5 text-[#15803D]" /> Scout Unit:
                      </span>
                      <span className="font-semibold text-[#1E293B] text-right truncate" title={rep.scoutUnit}>
                        {rep.scoutUnit}
                      </span>
                    </div>
                  )}

                  {/* Education Level */}
                  {rep.educationLevel && (
                    <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#F1F5F9]">
                      <span className="text-[#64748B] flex items-center gap-1.5 font-medium shrink-0">
                        <GraduationCap className="w-3.5 h-3.5 text-[#8B5CF6]" /> Education:
                      </span>
                      <span className="font-semibold text-[#1E293B] text-right truncate" title={rep.educationLevel}>
                        {rep.educationLevel}
                      </span>
                    </div>
                  )}

                  {/* Phone */}
                  <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
                    <span className="text-[#64748B] flex items-center gap-1.5 font-medium">
                      <Phone className="w-3.5 h-3.5 text-[#15803D]" /> Phone:
                    </span>
                    <a
                      href={`tel:${rep.phone}`}
                      className="font-bold text-[#15803D] hover:underline"
                    >
                      {rep.phone}
                    </a>
                  </div>

                  {/* Email */}
                  <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
                    <span className="text-[#64748B] flex items-center gap-1.5 font-medium">
                      <Mail className="w-3.5 h-3.5 text-[#2563EB]" /> Email:
                    </span>
                    <a
                      href={`mailto:${rep.email}`}
                      className="font-semibold text-[#2563EB] hover:underline truncate max-w-[180px]"
                      title={rep.email}
                    >
                      {rep.email}
                    </a>
                  </div>

                  {/* Physical Address */}
                  {rep.address && (
                    <div className="pt-1">
                      <span className="text-[#64748B] flex items-center gap-1.5 font-medium mb-1">
                        <Home className="w-3.5 h-3.5 text-[#D97706]" /> Public Address:
                      </span>
                      <p className="bg-[#F8FAFC] p-2.5 rounded-xl border border-[#E2E8F0] text-[11px] text-[#475569] leading-relaxed">
                        {rep.address}
                        {rep.upazila ? `, ${rep.upazila}` : ''}, {rep.district}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer: View Verified Credential */}
              <div className="p-4 bg-[#F8FAFC] border-t border-[#F1F5F9]">
                <Link
                  href={`/membership/verify/${rep.memberId}`}
                  target="_blank"
                  className="block"
                >
                  <Button variant="outline" size="sm" className="w-full text-xs font-semibold">
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5 text-[#15803D]" />
                    Verify Official Credential ({rep.memberId})
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
