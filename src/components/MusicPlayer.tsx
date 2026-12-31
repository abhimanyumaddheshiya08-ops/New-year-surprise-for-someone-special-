import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Play, Pause, ExternalLink, X, Music2, Sparkles } from 'lucide-react';
import { YOUTUBE_URL, YOUTUBE_VIDEO_ID } from '../data/wonderlandData';
import { ROYAL_SUITES, RoyalSuiteId, royalMusic } from '../utils/royalMusic';
import { sfx } from '../utils/sound';

interface MusicPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
  getPlayerState?: () => number;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: () => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

/**
 * Persistent Luxury Music Drawer: defaults to the built-in Royal Concert Suite
 * (3 lush celesta/harp/Rhodes themes with stereo hall reverb) so music always
 * plays reliably in every browser, plus an optional YouTube link tab.
 */
export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  isOpen,
  onClose,
  muted,
  onToggleMute,
}) => {
  const [sourceTab, setSourceTab] = useState<'royal' | 'youtube'>('royal');
  const [suiteId, setSuiteId] = useState<RoyalSuiteId>('patisserie');
  const [royalPlaying, setRoyalPlaying] = useState(false);

  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const mutedRef = useRef(muted);
  const [apiReady, setApiReady] = useState(false);
  const [ytPlaying, setYtPlaying] = useState(false);
  const [embedError, setEmbedError] = useState(false);

  useEffect(() => {
    mutedRef.current = muted;
    royalMusic.setMuted(muted);
    if (playerRef.current) {
      try {
        if (muted) playerRef.current.mute();
        else playerRef.current.unMute();
      } catch {
        // Ignore if not ready
      }
    }
  }, [muted]);

  useEffect(() => {
    return () => {
      royalMusic.stop();
    };
  }, []);

  useEffect(() => {
    if (sourceTab !== 'youtube' || typeof window === 'undefined') return;
    if (window.YT && window.YT.Player) {
      setApiReady(true);
      return;
    }

    const existingScript = document.getElementById('youtube-iframe-api');
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      setApiReady(true);
    };

    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'youtube-iframe-api';
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => setEmbedError(true);
      document.head.appendChild(script);
    }

    const timeout = window.setTimeout(() => {
      if (!window.YT || !window.YT.Player) {
        setEmbedError(true);
      }
    }, 8000);

    return () => window.clearTimeout(timeout);
  }, [sourceTab]);

  useEffect(() => {
    if (sourceTab !== 'youtube' || !apiReady || !hostRef.current || playerRef.current || !window.YT?.Player) return;
    try {
      playerRef.current = new window.YT.Player(hostRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (ev) => {
            if (mutedRef.current) ev.target.mute();
          },
          onStateChange: (ev) => {
            setYtPlaying(ev.data === 1);
          },
          onError: () => {
            setEmbedError(true);
          },
        },
      });
    } catch {
      setEmbedError(true);
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        playerRef.current = null;
      }
    };
  }, [apiReady, sourceTab]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleRoyalToggle = () => {
    sfx.unlockAudio();
    if (royalPlaying) {
      royalMusic.stop();
      setRoyalPlaying(false);
    } else {
      royalMusic.start(suiteId, muted);
      setRoyalPlaying(true);
      if (ytPlaying && playerRef.current) {
        try {
          playerRef.current.pauseVideo();
        } catch {
          // Ignore
        }
      }
    }
  };

  const handleSelectSuite = (id: RoyalSuiteId) => {
    sfx.unlockAudio();
    sfx.click();
    setSuiteId(id);
    if (royalPlaying) {
      royalMusic.setSuite(id);
    } else {
      royalMusic.start(id, muted);
      setRoyalPlaying(true);
    }
  };

  const handleYtToggle = () => {
    if (!playerRef.current) return;
    try {
      if (ytPlaying) {
        playerRef.current.pauseVideo();
      } else {
        royalMusic.stop();
        setRoyalPlaying(false);
        playerRef.current.playVideo();
      }
    } catch {
      setEmbedError(true);
    }
  };

  const activeSuite = ROYAL_SUITES.find((s) => s.id === suiteId) ?? ROYAL_SUITES[0];

  return (
    <div
      className={`fixed right-3 top-16 z-50 w-[min(336px,calc(100vw-24px))] rounded-2xl border border-[#f2c46d]/38 bg-[#231029]/96 p-4 shadow-[0_24px_60px_rgba(10,3,16,0.65)] backdrop-blur-md transition-all duration-200 ${
        isOpen
          ? 'visible translate-y-0 opacity-100 pointer-events-auto'
          : 'invisible -translate-y-2 opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isOpen}
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#f2c46d]/18">
        <div className="flex items-center gap-2">
          <Music2 className="h-4 w-4 text-[#f5cb7a]" />
          <span className="text-sm font-semibold text-[#fff3dd]">Royal Sound Suite</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close music panel"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#e8c6d8] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-[#16081a]/80 p-1 border border-[#f2c46d]/18">
        <button
          type="button"
          onClick={() => setSourceTab('royal')}
          className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
            sourceTab === 'royal'
              ? 'bg-gradient-to-r from-[#f5cb7a] to-[#f5a3be] text-[#240f29]'
              : 'text-[#e8c6d8]/80 hover:text-white'
          }`}
        >
          Luxury Suites
        </button>
        <button
          type="button"
          onClick={() => setSourceTab('youtube')}
          className={`rounded-lg py-1.5 text-[11px] font-semibold transition cursor-pointer ${
            sourceTab === 'youtube'
              ? 'bg-gradient-to-r from-[#f5cb7a] to-[#f5a3be] text-[#240f29]'
              : 'text-[#e8c6d8]/80 hover:text-white'
          }`}
        >
          YouTube Link
        </button>
      </div>

      {sourceTab === 'royal' ? (
        <div className="mt-3 space-y-2.5">
          <div className="space-y-1.5">
            {ROYAL_SUITES.map((s) => {
              const selected = s.id === suiteId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSuite(s.id)}
                  className={`w-full text-left rounded-xl border px-3 py-2.5 transition cursor-pointer flex items-center justify-between gap-2 ${
                    selected
                      ? 'bg-[#3b193f] border-[#f2c46d]/55 text-[#fff6ec]'
                      : 'bg-white/5 border-white/10 text-[#ecd6e2] hover:bg-white/10'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                      {selected && <Sparkles className="w-3 h-3 text-[#f5cb7a] shrink-0" />}
                      <span>{s.title}</span>
                    </div>
                    <div className="text-[10px] text-[#e8c6d8]/70 truncate mt-0.5">{s.subtitle}</div>
                  </div>
                  <span className="text-[10px] font-mono text-[#f5cb7a] shrink-0 tabular-nums">
                    {s.bpm} BPM
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleRoyalToggle}
              className="flex flex-1 min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f5cb7a] to-[#f5a3be] px-3 py-2 text-xs font-bold text-[#240f29] transition hover:brightness-105 whitespace-nowrap cursor-pointer shadow-md"
            >
              {royalPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{royalPlaying ? `Pause ${activeSuite.title}` : 'Play Royal Suite'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute music' : 'Mute music'}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#f2c46d]/25 bg-white/8 text-[#fff4eb] transition hover:bg-white/14 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4 text-[#ffbfd6]" /> : <Volume2 className="h-4 w-4 text-[#f5cb7a]" />}
            </button>
          </div>
          <p className="text-[10px] text-[#e8c6d8]/65 leading-relaxed">
            Built-in concert-hall reverb audio — plays smoothly offline inside every chapter &amp; phone.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          <div className="overflow-hidden rounded-xl border border-[#f2c46d]/22 bg-[#140717]">
            {!embedError ? (
              <div className="aspect-video w-full">
                <div ref={hostRef} className="h-full w-full" />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-6 text-center">
                <Music2 className="h-6 w-6 text-[#f5cb7a]/75" />
                <p className="text-xs text-[#ecd8e5]">
                  YouTube embed could not load here. Open directly on YouTube or enjoy the built-in Luxury Suites.
                </p>
                <a
                  href={YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-[#f2c46d] px-3 py-1.5 text-xs font-semibold text-[#231020] hover:bg-[#f7d58f]"
                >
                  Open on YouTube <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleYtToggle}
              disabled={!apiReady && !embedError}
              className="flex flex-1 min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f2c46d] to-[#e9a952] px-3 py-2 text-xs font-bold text-[#231020] transition-colors hover:brightness-105 disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {ytPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {ytPlaying ? 'Pause' : apiReady || embedError ? 'Play' : 'Loading…'}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-white/8 px-3 py-2 text-xs font-medium text-[#fff4eb] transition-colors hover:bg-white/14 whitespace-nowrap cursor-pointer"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {muted ? 'Unmute' : 'Mute'}
            </button>
            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open music link on YouTube"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/18 bg-white/8 text-[#f2d6e3] transition-colors hover:bg-white/14 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
