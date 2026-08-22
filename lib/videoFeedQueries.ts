import { query, queryOne } from '@/lib/db';
import { canViewPost, visibilitySqlForViewer } from '@/lib/audience';
import { classifyVideo } from '@/lib/media';

export interface VideoFeedItem {
  media_id: number;
  post_id: number;
  public_id: string | null;
  media_url: string;
  width: number | null;
  height: number | null;
  duration_seconds: number | null;
  content: string | null;
  privacy: string;
  user_id: number;
  username: string;
  display_name: string;
  avatar_url: string | null;
  likes_count: number;
  comments_count: number;
  share_count: number;
  created_at: string;
}

const BASE_SELECT = `
  SELECT pm.id AS media_id, pm.post_id, pm.media_url, pm.width, pm.height, pm.duration_seconds,
         p.public_id, p.body AS content, p.visibility AS privacy, p.created_at,
         p.reaction_count AS likes_count, p.comment_count AS comments_count, p.share_count,
         u.id AS user_id, u.username, u.display_name, u.avatar_url
  FROM post_media pm
  JOIN posts p ON p.id = pm.post_id
  JOIN users u ON u.id = p.user_id
  WHERE pm.media_type = 'video' AND p.is_deleted = 0
`;

/**
 * Shared "fetch a page of videos, newest first, filtered to what viewerId
 * is allowed to see, then split by orientation" used by both /api/reels
 * and /api/videos. `kind` picks which half of the split the caller wants -
 * doing the DB scan + visibility check once and filtering in JS afterward
 * (same pattern as getGlobalFeed) is simpler and safer than trying to
 * express the reel/video orientation+duration rule in SQL.
 */
export async function getVideoFeed(opts: {
  kind: 'reel' | 'video';
  viewerId: number;
  beforeId?: number | null;
  limit: number;
}): Promise<{ items: VideoFeedItem[]; nextCursor: number | null }> {
  const { kind, viewerId, beforeId, limit } = opts;
  const vis = visibilitySqlForViewer(viewerId);
  const cursorClause = beforeId ? 'AND pm.id < ?' : '';
  const cursorParams = beforeId ? [beforeId] : [];

  // Over-fetch generously: orientation split + per-row specific/except
  // checks both remove rows after the SQL query runs, same trade-off
  // getGlobalFeed makes.
  const raw = (await query(
    `${BASE_SELECT} AND ${vis.where} ${cursorClause}
     ORDER BY pm.id DESC
     LIMIT ${limit * 4 + 40}`,
    [...vis.params, ...cursorParams]
  )) as VideoFeedItem[];

  const checks = await Promise.all(
    raw.map((row) =>
      row.privacy === 'specific' || row.privacy === 'except'
        ? canViewPost(viewerId, row.user_id, row.post_id, row.privacy as any)
        : Promise.resolve(true)
    )
  );

  const filtered = raw
    .filter((_, i) => checks[i])
    .filter((row) => classifyVideo(row) === kind)
    .slice(0, limit);

  const nextCursor = filtered.length ? filtered[filtered.length - 1].media_id : null;
  return { items: filtered, nextCursor };
}

export async function getSingleVideo(mediaId: number, viewerId: number): Promise<VideoFeedItem | null> {
  const row = (await queryOne(`${BASE_SELECT} AND pm.id = ?`, [mediaId])) as VideoFeedItem | null;
  if (!row) return null;
  const allowed = await canViewPost(viewerId, row.user_id, row.post_id, row.privacy as any);
  if (!allowed) return null;
  return row;
}
