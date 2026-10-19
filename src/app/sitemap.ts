import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://spn.org';

  const publicRoutes = [
    '',
    '/about',
    '/about/mission',
    '/about/leadership',
    '/about/governance',
    '/programs',
    '/programs/youth-leadership',
    '/programs/community-service',
    '/programs/environmental-protection',
    '/programs/skills-training',
    '/membership',
    '/membership/apply',
    '/membership/verify',
    '/chapters',
    '/events',
    '/training',
    '/awards',
    '/safeguarding',
    '/safeguarding/policies',
    '/safeguarding/report',
    '/resources',
    '/news',
    '/gallery',
    '/partners',
    '/volunteer',
    '/donations',
    '/contact',
    '/faq',
    '/privacy',
    '/terms',
    '/accessibility',
    '/login',
    '/register',
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1.0 : route.startsWith('/safeguarding') ? 0.9 : 0.8,
  }));
}
