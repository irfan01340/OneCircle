import type { MetadataRoute } from 'next';
import { APP_URL } from '@/lib/appUrl';

/**
 * Only '/', '/login', '/register', '/verify-email', '/forgot-password', and
 * '/reset-password' are actually reachable by a logged-out crawler (see the
 * publicRoutes list in middleware.ts) - everything else either redirects to
 * /login or requires a session to return real content. Explicitly disallow
 * those authenticated routes anyway rather than relying on the redirect:
 * without this, Google can still queue and periodically re-crawl URLs like
 * /feed or /profile/someone, wasting crawl budget on pages that will never
 * show real content, and in rare cases indexing a thin "redirecting..."
 * shell instead. /api/* is disallowed for the same reason - it's not
 * content, and letting bots hammer it is also just wasted server load.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/login', '/register', '/verify-email', '/forgot-password', '/reset-password', '/help'],
      disallow: [
        '/api/',
        '/feed',
        '/profile/',
        '/circles',
        '/circles/',
        '/friends',
        '/messages',
        '/messages/',
        '/notifications',
        '/settings',
        '/settings/',
        '/saved',
        '/search',
        '/stories',
        '/stories/',
        '/memories',
        '/events',
        '/post/',
        '/admin',
        '/admin/',
        '/debug',
        '/debug/',
      ],
    },
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
