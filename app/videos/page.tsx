'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, Clapperboard } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Header';
import { VideoThumbGrid } from '@/components/VideoThumbGrid';
import type { ReelItem } from '@/components/ReelFeed';

export default function VideosPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  const [items, setItems] = useState<ReelItem[]>([]);
  const [nextCursor, setNextCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadFirstPage = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/videos?limit=12');
      const data = await res.json();
      setItems(data.items || []);
      setNextCursor(data.nextCursor ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (nextCursor == null || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await fetch(`/api/videos?before=${nextCursor}&limit=12`);
      const data = await res.json();
      setItems((prev) => [...prev, ...(data.items || [])]);
      setNextCursor(data.nextCursor ?? null);
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    loadFirstPage();
  }, [authLoading, isAuthenticated, router, loadFirstPage]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--oc-paper)' }}>
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="oc-card p-8 animate-pulse" style={{ height: 240 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--oc-paper)' }}>
      <Header user={user} onLogout={() => { logout(); router.push('/login'); }} />

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-display font-bold text-xl flex items-center gap-2" style={{ color: 'var(--oc-ink)' }}>
            <Clapperboard size={22} style={{ color: 'var(--oc-violet)' }} />
            Videos
          </h1>
          <Link
            href="/reels"
            className="text-sm font-semibold px-3 py-1.5 rounded-full"
            style={{ background: 'var(--oc-line)', color: 'var(--oc-ink)' }}
          >
            Reels
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="oc-skeleton rounded-lg aspect-video" />
            ))}
          </div>
        ) : (
          <>
            <VideoThumbGrid items={items} />
            {nextCursor != null && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="oc-btn-ghost px-4 py-2 text-sm flex items-center gap-2"
                >
                  {loadingMore && <Loader2 size={14} className="animate-spin" />}
                  {loadingMore ? 'Loading…' : 'Load more'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
