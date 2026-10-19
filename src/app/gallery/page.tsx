import React from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const metadata = {
  title: 'Scouting Gallery',
  description: 'Photography from Scout Protective Network outdoor expeditions, skills workshops, and conservation campaigns.',
};

export default function GalleryPage() {
  const images = [
    {
      src: '/images/hero_scouts.jpg',
      caption: 'Backcountry Map Reading & Orientation',
      location: 'Sylhet Highlands Trail',
      tag: 'Expedition',
    },
    {
      src: '/images/safeguarding_mentor.jpg',
      caption: 'Two-Deep Mentorship & Campcraft Safety',
      location: 'Gazipur Base Camp',
      tag: 'Safeguarding',
    },
    {
      src: '/images/community_service.jpg',
      caption: 'Native Sapling Afforestation Drive',
      location: 'Sundarbans Coastal Belt',
      tag: 'Conservation',
    },
    {
      src: '/images/skills_training.jpg',
      caption: 'Pioneering Knotcraft & Stretcher First Aid',
      location: 'Chittagong Outdoor Training Ground',
      tag: 'Skills',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="max-w-3xl space-y-4">
        <Badge variant="mint">Visual Documentation</Badge>
        <h1 className="text-4xl font-extrabold text-[#1E293B] tracking-tight sm:text-5xl">
          Expedition Gallery
        </h1>
        <p className="text-lg text-[#475569] leading-relaxed">
          Glimpses into real scouting life: team adventures, pioneering towers, disaster drills,
          and environmental protection projects across Bangladesh.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {images.map((img, i) => (
          <Card key={i} className="p-3 bg-white border border-[#CBD5E1] space-y-3 overflow-hidden group">
            <div className="relative h-80 rounded-2xl overflow-hidden bg-[#F1F5F9]">
              <Image
                src={img.src}
                alt={img.caption}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3">
                <Badge variant="mint">{img.tag}</Badge>
              </div>
            </div>
            <div className="px-2 pb-1">
              <h3 className="font-bold text-base text-[#1E293B]">{img.caption}</h3>
              <p className="text-xs text-[#64748B]">{img.location}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
