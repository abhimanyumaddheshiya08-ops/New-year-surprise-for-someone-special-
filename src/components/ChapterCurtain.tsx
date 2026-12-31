import React, { useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { ChapterId } from '../types';
import { CHAPTERS } from '../data/wonderlandData';

interface ChapterCurtainProps {
  chapterId: ChapterId | null;
  onDone: () => void;
}

export const ChapterCurtain: React.FC<ChapterCurtainProps> = ({ chapterId, onDone }) => {
  useEffect(() => {
    if (!chapterId) return;
    const t = window.setTimeout(onDone, 560);
    return () => window.clearTimeout(t);
  }, [chapterId, onDone]);

  if (!chapterId) return null;
  const meta = CHAPTERS.find((c) => c.id === chapterId);
  if (!meta) return null;

  return (
    <div
      className="fixed inset-0 z-[70] pointer-events-none flex items-center justify-center animate-curtain overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 45%, ${meta.accent}42 0%, rgba(44, 15, 34, 0.94) 55%, rgba(22, 8, 20, 0.98) 100%)`,
      }}
      aria-hidden="true"
    >
      {/* Subtle rose-gold & champagne sugar halo ring */}
      <div
        className="w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-[#f5cb7a]/45 absolute animate-ring-spin"
        style={{
          boxShadow: `0 0 85px ${meta.accent}40, inset 0 0 55px rgba(245,163,190,0.22)`,
        }}
      />
      <div className="relative text-center px-6 text-white space-y-2.5">
        <div className="inline-flex items-center gap-2 text-[#ffdfbd]">
          <span className="w-8 h-px bg-gradient-to-r from-transparent via-[#f5a3be] to-[#f2c46d]" />
          <Sparkles className="w-4 h-4 animate-twinkle text-[#f7cf86]" />
          <span className="w-8 h-px bg-gradient-to-l from-transparent via-[#f5a3be] to-[#f2c46d]" />
        </div>
        <p className="text-[11px] font-mono tracking-[0.26em] text-[#ffe9bc]/88">
          Candy Realm {String(meta.number).padStart(2, '0')} · {meta.realm}
        </p>
        <h2 className="font-display text-3xl sm:text-5xl tracking-tight text-gold-gradient drop-shadow-lg">
          {meta.title}
        </h2>
        <div className="mx-auto mt-2 w-28 h-[1.5px] bg-gradient-to-r from-transparent via-[#f2c46d]/90 to-transparent" />
      </div>
    </div>
  );
};
