'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { ReelFeed, ReelItem } from '@/components/ReelFeed';

export default function ReelsPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [items, setItems] = useState<ReelItem[] | null>(null);
  const [nextCursor, setNextCursor] = useState<number | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    fetch('/api/reels?limit=6')
      .then((res) => res.json())
      .then((data) => {
        setItems(data.items || []);
        setNextCursor(data.nextCursor ?? null);
      })
      .catch(() => setItems([]));
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || !user || items === null) {
    return (
      <div className="h-screen w-screen flex items-center justify-center" style={{ background: '#000' }}>
        <div className="oc-skeleton w-16 h-16 rounded-full" />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen relative" style={{ background: '#000' }}>
      {/* pointer-events-none on the row + pointer-events-auto on each real
          control: this bar used to be a plain div, which (even though
          transparent) still captures every tap across its full width at
          z-20 - directly over the mute button that lives underneath it at
          top-3 right-3. That's what made the mute button "unclickable":
          the header, not the button, was eating the tap. */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-4 pointer-events-none">
        <Link
          href="/feed"
          className="w-9 h-9 rounded-full flex items-center justify-center pointer-events-auto"
          style={{ background: 'rgba(0,0,0,0.4)' }}
          aria-label="Back to feed"
        >
          <ArrowLeft size={18} className="text-white" />
        </Link>
        <span className="text-white font-display font-semibold text-sm">Reels</span>
        <Link
          href="/videos"
          className="text-white text-xs font-semibold px-3 py-1.5 rounded-full pointer-events-auto"
          style={{ background: 'rgba(0,0,0,0.4)' }}
        >
          Videos
        </Link>
      </div>
      <ReelFeed initialItems={items} initialCursor={nextCursor} />
    </div>
  );
}
