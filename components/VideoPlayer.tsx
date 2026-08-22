'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Loader2 } from 'lucide-react';
import { formatDuration } from '@/lib/media';

interface VideoPlayerProps {
  src: string;
  poster?: string | null;
  /** 'landscape' shows a bottom control bar (Videos page). 'reel' shows a
   *  slim edge-to-edge progress bar + tap-to-toggle, TikTok style. */
  variant?: 'landscape' | 'reel';
  autoPlay?: boolean;
  loop?: boolean;
  /** Reel feeds start muted (autoplay policy) with a tap-to-unmute affordance. */
  startMuted?: boolean;
  /** Only true for the reel currently centered in the viewport - others pause. */
  active?: boolean;
  className?: string;
  onEnded?: () => void;
}

export function VideoPlayer({
  src,
  poster,
  variant = 'landscape',
  autoPlay = false,
  loop = false,
  startMuted = false,
  active = true,
  className = '',
  onEnded,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [playing, setPlaying] = useState(autoPlay);
  const [muted, setMuted] = useState(startMuted);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [showControls, setShowControls] = useState(variant === 'landscape');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);

  // Play/pause driven by `active` (reel scroll position) rather than mount,
  // so only the reel centered in the viewport is ever actually decoding.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (variant === 'reel') {
      if (active) {
        video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
      } else {
        video.pause();
        video.currentTime = 0;
        setPlaying(false);
      }
    } else if (autoPlay) {
      video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, variant]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setPlaying(false);
    }
  }, []);

  const toggleMute = useCallback((e?: React.MouseEvent) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (!video.muted && video.volume === 0) {
      video.volume = 1;
      setVolume(1);
    }
  }, []);

  const onVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    const video = videoRef.current;
    if (!video) return;
    video.volume = v;
    video.muted = v === 0;
    setVolume(v);
    setMuted(v === 0);
  };

  const seekTo = (fraction: number) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    video.currentTime = Math.min(Math.max(fraction, 0), 1) * duration;
  };

  const onScrubBar = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    seekTo((e.clientX - rect.left) / rect.width);
  };

  const toggleFullscreen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const wakeControls = () => {
    if (variant !== 'reel') return;
    setShowControls(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => setShowControls(false), 2200);
  };

  const handleContainerClick = () => {
    togglePlay();
    wakeControls();
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ background: '#000' }}
      onClick={handleContainerClick}
      onMouseMove={() => variant === 'landscape' && setShowControls(true)}
      onMouseLeave={() => variant === 'landscape' && playing && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        className={variant === 'reel' ? 'w-full h-full object-contain' : 'w-full h-full object-contain'}
        playsInline
        loop={loop}
        muted={muted}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => setBuffering(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => {
          if (scrubbing) return;
          const v = e.currentTarget;
          setCurrent(v.currentTime);
          setProgress(v.duration ? v.currentTime / v.duration : 0);
        }}
        onEnded={() => {
          setPlaying(false);
          onEnded?.();
        }}
      />

      {buffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Loader2 size={variant === 'reel' ? 36 : 44} className="animate-spin text-white/90" />
        </div>
      )}

      {!playing && !buffering && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.45)' }}>
            <Play size={30} className="text-white ml-1" fill="white" />
          </div>
        </div>
      )}

      {variant === 'reel' && (
        <>
          <div
            className="absolute left-0 right-0 bottom-0 h-1 cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.25)' }}
            onClick={onScrubBar}
          >
            <div className="h-full" style={{ width: `${progress * 100}%`, background: '#fff' }} />
          </div>
          {/* Always visible (not tied to showControls) - it used to fade to
              opacity-0 by default since reel variant starts with
              showControls=false, so the tap target was invisible and
              effectively "not working" until the viewer had already tapped
              elsewhere once. Muted-state affordance needs to be visible
              immediately since reels autoplay muted. z-10 + a bigger tap
              target so it never loses the click to the container's
              play/pause handler or an overlapping overlay. */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="absolute top-16 right-3 z-30 w-11 h-11 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.5)' }}
          >
            {muted ? <VolumeX size={20} className="text-white" /> : <Volume2 size={20} className="text-white" />}
          </button>
        </>
      )}

      {variant === 'landscape' && (
        <div
          className="absolute left-0 right-0 bottom-0 px-3 pb-2 pt-8 transition-opacity"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.75), transparent)',
            opacity: showControls || !playing ? 1 : 0,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="w-full h-1.5 rounded-full cursor-pointer mb-2 group"
            style={{ background: 'rgba(255,255,255,0.3)' }}
            onMouseDown={() => setScrubbing(true)}
            onMouseUp={() => setScrubbing(false)}
            onClick={onScrubBar}
          >
            <div className="h-full rounded-full" style={{ width: `${progress * 100}%`, background: 'var(--oc-violet, #7c3aed)' }} />
          </div>
          <div className="flex items-center gap-3">
            <button onClick={(e) => { e.stopPropagation(); togglePlay(); }} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <Pause size={20} className="text-white" fill="white" /> : <Play size={20} className="text-white" fill="white" />}
            </button>
            <button onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
              {muted ? <VolumeX size={18} className="text-white" /> : <Volume2 size={18} className="text-white" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={onVolumeChange}
              onClick={(e) => e.stopPropagation()}
              className="w-20 accent-white"
            />
            <span className="text-xs text-white/90 tabular-nums">
              {formatDuration(current)} / {formatDuration(duration)}
            </span>
            <div className="flex-1" />
            <button onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
              {isFullscreen ? <Minimize size={18} className="text-white" /> : <Maximize size={18} className="text-white" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
