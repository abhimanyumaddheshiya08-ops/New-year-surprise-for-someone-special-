import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';
import { ArcadeGameProps } from './ArcadeGamesPack1';

/* =========================================================================
   5. BRICK BREAKER — Multiball & Wide Paddle power-ups, 2-hit gold bricks,
      spark bursts, floating +pts, screen shake & clean drag/keyboard controls
   ========================================================================= */
const BRICK_COLORS = ['#ff7aa8', '#f5cb7a', '#7cd4ff', '#c89bff', '#67e0a3'];

export const BrickBreakerGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const BRICK_GOAL = 8000;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    px: 205,
    pw: 96,
    wideTimer: 0,
    balls: [{ x: 253, y: 265, vx: 3.3, vy: -3.9, trail: [] as Array<{ x: number; y: number }> }],
    bricks: [] as Array<{ x: number; y: number; w: number; h: number; hp: number; maxHp: number; color: string; alive: boolean }>,
    drops: [] as Array<{ x: number; y: number; vy: number; kind: 'multi' | 'wide' | 'heart' }>,
    sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    keys: { left: false, right: false },
    dragging: false,
    shake: 0,
    score: 0,
    lives: 3,
    level: 1,
    cleared: false,
  });

  const buildWave = (lvl: number) => {
    const rows = Math.min(5, 3 + Math.floor((lvl - 1) / 2));
    const cols = 7;
    const bw = 64, bh = 20, gap = 6, ox = 20, oy = 38;
    const bricks: typeof stRef.current.bricks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isGold = lvl >= 2 && r === 0 && c % 2 === 1;
        bricks.push({
          x: ox + c * (bw + gap),
          y: oy + r * (bh + gap),
          w: bw,
          h: bh,
          hp: isGold ? 2 : 1,
          maxHp: isGold ? 2 : 1,
          color: isGold ? '#ffd166' : BRICK_COLORS[r % BRICK_COLORS.length],
          alive: true,
        });
      }
    }
    stRef.current.bricks = bricks;
    stRef.current.drops = [];
    stRef.current.balls = [{ x: stRef.current.px + stRef.current.pw / 2, y: 264, vx: 3.3 + Math.min(1.6, lvl * 0.25), vy: -(3.9 + Math.min(1.4, lvl * 0.22)), trail: [] }];
  };

  useEffect(() => {
    if (!started || over) return;
    const clearKeys = () => {
      stRef.current.keys.left = false;
      stRef.current.keys.right = false;
    };
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (e.key === 'ArrowLeft') e.preventDefault();
        stRef.current.keys.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (e.key === 'ArrowRight') e.preventDefault();
        stRef.current.keys.right = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      clearKeys();
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, [started, over]);

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      const dt = Math.min(2.0, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;

      ctx.save();
      if (st.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * st.shake * 2, (Math.random() - 0.5) * st.shake * 2);
        st.shake *= Math.pow(0.84, dt);
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1d0b24');
      bg.addColorStop(1, '#361538');
      ctx.fillStyle = bg;
      ctx.fillRect(-10, -10, w + 20, h + 20);

      // Keyboard steering
      if (st.keys.left) st.px = Math.max(6, st.px - 6.8 * dt);
      if (st.keys.right) st.px = Math.min(w - st.pw - 6, st.px + 6.8 * dt);

      if (st.wideTimer > 0) {
        st.wideTimer -= dt;
        if (st.wideTimer <= 0) {
          st.pw = 96;
          st.px = Math.min(w - st.pw - 6, st.px);
        }
      }

      // Draw bricks
      for (const b of st.bricks) {
        if (!b.alive) continue;
        const grad = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
        grad.addColorStop(0, b.maxHp === 2 && b.hp === 2 ? '#fff0b3' : '#ffffff33');
        grad.addColorStop(0.25, b.color);
        grad.addColorStop(1, b.color);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 6);
        ctx.fill();
        ctx.strokeStyle = b.hp === 2 ? '#fff5cc' : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = b.hp === 2 ? 2 : 1;
        ctx.stroke();
      }

      // Falling power-up capsules
      st.drops = st.drops.filter((d) => {
        d.y += d.vy * dt;
        const label = d.kind === 'multi' ? '×3' : d.kind === 'wide' ? '↔' : '♥';
        const clr = d.kind === 'multi' ? '#c89bff' : d.kind === 'wide' ? '#7cd4ff' : '#ff7aa8';
        ctx.fillStyle = clr;
        ctx.beginPath();
        ctx.roundRect(d.x - 16, d.y - 10, 32, 20, 10);
        ctx.fill();
        ctx.fillStyle = '#240f29';
        ctx.font = 'bold 11px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, d.x, d.y);

        if (d.y >= h - 32 && d.y <= h - 10 && d.x >= st.px - 10 && d.x <= st.px + st.pw + 10) {
          sfx.victory();
          if (d.kind === 'wide') {
            st.pw = 140;
            st.wideTimer = 460;
            st.popups.push({ x: d.x, y: h - 42, text: 'WIDE PADDLE!', color: '#7cd4ff', life: 40 });
          } else if (d.kind === 'heart') {
            st.lives = Math.min(5, st.lives + 1);
            setLives(st.lives);
            st.popups.push({ x: d.x, y: h - 42, text: '+1 ♥', color: '#ff7aa8', life: 40 });
          } else if (st.balls.length < 4) {
            const base = st.balls[0] ?? { x: st.px + st.pw / 2, y: h - 40, vx: 3.4, vy: -4 };
            st.balls.push(
              { x: base.x, y: base.y, vx: -Math.abs(base.vx) - 0.5, vy: -Math.abs(base.vy), trail: [] },
              { x: base.x, y: base.y, vx: Math.abs(base.vx) + 0.5, vy: -Math.abs(base.vy), trail: [] }
            );
            st.popups.push({ x: d.x, y: h - 42, text: 'MULTIBALL!', color: '#d8b4fe', life: 40 });
          } else {
            st.score += 150;
            setScore(st.score);
            st.popups.push({ x: d.x, y: h - 42, text: 'MAX ×4 +150!', color: '#ffe08a', life: 40 });
            const markWin = !st.cleared && st.score >= BRICK_GOAL;
            if (markWin) { st.cleared = true; setShowVictory(true); sfx.victory(); }
            commitRef.current(st.score, markWin);
          }
          return false;
        }
        return d.y < h + 20;
      });

      // Balls physics
      const surviving: typeof st.balls = [];
      for (const ball of st.balls) {
        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 7) ball.trail.shift();
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        if (ball.x < 9) { ball.x = 9; ball.vx = Math.abs(ball.vx); sfx.click(); }
        if (ball.x > w - 9) { ball.x = w - 9; ball.vx = -Math.abs(ball.vx); sfx.click(); }
        if (ball.y < 9) { ball.y = 9; ball.vy = Math.abs(ball.vy); sfx.click(); }

        // Paddle bounce (expanded swept vertical check so fast balls never tunnel)
        if (ball.vy > 0 && ball.y + 8 >= h - 24 && ball.y - 8 <= h - 10 && ball.x >= st.px - 6 && ball.x <= st.px + st.pw + 6) {
          const hitRatio = (ball.x - (st.px + st.pw / 2)) / (st.pw / 2);
          ball.vx = hitRatio * 5.2;
          if (Math.abs(ball.vx) < 0.75) {
            ball.vx = hitRatio >= 0 ? 0.85 : -0.85;
          }
          ball.vy = -Math.max(3.6, Math.abs(ball.vy));
          ball.y = h - 32;
          sfx.bounce();
        }

        // Brick collision (compare X vs Y overlap so side hits reflect horizontally)
        for (const b of st.bricks) {
          if (!b.alive) continue;
          if (ball.x + 8 > b.x && ball.x - 8 < b.x + b.w && ball.y + 8 > b.y && ball.y - 8 < b.y + b.h) {
            const overlapLeft = ball.x + 8 - b.x;
            const overlapRight = b.x + b.w - (ball.x - 8);
            const overlapTop = ball.y + 8 - b.y;
            const overlapBottom = b.y + b.h - (ball.y - 8);
            const minX = Math.min(overlapLeft, overlapRight);
            const minY = Math.min(overlapTop, overlapBottom);
            if (minX < minY) {
              ball.vx = -ball.vx;
              ball.x += overlapLeft < overlapRight ? -overlapLeft : overlapRight;
            } else {
              ball.vy = -ball.vy;
              ball.y += overlapTop < overlapBottom ? -overlapTop : overlapBottom;
            }
            b.hp -= 1;
            const gained = b.hp <= 0 ? (b.maxHp === 2 ? 120 : 65) * st.level : 30;
            if (b.hp <= 0) {
              b.alive = false;
              st.shake = b.maxHp === 2 ? 6 : 3;
              if (Math.random() < 0.2) {
                const r = Math.random();
                st.drops.push({ x: b.x + b.w / 2, y: b.y + b.h, vy: 2.3, kind: r < 0.4 ? 'multi' : r < 0.78 ? 'wide' : 'heart' });
              }
            }
            for (let k = 0; k < 8; k++) {
              const a = Math.random() * Math.PI * 2;
              st.sparks.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, vx: Math.cos(a) * (2 + Math.random() * 2.5), vy: Math.sin(a) * (2 + Math.random() * 2.5), life: 16, color: b.color });
            }
            st.score += gained;
            st.popups.push({ x: b.x + b.w / 2, y: b.y, text: `+${gained}`, color: '#ffe08a', life: 26 });
            setScore(st.score);
            sfx.pop(b.maxHp);
            const markWin = !st.cleared && st.score >= BRICK_GOAL;
            if (markWin) { st.cleared = true; setShowVictory(true); sfx.victory(); }
            commitRef.current(st.score, markWin);
            break;
          }
        }

        // Draw ball trail + pearl sphere
        ball.trail.forEach((pt, idx) => {
          ctx.globalAlpha = ((idx + 1) / ball.trail.length) * 0.35;
          ctx.fillStyle = '#ffe08a';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4 + idx * 0.5, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        const bgBall = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 1, ball.x, ball.y, 8);
        bgBall.addColorStop(0, '#ffffff');
        bgBall.addColorStop(1, '#f5cb7a');
        ctx.fillStyle = bgBall;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
        ctx.fill();

        if (ball.y < h + 16) surviving.push(ball);
      }
      st.balls = surviving;

      if (st.balls.length === 0) {
        st.lives -= 1;
        st.shake = 9;
        setLives(st.lives);
        sfx.miss();
        if (st.lives <= 0) {
          setOver(true);
          commitRef.current(st.score, false);
        } else {
          st.balls = [{ x: st.px + st.pw / 2, y: h - 42, vx: 3.3, vy: -3.9, trail: [] }];
        }
      }

      if (st.bricks.every((b) => !b.alive)) {
        st.level += 1;
        setLevel(st.level);
        sfx.victory();
        st.popups.push({ x: w / 2, y: h / 2, text: `WAVE ${st.level}!`, color: '#ffe08a', life: 45 });
        buildWave(st.level);
      }

      // Paddle
      const pGrad = ctx.createLinearGradient(st.px, h - 24, st.px, h - 10);
      pGrad.addColorStop(0, st.wideTimer > 0 ? '#a8f0ff' : '#ffe8b5');
      pGrad.addColorStop(1, st.wideTimer > 0 ? '#3a9fd6' : '#c98838');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(st.px, h - 24, st.pw, 13, 7);
      ctx.fill();

      // Sparks & popups
      st.sparks = st.sparks.filter((s) => {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        ctx.globalAlpha = Math.max(0, s.life / 16);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return s.life > 0;
      });
      st.popups = st.popups.filter((p) => {
        p.y -= 1.1 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 32);
        ctx.font = 'bold 13px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      ctx.restore();
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over]);

  const steerTo = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    stRef.current.px = Math.max(6, Math.min(canvas.width - stRef.current.pw - 6, x - stRef.current.pw / 2));
  };

  const startFresh = () => {
    stRef.current.score = 0;
    stRef.current.lives = 3;
    stRef.current.level = 1;
    stRef.current.pw = 96;
    stRef.current.wideTimer = 0;
    stRef.current.keys = { left: false, right: false };
    stRef.current.dragging = false;
    stRef.current.shake = 0;
    stRef.current.cleared = false;
    stRef.current.sparks = [];
    stRef.current.popups = [];
    buildWave(1);
    setScore(0);
    setLives(3);
    setLevel(1);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRun = () => {
    stRef.current.lives = 3;
    stRef.current.drops = [];
    stRef.current.pw = 96;
    stRef.current.wideTimer = 0;
    stRef.current.keys = { left: false, right: false };
    stRef.current.dragging = false;
    stRef.current.shake = 0;
    stRef.current.balls = [{ x: stRef.current.px + stRef.current.pw / 2, y: 265, vx: 3.3, vy: -3.9, trail: [] }];
    setLives(3);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[530px]">
        <ArcadeHud
          score={score}
          accent="#f5cb7a"
          level={level}
          goal={BRICK_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={started && !over && !showVictory && !paused}
          rightText={<strong className="text-[#ff9ec2]">{'♥'.repeat(Math.max(0, lives))}</strong>}
        />
      </div>
      <div className="relative w-full max-w-[530px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={520}
          height={310}
          onPointerDown={(e) => {
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            stRef.current.dragging = true;
            steerTo(e.clientX);
          }}
          onPointerMove={(e) => { if (stRef.current.dragging) steerTo(e.clientX); }}
          onPointerUp={(e) => {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
            stRef.current.dragging = false;
          }}
          onPointerCancel={() => { stRef.current.dragging = false; }}
          className="w-full h-auto block touch-none bg-[#1d0b24] cursor-ew-resize"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#1a0a1f]/86 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Brick Breaker</h3>
            <p className="text-xs text-[#f0d8e4]/80">Drag paddle (or arrows) to break royal bricks &amp; catch ×3, ↔, ♥ capsules!</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#f5cb7a] to-[#ff9ec2] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Wall Breaker Trophy!"
            reason="8,000 pts smashed! Keep chasing multiball waves in Bonus Play."
            score={score}
            goal={BRICK_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5cb7a"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Run Ended · Wave ${level}`}
            reason="Reload +3 ♥ to keep smashing this wave or restart fresh!"
            score={score}
            goal={BRICK_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5cb7a"
            onContinue={continueRun}
            continueLabel="+3 ♥ Continue"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   6. POP THE MONSTERS — Fixed interval bug (lastIdx in ref!),
      2–3 simultaneous critters, shrinking lifetime rings, Fever x2 bar!
   ========================================================================= */
interface HoleCritter {
  kind: 'monster' | 'crown' | 'gem' | 'bomb';
  icon: string;
  bornAt: number;
  lifeMs: number;
}

export const PopMonstersGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [holes, setHoles] = useState<Array<HoleCritter | null>>(() => Array(9).fill(null));
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(40);
  const [combo, setCombo] = useState(1);
  const [fever, setFever] = useState(0);
  const [popup, setPopup] = useState<{ idx: number; text: string; key: number } | null>(null);
  const [showVictory, setShowVictory] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const holesRef = useRef<Array<HoleCritter | null>>(holes);
  holesRef.current = holes;
  const lastIdxRef = useRef(-1);
  const clearedRef = useRef(false);
  const scoreRef = useRef(0);
  const comboRef = useRef(1);
  const feverRef = useRef(0);
  const timeLeftRef = useRef(40);
  const POP_GOAL = 6500;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  useEffect(() => {
    if (!started || over || paused || showVictory) return;
    const spawnTick = window.setInterval(() => {
      const now = Date.now();
      setHoles((prev) => {
        const next = prev.map((c) => (c && now - c.bornAt > c.lifeMs ? null : c));
        const activeCount = next.filter(Boolean).length;
        const targetCount = Math.min(3, 1 + Math.floor(scoreRef.current / 900) + (Math.random() < 0.45 ? 1 : 0));
        if (activeCount < targetCount) {
          const free = next.map((v, i) => (!v && i !== lastIdxRef.current ? i : -1)).filter((i) => i >= 0);
          if (free.length > 0) {
            const pick = free[Math.floor(Math.random() * free.length)];
            lastIdxRef.current = pick;
            const r = Math.random();
            const critter: HoleCritter =
              r < 0.16
                ? { kind: 'bomb', icon: '💣', bornAt: now, lifeMs: 1450 }
                : r < 0.34
                ? { kind: 'crown', icon: '👑', bornAt: now, lifeMs: 1350 }
                : r < 0.52
                ? { kind: 'gem', icon: '💎', bornAt: now, lifeMs: 1500 }
                : { kind: 'monster', icon: '👾', bornAt: now, lifeMs: 1650 };
            next[pick] = critter;
          }
        }
        return next;
      });
    }, 320);

    const clockTick = window.setInterval(() => {
      if (timeLeftRef.current <= 1) {
        timeLeftRef.current = 0;
        setTimeLeft(0);
        setOver(true);
        onScoreCommit(scoreRef.current, false);
        return;
      }
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (feverRef.current > 0) {
        feverRef.current = Math.max(0, feverRef.current - 12);
        setFever(feverRef.current);
      }
    }, 1000);

    return () => {
      window.clearInterval(spawnTick);
      window.clearInterval(clockTick);
    };
  }, [started, over, paused, showVictory, onScoreCommit]);

  const bop = (idx: number) => {
    const c = holesRef.current[idx];
    if (!c || paused || over || showVictory) return;
    holesRef.current[idx] = null;
    setHoles((prev) => {
      const copy = [...prev];
      copy[idx] = null;
      return copy;
    });
    if (c.kind === 'bomb') {
      comboRef.current = 1;
      feverRef.current = 0;
      scoreRef.current = Math.max(0, scoreRef.current - 120);
      setCombo(1);
      setFever(0);
      setScore(scoreRef.current);
      setPopup({ idx, text: '-120 BOOM!', key: Date.now() });
      sfx.miss();
      return;
    }
    comboRef.current = Math.min(10, comboRef.current + 1);
    feverRef.current = Math.min(100, feverRef.current + 20);
    const isFever = feverRef.current >= 100;
    const base = c.kind === 'crown' ? 95 : c.kind === 'gem' ? 75 : 42;
    const pts = base * comboRef.current * (isFever ? 2 : 1);
    scoreRef.current += pts;
    setCombo(comboRef.current);
    setFever(feverRef.current);
    setScore(scoreRef.current);
    setPopup({ idx, text: isFever ? `FEVER +${pts}!` : `+${pts}`, key: Date.now() + idx });
    sfx.pop(comboRef.current);
    const markWin = !clearedRef.current && scoreRef.current >= POP_GOAL;
    if (markWin) {
      clearedRef.current = true;
      setShowVictory(true);
      sfx.victory();
    }
    onScoreCommit(scoreRef.current, markWin);
  };

  const startFresh = () => {
    scoreRef.current = 0;
    comboRef.current = 1;
    feverRef.current = 0;
    lastIdxRef.current = -1;
    clearedRef.current = false;
    const empty = Array(9).fill(null);
    holesRef.current = empty;
    setHoles(empty);
    setScore(0);
    setCombo(1);
    setFever(0);
    setTimeLeft(40);
    timeLeftRef.current = 40;
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const addTime = () => {
    timeLeftRef.current = 25;
    setTimeLeft(25);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3 max-w-md mx-auto">
      <ArcadeHud
        score={score}
        accent="#55d6a6"
        combo={combo}
        goal={POP_GOAL}
        won={clearedRef.current}
        elapsedSec={elapsedSec}
        active={started && !over && !showVictory && !paused}
        rightText={<span>Time: <strong className="text-[#f5cb7a]">{timeLeft}s</strong></span>}
      />

      {/* Fever x2 meter */}
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full transition-all duration-200"
          style={{
            width: `${fever}%`,
            background: fever >= 100 ? 'linear-gradient(90deg,#ffd166,#ff7aa8)' : 'linear-gradient(90deg,#55d6a6,#7cd4ff)',
          }}
        />
      </div>

      <div className="relative grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[#24102b] border border-[#f2c46d]/28 shadow-xl select-none">
        {holes.map((critter, i) => (
          <button
            key={i}
            type="button"
            onPointerDown={() => bop(i)}
            className={`relative aspect-square rounded-2xl flex items-center justify-center text-4xl transition-all duration-120 cursor-pointer border-2 shadow-inner overflow-hidden ${
              critter
                ? critter.kind === 'bomb'
                  ? 'bg-[#4f172b] border-[#ff6f9c] scale-[1.03]'
                  : critter.kind === 'crown'
                  ? 'bg-[#4b3518] border-[#ffd166] scale-[1.04]'
                  : 'bg-[#1a3c35] border-[#55d6a6]/80 scale-[1.03]'
                : 'bg-[#16091b] border-white/10'
            }`}
          >
            {critter && <span className="animate-capsule-bounce drop-shadow-md">{critter.icon}</span>}
            {popup && popup.idx === i && (
              <span
                key={popup.key}
                className="pointer-events-none absolute top-1 font-mono font-extrabold text-[11px] text-[#ffe08a] animate-petal-burst"
              >
                {popup.text}
              </span>
            )}
          </button>
        ))}

        {!started && (
          <div className="absolute inset-0 rounded-2xl bg-[#1a0a1f]/88 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Pop The Monsters</h3>
            <p className="text-xs text-[#f0d8e4]/80">Bop 2–3 simultaneous 👾👑💎 critters to ignite Fever x2! Skip 💣.</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#55d6a6] to-[#f5cb7a] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Monster Bop Champion!"
            reason="6,500 pts popped! Keep chaining Fever x2 combos."
            score={score}
            goal={POP_GOAL}
            elapsedSec={elapsedSec}
            accent="#55d6a6"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Time Up!"
            reason="Grab +25s extra time to push higher or restart fresh!"
            score={score}
            goal={POP_GOAL}
            elapsedSec={elapsedSec}
            accent="#55d6a6"
            onContinue={addTime}
            continueLabel="+25s Extra"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   7. FRUIT MERGE — Splash rings, burst particles, +pts popups, screen shake,
      watermelon supernova (+500), danger-line pulse & evolution bar
   ========================================================================= */
const FRUIT_TIERS = [
  { emoji: '🍒', r: 17, pts: 15, color: '#ff6f9c' },
  { emoji: '🍓', r: 22, pts: 30, color: '#ff85b3' },
  { emoji: '🍊', r: 27, pts: 55, color: '#ffab5e' },
  { emoji: '🍎', r: 32, pts: 90, color: '#f26c8b' },
  { emoji: '🍑', r: 37, pts: 150, color: '#ffb899' },
  { emoji: '🍉', r: 44, pts: 260, color: '#67e0a3' },
];

export const FruitMergeGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const aimingRef = useRef(false);
  const [resetTick, setResetTick] = useState(0);
  const MERGE_GOAL = 6000;
  const elapsedSec = useMatchClock(!over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    bodies: [] as Array<{ id: number; x: number; y: number; vx: number; vy: number; tier: number; bornAt: number }>,
    rings: [] as Array<{ x: number; y: number; r: number; life: number; color: string }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string; r: number }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    aimX: 210,
    nextTier: 0,
    lastDropAt: 0,
    nextId: 1,
    shake: 0,
    score: 0,
    dangerMs: 0,
    cleared: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();
    const dangerY = 72;

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      const dt = Math.min(2.0, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      if (pausedRef.current || over || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;

      ctx.save();
      if (st.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * st.shake * 2, (Math.random() - 0.5) * st.shake * 2);
        st.shake *= Math.pow(0.84, dt);
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#220f26');
      bg.addColorStop(1, '#3b183a');
      ctx.fillStyle = bg;
      ctx.fillRect(-10, -10, w + 20, h + 20);

      // Pulsing danger line
      const nearDanger = st.bodies.some((b) => now - b.bornAt > 1400 && b.y - FRUIT_TIERS[b.tier].r < dangerY + 34);
      ctx.strokeStyle = nearDanger ? `rgba(255,111,156,${0.55 + Math.sin(now * 0.015) * 0.35})` : 'rgba(245,203,122,0.35)';
      ctx.lineWidth = nearDanger ? 2.5 : 1.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(0, dangerY);
      ctx.lineTo(w, dangerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Aim drop guide & preview fruit
      ctx.strokeStyle = 'rgba(255,245,220,0.22)';
      ctx.beginPath();
      ctx.moveTo(st.aimX, 34);
      ctx.lineTo(st.aimX, h);
      ctx.stroke();
      ctx.font = `${FRUIT_TIERS[st.nextTier].r * 1.5}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(FRUIT_TIERS[st.nextTier].emoji, st.aimX, 32);

      // Gravity & walls
      for (const b of st.bodies) {
        const rad = FRUIT_TIERS[b.tier].r;
        b.vy += 0.36 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.985, dt);
        if (b.x < rad + 4) { b.x = rad + 4; b.vx = Math.abs(b.vx) * 0.45; }
        if (b.x > w - rad - 4) { b.x = w - rad - 4; b.vx = -Math.abs(b.vx) * 0.45; }
        if (b.y > h - rad - 4) { b.y = h - rad - 4; b.vy = -Math.abs(b.vy) * 0.25; }
      }

      // Collision & merge (pass 0 resolves merges; passes 1–2 settle stacks solidly)
      const removeIds = new Set<number>();
      const added: typeof st.bodies = [];
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < st.bodies.length; i++) {
          for (let j = i + 1; j < st.bodies.length; j++) {
            const a = st.bodies[i], b = st.bodies[j];
            if (removeIds.has(a.id) || removeIds.has(b.id)) continue;
            const ra = FRUIT_TIERS[a.tier].r, rb = FRUIT_TIERS[b.tier].r;
            const dx = b.x - a.x, dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 0.01;
            if (dist < ra + rb) {
              if (iter === 0 && a.tier === b.tier) {
                removeIds.add(a.id);
                removeIds.add(b.id);
                const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
                const isSuper = a.tier === FRUIT_TIERS.length - 1;
                const gained = isSuper ? 500 : FRUIT_TIERS[a.tier + 1].pts;
                const clr = FRUIT_TIERS[a.tier].color;
                st.score += gained;
                st.shake = isSuper ? 14 : 4.5;
                st.rings.push({ x: mx, y: my, r: isSuper ? 22 : 12, life: isSuper ? 26 : 18, color: clr });
                for (let k = 0; k < (isSuper ? 22 : 10); k++) {
                  const ang = Math.random() * Math.PI * 2;
                  const sp = 2 + Math.random() * (isSuper ? 5.5 : 3.2);
                  st.particles.push({ x: mx, y: my, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 24, color: clr, r: isSuper ? 4.5 : 3 });
                }
                st.popups.push({ x: mx, y: my, text: isSuper ? `SUPERNOVA! +500` : `+${gained}`, color: isSuper ? '#ffd166' : '#fff6ec', life: isSuper ? 42 : 28 });
                if (!isSuper) {
                  const newRad = FRUIT_TIERS[a.tier + 1].r;
                  const safeX = Math.max(newRad + 4, Math.min(w - newRad - 4, mx));
                  const safeY = Math.min(my, h - newRad - 4);
                  added.push({ id: st.nextId++, x: safeX, y: safeY, vx: 0, vy: -2.2, tier: a.tier + 1, bornAt: now });
                }
                setScore(st.score);
                sfx.pop(a.tier + 2);
                const markWin = !st.cleared && st.score >= MERGE_GOAL;
                if (markWin) { st.cleared = true; setShowVictory(true); sfx.victory(); }
                commitRef.current(st.score, markWin);
              } else {
                const overlap = (ra + rb - dist) * 0.5;
                const nx = dx / dist, ny = dy / dist;
                a.x -= nx * overlap; a.y -= ny * overlap;
                b.x += nx * overlap; b.y += ny * overlap;
                if (iter === 0) {
                  const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
                  const imp = (rvx * nx + rvy * ny) * 0.58;
                  a.vx += imp * nx; a.vy += imp * ny;
                  b.vx -= imp * nx; b.vy -= imp * ny;
                }
              }
            }
          }
        }
        // Re-clamp walls & floor after separation so nothing escapes basket
        for (const b of st.bodies) {
          if (removeIds.has(b.id)) continue;
          const rad = FRUIT_TIERS[b.tier].r;
          if (b.x < rad + 4) b.x = rad + 4;
          if (b.x > w - rad - 4) b.x = w - rad - 4;
          if (b.y > h - rad - 4) { b.y = h - rad - 4; if (b.vy > 0) b.vy *= -0.2; }
        }
      }
      if (removeIds.size > 0 || added.length > 0) {
        st.bodies = [...st.bodies.filter((b) => !removeIds.has(b.id)), ...added];
      }

      // Draw fruits
      for (const b of st.bodies) {
        const spec = FRUIT_TIERS[b.tier];
        ctx.fillStyle = `${spec.color}30`;
        ctx.beginPath();
        ctx.arc(b.x, b.y, spec.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = `${spec.r * 1.48}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(spec.emoji, b.x, b.y + 1);
      }

      // Check overflow with a smooth 900ms grace timer so merge bounces never insta-kill
      const isOverflowing = st.bodies.some((b) => now - b.bornAt > 1800 && b.y - FRUIT_TIERS[b.tier].r < dangerY);
      if (isOverflowing) {
        st.dangerMs += dt * 16.667;
        if (st.dangerMs >= 900) {
          setOver(true);
          sfx.miss();
          commitRef.current(st.score, false);
        }
      } else {
        st.dangerMs = Math.max(0, st.dangerMs - dt * 33);
      }

      st.rings = st.rings.filter((rg) => {
        rg.r += 3.2 * dt;
        rg.life -= dt;
        ctx.globalAlpha = Math.max(0, rg.life / 24);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        return rg.life > 0;
      });
      st.particles = st.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 24);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
      st.popups = st.popups.filter((p) => {
        p.y -= 1.2 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 36);
        ctx.font = 'bold 15px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
      ctx.restore();
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [over]);

  const setAim = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const r = FRUIT_TIERS[stRef.current.nextTier].r;
    stRef.current.aimX = Math.max(r + 8, Math.min(canvas.width - r - 8, x));
  };

  const dropFruit = () => {
    if (paused || over || victoryRef.current) return;
    const now = performance.now();
    if (now - stRef.current.lastDropAt < 320) return;
    stRef.current.lastDropAt = now;
    stRef.current.bodies.push({
      id: stRef.current.nextId++,
      x: stRef.current.aimX,
      y: 42,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 1.5,
      tier: stRef.current.nextTier,
      bornAt: now,
    });
    stRef.current.nextTier = Math.floor(Math.random() * 3);
    sfx.click();
  };

  const restart = () => {
    stRef.current.bodies = [];
    stRef.current.rings = [];
    stRef.current.particles = [];
    stRef.current.popups = [];
    stRef.current.score = 0;
    stRef.current.dangerMs = 0;
    stRef.current.nextTier = 0;
    stRef.current.lastDropAt = 0;
    stRef.current.shake = 0;
    stRef.current.cleared = false;
    aimingRef.current = false;
    setScore(0);
    setOver(false);
    setShowVictory(false);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const clearTop = () => {
    stRef.current.bodies = stRef.current.bodies.filter((b) => b.y > 170);
    stRef.current.dangerMs = 0;
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[440px]">
        <ArcadeHud
          score={score}
          accent="#ff9ec2"
          goal={MERGE_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={!over && !showVictory && !paused}
          rightText={<span>Double 🍉 = +500</span>}
        />
      </div>
      <div className="text-xs text-[#f0d8e4]/80 tracking-wide">
        {FRUIT_TIERS.map((f) => f.emoji).join(' → ')}
      </div>
      <div className="relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={420}
          height={370}
          onPointerDown={(e) => {
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            aimingRef.current = true;
            setAim(e.clientX);
          }}
          onPointerMove={(e) => setAim(e.clientX)}
          onPointerUp={(e) => {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
            if (!aimingRef.current) return;
            aimingRef.current = false;
            setAim(e.clientX);
            dropFruit();
          }}
          onPointerCancel={() => { aimingRef.current = false; }}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Orchard Supernova Trophy!"
            reason="6,000 pts merged! Keep fusing watermelons for massive scores."
            score={score}
            goal={MERGE_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff9ec2"
            onContinue={() => setShowVictory(false)}
            onRestart={restart}
          />
        )}
        {over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Basket Overflow!"
            reason="Clear the top fruits to keep merging or start fresh!"
            score={score}
            goal={MERGE_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff9ec2"
            onContinue={clearTop}
            continueLabel="Clear Top"
            onRestart={restart}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   8. BALL SORT MANIA — Fixed trophyWon guard (never re-triggers after Lv 6!),
      Smart Hint button, Undo & golden cork seal on solved tubes!
   ========================================================================= */
const SORT_COLORS = ['#ff7aa8', '#7cd4ff', '#f5cb7a', '#67e0a3', '#c89bff'];

function makeSortTubes(level: number): string[][] {
  const numColors = Math.min(5, 3 + Math.floor((level - 1) / 2));
  const pool: string[] = [];
  for (let c = 0; c < numColors; c++) {
    for (let k = 0; k < 4; k++) pool.push(SORT_COLORS[c]);
  }
  const tubes: string[][] = [];
  for (let attempt = 0; attempt < 8; attempt++) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    tubes.length = 0;
    for (let t = 0; t < numColors; t++) tubes.push(pool.slice(t * 4, t * 4 + 4));
    const alreadySolved = tubes.every((tube) => tube.length === 4 && tube.every((c) => c === tube[0]));
    if (!alreadySolved) break;
  }
  tubes.push([], []);
  return tubes;
}

export const BallSortGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [level, setLevel] = useState(1);
  const [tubes, setTubes] = useState<string[][]>(() => makeSortTubes(1));
  const [history, setHistory] = useState<string[][][]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [hintPair, setHintPair] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(32);
  const [note, setNote] = useState('Sort all tubes inside your move budget — Win at Lv 6 / 5,500 pts!');
  const [showVictory, setShowVictory] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [trophyWon, setTrophyWon] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const nextLvlTimerRef = useRef<number | null>(null);
  const transitioningRef = useRef(false);
  const SORT_GOAL = 5500;
  const elapsedSec = useMatchClock(!paused && !showVictory && !gameOver, resetTick);

  useEffect(() => {
    return () => {
      if (nextLvlTimerRef.current !== null) {
        window.clearTimeout(nextLvlTimerRef.current);
      }
    };
  }, []);

  const movesForLevel = (lvl: number) => 24 + lvl * 8;
  const isSolved = (t: string[][]) =>
    t.every((tube) => tube.length === 0 || (tube.length === 4 && tube.every((c) => c === tube[0])));

  const tapTube = (idx: number) => {
    if (paused || showVictory || gameOver || transitioningRef.current) return;
    setHintPair(null);
    if (selected === null) {
      if (tubes[idx].length === 0) return;
      setSelected(idx);
      sfx.click();
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const from = tubes[selected];
    const to = tubes[idx];
    const topColor = from[from.length - 1];
    if (!topColor || to.length >= 4 || (to.length > 0 && to[to.length - 1] !== topColor)) {
      sfx.bump();
      setSelected(tubes[idx].length > 0 ? idx : null);
      return;
    }

    setHistory((h) => [...h.slice(-15), tubes.map((t) => [...t])]);
    const next = tubes.map((t) => [...t]);
    let moved = 0;
    while (next[selected].length > 0 && next[selected][next[selected].length - 1] === topColor && next[idx].length < 4) {
      next[idx].push(next[selected].pop()!);
      moved += 1;
    }
    const nextMoves = Math.max(0, movesLeft - 1);
    setTubes(next);
    setSelected(null);
    setMovesLeft(nextMoves);
    sfx.pop(moved);

    if (isSolved(next)) {
      const moveBonus = nextMoves * 25;
      const bonus = 550 + level * 220 + moveBonus;
      const total = score + bonus;
      setScore(total);
      sfx.victory();
      const firstWin = !trophyWon && (total >= SORT_GOAL || level >= 6);
      if (firstWin) {
        setTrophyWon(true);
        setShowVictory(true);
      }
      onScoreCommit(total, firstWin);
      setNote(`Tube Set ${level} Complete! +${bonus} pts (incl. +${moveBonus} move bonus)`);
      const nextLvl = level + 1;
      setLevel(nextLvl);
      setMovesLeft(movesForLevel(nextLvl));
      setHistory([]);
      if (nextLvlTimerRef.current !== null) window.clearTimeout(nextLvlTimerRef.current);
      transitioningRef.current = true;
      nextLvlTimerRef.current = window.setTimeout(() => {
        nextLvlTimerRef.current = null;
        transitioningRef.current = false;
        setTubes(makeSortTubes(nextLvl));
      }, 420);
    } else {
      const total = score + moved * 15;
      setScore(total);
      onScoreCommit(total, false);
      if (nextMoves === 0) {
        sfx.uhOh();
        setGameOver(true);
        setNote('Moves khatam ho gaye! Retry level or start fresh.');
      }
    }
  };

  const smartHint = () => {
    if (paused || showVictory || gameOver || transitioningRef.current) return;
    for (let i = 0; i < tubes.length; i++) {
      const from = tubes[i];
      if (from.length === 0) continue;
      if (from.length === 4 && from.every((c) => c === from[0])) continue;
      const top = from[from.length - 1];
      for (let j = 0; j < tubes.length; j++) {
        if (i === j) continue;
        const to = tubes[j];
        if (to.length >= 4) continue;
        if (to.length > 0 && to[to.length - 1] === top) {
          setHintPair([i, j]);
          setNote('Pour the highlighted glowing tube into its match! ✨');
          sfx.sparkle();
          return;
        }
      }
      for (let j = 0; j < tubes.length; j++) {
        if (i === j || tubes[j].length > 0) continue;
        if (from.some((c) => c !== top)) {
          setHintPair([i, j]);
          setNote('Try pouring into the empty highlighted tube! ✨');
          sfx.sparkle();
          return;
        }
      }
    }
    setNote('No obvious move—try Undo or Reset Level!');
  };

  const undo = () => {
    if (history.length === 0 || gameOver || paused || showVictory || transitioningRef.current) return;
    setTubes(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setMovesLeft((m) => m + 1);
    setSelected(null);
    setHintPair(null);
    sfx.click();
  };

  const retryLevel = () => {
    if (nextLvlTimerRef.current !== null) {
      window.clearTimeout(nextLvlTimerRef.current);
      nextLvlTimerRef.current = null;
    }
    transitioningRef.current = false;
    setTubes(makeSortTubes(level));
    setHistory([]);
    setSelected(null);
    setHintPair(null);
    setMovesLeft(movesForLevel(level));
    setGameOver(false);
    setNote(`Level ${level} reset! ${movesForLevel(level)} moves ready.`);
    sfx.chime();
  };

  const restartAll = () => {
    if (nextLvlTimerRef.current !== null) {
      window.clearTimeout(nextLvlTimerRef.current);
      nextLvlTimerRef.current = null;
    }
    transitioningRef.current = false;
    setLevel(1);
    setScore(0);
    setMovesLeft(movesForLevel(1));
    setTubes(makeSortTubes(1));
    setHistory([]);
    setSelected(null);
    setHintPair(null);
    setTrophyWon(false);
    setShowVictory(false);
    setGameOver(false);
    setResetTick((n) => n + 1);
    setNote('Fresh puzzle started! Reach 5,500 pts or Level 6.');
    sfx.chime();
  };

  return (
    <div className="space-y-3.5 max-w-lg mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#68b5ff"
        level={level}
        goal={SORT_GOAL}
        won={trophyWon}
        elapsedSec={elapsedSec}
        active={!paused && !showVictory && !gameOver}
        rightText={
          <span className={movesLeft <= 5 ? 'text-[#ff85a2] font-bold' : 'text-[#ffe3a3]'}>
            Moves: {movesLeft}
          </span>
        }
      />

      <div className="flex items-center justify-center gap-3 text-xs font-mono">
        <button type="button" onClick={smartHint} className="px-3 py-1 rounded-lg bg-white/10 text-[#ffe08a] hover:bg-white/18 cursor-pointer">
          Hint
        </button>
        <button type="button" onClick={undo} disabled={history.length === 0 || gameOver} className="px-3 py-1 rounded-lg bg-white/10 text-[#f0d8e4] hover:bg-white/18 disabled:opacity-35 cursor-pointer">
          Undo
        </button>
        <button type="button" onClick={retryLevel} className="px-3 py-1 rounded-lg bg-white/10 text-[#ffbfd6] hover:bg-white/18 cursor-pointer">
          Reset Lv {level}
        </button>
      </div>

      <div className="relative flex flex-wrap justify-center gap-3 p-5 rounded-2xl bg-[#201028] border border-[#f2c46d]/28 shadow-xl min-h-[210px] items-end">
        {tubes.map((tube, idx) => {
          const solved = tube.length === 4 && tube.every((c) => c === tube[0]);
          const isSel = selected === idx;
          const isHint = hintPair && (hintPair[0] === idx || hintPair[1] === idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => tapTube(idx)}
              className={`relative w-12 sm:w-14 h-40 rounded-b-3xl rounded-t-md border-2 p-1.5 flex flex-col-reverse items-center gap-1 transition cursor-pointer ${
                isSel
                  ? '-translate-y-3 border-[#ffd166] bg-white/12 shadow-[0_0_18px_rgba(255,209,102,0.5)]'
                  : isHint
                  ? '-translate-y-2 border-[#7cd4ff] bg-white/10 shadow-[0_0_16px_rgba(124,212,255,0.55)]'
                  : solved
                  ? 'border-[#f5cb7a] bg-[#f5cb7a]/12'
                  : 'border-white/30 bg-white/6 hover:border-white/55'
              }`}
            >
              {solved && (
                <span className="absolute -top-3.5 inset-x-1 h-3 rounded-t-md bg-gradient-to-r from-[#d49638] via-[#ffe8a6] to-[#d49638] shadow-sm text-[9px] leading-3 text-[#240f29] font-bold">
                  ✓
                </span>
              )}
              {tube.map((color, bi) => (
                <span
                  key={bi}
                  className="w-8 h-8 rounded-full shadow-inner border border-white/35 shrink-0"
                  style={{
                    background: `radial-gradient(circle at 30% 30%, #ffffff, ${color} 42%, #1d0c26 100%)`,
                  }}
                />
              ))}
            </button>
          );
        })}

        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Crystal Alchemist Trophy!"
            reason="5,500 pts / Level 6 cleared! Bonus levels unlocked."
            score={score}
            goal={SORT_GOAL}
            elapsedSec={elapsedSec}
            accent="#68b5ff"
            onContinue={() => setShowVictory(false)}
            onRestart={restartAll}
          />
        )}

        {gameOver && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Out of Moves!"
            reason={`Level ${level} move budget khatam ho gaya. Retry level ya fresh start maaro!`}
            score={score}
            goal={SORT_GOAL}
            elapsedSec={elapsedSec}
            accent="#68b5ff"
            onContinue={retryLevel}
            continueLabel={`Retry Level ${level}`}
            onRestart={restartAll}
          />
        )}
      </div>

      <p className="text-xs text-[#f2dce7]/85 min-h-[18px]">{note}</p>
    </div>
  );
};
