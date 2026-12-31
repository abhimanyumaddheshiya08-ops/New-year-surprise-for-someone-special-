import React, { useEffect, useState } from 'react';
import {
  Home,
  ArrowLeft,
  Compass,
  Volume2,
  VolumeX,
  Music2,
  X,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { ChapterId, ChapterMeta } from '../types';
import { CHAPTERS } from '../data/wonderlandData';

interface TopNavProps {
  currentChapter: ChapterMeta;
  completedChapters: ChapterId[];
  canGoBack: boolean;
  sfxMuted: boolean;
  musicOpen: boolean;
  onHome: () => void;
  onBack: () => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
  onSelectChapter: (id: ChapterId) => void;
  onResetProgress: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentChapter,
  completedChapters,
  canGoBack,
  sfxMuted,
  musicOpen,
  onHome,
  onBack,
  onToggleSfx,
  onToggleMusic,
  onSelectChapter,
  onResetProgress,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dark = currentChapter.navTheme === 'dark';

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const progressPct = Math.round((completedChapters.length / CHAPTERS.length) * 100);

  return (
    <>
      <header
        className={`no-print fixed top-0 left-0 right-0 z-40 transition-colors duration-300 backdrop-blur-md border-b ${
          dark
            ? 'bg-[#210f26]/78 text-[#fff6ec] border-[#f2c46d]/18 shadow-[0_8px_28px_rgba(12,4,18,0.28)]'
            : 'bg-[#fff7f2]/88 text-[#361a2a] border-[#d995ae]/28 shadow-[0_6px_22px_rgba(122,48,78,0.08)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Zone 1: Brand & Quick Return */}
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onHome}
              aria-label="Home"
              className={`p-2 rounded-lg transition cursor-pointer ${
                dark ? 'hover:bg-white/10 text-[#ffe6be]' : 'hover:bg-[#f9e1eb] text-[#3a1c2d]'
              }`}
            >
              <Home className="w-4 h-4" />
            </button>
            {canGoBack && (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className={`p-2 rounded-lg transition cursor-pointer ${
                  dark ? 'hover:bg-white/10 text-[#f5dce6]' : 'hover:bg-[#f9e1eb] text-[#5e3148]'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <span className="font-display text-sm sm:text-base font-semibold tracking-tight whitespace-nowrap truncate ml-1">
              Candy Kingdom 2027
            </span>
          </div>

          {/* Zone 2: Clean text metadata (zero pills) */}
          {currentChapter.id !== 'welcome' && (
            <div
              className={`hidden md:flex items-center gap-2 text-xs whitespace-nowrap ${
                dark ? 'text-[#f2d6e3]/80' : 'text-[#6e4158]'
              }`}
            >
              <span className="font-mono tabular-nums">
                {String(currentChapter.number).padStart(2, '0')}/{CHAPTERS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentChapter.realm}</span>
            </div>
          )}

          {/* Zone 3: Real audio & map controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxMuted ? 'Unmute sound effects' : 'Mute sound effects'}
              className={`p-2 rounded-lg transition cursor-pointer ${
                dark
                  ? sfxMuted
                    ? 'text-white/45 hover:bg-white/10'
                    : 'text-[#f5cb7a] hover:bg-white/10'
                  : sfxMuted
                  ? 'text-[#a58696] hover:bg-[#f9e1eb]'
                  : 'text-[#b53d6c] hover:bg-[#f9e1eb]'
              }`}
            >
              {sfxMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label="Toggle music"
              className={`p-2 rounded-lg transition cursor-pointer ${
                dark
                  ? musicOpen
                    ? 'bg-[#f2c46d]/20 text-[#f5cb7a]'
                    : 'text-[#f5dce6] hover:bg-white/10'
                  : musicOpen
                  ? 'bg-[#f5d3e1] text-[#3a1c2d]'
                  : 'text-[#5e3148] hover:bg-[#f9e1eb]'
              }`}
            >
              <Music2 className="w-4 h-4" />
            </button>
            {currentChapter.id !== 'welcome' && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap border ${
                  dark
                    ? 'border-[#f2c46d]/40 bg-[#f2c46d]/14 text-[#fff4df] hover:bg-[#f2c46d]/24'
                    : 'border-[#4a1f36] bg-gradient-to-r from-[#3a192e] to-[#5a223f] text-[#fff6ea] hover:brightness-110'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#f5cb7a]" />
                <span>Realms</span>
                <span className="tabular-nums opacity-80">{progressPct}%</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Grand Candy Kingdom Map">
          <button
            type="button"
            aria-label="Close map"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-[#1a0b1f]/65 backdrop-blur-xs cursor-pointer"
          />
          <aside className="relative z-10 w-full max-w-sm h-full bg-[#fff9f4] text-[#361a2a] shadow-2xl border-l border-[#e8bed0] flex flex-col">
            <div className="px-5 py-4 border-b border-[#edd0dc] flex items-center justify-between bg-gradient-to-r from-[#fff1f6] to-[#fff5e6]">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#b44b74]">
                  10 Candy Realms
                </p>
                <h2 className="font-display text-lg text-[#361a2a]">Candy Kingdom Map</h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg hover:bg-[#f8dce7] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-[#f0d9e3]">
              <div className="flex justify-between text-xs text-[#6c4057] mb-1.5">
                <span>Explored</span>
                <span className="font-mono tabular-nums font-semibold">
                  {completedChapters.length}/{CHAPTERS.length}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#f4e0e9] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    background: 'linear-gradient(90deg, #f5a3be 0%, #c887d8 50%, #e5a94c 100%)',
                  }}
                />
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {CHAPTERS.map((ch) => {
                const active = ch.id === currentChapter.id;
                const done = completedChapters.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      onSelectChapter(ch.id);
                      setDrawerOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                      active
                        ? 'bg-[#fae7ef] text-[#2e1424] border border-[#eab9ce]'
                        : 'hover:bg-[#fdf0f5] text-[#563046]'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold text-[#24101f] shadow-xs shrink-0"
                      style={{ backgroundColor: ch.accent }}
                    >
                      {String(ch.number).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{ch.title}</div>
                      <div className="text-[11px] text-[#7c5067] truncate">{ch.realm}</div>
                    </div>
                    {done && <CheckCircle2 className="w-4 h-4 text-[#b88035] shrink-0" />}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#edd0dc] flex items-center justify-between bg-[#fff5fa]">
              <span className="text-[11px] text-[#7c5067]">Saved on this device</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setDrawerOpen(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#b83b62] hover:underline font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset progress
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
