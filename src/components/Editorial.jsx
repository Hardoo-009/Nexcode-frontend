import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

function formatTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

const Editorial = ({ secureUrl, thumbnailUrl, duration }) => {
  const wrapperRef = useRef(null);
  const videoRef = useRef(null);
  const settingsRef = useRef(null);

  const initialDuration =
    Number.isFinite(Number(duration)) && Number(duration) > 0
      ? Number(duration)
      : 0;

  const [videoDuration, setVideoDuration] = useState(initialDuration);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isLoop, setIsLoop] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const syncDuration = () => {
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration) && video.duration > 0) {
      setVideoDuration(video.duration);
    }
  };

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const skipBy = (delta) => {
    const video = videoRef.current;
    if (!video) return;
    const maxTime =
      Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : videoDuration;
    const next = Math.max(0, Math.min(maxTime, video.currentTime + delta));
    video.currentTime = next;
    setCurrentTime(next);
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleVolumeChange = (e) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    if (videoRef.current) {
      videoRef.current.volume = nextVol;
      videoRef.current.muted = nextVol === 0;
    }
    setIsMuted(nextVol === 0);
  };

  const handleSpeedChange = (rate) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const toggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error('Fullscreen toggle failed:', err);
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === wrapperRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!settingsOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    const onMouseDown = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [settingsOpen]);

  const progressPct =
    videoDuration > 0
      ? Math.min(100, Math.max(0, (currentTime / videoDuration) * 100))
      : 0;

  return (
    <div
      ref={wrapperRef}
      className={`flex flex-col overflow-hidden rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface)] ${
        isFullscreen ? 'h-screen w-screen rounded-none border-0' : 'w-full'
      }`}
    >
      {/* 16:9 Video Canvas */}
      <div
        className={`relative w-full bg-[#171513] ${
          isFullscreen ? 'flex flex-1 min-h-0 items-center justify-center' : ''
        }`}
      >
        <video
          ref={videoRef}
          src={secureUrl}
          poster={thumbnailUrl}
          loop={isLoop}
          onClick={togglePlayPause}
          onLoadedMetadata={syncDuration}
          onDurationChange={syncDuration}
          onTimeUpdate={() => {
            if (videoRef.current) {
              setCurrentTime(videoRef.current.currentTime);
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            const finalDur =
              videoRef.current &&
              Number.isFinite(videoRef.current.duration) &&
              videoRef.current.duration > 0
                ? videoRef.current.duration
                : videoDuration;
            setCurrentTime(finalDur);
            setIsPlaying(false);
          }}
          className={`w-full cursor-pointer bg-[#171513] ${
            isFullscreen ? 'max-h-full object-contain' : 'aspect-video'
          }`}
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label="Play video"
            className="absolute inset-0 m-auto flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-xs transition-transform duration-150 ease-out hover:scale-105 hover:bg-black/60"
          >
            <Play className="h-5 w-5 translate-x-[1px] fill-current" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Control Bar Below Video */}
      <div className="shrink-0 border-t border-[var(--lp-border)] bg-[var(--lp-surface-elevated)] px-3.5 py-2.5 text-[var(--lp-text)]">
        {/* Progress Scrubber */}
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={videoDuration || 0}
            step={0.1}
            value={Math.min(currentTime, videoDuration || 0)}
            onChange={handleSeek}
            aria-label="Seek video timeline"
            style={{
              background: `linear-gradient(to right, var(--lp-accent) ${progressPct}%, var(--lp-border) ${progressPct}%)`,
            }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[var(--lp-accent)]"
          />
        </div>

        {/* Playback Controls Row */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] bg-[var(--lp-accent)] text-[var(--lp-accent-fg)] transition-opacity duration-150 ease-out hover:opacity-90"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 translate-x-[0.5px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => skipBy(-10)}
              aria-label="Skip backward 10 seconds"
              title="Back 10s"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2 font-mono text-[11px] font-medium text-[var(--lp-text-secondary)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>10s</span>
            </button>

            <button
              type="button"
              onClick={() => skipBy(10)}
              aria-label="Skip forward 10 seconds"
              title="Forward 10s"
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface)] px-2 font-mono text-[11px] font-medium text-[var(--lp-text-secondary)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>10s</span>
            </button>

            <span className="ml-1.5 font-mono text-xs tabular-nums text-[var(--lp-text-muted)]">
              <span className="text-[var(--lp-text)]">
                {formatTime(currentTime)}
              </span>
              {' / '}
              <span>{formatTime(videoDuration)}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Mute & Volume */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-secondary)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                aria-label="Volume"
                className="hidden h-1 w-16 cursor-pointer accent-[var(--lp-accent)] sm:block"
              />
            </div>

            {/* Settings Popover */}
            <div ref={settingsRef} className="relative">
              <button
                type="button"
                aria-label="Playback settings"
                aria-expanded={settingsOpen}
                onClick={() => setSettingsOpen((prev) => !prev)}
                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border transition-colors duration-150 ease-out ${
                  settingsOpen
                    ? 'border-[var(--lp-accent)] bg-[var(--lp-surface)] text-[var(--lp-accent)]'
                    : 'border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-secondary)] hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]'
                }`}
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>

              {settingsOpen && (
                <div
                  role="dialog"
                  aria-label="Video playback settings"
                  className="absolute right-0 bottom-full z-20 mb-2 w-52 rounded-[10px] border border-[var(--lp-border)] bg-[var(--lp-surface-menu)] p-3 shadow-xl"
                >
                  <div>
                    <p className="mb-2 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                      Speed
                    </p>
                    <div className="grid grid-cols-5 gap-1">
                      {SPEED_OPTIONS.map((rate) => {
                        const active = playbackRate === rate;
                        return (
                          <button
                            key={rate}
                            type="button"
                            onClick={() => handleSpeedChange(rate)}
                            className={`cursor-pointer rounded-[4px] py-1 font-mono text-[11px] font-medium transition-colors duration-150 ease-out ${
                              active
                                ? 'bg-[var(--lp-accent)] text-[var(--lp-accent-fg)]'
                                : 'bg-[var(--lp-surface-elevated)] text-[var(--lp-text-secondary)] hover:text-[var(--lp-text)]'
                            }`}
                          >
                            {rate}x
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[var(--lp-border)] pt-2.5">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--lp-text-muted)]">
                      Loop
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isLoop}
                      onClick={() => setIsLoop((prev) => !prev)}
                      className={`cursor-pointer rounded-[5px] border px-2 py-0.5 font-sans text-[11px] font-medium transition-colors duration-150 ease-out ${
                        isLoop
                          ? 'border-[var(--lp-accent)] bg-[var(--lp-surface-elevated)] text-[var(--lp-accent)]'
                          : 'border-[var(--lp-border)] bg-[var(--lp-surface-well)] text-[var(--lp-text-muted)] hover:text-[var(--lp-text)]'
                      }`}
                    >
                      {isLoop ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={
                isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
              }
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--lp-border)] bg-[var(--lp-surface)] text-[var(--lp-text-secondary)] transition-colors duration-150 ease-out hover:border-[var(--lp-border-hover)] hover:text-[var(--lp-text)]"
            >
              {isFullscreen ? (
                <Minimize className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Maximize className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editorial;
