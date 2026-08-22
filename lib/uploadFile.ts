/**
 * Client-side media upload. Sends the file straight from the browser to
 * Vercel Blob storage (via @vercel/blob/client's `upload`, authorized by
 * /api/upload/blob) instead of POSTing it through our own server, which is
 * what used to cause intermittent "failed to upload" errors: Vercel caps a
 * Serverless Function's request body at ~4.5MB regardless of our own
 * MAX_BYTES checks, so anything bigger - basically any video, and a lot of
 * photos - got rejected before our handler ever ran. Small files slipped
 * under that cap, which is why it looked random rather than always broken.
 *
 * Falls back to the legacy same-request /api/upload route (writes to
 * /public/uploads) if the direct-to-Blob path fails - covers local dev,
 * where BLOB_READ_WRITE_TOKEN usually isn't set.
 */
import { upload } from '@vercel/blob/client';

export interface UploadResult {
  url: string;
}

export async function uploadMedia(file: File, type: string): Promise<UploadResult> {
  try {
    const blob = await upload(file.name, file, {
      access: 'public',
      handleUploadUrl: '/api/upload/blob',
      clientPayload: JSON.stringify({ type }),
    });
    return { url: blob.url };
  } catch (err) {
    console.warn('Direct-to-Blob upload failed, falling back to /api/upload:', err);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Failed to upload file');
    }
    return res.json();
  }
}
