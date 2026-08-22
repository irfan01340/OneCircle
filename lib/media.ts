/**
 * Reels vs Videos classification.
 *
 * A "reel" is any video whose frame is mobile/portrait-shaped (height >=
 * width - i.e. NOT landscape) and that runs short, Instagram/TikTok style.
 * Everything else with a landscape frame (or no known dimensions at all,
 * i.e. legacy rows uploaded before we started capturing width/height) is
 * treated as a regular horizontal "video" so nothing old disappears from
 * the app - it just lands on the Videos page instead of Reels.
 */

// Reels are meant to be short-form. Anything longer than this, even if
// it's portrait-shaped, is long-form content and belongs on the Videos
// page instead (e.g. a 10-minute vertical phone recording).
export const REEL_MAX_DURATION_SECONDS = 180;

export interface VideoDims {
  width?: number | null;
  height?: number | null;
  duration_seconds?: number | null;
}

export function isPortrait(dims: VideoDims): boolean {
  const { width, height } = dims;
  if (!width || !height) return false;
  return height >= width;
}

/** true = reel (vertical, short), false = regular video (landscape / long-form / unknown dims) */
export function classifyVideo(dims: VideoDims): 'reel' | 'video' {
  if (!isPortrait(dims)) return 'video';
  const dur = dims.duration_seconds;
  if (dur != null && dur > REEL_MAX_DURATION_SECONDS) return 'video';
  return 'reel';
}

export function isReel(dims: VideoDims): boolean {
  return classifyVideo(dims) === 'reel';
}

export function formatDuration(totalSeconds?: number | null): string {
  if (totalSeconds == null || !Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Reads width/height/duration off a video File in the browser before
 * upload, so post_media can be classified server-side without needing
 * ffprobe. Resolves with nulls (never throws) if the browser can't decode
 * metadata for some reason - the row just falls back to "video".
 */
export function probeVideoFile(file: File): Promise<VideoDims> {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      const cleanup = () => URL.revokeObjectURL(url);
      video.onloadedmetadata = () => {
        const dims = {
          width: video.videoWidth || null,
          height: video.videoHeight || null,
          duration_seconds: Number.isFinite(video.duration) ? Math.round(video.duration) : null,
        };
        cleanup();
        resolve(dims);
      };
      video.onerror = () => {
        cleanup();
        resolve({ width: null, height: null, duration_seconds: null });
      };
      video.src = url;
    } catch {
      resolve({ width: null, height: null, duration_seconds: null });
    }
  });
}
