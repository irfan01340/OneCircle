import type { MetadataRoute } from 'next';
import { APP_URL } from '@/lib/appUrl';

/**
 * Kept in lockstep with the `allow` list in robots.ts - every URL listed
 * here should be one a logged-out visitor can actually load and see real
 * content on. Listing a URL in the sitemap that then 404s or bounces to
 * /login is a negative trust signal to Google, not a neutral one, so this
 * intentionally stays short rather than trying to list every route in the
 * app.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${APP_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${APP_URL}/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${APP_URL}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/help`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];
}
