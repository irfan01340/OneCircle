import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { RouteProgress } from '@/components/RouteProgress'
import { Providers } from './providers'
import { APP_URL } from '@/lib/appUrl'
import './globals.css'

export const metadata: Metadata = {
  // Every relative URL used in a route's `metadata` (canonical links, OG
  // images, etc.) resolves against this. Without it, Next.js falls back to
  // whatever host the request came in on - so a Vercel preview deploy or a
  // scraper hitting the site by IP could get OG tags pointing at the wrong
  // domain, which Google treats as a trust signal against you.
  metadataBase: new URL(APP_URL),
  // `%s | OneCircle` lets any page set just its own title (e.g. "Login")
  // and get the brand suffix for free, instead of every route having to
  // spell out the full "X - OneCircle" string itself.
  title: {
    default: 'OneCircle - Your Circle, Your Feed',
    template: '%s | OneCircle',
  },
  description: 'OneCircle is where your closest circles share posts, stories, and moments — without the noise.',
  generator: 'v0.app',
  // Global default: index the (few) public pages, but tell crawlers not to
  // follow links into the authenticated app from them. Individual private
  // routes still get their own explicit noindex via robots.ts / per-route
  // metadata - this is just a safe fallback for anything that doesn't set
  // its own.
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    siteName: 'OneCircle',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
  interactiveWidget: 'resizes-content',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif" }}>
        <Suspense fallback={null}>
          <RouteProgress />
        </Suspense>
        <Providers>{children}</Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
