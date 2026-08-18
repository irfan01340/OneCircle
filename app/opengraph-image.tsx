import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'OneCircle - Connect with your circle';

/**
 * Without an OG image, a shared onecircle.dev link (in a tweet, iMessage,
 * Slack, or Google's own rich-result preview) renders as a bare title/URL -
 * link previews with an image get meaningfully higher click-through, and
 * CTR is itself an indirect ranking signal. next/og renders this to a
 * static PNG at build/request time - no external image asset to keep in
 * sync with the brand.
 */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F3F4F8',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            width: 160,
            height: 160,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #FF6B57, #6D4AFF 50%, #14B8A6)',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 40,
          }}
        >
          <div
            style={{
              display: 'flex',
              width: 110,
              height: 110,
              borderRadius: '50%',
              background: '#F3F4F8',
            }}
          />
        </div>
        <div style={{ display: 'flex', fontSize: 72, fontWeight: 700, color: '#1A1A26' }}>
          OneCircle
        </div>
        <div style={{ display: 'flex', fontSize: 32, color: '#5B5B6E', marginTop: 16 }}>
          Connect with your circle
        </div>
      </div>
    ),
    { ...size }
  );
}
