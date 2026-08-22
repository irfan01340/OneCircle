import { NextRequest, NextResponse } from 'next/server';
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { verifyToken, extractTokenFromHeader } from '@/lib/auth';

/**
 * Uploads over ~4.5MB (basically every video, and plenty of photos) were
 * failing intermittently in production. That size isn't one of our own
 * limits - it's Vercel's hard cap on the request body a Serverless
 * Function is allowed to receive at all, so a big multipart/form-data
 * POST to /api/upload got rejected before our handler (and its own
 * MAX_BYTES check) ever ran. Small images usually snuck in under that
 * cap, which is why it looked random ("sometimes okay") rather than
 * completely broken.
 *
 * The fix is to stop sending the file to our server at all: the browser
 * uploads the bytes directly to Vercel Blob, and our server's only job is
 * to hand out a short-lived, scoped upload token first (this endpoint) so
 * random people can't write into our Blob store. See lib/uploadFile.ts for
 * the client side of this, and ALLOWED_MIME/MAX_BYTES below for the limits
 * that actually apply now (much higher than before - see comment there).
 */

const ALLOWED_TYPES = ['posts', 'stories', 'avatars', 'covers', 'messages', 'chat-backgrounds', 'verification'];
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const VIDEO_MIME = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALLOWED_MIME_MESSAGES = [...ALLOWED_MIME, ...VIDEO_MIME, 'audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4'];
const ALLOWED_MIME_POSTS = [...ALLOWED_MIME, ...VIDEO_MIME];

// Blob uploads go straight browser -> Blob storage (no serverless body
// limit in the way), so these can be generous. Images: 25MB (up from
// 15MB). Video (posts/reels/messages): 500MB (up from 60MB) - handles a
// few minutes of phone-shot 1080p/4K without re-encoding client-side.
const MAX_BYTES = 25 * 1024 * 1024;
const MAX_BYTES_VIDEO = 500 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const token = extractTokenFromHeader(request.headers.get('authorization') || '');
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let type = 'posts';
        try {
          type = clientPayload ? JSON.parse(clientPayload).type || 'posts' : 'posts';
        } catch {
          /* keep default */
        }
        if (!ALLOWED_TYPES.includes(type)) type = 'posts';

        const allowedMime =
          type === 'messages' ? ALLOWED_MIME_MESSAGES : type === 'posts' ? ALLOWED_MIME_POSTS : ALLOWED_MIME;

        return {
          allowedContentTypes: allowedMime,
          addRandomSuffix: true,
          maximumSizeInBytes: type === 'messages' || type === 'posts' ? MAX_BYTES_VIDEO : MAX_BYTES,
          pathnamePrefix: `${type}/`,
          tokenPayload: JSON.stringify({ userId: decoded.id, type }),
        };
      },
      onUploadCompleted: async () => {
        // Nothing to persist here - the caller writes the returned blob
        // URL into post_media/avatar_url/etc. itself once the post/profile
        // save request completes, same as the old server-upload flow did.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error: any) {
    console.error('Blob upload token error:', error);
    return NextResponse.json({ error: error?.message || 'Failed to authorize upload' }, { status: 400 });
  }
}
