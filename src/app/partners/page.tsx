import React from 'react';
import Link from 'next/link';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ShieldCheck, Info, ExternalLink, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Partners & Affiliations',
  description: 'Organizational partners, civil society dialogues, and institutional transparency.',
};

async function getPartners() {
  try {
    const res = await pool.query(`SELECT * FROM partners ORDER BY id ASC`);
    return res.rows;
  } catch (err) {
    console.error('Error fetching partners:', err);
    return [];
  }
}

export default async function PartnersPage() {
  const partners = await getPartners();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Institutional Transparency</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Partners & Institutional Alliances
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          We believe in complete public transparency. Every organizational relationship, memorandum of understanding,
          or prospective collaboration is explicitly documented below.
        </p>
      </div>

      {/* Transparency Banner */}
      <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#64748B] space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
          <Info className="w-4 h-4 text-[#2563EB]" />
          Statement on National & International Affiliations
        </div>
        <p>
          Scout Protective Network is an independent scouting initiative. SPN does <strong>not claim official affiliation, charter, or sponsorship</strong> from
          Bangladesh Scouts or the World Organization of the Scout Movement (WOSM) without public, written authorization.
          Any prospective partnerships remain subject to bilateral review and governance approval.
        </p>
      </div>

      {/* Partners Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {partners.map((p: any) => (
          <Card key={p.id} className="p-6 flex flex-col justify-between space-y-6 bg-white border border-[#CBD5E1]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">{p.category}</span>
                <Badge
                  variant={
                    p.status === 'verified'
                      ? 'success'
                      : p.status === 'pending_dialogue'
                      ? 'warning'
                      : 'neutral'
                  }
                >
                  {p.status === 'verified'
                    ? 'Verified Partner'
                    : p.status === 'pending_dialogue'
                    ? 'Technical Dialogue'
                    : 'Prospective Slot'}
                </Badge>
              </div>
              <h3 className="text-xl font-bold text-[#1E293B]">{p.name}</h3>
              <p className="text-xs text-[#475569] leading-relaxed">{p.description}</p>
            </div>
            <div className="pt-3 border-t border-[#F1F5F9] text-xs text-[#64748B]">
              Status: <strong>{p.status?.replace('_', ' ').toUpperCase()}</strong>
            </div>
          </Card>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-[#DCFCE7]/30 border border-[#86EFAC] text-center space-y-4">
        <h3 className="text-2xl font-bold text-[#166534]">Interested in Institutional Collaboration?</h3>
        <p className="text-xs text-[#475569] max-w-xl mx-auto">
          We welcome inquiries from educational institutions, disaster management agencies, and environmental NGOs.
        </p>
        <Link href="/contact?topic=partnership">
          <Button variant="primary">Submit Partnership Inquiry</Button>
        </Link>
      </div>
    </div>
  );
}
