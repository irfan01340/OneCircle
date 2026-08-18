import { Feed } from '@/components/Feed';

export const metadata = {
  title: 'Feed - OneCircle',
  description: 'Your OneCircle feed',
};

/**
 * Kept as a thin server shell (matches every other route's page.tsx) but,
 * unlike the earlier version, does NOT fetch posts here. That SSR-first-page
 * fetch made every /feed navigation a real server round-trip that Next.js
 * can't prefetch on hover, and paired with loading.tsx it meant clicking the
 * feed icon showed a bare header-less bar until that round-trip finished -
 * slower-feeling than /friends and /circles, which are plain client
 * components and paint their <Header> instantly from already-cached auth
 * state (see useAuth in Feed.tsx). This reverts to that same client-first
 * pattern: Feed mounts immediately, header shows right away, and only the
 * post list itself shows a brief in-place loading state.
 */
export default function FeedPage() {
  return <Feed />;
}
