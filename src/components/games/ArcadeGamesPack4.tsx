import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';
import { ArcadeGameProps } from './ArcadeGamesPack1';

/* =========================================================================
   13. RHYTHM TILES — Musical phrasing & double-notes, golden 2x star tiles,
       Fever multiplier bar & lane equalizer flash glow
   ========================================================================= */
const LANE_KEYS = ['D', 'F', 'J', 'K'];
const LANE_COLORS = ['#ff7aa8', '#f5cb7a', '#7cd4ff', '#c89bff'];
const LANE_NOTES = [2, 4, 6, 9];
const PHRASE_PATTERNS: number[][] = [
  [0, 1, 2, 3, 2, 1],
  [0, 2, 1, 3, 0, 3],
  [1, 2, 0, 3, 1, 2],
  [3, 2, 1, 0, 2, 1],
];

export const RhythmTilesGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [fever, setFever] = useState(0);
  const [misses, setMisses] = useState(0);
  const [flashLane, setFlashLane] = useState<number | null>(null);
  const [judge, setJudge] = useState('');
  const [tiles, setTiles] = useState<Array<{ id: number; lane: number; y: number; gold: boolean }>>([]);
  const [showVictory, setShowVictory] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
  }, []);

  const stRef = useRef({
    tiles: [] as Array<{ id: number; lane: number; y: number; gold: boolean }>,
    nextId: 1,
    phraseIdx: 0,
    noteStep: 0,
    spawnAcc: 0,
    score: 0,
    combo: 1,
    fever: 0,
    misses: 0,
    cleared: false,
  });
  const RHYTHM_GOAL = 9000;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  useEffect(() => {
    if (!started || over || paused || showVictory) return;
    let raf = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      const dt = Math.min(2.0, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      const st = stRef.current;
      const speed = 2.6 + Math.min(2.3, st.score / 2200);

      st.spawnAcc += dt;
      const gap = Math.max(24, 38 - st.score / 500);
      if (st.spawnAcc >= gap) {
        st.spawnAcc = 0;
        const phrase = PHRASE_PATTERNS[st.phraseIdx % PHRASE_PATTERNS.length];
        const lane = phrase[st.noteStep % phrase.length];
        st.noteStep += 1;
        if (st.noteStep % phrase.length === 0) st.phraseIdx += 1;
        st.tiles.push({ id: st.nextId++, lane, y: -14, gold: Math.random() < 0.18 });
        // Occasional harmonious double note at higher score
        if (st.score >= 1200 && Math.random() < 0.18) {
          const second = (lane + 2) % 4;
          st.tiles.push({ id: st.nextId++, lane: second, y: -14, gold: false });
        }
      }

      let missedNow = 0;
      st.tiles = st.tiles.filter((t) => {
        t.y += speed * 0.55 * dt;
        if (t.y > 106) {
          missedNow += 1;
          return false;
        }
        return true;
      });
      if (missedNow > 0) {
        st.misses += missedNow;
        st.combo = 1;
        st.fever = Math.max(0, st.fever - 18);
        setMisses(st.misses);
        setCombo(1);
        setFever(st.fever);
        setJudge('MISS');
        sfx.miss();
        if (st.misses >= 6) {
          setOver(true);
          onScoreCommit(st.score, false);
        }
      }
      setTiles([...st.tiles]);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over, paused, showVictory, onScoreCommit]);

  const hitLane = (lane: number) => {
    if (!started || over || paused || showVictory) return;
    setFlashLane(lane);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlashLane((c) => (c === lane ? null : c)), 140);
    const st = stRef.current;
    let hitIdx = -1;
    let bestY = -1;
    for (let i = 0; i < st.tiles.length; i++) {
      const t = st.tiles[i];
      if (t.lane === lane && t.y >= 62 && t.y <= 102 && t.y > bestY) {
        bestY = t.y;
        hitIdx = i;
      }
    }
    if (hitIdx < 0) return;
    const hit = st.tiles[hitIdx];
    st.tiles.splice(hitIdx, 1);
    const isPerfect = hit.y >= 76 && hit.y <= 93;
    st.combo = Math.min(10, st.combo + 1);
    st.fever = Math.min(100, st.fever + (isPerfect ? 14 : 8));
    const isFever = st.fever >= 100;
    const base = (isPerfect ? 72 : 44) * (hit.gold ? 2 : 1) * (isFever ? 2 : 1);
    st.score += base * Math.min(4, Math.ceil(st.combo / 2));
    setScore(st.score);
    setCombo(st.combo);
    setFever(st.fever);
    setJudge(hit.gold ? '★ GOLD PERFECT!' : isPerfect ? (isFever ? 'FEVER PERFECT!' : 'PERFECT!') : 'GREAT');
    sfx.note(LANE_NOTES[lane]);

    const markWin = !st.cleared && st.score >= RHYTHM_GOAL;
    if (markWin) {
      st.cleared = true;
      setShowVictory(true);
      sfx.victory();
    }
    onScoreCommit(st.score, markWin);
  };

  useEffect(() => {
    if (!started || over) return;
    const onKey = (e: KeyboardEvent) => {
      const idx = LANE_KEYS.indexOf(e.key.toUpperCase());
      if (idx >= 0 && !e.repeat) hitLane(idx);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, over, paused, showVictory]);

  const startFresh = () => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setFlashLane(null);
    stRef.current = { tiles: [], nextId: 1, phraseIdx: 0, noteStep: 0, spawnAcc: 0, score: 0, combo: 1, fever: 0, misses: 0, cleared: false };
    setTiles([]);
    setScore(0);
    setCombo(1);
    setFever(0);
    setMisses(0);
    setJudge('');
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueJam = () => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setFlashLane(null);
    stRef.current.misses = 0;
    stRef.current.tiles = [];
    stRef.current.spawnAcc = 0;
    setJudge('');
    setMisses(0);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3 max-w-md mx-auto">
      <ArcadeHud
        score={score}
        accent="#ff8cc6"
        combo={combo}
        goal={RHYTHM_GOAL}
        won={stRef.current.cleared}
        elapsedSec={elapsedSec}
        active={started && !over && !showVictory && !paused}
        rightText={<span>Miss: <strong className="text-[#ff7aa8]">{misses}/6</strong></span>}
      />

      {/* Fever x2 bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-mono text-[#e8c6d8]/80 px-0.5">
          <span>{fever >= 100 ? '★ FEVER ×2 ACTIVE!' : 'Fever Meter'}</span>
          <span className="tabular-nums">{Math.round(fever)}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${fever}%`,
              background: fever >= 100 ? 'linear-gradient(90deg,#ffd166,#ff7aa8,#7cd4ff)' : 'linear-gradient(90deg,#7cd4ff,#c89bff)',
              boxShadow: fever >= 100 ? '0 0 12px rgba(255,209,102,0.65)' : undefined,
            }}
          />
        </div>
      </div>

      <div className="relative h-[330px] rounded-2xl overflow-hidden bg-[radial-gradient(circle_at_50%_100%,_rgba(245,163,190,0.18),_#18091f_68%)] border border-[#f2c46d]/34 shadow-2xl grid grid-cols-4">
        {LANE_KEYS.map((k, lane) => (
          <button
            key={k}
            type="button"
            onPointerDown={() => hitLane(lane)}
            className="relative h-full border-r border-white/10 last:border-r-0 cursor-pointer select-none overflow-hidden transition-colors"
            style={{
              background:
                flashLane === lane
                  ? `linear-gradient(180deg, transparent 0%, ${LANE_COLORS[lane]}44 82%, ${LANE_COLORS[lane]}77 100%)`
                  : 'transparent',
            }}
          >
            {/* Target gold hit bar */}
            <div
              className="pointer-events-none absolute inset-x-1 bottom-[14%] h-8 rounded-xl border-2 flex items-center justify-center text-xs font-mono font-bold transition-transform"
              style={{
                borderColor: flashLane === lane ? '#ffffff' : 'rgba(245,203,122,0.75)',
                backgroundColor: flashLane === lane ? `${LANE_COLORS[lane]}55` : 'rgba(245,203,122,0.12)',
                color: '#fff4d2',
                transform: flashLane === lane ? 'scale(0.95)' : 'scale(1)',
                boxShadow: flashLane === lane ? `0 0 22px ${LANE_COLORS[lane]}` : undefined,
              }}
            >
              {k}
            </div>
            {tiles.filter((t) => t.lane === lane).map((t) => (
              <span
                key={t.id}
                style={{
                  top: `${t.y}%`,
                  background: t.gold
                    ? 'linear-gradient(135deg,#fff5cc,#f2b850,#d98a1e)'
                    : `linear-gradient(160deg,#ffffff55 0%,${LANE_COLORS[lane]} 32%,${LANE_COLORS[lane]} 100%)`,
                  boxShadow: t.gold
                    ? '0 0 18px rgba(255,209,102,0.7), inset 0 2px 4px rgba(255,255,255,0.8)'
                    : `0 6px 16px rgba(0,0,0,0.45), inset 0 2px 4px rgba(255,255,255,0.45)`,
                }}
                className="pointer-events-none absolute inset-x-2 h-11 rounded-xl border border-white/45 flex items-center justify-center text-sm font-bold text-[#240f29]"
              >
                {t.gold ? '★' : ''}
              </span>
            ))}
          </button>
        ))}

        {judge && (
          <span className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 font-mono font-extrabold text-sm text-[#ffe08a] drop-shadow-md">
            {judge}
          </span>
        )}

        {!started && (
          <div className="absolute inset-0 bg-[#1a0a1f]/90 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Rhythm Tiles</h3>
            <p className="text-xs text-[#f0d8e4]/80">Tap lanes or press D-F-J-K on the gold bar! ★ tiles give 2× Fever points.</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff8cc6] to-[#f5cb7a] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Concert Virtuoso Trophy!"
            reason="9,000 pts jammed! Keep playing the bonus symphony."
            score={score}
            goal={RHYTHM_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff8cc6"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Encore Break!"
            reason="Reset misses to keep the concert going or restart fresh!"
            score={score}
            goal={RHYTHM_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff8cc6"
            onContinue={continueJam}
            continueLabel="Reset Misses"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   14. TOWER STACK — Smooth vertical camera scroll (never locks at 10 blocks!),
       cake-layer icing trims, alignment ticks & clean debris reset
   ========================================================================= */
const CAKE_COLORS = ['#ff9ec2', '#f7c59f', '#c8a2ff', '#7ce8e0', '#f5cb7a'];

export const TowerStackGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [score, setScore] = useState(0);
  const [height, setHeight] = useState(1);
  const [over, setOver] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const TOWER_GOAL = 7200;
  const elapsedSec = useMatchClock(!over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    blocks: [{ x: 130, w: 160, color: CAKE_COLORS[0] }],
    mover: { x: 40, w: 160, dir: 1 },
    debris: [] as Array<{ x: number; y: number; w: number; vy: number; color: string; life: number }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    camY: 0,
    score: 0,
    combo: 0,
    cleared: false,
  });

  const dropBlock = () => {
    if (paused || over || victoryRef.current) return;
    const st = stRef.current;
    const top = st.blocks[st.blocks.length - 1];
    const m = st.mover;
    const left = Math.max(top.x, m.x);
    const right = Math.min(top.x + top.w, m.x + m.w);
    const overlap = right - left;

    if (overlap <= 4) {
      setOver(true);
      sfx.miss();
      commitRef.current(st.score, false);
      return;
    }

    const diff = Math.abs(m.x - top.x);
    const isPerfect = diff < 6;
    const nextW = isPerfect ? Math.min(180, top.w + 8) : overlap;
    const nextX = isPerfect ? top.x - (nextW - top.w) / 2 : left;
    const blockColor = CAKE_COLORS[st.blocks.length % CAKE_COLORS.length];

    if (!isPerfect && m.w - overlap > 2) {
      const cutX = m.x < top.x ? m.x : right;
      st.debris.push({ x: cutX, y: 300 - st.blocks.length * 22, w: m.w - overlap, vy: -1.5, color: blockColor, life: 36 });
    }

    st.blocks.push({ x: nextX, w: nextW, color: blockColor });
    st.combo = isPerfect ? st.combo + 1 : 0;
    const gained = (isPerfect ? 220 + st.combo * 60 : 120) + st.blocks.length * 10;
    st.score += gained;
    st.popups.push({
      x: nextX + nextW / 2,
      y: Math.max(60, 290 - st.blocks.length * 22 + st.camY),
      text: isPerfect ? `PERFECT! +${gained}` : `+${gained}`,
      color: isPerfect ? '#ffd166' : '#fff6ec',
      life: 32,
    });
    st.mover = { x: st.blocks.length % 2 === 0 ? 10 : 410 - nextW, w: nextW, dir: st.blocks.length % 2 === 0 ? 1 : -1 };
    setScore(st.score);
    setHeight(st.blocks.length);
    sfx.pop(isPerfect ? 6 : 2);
    const markWin = !st.cleared && st.score >= TOWER_GOAL;
    if (markWin) { st.cleared = true; setShowVictory(true); sfx.victory(); }
    commitRef.current(st.score, markWin);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || over || victoryRef.current) return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        dropBlock();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [over, paused]);

  useEffect(() => {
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
      if (pausedRef.current || over || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;

      const targetCam = Math.max(0, (st.blocks.length - 5) * 22);
      st.camY += (targetCam - st.camY) * Math.min(1, 0.14 * dt);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#18102a');
      bg.addColorStop(1, '#3b1c3e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Move active cake layer
      const spd = 2.6 + Math.min(3.2, st.blocks.length * 0.12);
      st.mover.x += st.mover.dir * spd * dt;
      if (st.mover.x < 10) { st.mover.x = 10; st.mover.dir = 1; }
      if (st.mover.x + st.mover.w > w - 10) { st.mover.x = w - 10 - st.mover.w; st.mover.dir = -1; }

      const bh = 22;
      const baseY = 300;
      const drawCake = (x: number, y: number, bw: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 5); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillRect(x + 2, y, bw - 4, 4);
      };

      // Stacked tower with smooth vertical camera scroll
      st.blocks.forEach((b, i) => {
        const y = baseY - i * bh + st.camY;
        if (y > h + 30 || y < -40) return;
        drawCake(b.x, y, b.w, b.color);
      });

      // Alignment guide tick above top block
      const top = st.blocks[st.blocks.length - 1];
      const topY = baseY - (st.blocks.length - 1) * bh + st.camY;
      ctx.strokeStyle = 'rgba(245,203,122,0.35)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(top.x, topY); ctx.lineTo(top.x, topY - 28);
      ctx.moveTo(top.x + top.w, topY); ctx.lineTo(top.x + top.w, topY - 28);
      ctx.stroke();
      ctx.setLineDash([]);

      // Active moving layer
      drawCake(st.mover.x, baseY - st.blocks.length * bh + st.camY, st.mover.w, CAKE_COLORS[st.blocks.length % CAKE_COLORS.length]);

      // Falling trimmed debris (stored in world Y so it tracks camera scroll smoothly)
      st.debris = st.debris.filter((d) => {
        d.vy += 0.35 * dt;
        d.y += d.vy * dt;
        d.life -= dt;
        ctx.globalAlpha = Math.max(0, d.life / 36);
        ctx.fillStyle = d.color;
        ctx.fillRect(d.x, d.y + st.camY, d.w, bh - 2);
        ctx.globalAlpha = 1;
        return d.life > 0;
      });

      st.popups = st.popups.filter((p) => {
        p.y -= 1.1 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 32);
        ctx.font = 'bold 14px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [over]);

  const keepBuilding = () => {
    const top = stRef.current.blocks[stRef.current.blocks.length - 1];
    const widen = Math.max(120, top.w);
    stRef.current.debris = [];
    stRef.current.combo = 0;
    stRef.current.mover = { x: 20, w: widen, dir: 1 };
    setOver(false);
    sfx.chime();
  };

  const restart = () => {
    stRef.current = { blocks: [{ x: 130, w: 160, color: CAKE_COLORS[0] }], mover: { x: 40, w: 160, dir: 1 }, debris: [], popups: [], camY: 0, score: 0, combo: 0, cleared: false };
    setScore(0);
    setHeight(1);
    setOver(false);
    setShowVictory(false);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[440px]">
        <ArcadeHud
          score={score}
          accent="#6be0c9"
          goal={TOWER_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={!over && !showVictory && !paused}
          rightText={<span>Layers: <strong className="text-[#f5cb7a]">{height}</strong></span>}
        />
      </div>
      <div className="relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={420}
          height={340}
          onPointerDown={dropBlock}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Grand Patissier Trophy!"
            reason="7,200 pts stacked! Keep building an infinite candy tower."
            score={score}
            goal={TOWER_GOAL}
            elapsedSec={elapsedSec}
            accent="#6be0c9"
            onContinue={() => setShowVictory(false)}
            onRestart={restart}
          />
        )}
        {over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Tower Ended · ${height} Layers`}
            reason="Keep stacking with a widened cake layer or start fresh!"
            score={score}
            goal={TOWER_GOAL}
            elapsedSec={elapsedSec}
            accent="#6be0c9"
            onContinue={keepBuilding}
            continueLabel="Keep Building"
            onRestart={restart}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   15. BALLOON POP FRENZY — Anti-overlap spawn, multi-pop sweeping trail,
       Rainbow Piñata chain-reaction balloon, floating +pts & shake
   ========================================================================= */
const BALLOON_COLORS = ['#ff7aa8', '#f5cb7a', '#7cd4ff', '#67e0a3', '#c89bff'];

export const BalloonPopGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(40);
  const [combo, setCombo] = useState(1);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const timeLeftRef = useRef(40);
  const POP_GOAL = 7500;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    balloons: [] as Array<{ id: number; x: number; renderX: number; y: number; r: number; vy: number; color: string; kind: 'normal' | 'pinata' | 'bomb'; phase: number }>,
    sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    spawnAcc: 0,
    nextId: 1,
    shake: 0,
    score: 0,
    combo: 1,
    cleared: false,
  });

  useEffect(() => {
    if (!started || over || paused || showVictory) return;
    const t = window.setInterval(() => {
      if (timeLeftRef.current <= 1) {
        timeLeftRef.current = 0;
        setTimeLeft(0);
        setOver(true);
        commitRef.current(stRef.current.score, false);
        return;
      }
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
    }, 1000);
    return () => window.clearInterval(t);
  }, [started, over, paused, showVictory]);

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
      bg.addColorStop(0, '#1e0e2b');
      bg.addColorStop(1, '#441a3e');
      ctx.fillStyle = bg;
      ctx.fillRect(-10, -10, w + 20, h + 20);

      st.spawnAcc += dt;
      if (st.spawnAcc >= 24 && st.balloons.length < 11) {
        st.spawnAcc = 0;
        // Anti-overlap spawn
        let bx = 42 + Math.random() * (w - 84);
        for (let tries = 0; tries < 6; tries++) {
          if (st.balloons.some((b) => b.y > h - 60 && Math.abs(b.x - bx) < 58)) {
            bx = 42 + Math.random() * (w - 84);
          } else break;
        }
        const r = Math.random();
        const kind: 'normal' | 'pinata' | 'bomb' = r < 0.14 ? 'bomb' : r < 0.28 ? 'pinata' : 'normal';
        st.balloons.push({
          id: st.nextId++,
          x: bx,
          renderX: bx,
          y: h + 30,
          r: kind === 'pinata' ? 28 : 24,
          vy: -(1.6 + Math.random() * 1.4),
          color: kind === 'pinata' ? '#ffd166' : kind === 'bomb' ? '#3a1424' : BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
          kind,
          phase: Math.random() * Math.PI * 2,
        });
      }

      st.balloons = st.balloons.filter((b) => {
        b.y += b.vy * dt;
        const swayX = b.x + Math.sin(now * 0.002 + b.phase) * 8;
        b.renderX = swayX;
        ctx.strokeStyle = 'rgba(255,245,220,0.4)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(swayX, b.y + b.r); ctx.lineTo(swayX, b.y + b.r + 22); ctx.stroke();

        const g = ctx.createRadialGradient(swayX - 8, b.y - 8, 3, swayX, b.y, b.r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.32, b.color);
        g.addColorStop(1, '#1a091f');
        ctx.fillStyle = b.kind === 'pinata' ? '#ffd166' : g;
        ctx.beginPath(); ctx.ellipse(swayX, b.y, b.r * 0.88, b.r, 0, 0, Math.PI * 2); ctx.fill();
        if (b.kind === 'bomb') {
          ctx.strokeStyle = 'rgba(255,96,138,0.88)';
          ctx.lineWidth = 2.4;
          ctx.stroke();
        }
        if (b.kind !== 'normal') {
          ctx.font = '20px serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(b.kind === 'pinata' ? '🎁' : '💣', swayX, b.y);
        }
        return b.y > -50;
      });

      st.sparks = st.sparks.filter((s) => {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        ctx.globalAlpha = Math.max(0, s.life / 20);
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        return s.life > 0;
      });
      st.popups = st.popups.filter((p) => {
        p.y -= 1.2 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 30);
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
  }, [started, over]);

  const popAt = (clientX: number, clientY: number) => {
    if (!started || over || paused || victoryRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const st = stRef.current;

    const hitList = st.balloons.filter((b) => Math.hypot(b.renderX - x, b.y - y) < b.r + 18);
    if (hitList.length === 0) return;

    const hitIds = new Set(hitList.map((b) => b.id));
    let chain = false;
    for (const b of hitList) {
      if (b.kind === 'bomb') {
        st.combo = 1;
        st.shake = 10;
        st.score = Math.max(0, st.score - 150);
        setCombo(1);
        setScore(st.score);
        st.popups.push({ x: b.renderX, y: b.y, text: '-150 BOOM!', color: '#ff6f9c', life: 32 });
        sfx.miss();
      } else if (b.kind === 'pinata') {
        chain = true;
        st.shake = 10;
        let chainBonus = 0;
        st.balloons.filter((o) => o.kind !== 'bomb' && !hitIds.has(o.id)).forEach((o) => {
          hitIds.add(o.id);
          chainBonus += 35;
          for (let k = 0; k < 5; k++) {
            const a = Math.random() * Math.PI * 2;
            st.sparks.push({ x: o.renderX, y: o.y, vx: Math.cos(a) * (2 + Math.random() * 2.5), vy: Math.sin(a) * (2 + Math.random() * 2.5), color: o.color, life: 18 });
          }
        });
        const totalBlast = 360 + chainBonus;
        st.score += totalBlast;
        st.popups.push({ x: b.renderX, y: b.y, text: `PIÑATA BLAST! +${totalBlast}`, color: '#ffd166', life: 40 });
        sfx.victory();
      } else {
        st.combo = Math.min(8, st.combo + 1);
        const gained = 45 * st.combo;
        st.score += gained;
        setCombo(st.combo);
        st.popups.push({ x: b.renderX, y: b.y, text: `+${gained}`, color: '#ffe08a', life: 28 });
        sfx.pop(st.combo);
      }
      for (let k = 0; k < (chain ? 14 : 7); k++) {
        const a = Math.random() * Math.PI * 2;
        st.sparks.push({ x: b.renderX, y: b.y, vx: Math.cos(a) * (2 + Math.random() * 3.5), vy: Math.sin(a) * (2 + Math.random() * 3.5), color: b.color, life: 20 });
      }
    }
    st.balloons = st.balloons.filter((b) => !hitIds.has(b.id));
    setScore(st.score);
    const markWin = !st.cleared && st.score >= POP_GOAL;
    if (markWin) { st.cleared = true; setShowVictory(true); sfx.victory(); }
    commitRef.current(st.score, markWin);
  };

  const startFresh = () => {
    stRef.current = { balloons: [], sparks: [], popups: [], spawnAcc: 0, nextId: 1, shake: 0, score: 0, combo: 1, cleared: false };
    timeLeftRef.current = 40;
    setScore(0);
    setCombo(1);
    setTimeLeft(40);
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
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[460px]">
        <ArcadeHud
          score={score}
          accent="#ff96b4"
          combo={combo}
          goal={POP_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={started && !over && !showVictory && !paused}
          rightText={<span>Time: <strong className="text-[#f5cb7a]">{timeLeft}s</strong></span>}
        />
      </div>
      <div className="relative w-full max-w-[460px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={450}
          height={330}
          onPointerDown={(e) => popAt(e.clientX, e.clientY)}
          onPointerMove={(e) => { if (e.buttons > 0 || e.pointerType === 'touch') popAt(e.clientX, e.clientY); }}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#1a0a1f]/88 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Balloon Pop Frenzy</h3>
            <p className="text-xs text-[#f0d8e4]/80">Swipe to multi-pop! Hit 🎁 Piñatas for chain blasts &amp; dodge 💣.</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff96b4] to-[#f5cb7a] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Balloon Gala Trophy!"
            reason="7,500 pts popped! Keep triggering Piñata blasts."
            score={score}
            goal={POP_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff96b4"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Time Up!"
            reason="Add +25s extra time to keep popping or restart fresh!"
            score={score}
            goal={POP_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff96b4"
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
