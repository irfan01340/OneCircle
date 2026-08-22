'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Heart, MessageCircle, Share2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Header } from '@/components/Header';
import { VideoPlayer } from '@/components/VideoPlayer';
import { VideoThumbGrid } from '@/components/VideoThumbGrid';
import { OptimizedImage } from '@/components/OptimizedImage';
import type { ReelItem } from '@/components/ReelFeed';

export default function VideoDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();

  const [video, setVideo] = useState<ReelItem | null>(null);
  const [more, setMore] = useState<ReelItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ok' | 'not_found' | 'error'>('loading');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const res = await fetch(`/api/videos/${params.id}`);
      if (res.status === 404) return setStatus('not_found');
      if (!res.ok) return setStatus('error');
      const { item } = await res.json();
      setVideo(item);
      setStatus('ok');

      const moreRes = await fetch(`/api/videos?limit=9`);
      if (moreRes.ok) {
        const data = await moreRes.json();
        setMore((data.items || []).filter((v: ReelItem) => v.media_id !== item.media_id));
      }
    } catch {
      setStatus('error');
    }
  }, [params.id]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    load();
  }, [authLoading, isAuthenticated, router, load]);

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
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm font-medium mb-4 oc-muted hover:opacity-80"
        >
          <ArrowLeft size={16} /> Back
        </button>

        {status === 'loading' && <div className="oc-card p-8 animate-pulse" style={{ height: 360 }} />}

        {status === 'not_found' && (
          <div className="oc-card p-8 text-center">
            <p className="oc-muted">This video isn&apos;t available anymore.</p>
            <Link href="/videos" className="oc-btn-primary inline-block mt-4 px-4 py-2 text-sm">
              Back to videos
            </Link>
          </div>
        )}

        {status === 'error' && (
          <div className="oc-card p-8 text-center">
            <p className="oc-muted">Something went wrong loading this video.</p>
            <button onClick={load} className="oc-btn-ghost inline-block mt-4 px-4 py-2 text-sm">
              Try again
            </button>
          </div>
        )}

        {status === 'ok' && video && (
          <>
            <div className="oc-card overflow-hidden mb-4">
              <div className="w-full aspect-video">
                <VideoPlayer src={video.media_url} variant="landscape" autoPlay className="w-full h-full" />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <Link href={`/profile/${video.username}`} className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0" style={{ background: 'var(--oc-line)' }}>
                      <OptimizedImage src={video.avatar_url} alt="" className="object-cover" sizes="40px" />
                    </div>
                    <div>
                      <p className="font-bold text-sm" style={{ color: 'var(--oc-ink)' }}>{video.display_name}</p>
                      <p className="text-xs oc-muted">@{video.username}</p>
                    </div>
                  </Link>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/post/${video.public_id || video.post_id}`}
                      className="flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full"
                      style={{ background: 'var(--oc-line)', color: 'var(--oc-ink)' }}
                    >
                      <Heart size={15} /> {video.likes_count || 0}
                    </Link>
                    <Link
                      href={`/post/${video.public_id || video.post_id}?comments=1`}
                      className="flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full"
                      style={{ background: 'var(--oc-line)', color: 'var(--oc-ink)' }}
                    >
                      <MessageCircle size={15} /> {video.comments_count || 0}
                    </Link>
                    <Link
                      href={`/post/${video.public_id || video.post_id}`}
                      className="flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-full"
                      style={{ background: 'var(--oc-line)', color: 'var(--oc-ink)' }}
                    >
                      <Share2 size={15} /> {video.share_count || 0}
                    </Link>
                  </div>
                </div>
                {video.content && (
                  <p className="mt-3 text-sm" style={{ color: 'var(--oc-ink)' }}>{video.content}</p>
                )}
              </div>
            </div>

            {more.length > 0 && (
              <div>
                <h2 className="font-display font-semibold text-sm mb-3" style={{ color: 'var(--oc-ink)' }}>
                  More videos
                </h2>
                <VideoThumbGrid items={more} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
