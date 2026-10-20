import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { EmergencyBanner } from '@/components/layout/EmergencyBanner';
import { SplashScreen } from '@/components/layout/SplashScreen';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    template: '%s | Scout Protective Network',
    default: 'Scout Protective Network (SPN) — Empowering Scouts. Protecting Every Journey.',
  },
  description:
    'Independent international scouting and youth protection platform for leadership development, community service, environmental conservation, outdoor skills, and safeguarding in Bangladesh and globally.',
  keywords: [
    'Scout Protective Network',
    'SPN',
    'Scouts Bangladesh',
    'Youth Leadership',
    'Child Safeguarding',
    'Outdoor Skills',
    'Community Service',
    'Environmental Scouting',
  ],
  authors: [{ name: 'Scout Protective Network' }],
  metadataBase: new URL('https://spn.org'),
  openGraph: {
    title: 'Scout Protective Network (SPN)',
    description: 'Empowering Scouts. Protecting Every Journey.',
    url: 'https://spn.org',
    siteName: 'Scout Protective Network',
    images: [
      {
        url: '/images/hero_scouts.jpg',
        width: 1200,
        height: 630,
        alt: 'Scouts on outdoor adventure',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#334155] selection:bg-[#DCFCE7] selection:text-[#166534]">
        {/* WCAG 2.2 AA Skip to content link */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#15803D] focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none"
        >
          Skip to main content
        </a>
        {/* Interactive Splash Screen */}
        <SplashScreen />

        <EmergencyBanner />
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
