import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ASSETS, FINALE_CONTENT } from '../../data/wonderlandData';
import {
  AudioLoadStatus,
  getAudioLoadStatus,
  sfx,
} from '../../utils/sound';

interface FinaleChapterProps {
  sfxMuted: boolean;
  sfxVolume: number;
  onToggleSfx: () => void;
  onChangeSfxVolume: (volume: number) => void;
  onNext: () => void;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  vx: number;
  targetY: number;
  color: string;
  big: boolean;
  trail: { x: number; y: number }[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  gravity: number;
}

const PALETTE = [
  '#ffd166',
  '#ff85b3',
  '#7ce8e0',
  '#c8a2ff',
  '#ffe5a3',
  '#7cd4ff',
  '#ff9f68',
];

export const FinaleChapter: React.FC<FinaleChapterProps> = ({
  sfxMuted,
  sfxVolume,
  onToggleSfx,
  onChangeSfxVolume,
  onNext,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const runningRef = useRef(true);
  const audioStartedRef = useRef(false);
  const sfxMutedRef = useRef(sfxMuted);
  const mountedRef = useRef(true);
  const pendingTimersRef = useRef<number[]>([]);
  const countdownTimerRef = useRef<number | null>(null);

  const [showActive, setShowActive] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioStatus, setAudioStatus] = useState<AudioLoadStatus>(getAudioLoadStatus());
  const [burstCount, setBurstCount] = useState(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [celebrated2027, setCelebrated2027] = useState(false);

  useEffect(() => {
    sfxMutedRef.current = sfxMuted;
  }, [sfxMuted]);

  useEffect(() => {
    runningRef.current = showActive;
  }, [showActive]);

  const spawnBurstAt = useCallback((x: number, y: number, color: string, big: boolean, withSound: boolean) => {
    const count = big ? 76 : 46;
    const isRing = Math.random() < 0.28;
    const secondary = PALETTE[Math.floor(Math.random() * PALETTE.length)];

    for (let i = 0; i < count; i++) {
      const angle = isRing
        ? (Math.PI * 2 * i) / count
        : Math.random() * Math.PI * 2;
      const speed = isRing
        ? (big ? 4.4 : 3.2) + (Math.random() - 0.5) * 0.6
        : Math.pow(Math.random(), 0.55) * (big ? 6.2 : 4.2) + 0.8;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: (big ? 0.009 : 0.013) + Math.random() * 0.009,
        size: big ? 1.8 + Math.random() * 2.2 : 1.4 + Math.random() * 1.6,
        color: Math.random() < 0.25 ? secondary : color,
        gravity: 0.055 + Math.random() * 0.025,
      });
    }

    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = Math.random() * 1.8;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 0.95,
        decay: 0.04,
        size: 2.6,
        color: '#fff9e6',
        gravity: 0.02,
      });
    }

    setBurstCount((c) => c + 1);

    if (withSound && audioStartedRef.current && !sfxMutedRef.current) {
      const w = window.innerWidth || 1000;
      const pan = Math.max(-0.8, Math.min(0.8, (x / w) * 2 - 1));
      sfx.patakheBurst(big, pan);
      if (big && Math.random() < 0.45) {
        window.setTimeout(() => {
          if (audioStartedRef.current && !sfxMutedRef.current) sfx.goldenCrackle();
        }, 280);
      }
    }
  }, []);

  const launchRocket = useCallback((customX?: number, bigChance = 0.42) => {
    const w = window.innerWidth || 1000;
    const h = window.innerHeight || 700;
    const x = customX ?? w * (0.08 + Math.random() * 0.84);
    const targetY = h * (0.14 + Math.random() * 0.36);
    const big = Math.random() < bigChance;
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    rocketsRef.current.push({
      x,
      y: h + 8,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(9.2 + Math.random() * 3.4),
      targetY,
      color,
      big,
      trail: [],
    });

    if (audioStartedRef.current && !sfxMutedRef.current) {
      const pan = Math.max(-0.8, Math.min(0.8, (x / w) * 2 - 1));
      sfx.rocketLaunch(pan);
    }
  }, []);

  const launchGrandSalvo = useCallback(() => {
    const w = window.innerWidth || 1000;
    sfx.playFireworkSalvo();
    [0.14, 0.32, 0.5, 0.68, 0.86].forEach((ratio, idx) => {
      const tid = window.setTimeout(() => {
        if (mountedRef.current) launchRocket(w * ratio, 0.85);
      }, idx * 180);
      pendingTimersRef.current.push(tid);
    });
    const finalTid = window.setTimeout(() => {
      if (mountedRef.current) {
        launchRocket(w * 0.25, 0.9);
        launchRocket(w * 0.75, 0.9);
      }
    }, 1150);
    pendingTimersRef.current.push(finalTid);
  }, [launchRocket]);

  // Fireworks canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let nextLaunchTimer: number | null = null;

    const scheduleNext = () => {
      const delay = 1400 + Math.random() * 1450;
      nextLaunchTimer = window.setTimeout(() => {
        if (!mountedRef.current) return;
        if (runningRef.current) {
          launchRocket(undefined, 0.45);
          if (Math.random() < 0.35) {
            const extraTid = window.setTimeout(() => {
              if (mountedRef.current && runningRef.current) launchRocket(undefined, 0.35);
            }, 260);
            pendingTimersRef.current.push(extraTid);
          }
        }
        scheduleNext();
      }, delay);
    };

    // Visual-only starter rockets immediately (sound only after user gesture)
    launchRocket(window.innerWidth * 0.25, 0.6);
    const starterTid = window.setTimeout(() => {
      if (mountedRef.current) launchRocket(window.innerWidth * 0.74, 0.5);
    }, 420);
    pendingTimersRef.current.push(starterTid);
    scheduleNext();

    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.085;

        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.2 + ratio * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 224, 150, ${ratio * 0.55})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fff5d6';
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.4) {
          spawnBurstAt(r.x, r.y, r.color, r.big, true);
          rocketsRef.current.splice(i, 1);
        }
      }

      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const s = sparksRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.982;
        s.vy = s.vy * 0.982 + s.gravity;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02 || s.y > h + 20) {
          sparksRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        rocketsRef.current.length > 0 ||
        sparksRef.current.length > 0
      ) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      mountedRef.current = false;
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
      if (nextLaunchTimer !== null) window.clearTimeout(nextLaunchTimer);
      pendingTimersRef.current.forEach((tid) => window.clearTimeout(tid));
      pendingTimersRef.current = [];
      if (countdownTimerRef.current !== null) window.clearInterval(countdownTimerRef.current);
      sfx.cancelScheduledFireworks();
      audioStartedRef.current = false;
    };
  }, [launchRocket, spawnBurstAt]);

  const handleStartCountdown = () => {
    sfx.unlockAudio();
    audioStartedRef.current = true;
    setAudioEnabled(true);
    if (sfxMuted) onToggleSfx();
    setShowActive(true);
    setCelebrated2027(false);
    setAudioStatus('loading');
    void sfx.preloadFireworksAudio().then(() => {
      setAudioStatus(getAudioLoadStatus());
    });

    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
    }

    let current = 5;
    setCountdown(current);
    sfx.countdownTick(false);
    launchRocket(window.innerWidth * 0.18, 0.45);

    countdownTimerRef.current = window.setInterval(() => {
      current -= 1;
      if (current > 0) {
        setCountdown(current);
        sfx.countdownTick(false);
        launchRocket(undefined, 0.5);
      } else {
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdown(null);
        setCelebrated2027(true);
        sfx.countdownTick(true);
        launchGrandSalvo();
      }
    }, 950);
  };

  const handleCanvasTap = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input')) return;
    if (!audioStartedRef.current) {
      sfx.unlockAudio();
      audioStartedRef.current = true;
      setAudioEnabled(true);
      void sfx.preloadFireworksAudio().then(() => setAudioStatus(getAudioLoadStatus()));
    }
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    spawnBurstAt(e.clientX, e.clientY, color, Math.random() < 0.55, true);
  };

  return (
    <section
      onClick={handleCanvasTap}
      className="relative min-h-[100svh] pt-20 pb-28 overflow-x-clip bg-[#140718] text-[#fbf2ec] select-none cursor-crosshair"
    >
      {/* Grand Luxury Candy Castle Midnight Celebration Backdrop */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-[#140715]">
        <img
          src={ASSETS.finaleCastle}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-62 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 22%, rgba(116,44,82,0.28), transparent 52%), linear-gradient(180deg, rgba(22,7,20,0.74) 0%, rgba(38,14,34,0.58) 46%, rgba(18,6,18,0.9) 100%)',
          }}
        />
      </div>

      {/* Live Multi-Layer Fireworks Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-10 pointer-events-none"
        aria-hidden="true"
      />

      {/* Fullscreen Countdown Number Overlay */}
      {countdown !== null && (
        <div
          className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center bg-[#140718]/50 backdrop-blur-[2px]"
          aria-live="assertive"
        >
          <div className="text-center animate-page-reveal" key={countdown}>
            <p className="text-xs font-mono uppercase tracking-[0.35em] text-[#f2c46d]">
              New Year 2027 in
            </p>
            <div className="mt-2 font-display text-[8rem] sm:text-[11rem] leading-none text-gold-gradient drop-shadow-[0_12px_40px_rgba(242,196,109,0.55)] tabular-nums">
              {countdown}
            </div>
          </div>
        </div>
      )}

      {/* Crisp Readable Foreground */}
      <div className="relative z-20 max-w-3xl mx-auto px-4 sm:px-6 cursor-default">
        {/* Controls Bar */}
        <div className="rounded-2xl candy-glass-dark p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleStartCountdown}
              disabled={countdown !== null}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#f2c46d] to-[#e6a94e] text-[#171126] text-xs sm:text-sm font-semibold hover:brightness-105 transition shadow-md cursor-pointer disabled:opacity-60"
            >
              {celebrated2027 ? <RotateCcw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              <span>
                {countdown !== null
                  ? `Counting down… ${countdown}`
                  : celebrated2027
                  ? 'Replay 2027 Countdown'
                  : FINALE_CONTENT.launchButton}
              </span>
            </button>

            {audioEnabled && countdown === null && (
              <button
                type="button"
                onClick={launchGrandSalvo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#f2c46d]/18 border border-[#f2c46d]/40 text-xs font-semibold text-[#ffe3a3] hover:bg-[#f2c46d]/28 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Grand Salvo</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowActive((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs font-medium text-white hover:bg-white/16 transition cursor-pointer"
            >
              {showActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{showActive ? 'Pause Sky' : 'Resume Sky'}</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxMuted ? 'Unmute fireworks' : 'Mute fireworks'}
              className="p-2 rounded-lg bg-white/8 hover:bg-white/16 text-[#f2c46d] cursor-pointer"
            >
              {sfxMuted ? <VolumeX className="w-4 h-4 text-white/50" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <label className="flex items-center gap-2 text-xs text-white/80">
              <span className="hidden sm:inline">Volume</span>
              <input
                type="range"
                min={5}
                max={100}
                value={Math.round(sfxVolume * 100)}
                onChange={(e) => onChangeSfxVolume(Number(e.target.value) / 100)}
                aria-label="Fireworks sound volume"
                className="w-20 sm:w-24 accent-[#f2c46d] cursor-pointer"
              />
            </label>
          </div>

          <p className="w-full text-[11px] text-white/60">
            {!audioEnabled
              ? 'Tap “Start 2027 Countdown” or tap anywhere in the sky to launch real recorded fireworks audio.'
              : audioStatus === 'ready'
              ? `Real recorded fireworks audio active · Tap anywhere in the sky to burst more! (${burstCount} bursts)`
              : audioStatus === 'loading'
              ? 'Loading recorded fireworks audio…'
              : `Playing ambient fireworks fallback · Tap anywhere to launch! (${burstCount} bursts)`}
          </p>
        </div>

        {/* New Year 2027 Celebration Banner after Countdown */}
        {celebrated2027 && (
          <div className="mt-6 rounded-3xl border border-[#f2c46d]/48 bg-gradient-to-r from-[#3a1638]/92 via-[#28102b]/92 to-[#4a2232]/92 px-6 py-7 text-center shadow-2xl animate-page-reveal">
            <p className="text-xs font-mono uppercase tracking-[0.28em] text-[#ffe08a]">
              Countdown Complete
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl text-gold-gradient">
              Happy New Year 2027, Parita!
            </h2>
            <p className="mt-2 text-sm text-[#f3e4e9]">
              Naye sapne, naye adventures, positive surprises aur endless smiles—yahi rahe 2027 ki vibe!
            </p>
          </div>
        )}

        {/* Final Message Card */}
        <article className="relative mt-8 rounded-3xl candy-glass-dark p-7 sm:p-11 animate-fade-up overflow-hidden">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[85%] h-40 rounded-full blur-3xl opacity-25"
            style={{ background: 'radial-gradient(circle, #f2c46d 0%, transparent 70%)' }}
            aria-hidden="true"
          />
          <p className="relative z-10 text-xs font-mono uppercase tracking-[0.22em] text-[#f2c46d]">
            {FINALE_CONTENT.kicker}
          </p>
          <h1 className="relative z-10 mt-3 font-display text-3xl sm:text-5xl leading-tight text-gold-gradient">
            {FINALE_CONTENT.headline}
          </h1>

          <div className="gold-divider my-6">
            <Sparkles className="w-4 h-4 text-[#f2c46d]" />
          </div>

          <div className="space-y-4 text-sm sm:text-base text-[#eceaf5] leading-relaxed">
            {FINALE_CONTENT.paragraphs.map((para, i) => {
              const isHeroWish =
                para.includes('HAPPYYYY NEW YEAR 2027') ||
                para.includes('HAPPY NEW YEAR 2027') ||
                para.includes("LET'S MAKE SOME MEMORIES IN 2027");
              const isDividerLine =
                para.startsWith('NOW WAITTT') || para.startsWith('Aur ab meri ek dil se');
              if (isHeroWish) {
                return (
                  <p
                    key={i}
                    className="font-display text-xl sm:text-2xl text-[#ffe3a3] text-center py-2 leading-snug"
                  >
                    {para}
                  </p>
                );
              }
              if (isDividerLine) {
                return (
                  <p
                    key={i}
                    className="pt-3 text-sm sm:text-base font-semibold text-[#ffd166]"
                  >
                    {para}
                  </p>
                );
              }
              return <p key={i}>{para}</p>;
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 text-right">
            <p className="font-display text-2xl sm:text-3xl text-gold-gradient">
              {FINALE_CONTENT.closingLine}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onNext();
              }}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#f2c46d] text-[#240d28] text-sm font-semibold hover:bg-[#f7d48c] transition shadow-lg cursor-pointer"
            >
              <span>Claim New Year 2027 Certificate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};
