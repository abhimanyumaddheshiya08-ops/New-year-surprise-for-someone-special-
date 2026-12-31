import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gift,
  MailOpen,
  RotateCw,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  ASSETS,
  GIFTS,
  HAPPINESS_CAPSULES,
  INFINITY_STARS,
  MEMORY_BOX_CARDS,
  MEMORY_BOX_LETTER,
} from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface GiftsChapterProps {
  openedGifts: string[];
  onOpenGift: (id: string) => void;
  onNext: () => void;
}

type GiftId = 'memory-box' | 'happiness-machine' | 'infinity-star';

const GIFT_VISUALS: Record<
  GiftId,
  { emoji: string; grad: string; ribbon: string; btnText: string; tag: string }
> = {
  'memory-box': {
    emoji: '💝',
    grad: 'linear-gradient(145deg, #ff7eb3 0%, #c93b6f 100%)',
    ribbon: '#ffe3ef',
    btnText: 'Unwrap Box',
    tag: '4 Flip Cards + Secret Letter',
  },
  'happiness-machine': {
    emoji: '🎰',
    grad: 'linear-gradient(145deg, #ffc46b 0%, #d46d1e 100%)',
    ribbon: '#fff1d1',
    btnText: 'Pull Slot Lever',
    tag: '3-Reel Slots + Bubble Pop',
  },
  'infinity-star': {
    emoji: '🌟',
    grad: 'linear-gradient(145deg, #9b64b8 0%, #4d1e5a 100%)',
    ribbon: '#f2dff7',
    btnText: 'Light the Sky',
    tag: 'Interactive Constellation',
  },
};

const SLOT_ICONS = ['🎉', '😂', '✨', '🍫', '🌸', '🎀', '💫'];

const BUBBLES = [
  { label: 'Chill', emoji: '🧊', color: '#c95c88' },
  { label: 'Laugh', emoji: '😂', color: '#d49438' },
  { label: 'Snack', emoji: '🍕', color: '#b86246' },
  { label: 'Peace', emoji: '🌿', color: '#8a529c' },
  { label: 'Spark', emoji: '✨', color: '#c78a40' },
  { label: 'Magic', emoji: '🪄', color: '#b84266' },
  { label: 'Vibe', emoji: '🎵', color: '#d66894' },
  { label: 'Dream', emoji: '🌙', color: '#6b3e7e' },
  { label: 'Shine', emoji: '🌟', color: '#c87f2c' },
];

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

export const GiftsChapter: React.FC<GiftsChapterProps> = ({
  openedGifts,
  onOpenGift,
  onNext,
}) => {
  const [openGiftId, setOpenGiftId] = useState<GiftId | null>(null);
  const [shakingId, setShakingId] = useState<GiftId | null>(null);
  const [unwrappingTaps, setUnwrappingTaps] = useState<Record<string, number>>({});
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  // Gift 1: Memory Box
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [sealBroken, setSealBroken] = useState(false);

  // Gift 2: 3-Reel Slot Machine + Bubble Pop (strict end before explicit replay)
  const [reels, setReels] = useState<[string, string, string]>(['🎉', '✨', '🌸']);
  const [capsuleIdx, setCapsuleIdx] = useState<number | null>(null);
  const [capsulesFinished, setCapsulesFinished] = useState(false);
  const [capsuleSeq, setCapsuleSeq] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);
  const [popCount, setPopCount] = useState(0);

  // Gift 3: Infinity Star Constellation (no silent wrap from 5 -> 1)
  const [activeStarIdx, setActiveStarIdx] = useState(0);
  const [starsDone, setStarsDone] = useState(false);
  const [litStars, setLitStars] = useState<number[]>([0]);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) window.clearInterval(spinTimerRef.current);
    };
  }, []);

  const spawnBurst = (emojiList: string[]) => {
    const now = Date.now();
    const created: BurstParticle[] = Array.from({ length: 10 }, (_, i) => ({
      id: now + i,
      x: 20 + Math.random() * 60,
      y: 25 + Math.random() * 45,
      emoji: emojiList[i % emojiList.length],
    }));
    setBursts((prev) => [...prev, ...created]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => !created.some((c) => c.id === b.id)));
    }, 950);
  };

  const handleGiftTap = (id: GiftId) => {
    if (openedGifts.includes(id)) {
      sfx.giftOpen();
      setOpenGiftId(id);
      return;
    }
    const nextTap = (unwrappingTaps[id] ?? 0) + 1;
    setUnwrappingTaps((p) => ({ ...p, [id]: nextTap }));
    setShakingId(id);
    window.setTimeout(() => setShakingId(null), 260);

    if (nextTap < 2) {
      sfx.ribbonSnap();
      spawnBurst(['🎀', '✨', '💫']);
      return;
    }

    sfx.giftOpen();
    sfx.applause();
    spawnBurst(['🎉', '✨', '💗', '🎊', '🌟']);
    onOpenGift(id);
    setOpenGiftId(id);
  };

  const handlePull = () => {
    if (spinning) return;
    setSpinning(true);
    sfx.coin();
    let tick = 0;
    if (spinTimerRef.current !== null) window.clearInterval(spinTimerRef.current);
    spinTimerRef.current = window.setInterval(() => {
      tick++;
      setReels([
        SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
        SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
        SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)],
      ]);
      sfx.click();
      if (tick >= 9) {
        if (spinTimerRef.current !== null) {
          window.clearInterval(spinTimerRef.current);
          spinTimerRef.current = null;
        }
        const lucky = SLOT_ICONS[Math.floor(Math.random() * SLOT_ICONS.length)];
        const isJackpot = Math.random() < 0.45;
        setReels(
          isJackpot
            ? [lucky, lucky, lucky]
            : [lucky, SLOT_ICONS[(tick + 2) % SLOT_ICONS.length], lucky]
        );
        if (capsulesFinished) {
          setCapsulesFinished(false);
          setCapsuleIdx(0);
        } else if (capsuleIdx === null) {
          setCapsuleIdx(0);
        } else if (capsuleIdx + 1 >= HAPPINESS_CAPSULES.length) {
          setCapsulesFinished(true);
          setCapsuleIdx(HAPPINESS_CAPSULES.length - 1);
        } else {
          setCapsuleIdx(capsuleIdx + 1);
        }
        setCapsuleSeq((n) => n + 1);
        setSpinning(false);
        if (isJackpot) {
          sfx.victory();
          spawnBurst(['🎊', '⭐', '🎉', '✨']);
        } else {
          sfx.sparkle();
        }
      }
    }, 85);
  };

  const handlePickStar = (idx: number) => {
    sfx.note(idx + 2);
    setStarsDone(false);
    setActiveStarIdx(idx);
    setLitStars((prev) => {
      const next = prev.includes(idx) ? prev : [...prev, idx];
      if (next.length === 5 && prev.length < 5) {
        sfx.victory();
        spawnBurst(['🌟', '✨', '💫', '🎆']);
      }
      return next;
    });
  };

  const currentCapsule = capsuleIdx !== null ? HAPPINESS_CAPSULES[capsuleIdx] : null;
  const activeStar = INFINITY_STARS[activeStarIdx];
  const flippedCount = Object.values(flipped).filter(Boolean).length;

  return (
    <section className="relative min-h-[100svh] pt-20 pb-28 overflow-x-clip bg-[#fff7f5] text-[#361a2a]">
      {/* Royal Candy Gift Gallery Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#fff5f2]">
        <img src={ASSETS.cloudParadise} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-58 animate-ken-burns" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 18%, rgba(227,178,196,0.34), transparent 44%), radial-gradient(circle at 80% 14%, rgba(226,180,124,0.32), transparent 44%), linear-gradient(180deg, rgba(255,248,244,0.82) 0%, rgba(252,238,236,0.78) 55%, rgba(247,231,229,0.92) 100%)',
          }}
        />
      </div>

      {/* Floating confetti/sparkle bursts */}
      <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden">
        {bursts.map((b) => (
          <span
            key={b.id}
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
            className="absolute text-3xl animate-bloom-pop drop-shadow-md"
          >
            {b.emoji}
          </span>
        ))}
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <header className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#b44872] tabular-nums">
            08 · Royal Candy Gallery · {openedGifts.length}/3 Unwrapped
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-[#361a2a]">
            Royal Candy Gift Gallery
          </h1>
          <div className="mt-2 flex items-center justify-center gap-2.5" aria-hidden="true">
            <span className="w-12 h-px bg-gradient-to-r from-transparent to-[#c9953b]/75" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#c9953b]" />
            <span className="w-12 h-px bg-gradient-to-l from-transparent to-[#c9953b]/75" />
          </div>
          <p className="mt-2.5 text-sm sm:text-base text-[#664152]">
            {openGiftId === null
              ? 'Pehle satin ribbon todne ke liye box pe 2 baar tap karo—har gift box mein alag surprise chhupa hai!'
              : 'Kamaal! Upar wale button se wapas jaake baaki candy surprises bhi unlock karo.'}
          </p>
        </header>

        {/* STEP A: Interactive Unwrap Gift Boxes */}
        {openGiftId === null && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-up">
            {GIFTS.map((gift) => {
              const vis = GIFT_VISUALS[gift.id];
              const opened = openedGifts.includes(gift.id);
              const taps = unwrappingTaps[gift.id] ?? 0;
              const isShaking = shakingId === gift.id;
              return (
                <button
                  key={gift.id}
                  type="button"
                  onClick={() => handleGiftTap(gift.id)}
                  className={`group relative overflow-hidden rounded-[30px] bg-gradient-to-b from-[#fffdf9] via-[#fffaf5] to-[#fbf0f4] border-2 border-[#d9a64c]/62 shadow-[0_22px_54px_rgba(54,26,42,0.14),inset_0_0_0_1px_rgba(255,255,255,0.9)] hover:shadow-[0_28px_66px_rgba(54,26,42,0.22)] hover:-translate-y-1.5 transition p-6 text-center cursor-pointer flex flex-col items-center justify-between gap-5 ${
                    isShaking ? 'scale-95 rotate-2' : ''
                  }`}
                >
                  <span className="pointer-events-none absolute inset-1.5 rounded-[23px] border border-[#e3b968]/32" aria-hidden="true" />
                  <span className="pointer-events-none absolute top-3 left-3 w-1.5 h-1.5 rotate-45 bg-[#d9a64c]/80" aria-hidden="true" />
                  <span className="pointer-events-none absolute top-3 right-3 w-1.5 h-1.5 rotate-45 bg-[#d9a64c]/80" aria-hidden="true" />

                  <div className="relative z-10 w-full flex items-center justify-between text-[11px] font-mono font-bold text-[#7c5364] tabular-nums">
                    <span>GIFT 0{gift.number}</span>
                    {opened ? (
                      <span className="inline-flex items-center gap-1 text-[#1c7c56]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Unwrapped
                      </span>
                    ) : taps === 1 ? (
                      <span className="text-[#c4507a] font-extrabold">1 more tap!</span>
                    ) : (
                      <span className="text-[#b87b2d]">Tap x2</span>
                    )}
                  </div>

                  {/* Tactile Gold-Rimmed Ribbon-Wrapped Gift Box */}
                  <div className="relative z-10 p-1.5 rounded-[30px] bg-gradient-to-br from-[#fff5d4] via-[#d9a64c]/75 to-[#9c6a1f]/75 shadow-[0_14px_34px_rgba(54,26,42,0.2)]">
                    <div
                      className="w-32 h-32 rounded-[25px] flex items-center justify-center text-5xl group-hover:scale-105 group-hover:-rotate-2 transition-transform relative overflow-hidden border border-white/60"
                      style={{ background: vis.grad }}
                    >
                      {!opened && (
                        <>
                          <span
                            className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3.5 opacity-85"
                            style={{ backgroundColor: vis.ribbon }}
                          />
                          <span
                            className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-3.5 opacity-85"
                            style={{ backgroundColor: vis.ribbon }}
                          />
                        </>
                      )}
                      <span
                        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/38 to-transparent animate-foil-shimmer"
                        aria-hidden="true"
                      />
                      <span className="relative z-10 drop-shadow-md">
                        {opened ? vis.emoji : taps === 1 ? '✨' : '🎁'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#b44872]">
                      {vis.tag}
                    </p>
                    <h2 className="font-display text-2xl text-[#361a2a]">{gift.title}</h2>
                    <p className="text-xs sm:text-sm text-[#664152] leading-relaxed">
                      {gift.subtitle}
                    </p>
                  </div>

                  <span
                    className="w-full py-3 rounded-2xl text-white text-sm font-bold shadow-md inline-flex items-center justify-center gap-2"
                    style={{ background: vis.grad }}
                  >
                    <Gift className="w-4 h-4" />
                    <span>
                      {opened ? 'Open Again' : taps === 1 ? 'Tap to Pop Open! ✨' : vis.btnText}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* STEP B: Opened Gift Stage */}
        {openGiftId !== null && (
          <div className="space-y-5 animate-bloom-pop">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setOpenGiftId(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fffdf9]/95 text-[#361a2a] text-xs sm:text-sm font-bold border border-[#e2b47c]/55 shadow-sm hover:bg-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Saare 3 Gifts Dikhao
            </button>

            {/* GIFT 1: MEMORY BOX + COUTURE WAX-SEAL LETTER */}
            {openGiftId === 'memory-box' && (
              <div className="relative rounded-[32px] bg-gradient-to-b from-[#fffdf9] via-[#fff6f9] to-[#fdf1e8] border-2 border-[#d9a64c]/80 shadow-[0_28px_72px_rgba(48,14,32,0.22),inset_0_0_0_1px_rgba(255,255,255,0.92)] p-6 sm:p-9 space-y-7">
                <span className="pointer-events-none absolute inset-2 rounded-[26px] border border-[#e3b968]/38" aria-hidden="true" />
                <div className="relative z-10 text-center space-y-1.5">
                  <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#b43665]">
                    ✦ Gift 01 · Royal Memory Box 💝 · {flippedCount}/4 Flipped ✦
                  </p>
                  <p className="text-sm text-[#614552]">
                    Saare 4 keepsake cards flip karo aur neeche wala secret 24K wax-seal letter kholo!
                  </p>
                </div>

                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {MEMORY_BOX_CARDS.map((card, i) => {
                    const isOpen = !!flipped[card.id];
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          sfx.cardFlip();
                          if (!isOpen) spawnBurst(['💗', '✨']);
                          setFlipped((p) => ({ ...p, [card.id]: !p[card.id] }));
                        }}
                        className={`relative min-h-[186px] rounded-[22px] p-5 border-2 text-left flex flex-col justify-between transition cursor-pointer hover:-translate-y-1 shadow-[0_14px_34px_rgba(64,22,42,0.12)] overflow-hidden ${
                          isOpen ? 'scale-[1.02] ring-1 ring-[#e2b664]/55' : ''
                        }`}
                        style={{
                          backgroundColor: isOpen ? '#fffdf9' : card.tint,
                          borderColor: isOpen ? '#d9a64c' : `${card.accent}66`,
                        }}
                      >
                        <span className="pointer-events-none absolute inset-1.5 rounded-[16px] border border-[#e3b968]/32" aria-hidden="true" />
                        <div className="relative z-10 flex items-center justify-between">
                          <span className="text-[11px] font-mono font-bold tracking-wider" style={{ color: card.accent }}>
                            ✦ Card 0{i + 1}
                          </span>
                          <span className="text-lg">{isOpen ? '💌' : '🔒'}</span>
                        </div>
                        {!isOpen ? (
                          <div className="relative z-10">
                            <h3 className="font-display text-lg text-[#24202e]">{card.title}</h3>
                            <p className="mt-1.5 text-xs font-bold" style={{ color: card.accent }}>
                              Tap to reveal →
                            </p>
                          </div>
                        ) : (
                          <p className="relative z-10 text-sm text-[#3c3645] leading-relaxed animate-fade-up">
                            {card.caption}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Couture Wax-Seal Secret Envelope */}
                {!sealBroken ? (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.ribbonSnap();
                      sfx.sparkle();
                      spawnBurst(['💌', '🌸', '✨', '💗']);
                      setSealBroken(true);
                    }}
                    className="relative z-10 w-full rounded-[28px] bg-gradient-to-r from-[#3a1628] via-[#4f1e36] to-[#3a1628] border-2 border-[#e2b664]/80 p-8 text-center shadow-[0_20px_50px_rgba(38,12,24,0.28)] hover:scale-[1.01] transition cursor-pointer space-y-2.5 overflow-hidden"
                  >
                    <span className="pointer-events-none absolute inset-2 rounded-[20px] border border-dashed border-[#f3cb77]/45" aria-hidden="true" />
                    <div className="relative z-10 w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-[#ffe9b5] via-[#d99d3b] to-[#8f5c18] text-[#2c1020] flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_2px_4px_rgba(255,255,255,0.85)] border-2 border-[#fff4d2] text-2xl">
                      💌
                    </div>
                    <p className="relative z-10 font-display text-2xl text-[#fff4de]">
                      Royal Wax-Seal Letter
                    </p>
                    <p className="relative z-10 text-xs font-mono font-bold tracking-[0.16em] uppercase text-[#f5cb7a]">
                      Tap 24K Seal to Break Open &amp; Read →
                    </p>
                  </button>
                ) : (
                  <div className="relative z-10 rounded-[28px] bg-gradient-to-br from-[#fffdf9] via-[#fff5f9] to-[#fdf3e4] border-2 border-[#d9a64c]/85 p-7 sm:p-9 shadow-[inset_0_2px_18px_rgba(120,62,24,0.08)] animate-bloom-pop space-y-3">
                    <span className="pointer-events-none absolute inset-2 rounded-[20px] border border-[#e3b968]/40" aria-hidden="true" />
                    <div className="relative z-10 flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.18em] text-[#b43665]">
                      <MailOpen className="w-4 h-4 text-[#cf953e]" /> A Letter From the Heart 💗
                    </div>
                    <p className="relative z-10 font-serif-accent italic text-lg sm:text-xl text-[#442535] leading-relaxed">
                      {MEMORY_BOX_LETTER}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* GIFT 2: ROYAL MAHOGANY-GOLD 3-REEL SLOT MACHINE + JEWEL BUBBLE POP */}
            {openGiftId === 'happiness-machine' && (
              <div className="relative rounded-[32px] bg-gradient-to-b from-[#fffdf9] via-[#fff5ec] to-[#f8ebdd] border-2 border-[#d9a64c]/80 shadow-[0_28px_72px_rgba(48,14,32,0.22),inset_0_0_0_1px_rgba(255,255,255,0.9)] p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <span className="pointer-events-none absolute inset-2 rounded-[26px] border border-[#e3b968]/35" aria-hidden="true" />
                <div className="relative z-10 rounded-[28px] bg-gradient-to-b from-[#3d182b] via-[#2b1020] to-[#1e0a16] border-2 border-[#e2b664] p-6 text-center space-y-5 shadow-[0_24px_56px_rgba(28,8,18,0.42),inset_0_0_0_1px_rgba(255,224,138,0.22)]">
                  <span className="pointer-events-none absolute top-3 left-3 w-2 h-2 rotate-45 bg-[#f2cb79]" aria-hidden="true" />
                  <span className="pointer-events-none absolute top-3 right-3 w-2 h-2 rotate-45 bg-[#f2cb79]" aria-hidden="true" />
                  <span className="pointer-events-none absolute bottom-3 left-3 w-2 h-2 rotate-45 bg-[#f2cb79]" aria-hidden="true" />
                  <span className="pointer-events-none absolute bottom-3 right-3 w-2 h-2 rotate-45 bg-[#f2cb79]" aria-hidden="true" />
                  <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#f5cb7a]">
                    ✦ Gift 02 · Royal Smile Slots 🎰 ✦
                  </p>

                  {/* 3 Brushed-Gold Reels */}
                  <div className="grid grid-cols-3 gap-2.5 bg-[#160812] p-3.5 rounded-2xl border-2 border-[#d9a042] shadow-[inset_0_4px_18px_rgba(0,0,0,0.65)]">
                    {reels.map((icon, i) => (
                      <div
                        key={i}
                        className={`h-20 rounded-xl bg-gradient-to-b from-[#fffdf7] via-[#fff5e2] to-[#f4e0b8] border border-[#e3b968]/80 flex items-center justify-center text-4xl shadow-md transition-transform ${
                          spinning ? 'animate-pulse scale-95' : 'scale-100'
                        }`}
                      >
                        {icon}
                      </div>
                    ))}
                  </div>

                  <div className="min-h-[126px] rounded-2xl bg-[#fffaf2] border-2 border-[#d9a64c]/65 p-4 flex items-center justify-center shadow-inner">
                    {currentCapsule ? (
                      <div key={capsuleSeq} className="animate-capsule-bounce space-y-2">
                        <div className="flex items-center justify-center gap-2">
                          <span
                            className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white shadow-xs"
                            style={{ backgroundColor: currentCapsule.color }}
                          >
                            {currentCapsule.badge}
                          </span>
                          <span className="text-[10px] font-mono text-[#8d6b47] tabular-nums">
                            #{(capsuleIdx ?? 0) + 1}/{HAPPINESS_CAPSULES.length}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base font-semibold text-[#2d2013]">
                          {currentCapsule.text}
                        </p>
                        {capsulesFinished && (
                          <p className="text-[11px] font-mono font-bold text-[#1c7c56]">
                            ✓ All {HAPPINESS_CAPSULES.length} capsules unlocked! Replay dabao to spin again.
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-[#6f5136]">
                        Satin gold lever kheecho aur apna 2027 lucky message jeeto! 😄
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handlePull}
                    disabled={spinning}
                    className="w-full inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#f6d892] via-[#d99d3b] to-[#b5781f] text-[#260e1b] text-sm font-bold border border-[#fff0c2] shadow-[0_12px_28px_rgba(0,0,0,0.35)] hover:scale-[1.02] active:scale-[0.97] transition cursor-pointer disabled:opacity-70"
                  >
                    <Sparkles className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                    <span>
                      {spinning
                        ? 'Spinning...'
                        : capsulesFinished
                        ? 'Replay From #1 🎰'
                        : currentCapsule
                        ? 'Next Capsule Spin! 🎰'
                        : 'Pull Gold Lever! 🎰'}
                    </span>
                  </button>
                </div>

                <div className="relative z-10 space-y-4 text-center lg:text-left">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-2xl text-[#361a2a]">
                      Jewel Bubble Pop 🫧
                    </h3>
                    <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-[#381929] text-[#f7d894] border border-[#e2b664]/65 tabular-nums">
                      Pops: {popCount}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#664152]">
                    Saare 9 jewel bubbles phod daalo! Har pop pe crunch sound &amp; gold sparkle ({popped.length}/9).
                  </p>
                  <div className="grid grid-cols-3 gap-3">
                    {BUBBLES.map((b, i) => {
                      const done = popped.includes(i);
                      return (
                        <button
                          key={b.label}
                          type="button"
                          onClick={() => {
                            sfx.pop(i + 1);
                            if (!done) setPopCount((c) => c + 1);
                            setPopped((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
                          }}
                          className={`aspect-square rounded-full flex flex-col items-center justify-center gap-0.5 text-xs font-bold transition cursor-pointer border-2 active:scale-75 ${
                            done
                              ? 'scale-90 bg-[#fbf2f5] text-[#a07d8d] border-dashed border-[#d9a64c]/60'
                              : 'text-white shadow-[0_12px_26px_rgba(48,14,32,0.22),inset_0_3px_8px_rgba(255,255,255,0.55)] hover:scale-108 border-[#f5d88e]/85'
                          }`}
                          style={!done ? { backgroundColor: b.color } : undefined}
                        >
                          <span className="text-lg">{done ? '💥' : b.emoji}</span>
                          <span>{done ? 'Pop!' : b.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  {popped.length === 9 && (
                    <button
                      type="button"
                      onClick={() => {
                        sfx.sparkle();
                        spawnBurst(['🫧', '✨']);
                        setPopped([]);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#a63d66] hover:underline cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Refill All 9 Bubbles
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* GIFT 3: ROYAL INFINITY STAR GALAXY */}
            {openGiftId === 'infinity-star' && (
              <div className="relative rounded-[32px] p-2 bg-gradient-to-br from-[#f2cb79]/75 via-[#6e2f56]/40 to-[#c98f32]/75 shadow-[0_32px_84px_rgba(20,5,16,0.48)]">
                <div className="rounded-[26px] overflow-hidden border border-[#f2cb79]/55 bg-[#1f0d26] text-white grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7 relative min-h-[360px] sm:min-h-[410px] bg-[radial-gradient(circle_at_30%_28%,_#5c2458_0%,_#2d1433_55%,_#140619_100%)] p-4 overflow-hidden">
                    <span className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-[#e3b968]/25" aria-hidden="true" />
                    <div className="absolute top-4 left-5 right-5 flex items-center justify-between text-xs font-mono z-10">
                      <span className="text-[#ffe08a]">
                        ✦ Connect Stars 1 → 5 ({litStars.length}/5 lit)
                      </span>
                      {litStars.length === 5 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#ffd166]/20 text-[#ffd166] font-bold border border-[#ffd166]/45">
                          ★ Constellation Complete!
                        </span>
                      )}
                    </div>
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    {INFINITY_STARS.slice(0, -1).map((s, idx) => {
                      const next = INFINITY_STARS[idx + 1];
                      const lit = litStars.includes(idx) && litStars.includes(idx + 1);
                      return (
                        <line
                          key={s.id}
                          x1={s.x}
                          y1={s.y}
                          x2={next.x}
                          y2={next.y}
                          stroke={lit ? 'rgba(255,214,102,0.95)' : 'rgba(255,255,255,0.22)'}
                          strokeWidth={lit ? '2.8' : '1.4'}
                          vectorEffect="non-scaling-stroke"
                          strokeDasharray={lit ? undefined : '4 4'}
                        />
                      );
                    })}
                  </svg>
                  {INFINITY_STARS.map((star, idx) => {
                    const active = idx === activeStarIdx;
                    const lit = litStars.includes(idx);
                    return (
                      <button
                        key={star.id}
                        type="button"
                        onClick={() => handlePickStar(idx)}
                        className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer flex flex-col items-center gap-1"
                        style={{ left: `${star.x}%`, top: `${star.y}%` }}
                      >
                        <span
                          className={`w-13 h-13 rounded-full flex items-center justify-center font-bold text-base transition ${
                            active
                              ? 'bg-[#ffd166] text-[#28102b] scale-118 shadow-[0_0_28px_rgba(255,209,102,0.95)]'
                              : lit
                              ? 'bg-[#e3b2c4]/32 text-[#ffe3a3] ring-2 ring-[#ffd166]/80'
                              : 'bg-white/15 text-white hover:bg-white/25'
                          }`}
                        >
                          {lit ? '★' : idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between bg-gradient-to-b from-[#331637] to-[#210d24] border-t lg:border-t-0 lg:border-l border-[#e3b968]/35">
                  <span className="pointer-events-none absolute top-3.5 right-3.5 w-2 h-2 rotate-45 bg-[#f2cb79]/75" aria-hidden="true" />
                  <div className="space-y-4">
                    {starsDone ? (
                      <>
                        <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#ffd166]">
                          All 5 Stars Complete ✓
                        </p>
                        <h3 className="font-display text-2xl sm:text-3xl text-[#ffe3a3]">
                          Constellation Lit for 2027! ✨
                        </h3>
                        <p className="text-base text-[#faeff2] leading-relaxed animate-fade-up">
                          Saare 5 stars chamak gaye, Parita! Har note sirf tumhare liye — chaaho toh neeche se dobara ghoom ke padh sakti ho ✨
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#e3b2c4] tabular-nums">
                          Gift 03 · Star #{activeStarIdx + 1} of 5
                        </p>
                        <h3 className="font-display text-2xl sm:text-3xl text-[#ffe3a3] flex items-center gap-2">
                          <Star className="w-6 h-6 fill-[#ffd166] text-[#ffd166]" />
                          {activeStar.title}
                        </h3>
                        <p className="text-base text-[#faeff2] leading-relaxed animate-fade-up" key={activeStar.id}>
                          {activeStar.note}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="mt-7 flex justify-between gap-2 pt-4 border-t border-white/10">
                    {starsDone ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setStarsDone(false);
                            handlePickStar(0);
                          }}
                          className="px-4 py-2 rounded-xl bg-white/12 text-xs font-semibold hover:bg-white/20 cursor-pointer"
                        >
                          Replay Star 1
                        </button>
                        <button
                          type="button"
                          onClick={() => setOpenGiftId(null)}
                          className="px-5 py-2 rounded-xl bg-[#ffd166] text-[#171226] text-xs font-bold hover:brightness-105 cursor-pointer"
                        >
                          Back to Gifts ✓
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={activeStarIdx === 0}
                          onClick={() => handlePickStar(Math.max(0, activeStarIdx - 1))}
                          className="px-4 py-2 rounded-xl bg-white/12 text-xs font-semibold hover:bg-white/20 disabled:opacity-35 cursor-pointer"
                        >
                          ← Prev
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (activeStarIdx < 4) {
                              handlePickStar(activeStarIdx + 1);
                            } else {
                              sfx.victory();
                              spawnBurst(['🌟', '✨', '💫', '🎆']);
                              setStarsDone(true);
                            }
                          }}
                          className="px-5 py-2 rounded-xl bg-[#ffd166] text-[#171226] text-xs font-bold hover:brightness-105 cursor-pointer"
                        >
                          {activeStarIdx < 4 ? 'Next Star →' : 'Finish Stars ✨'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNext();
            }}
            className="candy-cocoa-cta inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-semibold hover:brightness-110 transition cursor-pointer"
          >
            <span>Next: Grand Candy Celebration &amp; Fireworks</span>
            <ArrowRight className="w-4 h-4 text-[#f5cb7a]" />
          </button>
        </div>
      </div>
    </section>
  );
};
