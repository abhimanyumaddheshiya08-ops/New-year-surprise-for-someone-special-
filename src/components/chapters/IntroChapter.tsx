import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ASSETS } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface IntroChapterProps {
  onEnter: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

interface AmbientOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  color: string;
  phase: number;
}

const SPARK_COLORS = ['#ffe599', '#9be7ff', '#ffaad0', '#d8c2ff', '#ffffff'];

export const IntroChapter: React.FC<IntroChapterProps> = ({ onEnter }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shootersRef = useRef<ShootingStar[]>([]);
  const [unlockedMsg, setUnlockedMsg] = useState(false);

  // Full-viewport live animated sky canvas: floating bokeh, shooting stars, cursor magic trail & tap bursts
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const orbs: AmbientOrb[] = Array.from({ length: 24 }).map((_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 2 + Math.random() * 6,
      vy: -(0.18 + Math.random() * 0.42),
      vx: (Math.random() - 0.5) * 0.25,
      color: SPARK_COLORS[i % SPARK_COLORS.length],
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let frame = 0;

    const spawnShooter = () => {
      shootersRef.current.push({
        x: Math.random() * w * 0.75,
        y: Math.random() * h * 0.35,
        vx: 7 + Math.random() * 5,
        vy: 3.5 + Math.random() * 2.5,
        len: 75 + Math.random() * 55,
        alpha: 1,
      });
    };

    const shooterInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') spawnShooter();
    }, 2600);
    spawnShooter();

    const loop = () => {
      frame += 1;
      ctx.clearRect(0, 0, w, h);

      // Ambient floating bokeh lights
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.y < -20) {
          orb.y = h + 20;
          orb.x = Math.random() * w;
        }
        if (orb.x < -20) orb.x = w + 20;
        if (orb.x > w + 20) orb.x = -20;

        const twinkle = 0.45 + 0.5 * Math.sin(frame * 0.035 + orb.phase);
        ctx.save();
        ctx.globalAlpha = twinkle * 0.75;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = orb.color;
        ctx.shadowColor = orb.color;
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.restore();
      }

      // Shooting stars
      for (let i = shootersRef.current.length - 1; i >= 0; i--) {
        const s = shootersRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.018;
        if (s.alpha <= 0.02 || s.x > w + 120 || s.y > h + 120) {
          shootersRef.current.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.len, s.y - s.len * 0.5);
        grad.addColorStop(0, `rgba(255,245,205,${s.alpha})`);
        grad.addColorStop(1, 'rgba(255,245,205,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.len, s.y - s.len * 0.5);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${s.alpha})`;
        ctx.fill();
      }

      // Interactive cursor trail & tap burst particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy = p.vy * 0.96 + 0.04;
        p.alpha -= p.decay;
        if (p.alpha <= 0.02) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
      window.clearInterval(shooterInterval);
    };
  }, []);

  const spawnBurst = (x: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = count > 8 ? 1.5 + Math.random() * 4.5 : 0.4 + Math.random() * 1.4;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: count > 8 ? 1.8 + Math.random() * 2.8 : 1.2 + Math.random() * 1.8,
        alpha: 1,
        decay: count > 8 ? 0.018 + Math.random() * 0.012 : 0.03 + Math.random() * 0.02,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
      });
    }
    if (particlesRef.current.length > 220) {
      particlesRef.current.splice(0, particlesRef.current.length - 220);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (Math.random() < 0.55) {
      spawnBurst(e.clientX, e.clientY, 2);
    }
  };

  const handleTap = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    sfx.unlockAudio();
    sfx.sparkle();
    spawnBurst(e.clientX, e.clientY, 26);
    setUnlockedMsg(true);
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      onClick={handleTap}
      className="relative min-h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden px-4 pt-20 pb-24 cursor-pointer select-none"
    >
      {/* Full-bleed Painted Grand Candy Castle */}
      <div className="fixed inset-0 -z-20 overflow-hidden bg-[#210d1b]">
        <img
          src={ASSETS.crystalKingdom}
          alt="Grand Luxury Candy Kingdom Castle 2027"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(52, 16, 38, 0.12) 0%, rgba(24, 8, 22, 0.56) 100%)',
          }}
        />
        {/* Subtle rotating champagne-gold & rose halo */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full border border-[#f7cf86]/22 animate-ring-spin"
          aria-hidden="true"
        />
        {/* Moving glowing rose-sugar & caramel aurora waves */}
        <div
          className="absolute -top-20 left-[-15%] w-[65vw] h-[52vh] rounded-full blur-3xl animate-cloud-drift pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(245,163,190,0.34) 0%, transparent 68%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute bottom-[-15%] right-[-10%] w-[62vw] h-[48vh] rounded-full blur-3xl animate-cloud-drift pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(245,203,122,0.28) 0%, transparent 68%)',
            animationDelay: '-8s',
          }}
          aria-hidden="true"
        />
      </div>

      {/* Live Animated Shooting Stars + Bokeh + Magic Trail Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 -z-10 pointer-events-none"
        aria-hidden="true"
      />

      {/* Grand Luxury Translucent Crystal-Gold Welcome Arch for Parita */}
      <div className="relative z-10 max-w-3xl w-full text-center animate-fade-up px-1">
        <div className="relative mx-auto rounded-t-[160px] rounded-b-[40px] p-[2px] bg-gradient-to-b from-[#fae0a2]/88 via-[#d49b3d]/38 to-[#f6d994]/68 shadow-[0_32px_92px_rgba(12,3,14,0.46),0_0_52px_rgba(245,203,122,0.16)]">
          <div className="relative rounded-t-[158px] rounded-b-[38px] px-6 sm:px-12 pt-10 pb-9 sm:pt-12 sm:pb-11 bg-[radial-gradient(circle_at_50%_16%,_rgba(92,28,58,0.22)_0%,_rgba(30,9,26,0.34)_60%,_rgba(18,5,18,0.46)_100%)] backdrop-blur-[5px] border border-[#ffe8b5]/38 shadow-[inset_0_1px_0_rgba(255,248,220,0.38),inset_0_0_48px_rgba(245,203,122,0.09)] space-y-5 overflow-hidden">
            {/* Soft crystal specular arch sheen */}
            <span
              className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-white/14 via-white/4 to-transparent"
              aria-hidden="true"
            />
            {/* Delicate interior filigree gold hairline border */}
            <span className="pointer-events-none absolute inset-3 rounded-t-[146px] rounded-b-[28px] border border-[#f7d894]/34" aria-hidden="true" />
            {/* Bottom corner diamond studs */}
            <span className="pointer-events-none absolute bottom-5 left-5 w-2 h-2 rotate-45 bg-gradient-to-br from-[#fff7dc] to-[#d49b3d] shadow-sm" aria-hidden="true" />
            <span className="pointer-events-none absolute bottom-5 right-5 w-2 h-2 rotate-45 bg-gradient-to-br from-[#fff7dc] to-[#d49b3d] shadow-sm" aria-hidden="true" />

            {/* Royal Monogram Medallion Seal */}
            <div className="relative z-10 flex flex-col items-center gap-2.5">
              <div
                className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full p-[3px] shadow-[0_12px_36px_rgba(0,0,0,0.45),0_0_28px_rgba(245,203,122,0.32)]"
                style={{
                  background: 'conic-gradient(from 35deg, #fff5d1, #c98f32, #f7d992, #8c5a14, #fff0ba, #c98f32, #fff5d1)',
                }}
              >
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#3c162c] via-[#260c1d] to-[#421a2d] flex flex-col items-center justify-center border border-[#ffe6b0]/40">
                  <span className="font-display text-2xl sm:text-3xl leading-none text-gold-gradient">P</span>
                  <span className="text-[7px] sm:text-[8px] font-mono tracking-[0.22em] text-[#ffe5ac]/85 mt-0.5">MMXXVII</span>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-[0.28em] text-[#ffe9be] drop-shadow">
                <span className="w-6 sm:w-10 h-px bg-gradient-to-r from-transparent to-[#f5cb7a]/80" aria-hidden="true" />
                <Sparkles className="w-3.5 h-3.5 text-[#f5cb7a]" />
                <span>Royal Candy Palace · 2027</span>
                <Sparkles className="w-3.5 h-3.5 text-[#f5cb7a]" />
                <span className="w-6 sm:w-10 h-px bg-gradient-to-l from-transparent to-[#f5cb7a]/80" aria-hidden="true" />
              </div>
            </div>

            {/* Grand Royal Salutation & Title */}
            <div className="relative z-10 space-y-2.5">
              <p className="font-serif-accent italic text-base sm:text-xl text-[#ffe3ef] tracking-wide drop-shadow-[0_2px_12px_rgba(18,4,14,0.9)]">
                Swagat hai apki apni shahi duniya mein — sirf aur sirf tumhare liye
              </p>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.8rem] leading-[1.04] text-gold-gradient drop-shadow-[0_10px_30px_rgba(16,4,14,0.88)]">
                Welcome, Parita!
              </h1>
              <p className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.32em] text-[#fce2a6] drop-shadow-[0_2px_10px_rgba(18,4,14,0.9)]">
                Happy New Year 2027 · A Grand Luxury Surprise
              </p>
            </div>

            <p className="relative z-10 max-w-lg mx-auto text-sm sm:text-[15px] text-[#fff8f2] leading-relaxed drop-shadow-[0_2px_14px_rgba(16,4,14,0.92)]">
              Red-velvet darwaze khul chuke hain, spun-gold roshni sirf tumhara intezaar kar rahi hai. Aao, 2027 ka sabse pyara, royal aur unforgettable safar shuru karein.
            </p>

            {/* Big Satin Champagne & Rose-Gold Portal Button */}
            <div className="relative z-10 pt-2 flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  sfx.unlockAudio();
                  sfx.giftOpen();
                  onEnter();
                }}
                className="candy-satin-cta group relative inline-flex items-center gap-3 px-9 sm:px-11 py-4 rounded-2xl text-base sm:text-lg font-extrabold hover:scale-[1.04] active:scale-[0.97] transition cursor-pointer overflow-hidden shadow-[0_16px_42px_rgba(245,203,122,0.28)]"
              >
                <span className="relative z-10">Unwrap 2027 Magic</span>
                <ArrowRight className="w-5 h-5 relative z-10 transition-transform group-hover:translate-x-1" />
                <span
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/55 to-transparent animate-foil-shimmer pointer-events-none"
                  aria-hidden="true"
                />
              </button>

              <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[11px] font-mono text-[#ffe6d6]/86 tabular-nums">
                <span>10 Royal Realms</span>
                <span className="text-[#f5cb7a]/75" aria-hidden="true">✦</span>
                <span>15 Playable Games</span>
                <span className="text-[#f5cb7a]/75" aria-hidden="true">✦</span>
                <span>3 Keepsake Gifts</span>
              </div>

              <p className="text-[11px] text-[#f7dde8]/76 tracking-wide">
                {unlockedMsg
                  ? 'Sugar starlight unlocked — keep tapping the sky ✨'
                  : 'Tap anywhere on the sky to scatter sugar starlight'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
