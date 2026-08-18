import { FeedSkeletonBody } from '@/components/skeletons/FeedSkeleton';

/**
 * app/feed/page.tsx is an async Server Component (it reads cookies() and
 * hits the DB directly for the SSR-fast-first-paint optimization - see the
 * comment there). That means Next.js can't statically prefetch it on link
 * hover: every navigation to /feed is a real server round-trip, and without
 * this file the UI would sit completely frozen on whatever page you were
 * on until that round-trip finished - clicking the feed icon looked like it
 * did nothing for however long the DB queries took.
 *
 * Next.js automatically renders this file the instant navigation starts
 * (App Router streaming), so the click now paints a skeleton in the same
 * frame while the real page streams in behind it. This is a perceived-speed
 * fix, not a query-speed fix - see the parallelized queries in
 * lib/feedQueries.ts for the other half.
 *
 * Can't reuse the full <FeedSkeleton> here since it renders the real
 * <Header>, which needs client-side auth state (user/onLogout) that isn't
 * available yet at this point - this file itself must stay a plain Server
 * Component so Next.js can render it with zero data dependencies. A static
 * bar matching the header's height keeps the layout from jumping once the
 * real page (with the real Header) takes over.
 */
export default function FeedLoading() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--oc-paper)' }}>
      <div className="sticky top-0 z-50 border-b bg-white">
        <div className="max-w-[1440px] mx-auto flex items-center gap-3 px-3 h-14 sm:h-16" />
      </div>
      <FeedSkeletonBody />
    </div>
  );
}
