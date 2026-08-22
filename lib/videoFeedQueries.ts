import { query, queryOne } from '@/lib/db';
import { canViewPost, visibilitySqlForViewer } from '@/lib/audience';
import { classifyVideo } from '@/lib/media';
import { isPostPublicId, ensurePostPublicId } from '@/lib/posts';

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
  my_reaction: string | null;
  created_at: string;
}

// viewerId (0 for logged-out) is always the first bound param so callers
// can prefix it once; reels/videos need "did I already like this" to
// render the reaction button state, same as the main feed does for posts.
const BASE_SELECT = `
  SELECT pm.id AS media_id, pm.post_id, pm.media_url, pm.width, pm.height, pm.duration_seconds,
         p.public_id, p.body AS content, p.visibility AS privacy, p.created_at,
         p.reaction_count AS likes_count, p.comment_count AS comments_count, p.share_count,
         u.id AS user_id, u.username, u.display_name, u.avatar_url,
         r.type AS my_reaction
  FROM post_media pm
  JOIN posts p ON p.id = pm.post_id
  JOIN users u ON u.id = p.user_id
  LEFT JOIN reactions r ON r.post_id = p.id AND r.user_id = ?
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
    [viewerId, ...vis.params, ...cursorParams]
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

/**
 * Resolves a /reels/[id] or /videos/[id] route param to the underlying
 * post's numeric id. Reels and videos are posts under the hood (post_media
 * rows), so this accepts the post's 20-char public_id (the normal case
 * going forward, same format as /post/[id] - see lib/posts.ts) as well as
 * two legacy numeric shapes for links made before that migration: the
 * post's own numeric id, and the numeric post_media.id that used to be
 * the exposed id (guessable/enumerable, which is exactly what the
 * public_id switch fixes).
 */
async function resolveVideoPostId(idParam: string): Promise<number | null> {
  if (isPostPublicId(idParam)) {
    const row = await queryOne(`SELECT id FROM posts WHERE public_id = ?`, [idParam]);
    return row?.id ?? null;
  }
  const numeric = Number(idParam);
  if (!Number.isInteger(numeric) || numeric <= 0) return null;

  // Legacy pre-public_id links exposed post_media.id, not posts.id - check
  // that mapping first since that's what any old bookmarked link used.
  const viaMedia = await queryOne(`SELECT post_id FROM post_media WHERE id = ?`, [numeric]);
  if (viaMedia) return viaMedia.post_id;

  const viaPost = await queryOne(`SELECT id FROM posts WHERE id = ?`, [numeric]);
  return viaPost?.id ?? null;
}

export async function getSingleVideo(idParam: string, viewerId: number): Promise<VideoFeedItem | null> {
  const postId = await resolveVideoPostId(idParam);
  if (!postId) return null;

  const row = (await queryOne(`${BASE_SELECT} AND p.id = ?`, [viewerId, postId])) as VideoFeedItem | null;
  if (!row) return null;
  const allowed = await canViewPost(viewerId, row.user_id, row.post_id, row.privacy as any);
  if (!allowed) return null;
  if (!row.public_id) row.public_id = await ensurePostPublicId(postId);
  return row;
}
