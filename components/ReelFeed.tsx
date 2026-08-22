'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, Share2, Loader2, X, Send } from 'lucide-react';
import { VideoPlayer } from './VideoPlayer';
import { OptimizedImage } from './OptimizedImage';
import { CommentThread, CommentNode } from './CommentThread';
import { ShareModal } from './ShareModal';
import { useAuth } from '@/hooks/useAuth';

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
  my_reaction?: string | null;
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
  const { user } = useAuth();
  const [items, setItems] = useState<ReelItem[]>(initialItems);
  const [cursor, setCursor] = useState<number | null>(initialCursor);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [exhausted, setExhausted] = useState(!initialCursor);
  const [commentsFor, setCommentsFor] = useState<ReelItem | null>(null);
  const [shareFor, setShareFor] = useState<ReelItem | null>(null);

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

  const toggleReaction = useCallback((postId: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.post_id !== postId) return it;
        const reacting = !it.my_reaction;
        return {
          ...it,
          my_reaction: reacting ? 'like' : null,
          likes_count: Math.max(0, it.likes_count + (reacting ? 1 : -1)),
        };
      })
    );
    fetch(`/api/posts/${postId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reactionType: 'like' }),
    }).catch(() => {});
  }, []);

  const onShared = useCallback((postId: number) => {
    setItems((prev) =>
      prev.map((it) => (it.post_id === postId ? { ...it, share_count: it.share_count + 1 } : it))
    );
  }, []);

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

            {/* Caption + author overlay, bottom-left. Right edge is clamped
                well clear of the action rail (which is ~64px wide including
                its own right inset) so long captions never run under the
                buttons on narrow screens. */}
            <div className="absolute left-0 bottom-4 px-3 pointer-events-none" style={{ right: '4.5rem' }}>
              <Link href={`/profile/${item.username}`} className="flex items-center gap-2 mb-2 pointer-events-auto w-fit">
                <div className="relative w-9 h-9 rounded-full overflow-hidden shrink-0 border border-white/40">
                  <OptimizedImage src={item.avatar_url} alt="" className="object-cover" sizes="36px" />
                </div>
                <span className="text-white text-sm font-semibold drop-shadow truncate">{item.display_name}</span>
              </Link>
              {item.content && (
                <p className="text-white text-sm drop-shadow line-clamp-3 break-words">{item.content}</p>
              )}
            </div>

            {/* Action rail, bottom-right */}
            <div className="absolute right-2 bottom-6 flex flex-col items-center gap-4 pointer-events-auto z-[5]">
              <button
                type="button"
                onClick={() => toggleReaction(item.post_id)}
                className="flex flex-col items-center gap-1"
                aria-label={item.my_reaction ? 'Unlike' : 'Like'}
              >
                <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <Heart
                    size={22}
                    className={item.my_reaction ? 'text-red-500' : 'text-white'}
                    fill={item.my_reaction ? 'currentColor' : 'none'}
                  />
                </span>
                <span className="text-white text-xs font-semibold drop-shadow">{item.likes_count || 0}</span>
              </button>
              <button
                type="button"
                onClick={() => setCommentsFor(item)}
                className="flex flex-col items-center gap-1"
                aria-label="Comments"
              >
                <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <MessageCircle size={22} className="text-white" />
                </span>
                <span className="text-white text-xs font-semibold drop-shadow">{item.comments_count || 0}</span>
              </button>
              <button
                type="button"
                onClick={() => setShareFor(item)}
                className="flex flex-col items-center gap-1"
                aria-label="Share"
              >
                <span className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
                  <Share2 size={20} className="text-white" />
                </span>
                <span className="text-white text-xs font-semibold drop-shadow">{item.share_count || 0}</span>
              </button>
            </div>
          </div>
        </div>
      ))}

      {loadingMore && (
        <div className="h-16 w-full flex items-center justify-center">
          <Loader2 size={22} className="animate-spin text-white/80" />
        </div>
      )}

      {commentsFor && (
        <ReelCommentsSheet
          item={commentsFor}
          currentUserId={user?.id ?? 0}
          onClose={() => setCommentsFor(null)}
          onCountChange={(delta) =>
            setItems((prev) =>
              prev.map((it) =>
                it.post_id === commentsFor.post_id ? { ...it, comments_count: it.comments_count + delta } : it
              )
            )
          }
        />
      )}

      {shareFor && (
        <ShareModal
          postId={shareFor.post_id}
          onClose={() => setShareFor(null)}
          onShared={() => onShared(shareFor.post_id)}
        />
      )}
    </div>
  );
}

/**
 * Bottom sheet used by the reel and video pages so comments can be read
 * and posted without leaving the player (previously the comment button
 * just linked out to /post/[id]).
 */
function ReelCommentsSheet({
  item,
  currentUserId,
  onClose,
  onCountChange,
}: {
  item: ReelItem;
  currentUserId: number;
  onClose: () => void;
  onCountChange: (delta: number) => void;
}) {
  const [comments, setComments] = useState<CommentNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts/${item.post_id}/comments`);
      if (res.ok) setComments(await res.json());
    } finally {
      setLoading(false);
    }
  }, [item.post_id]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || posting) return;
    setPosting(true);
    try {
      const res = await fetch(`/api/posts/${item.post_id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text.trim() }),
      });
      if (res.ok) {
        setText('');
        onCountChange(1);
        await load();
      }
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div
        className="w-full max-w-[480px] rounded-t-2xl flex flex-col"
        style={{ background: '#fff', maxHeight: '75vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--oc-line)' }}>
          <span className="font-display font-semibold text-sm" style={{ color: 'var(--oc-ink)' }}>
            Comments
          </span>
          <button onClick={onClose} aria-label="Close comments">
            <X size={18} style={{ color: 'var(--oc-ink-muted, #888)' }} />
          </button>
        </div>

        <div className="overflow-y-auto px-4 py-3 flex-1">
          {loading && <p className="text-sm" style={{ color: 'var(--oc-ink-muted, #888)' }}>Loading comments…</p>}
          {!loading && comments.length === 0 && (
            <p className="text-sm text-center py-6" style={{ color: 'var(--oc-ink-muted, #888)' }}>
              No comments yet. Be the first to comment.
            </p>
          )}
          {!loading && comments.length > 0 && (
            <CommentThread
              comments={comments}
              currentUserId={currentUserId}
              onChanged={load}
              isPostOwner={item.user_id === currentUserId}
            />
          )}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2 px-4 py-3 border-t" style={{ borderColor: 'var(--oc-line)' }}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add a comment…"
            className="flex-1 text-sm px-3 py-2 rounded-full outline-none"
            style={{ background: 'var(--oc-line)', color: 'var(--oc-ink)' }}
          />
          <button
            type="submit"
            disabled={!text.trim() || posting}
            aria-label="Post comment"
            className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
            style={{ background: text.trim() ? 'var(--oc-violet, #7c3aed)' : 'var(--oc-line)' }}
          >
            <Send size={16} className={text.trim() ? 'text-white' : ''} style={!text.trim() ? { color: 'var(--oc-ink-muted, #888)' } : undefined} />
          </button>
        </form>
      </div>
    </div>
  );
}
