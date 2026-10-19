import React from 'react';
import pool from '@/lib/db';
import { MembershipApplyForm } from './MembershipApplyForm';
import { Badge } from '@/components/ui/Badge';

export const metadata = {
  title: 'Membership Application',
  description: 'Apply online for Scout Protective Network youth and adult leader membership.',
};

async function getApplicationOptions() {
  try {
    const catRes = await pool.query(
      `SELECT id, name, code, age_min, age_max, annual_dues_bdt, description
       FROM membership_categories ORDER BY age_min ASC`
    );
    const chRes = await pool.query(
      `SELECT id, name, code, region, meeting_hub_address
       FROM chapters WHERE status = 'active' ORDER BY name ASC`
    );

    return {
      categories: catRes.rows,
      chapters: chRes.rows,
    };
  } catch (err) {
    console.error('Error fetching application options:', err);
    return { categories: [], chapters: [] };
  }
}

export default async function MembershipApplyPage() {
  const { categories, chapters } = await getApplicationOptions();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3">
        <Badge variant="mint">Official Enrollment</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] tracking-tight">
          Scout Membership Application
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          Please complete all required fields below. In accordance with child protection standards, applications
          for scouts under 18 years of age require verified parental/guardian consent.
        </p>
      </div>

      <MembershipApplyForm categories={categories} chapters={chapters} />
    </div>
  );
}
