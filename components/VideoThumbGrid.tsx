'use client';

import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { formatDuration } from '@/lib/media';
import type { ReelItem } from './ReelFeed';

export function VideoThumbGrid({ items, activeId }: { items: ReelItem[]; activeId?: number }) {
  if (!items.length) {
    return <p className="text-sm oc-muted py-8 text-center">No videos yet.</p>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {items.map((item) => (
        <Link
          key={item.media_id}
          href={`/videos/${item.public_id || item.post_id}`}
          className={`group relative rounded-lg overflow-hidden aspect-video ${
            activeId === item.media_id ? 'ring-2' : ''
          }`}
          style={{ background: 'var(--oc-line)', ...(activeId === item.media_id ? { boxShadow: '0 0 0 2px var(--oc-violet)' } : {}) }}
        >
          <video src={item.media_url} className="w-full h-full object-cover" muted preload="metadata" />
          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-colors flex items-center justify-center">
            <span className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
              <Play size={16} className="text-white ml-0.5" fill="white" />
            </span>
          </div>
          {item.duration_seconds != null && (
            <span
              className="absolute bottom-1.5 right-1.5 text-[11px] font-semibold text-white px-1.5 py-0.5 rounded"
              style={{ background: 'rgba(0,0,0,0.65)' }}
            >
              {formatDuration(item.duration_seconds)}
            </span>
          )}
          <div className="absolute left-0 right-0 bottom-0 px-2 pb-1 pt-4" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65), transparent)' }}>
            <p className="text-white text-xs font-semibold truncate">{item.display_name}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
