'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { ReelFeed, ReelItem } from '@/components/ReelFeed';

/**
 * Deep link into a specific reel (e.g. tapped from a post's video
 * thumbnail in the main feed). Loads that one reel first so it's on
 * screen immediately, then fetches the rest of the reel feed *after* it
 * (before=id) so swiping down continues into the normal browse feed.
 */
export default function ReelDeepLinkPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [items, setItems] = useState<ReelItem[] | null>(null);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'not_found' | 'error'>('loading');

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const singleRes = await fetch(`/api/reels/${params.id}`);
        if (singleRes.status === 404) return !cancelled && setStatus('not_found');
        if (!singleRes.ok) return !cancelled && setStatus('error');
        const { item } = await singleRes.json();

        const moreRes = await fetch(`/api/reels?before=${item.media_id}&limit=6`);
        const more = moreRes.ok ? await moreRes.json() : { items: [], nextCursor: null };

        if (cancelled) return;
        setItems([item, ...more.items]);
        setNextCursor(more.nextCursor ?? null);
        setStatus('ok');
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, router, params.id]);

  if (authLoading || !user || status === 'loading') {
    return (
      <div className="h-screen w-screen flex items-center justify-center" style={{ background: '#000' }}>
        <div className="oc-skeleton w-16 h-16 rounded-full" />
      </div>
    );
  }

  if (status !== 'ok' || !items) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center gap-4" style={{ background: '#000' }}>
        <p className="text-white/80 text-sm">
          {status === 'not_found' ? "This reel isn't available anymore." : 'Something went wrong loading this reel.'}
        </p>
        <Link href="/reels" className="oc-btn-primary px-4 py-2 text-sm">
          Browse reels
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen relative" style={{ background: '#000' }}>
      {/* pointer-events-none on the row + pointer-events-auto on each real
          control - see app/reels/page.tsx for why: this transparent bar
          was silently swallowing taps meant for the mute button sitting
          underneath it at top-3 right-3. */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-4 pointer-events-none">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-full flex items-center justify-center pointer-events-auto"
          style={{ background: 'rgba(0,0,0,0.4)' }}
          aria-label="Back"
        >
          <ArrowLeft size={18} className="text-white" />
        </button>
        <span className="text-white font-display font-semibold text-sm">Reels</span>
        <Link
          href="/videos"
          className="text-white text-xs font-semibold px-3 py-1.5 rounded-full pointer-events-auto"
          style={{ background: 'rgba(0,0,0,0.4)' }}
        >
          Videos
        </Link>
      </div>
      <ReelFeed key={params.id} initialItems={items} initialCursor={nextCursor} />
    </div>
  );
}
