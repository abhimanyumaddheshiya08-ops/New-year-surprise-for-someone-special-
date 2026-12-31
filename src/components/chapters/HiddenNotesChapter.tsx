import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Mail, RotateCcw, Sparkles, X } from 'lucide-react';
import { ASSETS, HIDDEN_NOTES } from '../../data/wonderlandData';
import { HiddenNoteItem } from '../../types';
import { sfx } from '../../utils/sound';

interface HiddenNotesChapterProps {
  discoveredNotes: string[];
  onDiscoverNote: (id: string) => void;
  onResetNotes: () => void;
  onNext: () => void;
}

const SPOTS: Array<{ left: string; top: string }> = [
  { left: '14%', top: '24%' },
  { left: '34%', top: '18%' },
  { left: '54%', top: '36%' },
  { left: '78%', top: '22%' },
  { left: '86%', top: '52%' },
  { left: '16%', top: '66%' },
  { left: '38%', top: '60%' },
  { left: '66%', top: '72%' },
  { left: '28%', top: '82%' },
  { left: '50%', top: '82%' },
];

export const HiddenNotesChapter: React.FC<HiddenNotesChapterProps> = ({
  discoveredNotes,
  onDiscoverNote,
  onResetNotes,
  onNext,
}) => {
  const [active, setActive] = useState<HiddenNoteItem | null>(null);

  const openNote = (note: HiddenNoteItem) => {
    setActive(note);
    if (!discoveredNotes.includes(note.id)) {
      onDiscoverNote(note.id);
      sfx.giftOpen();
    } else {
      sfx.chime();
    }
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  return (
    <section className="relative min-h-[100svh] w-full pt-20 pb-24 px-4 text-[#fff3ea]">
      {/* Enchanted Chocolate River Forest backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#1e0e14]">
        <img
          src={ASSETS.enchantedForest}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-72 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(72, 34, 24, 0.28) 0%, rgba(28, 12, 20, 0.8) 100%)',
          }}
        />
      </div>

      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono tracking-[0.2em] text-[#f5cb7a] tabular-nums">
            06 · Chocolate River Forest · {discoveredNotes.length}/{HIDDEN_NOTES.length} found
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-gold-gradient">
            10 Secret Candy Forest Notes
          </h1>
          <p className="mt-2 text-sm text-[#f3dce6]">
            Chocolate river ke kinare glowing sugar lanterns pe tap karo—har envelope ke andar bilkul fresh secret note hai.
          </p>
          {(() => {
            const nextHidden = HIDDEN_NOTES.find((n) => !discoveredNotes.includes(n.id));
            return (
              <p className="mt-3 text-xs sm:text-sm text-[#ffe3a3] font-medium">
                {nextHidden
                  ? `Next lantern clue (${nextHidden.number}/10): ${nextHidden.hint}`
                  : 'All 10 secret lanterns found — Chocolate River Forest officially cleared!'}
              </p>
            );
          })()}
        </div>

        {/* Interactive Chocolate Forest Map */}
        <div className="relative w-full h-[380px] sm:h-[430px] rounded-[30px] overflow-hidden candy-glass-dark border-2 border-[#e3b968]/52 shadow-[0_24px_65px_rgba(12,4,14,0.52),inset_0_0_0_1px_rgba(255,245,210,0.16)]">
          <span className="pointer-events-none absolute inset-2 rounded-[22px] border border-[#f5cb7a]/22 z-10" aria-hidden="true" />
          <span className="pointer-events-none absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#f2cb79]/80 rounded-tl-sm z-10" aria-hidden="true" />
          <span className="pointer-events-none absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#f2cb79]/80 rounded-tr-sm z-10" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#f2cb79]/80 rounded-bl-sm z-10" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#f2cb79]/80 rounded-br-sm z-10" aria-hidden="true" />
          {HIDDEN_NOTES.map((note, idx) => {
            const found = discoveredNotes.includes(note.id);
            const pos = SPOTS[idx];
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => openNote(note)}
                style={{
                  left: pos.left,
                  top: pos.top,
                  animationDelay: `${(idx * 0.55) % 4.4}s`,
                  animationDuration: `${5.2 + (idx % 3) * 0.9}s`,
                }}
                aria-label={`Forest note ${note.number}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-115 animate-firefly"
              >
                {!found && (
                  <span
                    className="absolute -inset-3 rounded-full blur-lg opacity-55 group-hover:opacity-85 transition-opacity pointer-events-none"
                    style={{ backgroundColor: note.accent }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex flex-col items-center justify-center border-2 shadow-xl ${
                    found
                      ? 'bg-[#fffaf6] text-[#361a2a] border-[#f2c46d]'
                      : 'text-[#240f29] border-[#fff6ec]/90'
                  }`}
                  style={{ backgroundColor: found ? '#fffaf6' : note.accent }}
                >
                  {found ? <Sparkles className="w-4 h-4 text-[#cf953e]" /> : <Mail className="w-5 h-5" />}
                  <span className="text-[10px] font-mono font-bold tabular-nums">{note.number}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Discovered Journal (zero duplicate locked cards) */}
        <div className="rounded-3xl bg-[#29122e]/78 border border-[#f2c46d]/25 p-5 sm:p-6 backdrop-blur-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg text-[#ffe8ba]">
              Discovered Notes ({discoveredNotes.length}/{HIDDEN_NOTES.length})
            </h2>
            {discoveredNotes.length < HIDDEN_NOTES.length && (
              <p className="text-xs text-[#ffbfd6]/85">
                Tap glowing lanterns in the forest above to unlock more.
              </p>
            )}
          </div>
          {discoveredNotes.length === 0 ? (
            <p className="text-xs sm:text-sm text-[#e8c6d8]/75">
              Abhi koi secret note unlock nahi hua—upar kisi bhi glowing lantern pe tap karo!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {HIDDEN_NOTES.filter((n) => discoveredNotes.includes(n.id)).map((note) => (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => openNote(note)}
                  className="text-left p-4 rounded-2xl border bg-[#381837]/88 border-[#f2c46d]/38 text-[#fff6ec] hover:bg-[#461f45] transition cursor-pointer"
                >
                  <div className="flex justify-between text-[10px] font-mono" style={{ color: note.accent }}>
                    <span>Note {String(note.number).padStart(2, '0')} · {note.category}</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="mt-1.5 font-display text-sm font-semibold">{note.title}</div>
                  <p className="mt-1 text-xs text-[#f0d8e4]/80 line-clamp-2">{note.message}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => { onResetNotes(); setActive(null); sfx.pageTurn(); }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/18 border border-[#f2c46d]/22 text-xs font-medium text-[#fff3ea] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Hide All &amp; Replay
          </button>
          <button
            type="button"
            onClick={() => { sfx.pageTurn(); onNext(); }}
            className="candy-satin-cta inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer hover:brightness-105"
          >
            <span>Confectionery Library (Memory Album)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {typeof document !== 'undefined' &&
        active &&
        createPortal(
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
            <button
              type="button"
              aria-label="Close note"
              onClick={() => setActive(null)}
              className="fixed inset-0 bg-[#140718]/74 backdrop-blur-xs cursor-pointer"
            />
            <div className="relative z-10 w-full max-w-md max-h-[90svh] overflow-y-auto my-auto rounded-3xl bg-[#221028]/96 border-2 border-[#f2c46d]/55 p-7 text-[#fff6ec] shadow-2xl animate-page-reveal space-y-4">
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close"
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="text-xs font-mono" style={{ color: active.accent }}>
                Note {String(active.number).padStart(2, '0')} · {active.category}
              </p>
              <h2 className="font-display text-2xl text-[#ffe8ba]">{active.title}</h2>
              <p className="text-sm sm:text-base text-[#f3dce7] leading-relaxed">{active.message}</p>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#f5cb7a] to-[#f5a3be] text-[#240f29] text-xs font-bold cursor-pointer"
              >
                Keep Exploring
              </button>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
