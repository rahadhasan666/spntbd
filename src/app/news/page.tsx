import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import pool from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Calendar, User, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'News & Announcements',
  description: 'Official news updates, jamboree dispatches, and organizational announcements from Scout Protective Network.',
};

async function getArticles() {
  const itemsMap = new Map<string, any>();

  // 1. Fetch from spn_admin_content
  try {
    const adminRes = await pool.query(
      `SELECT id, title, data, created_at FROM spn_admin_content WHERE content_type = 'news' ORDER BY created_at DESC`
    );
    for (const row of adminRes.rows) {
      itemsMap.set(row.id, {
        id: row.id,
        title: row.title || row.data?.title,
        category: row.data?.category || 'Announcements',
        excerpt: row.data?.summary || row.data?.excerpt || '',
        content: row.data?.content || '',
        author_name: row.data?.author || 'SPN Editorial Directorate',
        cover_image_url: row.data?.imageUrl || row.data?.cover_image_url,
        published_at: row.created_at || new Date().toISOString(),
      });
    }
  } catch (err) {
    console.warn('Error fetching news from spn_admin_content:', err);
  }

  // 2. Fetch from articles table
  try {
    const artRes = await pool.query(
      `SELECT id, title, category, excerpt, content, author_name, cover_image_url, published_at FROM articles WHERE status = 'published' ORDER BY published_at DESC LIMIT 20`
    );
    for (const art of artRes.rows) {
      if (!itemsMap.has(String(art.id))) {
        itemsMap.set(String(art.id), art);
      }
    }
  } catch (err) {
    console.warn('Error fetching articles from db:', err);
  }

  return Array.from(itemsMap.values());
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
      cover_image_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136',
      published_at: new Date().toISOString(),
    },
    {
      title: 'Mandatory Two-Deep Safeguarding Standard Implemented for All Chapter Meetings',
      slug: 'safeguarding-standard-update-2026',
      category: 'Policy',
      excerpt: 'All adult leaders must complete verified child protection refresher modules prior to leading outdoor expeditions.',
      author_name: 'Safeguarding Committee',
      cover_image_url: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846',
      published_at: new Date().toISOString(),
    },
    {
      title: 'Sundarbans Coastal Patrol Launches Mangrove Restoration Campaign',
      slug: 'sundarbans-mangrove-campaign',
      category: 'Conservation',
      excerpt: 'Khulna and Chittagong scouts pledge 5,000 native mangrove saplings to safeguard vulnerable tidal riverbanks against erosion.',
      author_name: 'Environmental Taskforce',
      cover_image_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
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
        {displayList.map((item: any, i: number) => {
          const img = item.cover_image_url || item.imageUrl;
          return (
            <Card key={item.id || i} hoverEffect className="overflow-hidden flex flex-col justify-between bg-white border border-[#CBD5E1]">
              <div>
                {img ? (
                  <div className="relative w-full h-48 bg-[#F1F5F9] overflow-hidden border-b border-[#E2E8F0]">
                    <img
                      src={img}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="w-full h-32 bg-gradient-to-r from-[#DCFCE7] to-[#DBEAFE] flex items-center justify-center text-[#15803D] font-bold text-xs uppercase tracking-wider border-b border-[#E2E8F0]">
                    SPN Official Dispatch
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="mint">{item.category || 'News'}</Badge>
                    <span className="text-xs text-[#64748B]">
                      {new Date(item.published_at || item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1E293B] leading-snug">{item.title}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">
                    {item.excerpt || item.summary}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
                  <span>By {item.author_name || item.author || 'SPN Editorial'}</span>
                  <span className="text-[#15803D] font-semibold flex items-center gap-1">
                    Verified News <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
