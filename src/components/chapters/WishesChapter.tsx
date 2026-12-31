import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  Sparkles,
  X,
} from 'lucide-react';
import { ASSETS, WISHES } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface WishesChapterProps {
  viewedWishes: number[];
  onViewWish: (id: number) => void;
  onNext: () => void;
}

const WISH_EMOJIS = ['🌸', '✨', '🌍', '🌿', '💗'];

interface SkyLantern {
  id: number;
  left: number;
  emoji: string;
  title: string;
}

const LANTERNS_STORAGE_KEY = 'parita_wishes_lanterns_v1';

function loadReleasedIds(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LANTERNS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(WISHES.map((w) => w.id));
    return Array.from(new Set(parsed.filter((id): id is number => typeof id === 'number' && valid.has(id))));
  } catch {
    return [];
  }
}

export const WishesChapter: React.FC<WishesChapterProps> = ({
  viewedWishes,
  onViewWish,
  onNext,
}) => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [wishesDone, setWishesDone] = useState(false);
  const [releasedIds, setReleasedIds] = useState<number[]>(loadReleasedIds);
  const [lanterns, setLanterns] = useState<SkyLantern[]>([]);
  const lanternTimersRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANTERNS_STORAGE_KEY, JSON.stringify(releasedIds));
    } catch {
      // ignore storage errors
    }
  }, [releasedIds]);

  useEffect(() => {
    return () => {
      lanternTimersRef.current.forEach((tid) => window.clearTimeout(tid));
      lanternTimersRef.current = [];
    };
  }, []);

  const closeModal = useCallback(() => {
    setWishesDone(false);
    setOpenIdx(null);
  }, []);

  const openWish = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(WISHES.length - 1, idx));
      setWishesDone(false);
      setOpenIdx(clamped);
      onViewWish(WISHES[clamped].id);
      sfx.giftOpen();
    },
    [onViewWish]
  );

  const releaseToSky = (idx: number) => {
    const wish = WISHES[idx];
    const id = Date.now() + Math.random();
    const alreadyReleased = releasedIds.includes(wish.id);
    const nextReleased = alreadyReleased ? releasedIds : [...releasedIds, wish.id];
    if (!alreadyReleased) {
      setReleasedIds(nextReleased);
    }
    setLanterns((prev) => [
      ...prev.slice(-8),
      {
        id,
        left: 16 + Math.random() * 68,
        emoji: WISH_EMOJIS[idx % WISH_EMOJIS.length],
        title: wish.theme,
      },
    ]);
    if (!alreadyReleased && nextReleased.length === WISHES.length) {
      sfx.victory();
    } else {
      sfx.sparkle();
    }
    const tid = window.setTimeout(() => {
      setLanterns((prev) => prev.filter((l) => l.id !== id));
    }, 3600);
    lanternTimersRef.current.push(tid);
  };

  const activeWish = openIdx !== null ? WISHES[openIdx] : null;

  useEffect(() => {
    if (openIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      } else if (!wishesDone && e.key === 'ArrowRight') {
        if (openIdx < WISHES.length - 1) {
          openWish(openIdx + 1);
        } else {
          sfx.victory();
          setWishesDone(true);
        }
      } else if (!wishesDone && e.key === 'ArrowLeft' && openIdx > 0) {
        openWish(openIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [openIdx, wishesDone, closeModal, openWish]);
  const topRow = WISHES.slice(0, 3);
  const bottomRow = WISHES.slice(3, 5);

  const renderCard = (w: typeof WISHES[number], idx: number) => {
    const seen = viewedWishes.includes(w.id);
    const emoji = WISH_EMOJIS[idx % WISH_EMOJIS.length];
    return (
      <button
        key={w.id}
        type="button"
        onClick={() => openWish(idx)}
        className="group relative text-left rounded-[28px] p-6 sm:p-7 border-2 border-[#d9a64c]/60 shadow-[0_18px_46px_rgba(88,32,62,0.14),inset_0_0_0_1px_rgba(255,255,255,0.88)] hover:shadow-[0_26px_58px_rgba(88,32,62,0.22)] hover:-translate-y-1.5 active:scale-[0.98] transition cursor-pointer overflow-hidden flex flex-col justify-between min-h-[196px] w-full"
        style={{ background: w.surface }}
      >
        <span className="pointer-events-none absolute inset-1.5 rounded-[21px] border border-[#e3b968]/38" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-3.5 right-3.5 w-1.5 h-1.5 rotate-45 bg-[#d9a64c]/75" aria-hidden="true" />
        <div
          className="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-35 blur-2xl pointer-events-none"
          style={{ backgroundColor: w.accent }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-3xl group-hover:scale-110 transition-transform select-none">
            {emoji}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono" style={{ color: w.accent }}>
            {seen ? (
              <>
                <MailOpen className="w-3.5 h-3.5" />
                <span>Read</span>
              </>
            ) : (
              <span>0{w.id}</span>
            )}
          </span>
        </div>

        <div
          className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 mt-6 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em]" style={{ color: w.accent }}>
            {w.theme}
          </p>
          <h2 className="font-display text-xl sm:text-2xl text-[#361a2a] leading-snug">
            {w.title}
          </h2>
          <p className="pt-1 text-xs font-semibold" style={{ color: w.accent }}>
            {seen ? 'Open again →' : 'Tap to unwrap wish →'}
          </p>
        </div>
      </button>
    );
  };

  return (
    <section className="relative min-h-[100svh] w-full pt-20 pb-28 px-4 text-[#361a2a]">
      {/* Cotton-Cloud Wish Terrace Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#fff4f0]">
        <img
          src={ASSETS.butterflyDreamland}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-78 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 22% 18%, rgba(245,178,200,0.3), transparent 44%), radial-gradient(circle at 78% 22%, rgba(245,203,122,0.28), transparent 44%), linear-gradient(175deg, rgba(255,250,246,0.82) 0%, rgba(255,241,244,0.74) 55%, rgba(255,245,237,0.88) 100%)',
          }}
        />
      </div>

      {/* Gentle Floating Butterflies */}
      <span className="fixed top-28 left-[8%] text-2xl animate-butterfly pointer-events-none opacity-75" aria-hidden="true">🦋</span>
      <span className="fixed top-48 right-[9%] text-xl animate-butterfly pointer-events-none opacity-65" style={{ animationDelay: '2s' }} aria-hidden="true">🦋</span>

      {/* Released Sky Lanterns rendered via portal above modal & nav */}
      {typeof document !== 'undefined' &&
        lanterns.length > 0 &&
        createPortal(
          <div className="fixed inset-0 pointer-events-none z-[70] overflow-hidden" aria-hidden="true">
            {lanterns.map((l) => (
              <div
                key={l.id}
                style={{ left: `${l.left}%`, bottom: '10%' }}
                className="absolute flex flex-col items-center gap-1 animate-lantern-rise"
              >
                <span className="w-12 h-14 rounded-2xl bg-gradient-to-b from-[#fff5cc] via-[#ffd382] to-[#f49d6e] shadow-[0_0_28px_rgba(255,214,102,0.9)] border border-white/85 flex items-center justify-center text-xl">
                  {l.emoji}
                </span>
                <span className="text-[10px] font-mono font-bold text-[#6e3a18] bg-white/90 px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap">
                  {l.title}
                </span>
              </div>
            ))}
          </div>,
          document.body
        )}

      <div className="max-w-5xl mx-auto space-y-9">
        <header className="text-center max-w-2xl mx-auto animate-fade-up space-y-2.5">
          <div className="flex items-center justify-center gap-3 text-[11px] font-mono tracking-[0.24em] text-[#a4496d] uppercase tabular-nums">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#d4a04a]" aria-hidden="true" />
            <span>05 · Cotton-Cloud Terrace · {viewedWishes.length}/{WISHES.length} Opened</span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#d4a04a]" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl sm:text-5xl text-[#361a2a] leading-tight">
            Five Special Wishes for 2027
          </h1>
          <div className="flex items-center justify-center gap-2.5 py-0.5" aria-hidden="true">
            <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#d4a04a]/75" />
            <span className="w-2 h-2 rotate-45 bg-gradient-to-br from-[#f8dca0] to-[#c48b2f]" />
            <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#d4a04a]/75" />
          </div>
          <p className="text-sm sm:text-base text-[#663e52] leading-relaxed">
            Sugar clouds ke upar se 5 bilkul special aur dil se likhi hui wishes—har card apna alag New Year blessing lekar aata hai!
          </p>
        </header>

        {/* Refined Satin-Rimmed Gold Progress Strip */}
        <div className="max-w-sm mx-auto space-y-2 px-4 py-3 rounded-2xl bg-[#fffaf5]/80 border border-[#d9a64c]/45 shadow-[0_8px_24px_rgba(72,26,48,0.08)]">
          <div className="h-2.5 rounded-full bg-[#381929]/12 border border-[#d9a64c]/45 overflow-hidden shadow-inner p-[1px]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((viewedWishes.length / WISHES.length) * 100))}%`,
                background: 'linear-gradient(90deg, #b83b6e 0%, #c98838 55%, #ffe08a 100%)',
              }}
            />
          </div>
          <p className="text-center text-xs text-[#6d4157] tabular-nums">
            {releasedIds.length >= WISHES.length
              ? 'Saare 5 wish lanterns 2027 sky mein release ho gaye — may every single one come true! ✨'
              : viewedWishes.length >= WISHES.length
              ? `All 5 opened · ${releasedIds.length}/5 released into the 2027 sky`
              : `${WISHES.length - viewedWishes.length} more wish${WISHES.length - viewedWishes.length === 1 ? '' : 'es'} waiting · ${releasedIds.length}/5 sky lanterns lit`}
          </p>
        </div>

        {/* Balanced Luxury 3 + 2 Envelope Grid */}
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topRow.map((w, idx) => renderCard(w, idx))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {bottomRow.map((w, idx) => renderCard(w, idx + 3))}
          </div>
        </div>

        <div className="text-center pt-3">
          <button
            type="button"
            onClick={() => {
              sfx.pageTurn();
              onNext();
            }}
            className="candy-cocoa-cta inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-semibold cursor-pointer hover:brightness-110 transition"
          >
            <span>Next: Enchanted Chocolate Forest</span>
            <ArrowRight className="w-4 h-4 text-[#f5cb7a]" />
          </button>
        </div>
      </div>

      {/* Opened Wish Letter Modal (portaled to body so TopNav/ChapterGuide never overlap it) */}
      {typeof document !== 'undefined' &&
        activeWish &&
        openIdx !== null &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label={activeWish.title}
          >
            <button
              type="button"
              aria-label="Close wish"
              onClick={closeModal}
              className="fixed inset-0 bg-[#1e0c21]/74 backdrop-blur-xs cursor-pointer"
            />
            <article
              key={wishesDone ? 'done' : activeWish.id}
              className="relative z-10 w-full max-w-lg max-h-[90svh] overflow-y-auto my-auto rounded-[32px] p-7 sm:p-10 shadow-[0_32px_90px_rgba(18,5,14,0.52),inset_0_0_0_1px_rgba(255,255,255,0.9)] border-2 border-[#d9a64c] animate-bloom-pop"
              style={{ background: activeWish.surface }}
            >
              <span className="pointer-events-none absolute inset-2.5 rounded-[24px] border border-[#d9a64c]/48" aria-hidden="true" />
              <span className="pointer-events-none absolute top-4 left-4 w-2 h-2 rotate-45 bg-[#d9a64c]/85" aria-hidden="true" />
              <span className="pointer-events-none absolute top-4 right-4 w-2 h-2 rotate-45 bg-[#d9a64c]/85" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-4 left-4 w-2 h-2 rotate-45 bg-[#d9a64c]/85" aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-4 right-4 w-2 h-2 rotate-45 bg-[#d9a64c]/85" aria-hidden="true" />
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="sticky top-0 float-right -mt-1 -mr-1 p-2 rounded-full bg-white/95 hover:bg-white text-[#361a2a] border border-[#d9a64c]/55 shadow-sm cursor-pointer z-20"
              >
                <X className="w-4 h-4" />
              </button>

              {wishesDone ? (
                <div className="py-6 text-center space-y-4 animate-bloom-pop clear-both">
                  <div className="text-5xl">✨</div>
                  <p className="text-xs font-mono uppercase tracking-[0.2em]" style={{ color: activeWish.accent }}>
                    All {WISHES.length} Wishes Complete
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#361a2a]">
                    Saari 5 Wishes Padh Li!
                  </h2>
                  <p className="text-sm sm:text-base text-[#543043] leading-relaxed">
                    Parita, may every single one of these wishes sparkle brighter than candy-lit skies in 2027! Chaaho toh neeche se phir se padh sakti ho ✨
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openWish(0)}
                      className="px-4 py-2.5 rounded-xl bg-white/90 border border-[#e3b2c4]/60 text-xs font-semibold text-[#361a2a] hover:bg-white cursor-pointer"
                    >
                      Read From Wish 1
                    </button>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="px-5 py-2.5 rounded-xl bg-[#381929] text-[#ffe8ba] text-xs font-bold hover:bg-[#4e2239] cursor-pointer"
                    >
                      Back to Wishes Terrace
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2 pr-8 text-xs font-mono" style={{ color: activeWish.accent }}>
                    <span className="text-2xl">{WISH_EMOJIS[openIdx % WISH_EMOJIS.length]}</span>
                    <span>Wish 0{activeWish.id} of 0{WISHES.length} · {activeWish.theme}</span>
                  </div>

                  <h2 className="mt-3 font-display text-2xl sm:text-3xl text-[#361a2a] leading-snug">
                    {activeWish.title}
                  </h2>

                  <div className="gold-divider my-5">
                    <Sparkles className="w-3.5 h-3.5" style={{ color: activeWish.accent }} />
                  </div>

                  <p className="text-base sm:text-lg text-[#4f2a3d] leading-relaxed">
                    {activeWish.body}
                  </p>

                  <p
                    className="mt-6 pt-4 border-t border-[#e3b2c4]/45 font-serif-accent italic text-xl sm:text-2xl"
                    style={{ color: activeWish.accent }}
                  >
                    {activeWish.closing}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={openIdx === 0}
                      onClick={() => openWish(Math.max(0, openIdx - 1))}
                      className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white/90 border border-[#e3b2c4]/45 text-xs font-semibold text-[#361a2a] hover:bg-white disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => releaseToSky(openIdx)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#f6cf7f] to-[#d99536] text-[#28121f] text-xs font-bold shadow-md hover:brightness-105 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{releasedIds.includes(activeWish.id) ? 'Sent to Sky Again' : 'Send to 2027 Sky'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (openIdx < WISHES.length - 1) {
                          openWish(openIdx + 1);
                        } else {
                          sfx.victory();
                          setWishesDone(true);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[#381929] text-[#ffe8ba] text-xs font-semibold hover:bg-[#4e2239] cursor-pointer"
                    >
                      {openIdx < WISHES.length - 1 ? (
                        <>Next <ChevronRight className="w-4 h-4" /></>
                      ) : (
                        <>Finish Wishes ✨</>
                      )}
                    </button>
                  </div>
                </>
              )}
            </article>
          </div>,
          document.body
        )}
    </section>
  );
};
