import React, { useEffect, useRef } from 'react';
import { ChapterId, ChapterMeta } from '../types';
import { CHAPTERS } from '../data/wonderlandData';
import { Sparkles } from 'lucide-react';

interface ChapterGuideProps {
  currentChapter: ChapterMeta;
  completedChapters: ChapterId[];
  onSelectChapter: (id: ChapterId) => void;
}

export const ChapterGuide: React.FC<ChapterGuideProps> = ({
  currentChapter,
  completedChapters,
  onSelectChapter,
}) => {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const dark = currentChapter.navTheme === 'dark';

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [currentChapter.id]);

  return (
    <nav
      aria-label="10 Candy Kingdom Realms"
      className={`no-print fixed bottom-0 left-0 right-0 z-30 pb-safe backdrop-blur-md border-t transition-colors duration-300 ${
        dark
          ? 'bg-[#240f20]/84 border-[#f2c46d]/20'
          : 'bg-[#fff7f2]/92 border-[#e3b2c4]/40'
      }`}
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-5 py-1.5 overflow-x-auto no-scrollbar">
        <div className="flex items-center justify-start md:justify-center gap-1 min-w-max">
          {CHAPTERS.map((ch) => {
            const active = ch.id === currentChapter.id;
            const visited = completedChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                ref={active ? activeRef : undefined}
                type="button"
                onClick={() => onSelectChapter(ch.id)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? dark
                      ? 'bg-[#f2c46d]/22 text-[#fff5e2] border border-[#f2c46d]/35'
                      : 'bg-gradient-to-r from-[#3a192e] to-[#5a223f] text-[#fff6ea]'
                    : dark
                    ? 'text-[#f0d2e0]/72 hover:text-white hover:bg-white/8'
                    : 'text-[#6e4158] hover:text-[#361a2a] hover:bg-[#fae4ed]'
                }`}
              >
                <span
                  className="font-mono text-[10px] tabular-nums opacity-85"
                  style={active ? { color: dark ? '#f7d486' : '#f7cf86' } : undefined}
                >
                  {String(ch.number).padStart(2, '0')}
                </span>
                <span>{ch.shortTitle}</span>
                {visited && !active && (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: ch.accent }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export const ReminderToast: React.FC<{ message: string | null }> = ({ message }) => {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#29122e]/96 text-[#fff6ea] text-xs font-medium shadow-2xl border border-[#f2c46d]/38 flex items-center gap-2 animate-fade-up max-w-[92vw]"
    >
      <Sparkles className="w-3.5 h-3.5 text-[#f5cb7a] shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
};
