'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Share2, Loader2 } from 'lucide-react';
import { VideoPlayer } from './VideoPlayer';
import { OptimizedImage } from './OptimizedImage';

export interface ReelItem {
  media_id: number;
  post_id: number;
  public_id: string | null;
  media_url: string;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  content: string | null;
  user_id: number;
  username: string;
  display_name: string;
  avatar_url: string | null;
  likes_count: number;
  comments_count: number;
  share_count: number;
  created_at: string;
}

interface ReelFeedProps {
  initialItems: ReelItem[];
  initialCursor: number | null;
}

/**
 * Full-bleed, one-per-screen vertical feed (TikTok/Reels style) used by
 * both /reels (browse from the top) and /reels/[id] (deep link - the
 * clicked reel is item 0, more load in behind it as you swipe past it).
 * Only the reel actually centered in the viewport is ever handed
 * active=true, so VideoPlayer only ever decodes one video at a time.
 */
export function ReelFeed({ initialItems, initialCursor }: ReelFeedProps) {
  const [items, setItems] = useState<ReelItem[]>(initialItems);
  const [cursor, setCursor] = useState<number | null>(initialCursor);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [exhausted, setExhausted] = useState(!initialCursor);

  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const loadingRef = useRef(false);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || exhausted || cursor == null) return;
    loadingRef.current = true;
    setLoadingMore(true);
    try {
      const res = await fetch(`/api/reels?before=${cursor}&limit=6`);
      if (res.ok) {
        const data = await res.json();
        setItems((prev) => [...prev, ...data.items]);
        setCursor(data.nextCursor);
        if (!data.nextCursor || !data.items.length) setExhausted(true);
      }
    } finally {
      loadingRef.current = false;
      setLoadingMore(false);
    }
  }, [cursor, exhausted]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > 0.6) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        }
      },
      { root: container, threshold: [0.6] }
    );
    itemRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [items.length]);

  useEffect(() => {
    if (activeIndex >= items.length - 2) loadMore();
  }, [activeIndex, items.length, loadMore]);

  if (!items.length) {
    return (
      <div className="flex-1 flex items-center justify-center text-white/70 text-sm">
        No reels yet.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth"
      style={{ scrollbarWidth: 'none' }}
    >
      {items.map((item, i) => (
        <div
          key={item.media_id}
          ref={(el) => { itemRefs.current[i] = el; }}
          data-index={i}
          className="h-full w-full snap-start snap-always flex items-center justify-center relative"
          style={{ background: '#000' }}
        >
          <div className="relative h-full w-full max-w-[480px] mx-auto">
            <VideoPlayer
              src={item.media_url}
              variant="reel"
              loop
              startMuted
              active={activeIndex === i}
              className="h-full w-full"
            />

            {/* Caption + author overlay, bottom-left */}
            <div className="absolute left-0 right-16 bottom-4 px-4 pointer-events-none">
              <Link href={`/profile/${item.username}`} className="flex items-center gap-2 mb-2 pointer-events-auto w-fit">
                <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0 border border-white/40">
                  <OptimizedImage src={item.avatar_url} alt="" className="object-cover" sizes="36px" />
                </div>
                <span className="text-white text-sm font-semibold drop-shadow">{item.display_name}</span>
              </Link>
              {item.content && (
                <p className="text-white text-sm drop-shadow line-clamp-3">{item.content}</p>
              )}
            </div>

            {/* Action rail, bottom-right */}
            <div className="absolute right-2 bottom-6 flex flex-col items-center gap-4 pointer-events-auto">
              <Link href={`/post/${item.public_id || item.post_id}`} className="flex flex-col items-center gap-1">
                <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <Heart size={22} className="text-white" />
                </span>
                <span className="text-white text-xs font-semibold drop-shadow">{item.likes_count || 0}</span>
              </Link>
              <Link href={`/post/${item.public_id || item.post_id}?comments=1`} className="flex flex-col items-center gap-1">
                <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <MessageCircle size={22} className="text-white" />
                </span>
                <span className="text-white text-xs font-semibold drop-shadow">{item.comments_count || 0}</span>
              </Link>
              <Link href={`/post/${item.public_id || item.post_id}`} className="flex flex-col items-center gap-1">
                <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <Share2 size={20} className="text-white" />
                </span>
                <span className="text-white text-xs font-semibold drop-shadow">{item.share_count || 0}</span>
              </Link>
            </div>
          </div>
        </div>
      ))}

      {loadingMore && (
        <div className="h-16 w-full flex items-center justify-center">
          <Loader2 size={22} className="animate-spin text-white/80" />
        </div>
      )}
    </div>
  );
}
