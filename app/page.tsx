import type { Metadata } from 'next';
import { LandingClient } from '@/components/LandingClient';
import { APP_URL } from '@/lib/appUrl';

/**
 * The landing page is the ONLY route Google can actually crawl and index -
 * every other route (/feed, /profile/*, /circles/*, etc.) sits behind auth
 * and either redirects to /login or 404s for a logged-out crawler, so it
 * carries all of OneCircle's organic-search weight by itself. It used to be
 * a 'use client' component, which meant it inherited only the generic
 * title/description from app/layout.tsx and had no page-specific
 * title/description/OG data for Google to actually rank on. Splitting the
 * interactive login form into LandingClient.tsx (unchanged behavior) frees
 * this file to be a plain Server Component that can export real metadata -
 * that's a hard requirement of the App Router: `metadata`/`generateMetadata`
 * only work in Server Components, never in files with 'use client'.
 */
export const metadata: Metadata = {
  title: 'OneCircle - Connect With Your Circle',
  description:
    "OneCircle is a social platform to share moments, grow your circles, and stay close to the people who matter. Join OneCircle today - it's free.",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'OneCircle - Connect With Your Circle',
    description:
      'Share your moments, grow your circles, and stay close to the people who matter - all in one place.',
    url: APP_URL,
    siteName: 'OneCircle',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OneCircle - Connect With Your Circle',
    description:
      'Share your moments, grow your circles, and stay close to the people who matter - all in one place.',
  },
};

// WebSite + Organization structured data (JSON-LD). This is what lets
// Google show a proper sitelinks search box / knowledge-panel-style result
// instead of a bare blue link, and it's the same signal Google uses to
// understand "this is the official site for the brand OneCircle" rather
// than, say, a Wikipedia mirror or an unrelated page that mentions the name.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${APP_URL}/#organization`,
      name: 'OneCircle',
      url: APP_URL,
      logo: `${APP_URL}/icon.svg`,
    },
    {
      '@type': 'WebSite',
      '@id': `${APP_URL}/#website`,
      url: APP_URL,
      name: 'OneCircle',
      description: 'Connect with your circle - share moments and stay close to the people who matter.',
      publisher: { '@id': `${APP_URL}/#organization` },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingClient />
    </>
  );
}
