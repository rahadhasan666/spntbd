import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Calendar, User, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'News & Announcements',
  description: 'Official news updates, jamboree dispatches, and organizational announcements from Scout Protective Network.',
};

async function getArticles() {
  try {
    const res = await pool.query(
      `SELECT * FROM articles WHERE status = 'published' ORDER BY published_at DESC LIMIT 10`
    );
    return res.rows;
  } catch (err) {
    console.error('Error fetching articles:', err);
    return [];
  }
}

export default async function NewsPage() {
  const articles = await getArticles();

  const fallbackArticles = [
    {
      title: 'SPN Announces 2026 National Leadership Jamboree Dates',
      slug: 'national-jamboree-2026-announcement',
      category: 'Expedition',
      excerpt: 'Over 250 youth scouts from all eight divisions of Bangladesh will convene in Gazipur for 4 days of pioneering and leadership development.',
      author_name: 'Editorial Directorate',
      published_at: new Date().toISOString(),
    },
    {
      title: 'Mandatory Two-Deep Safeguarding Standard Implemented for All Chapter Meetings',
      slug: 'safeguarding-standard-update-2026',
      category: 'Policy',
      excerpt: 'All adult leaders must complete verified child protection refresher modules prior to leading outdoor expeditions.',
      author_name: 'Safeguarding Committee',
      published_at: new Date().toISOString(),
    },
    {
      title: 'Sundarbans Coastal Patrol Launches Mangrove Restoration Campaign',
      slug: 'sundarbans-mangrove-campaign',
      category: 'Conservation',
      excerpt: 'Khulna and Chittagong scouts pledge 5,000 native mangrove saplings to safeguard vulnerable tidal riverbanks against erosion.',
      author_name: 'Environmental Taskforce',
      published_at: new Date().toISOString(),
    },
  ];

  const displayList = articles.length > 0 ? articles : fallbackArticles;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Organizational Dispatches</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          News & Announcements
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Stay informed on upcoming expeditions, youth awards, policy updates, and community action stories
          across our chapters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {displayList.map((item: any, i: number) => (
          <Card key={i} hoverEffect className="p-6 flex flex-col justify-between space-y-4 bg-white border border-[#CBD5E1]">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="mint">{item.category}</Badge>
                <span className="text-xs text-[#64748B]">
                  {new Date(item.published_at).toLocaleDateString()}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#1E293B] leading-snug">{item.title}</h3>
              <p className="text-xs text-[#475569] leading-relaxed">{item.excerpt}</p>
            </div>
            <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
              <span>By {item.author_name}</span>
              <span className="text-[#15803D] font-medium flex items-center gap-1">
                Read Dispatch <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
