import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';
import { ArcadeGameProps } from './ArcadeGamesPack1';

function fisherYates<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* =========================================================================
   9. TRIPLE TILE MATCH — Unbiased Fisher-Yates shuffle, timer cleanup,
      Shuffle Remaining booster, Hint & floating TRIPLE! badge
   ========================================================================= */
const CHARMS = ['🍰', '🍩', '🍓', '🧸', '🎀', '🌸', '🍭', '🧁'];

interface TileItem {
  id: number;
  icon: string;
  removed: boolean;
}

function makeTileDeck(wave: number): TileItem[] {
  const kinds = Math.min(CHARMS.length, 4 + Math.floor((wave - 1) / 2));
  const pairs = Math.min(10, 6 + wave);
  const icons: string[] = [];
  for (let p = 0; p < pairs; p++) {
    const icon = CHARMS[p % kinds];
    icons.push(icon, icon, icon);
  }
  return fisherYates(icons).map((icon, i) => ({ id: i + 1 + wave * 100, icon, removed: false }));
}

export const TripleTileGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [wave, setWave] = useState(1);
  const [tiles, setTiles] = useState<TileItem[]>(() => makeTileDeck(1));
  const [tray, setTray] = useState<TileItem[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [hintIds, setHintIds] = useState<number[]>([]);
  const [tripleBadge, setTripleBadge] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [trophyWon, setTrophyWon] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const timersRef = useRef<number[]>([]);
  const TILE_GOAL = 6800;
  const elapsedSec = useMatchClock(!paused && !over && !showVictory, resetTick);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  useEffect(() => () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  const pickTile = (tile: TileItem) => {
    if (paused || over || showVictory || tile.removed || tray.length >= 7 || tray.some((t) => t.id === tile.id)) return;
    setHintIds([]);
    const nextTiles = tiles.map((t) => (t.id === tile.id ? { ...t, removed: true } : t));
    const nextTray = [...tray, tile].sort((a, b) => a.icon.localeCompare(b.icon));
    setTiles(nextTiles);
    sfx.click();

    const same = nextTray.filter((t) => t.icon === tile.icon);
    if (same.length >= 3) {
      const idsToDrop = new Set(same.slice(0, 3).map((t) => t.id));
      const clearedTray = nextTray.filter((t) => !idsToDrop.has(t.id));
      const nextCombo = Math.min(6, combo + 1);
      const gained = 140 * nextCombo;
      const total = score + gained;
      setTray(clearedTray);
      setCombo(nextCombo);
      setScore(total);
      setTripleBadge(`${tile.icon} TRIPLE! +${gained}`);
      schedule(() => setTripleBadge(null), 650);
      sfx.pop(nextCombo);

      const firstWin = !trophyWon && (total >= TILE_GOAL || wave >= 6);
      if (firstWin) {
        setTrophyWon(true);
        setShowVictory(true);
        sfx.victory();
      }
      onScoreCommit(total, firstWin);

      if (nextTiles.every((t) => t.removed)) {
        const nextWave = wave + 1;
        const waveTotal = total + 300;
        const winOnWave = !trophyWon && !firstWin && (waveTotal >= TILE_GOAL || nextWave >= 6);
        setWave(nextWave);
        setScore(waveTotal);
        if (winOnWave) {
          setTrophyWon(true);
          setShowVictory(true);
        }
        onScoreCommit(waveTotal, winOnWave);
        sfx.victory();
        schedule(() => {
          setTiles(makeTileDeck(nextWave));
          setTray([]);
        }, 420);
      }
    } else {
      setTray(nextTray);
      setCombo(1);
      if (nextTray.length >= 7) {
        setOver(true);
        sfx.miss();
        onScoreCommit(score, false);
      }
    }
  };

  const shuffleRemaining = () => {
    if (paused || over || showVictory) return;
    const active = tiles.filter((t) => !t.removed);
    const shuffledIcons = fisherYates(active.map((t) => t.icon));
    let ptr = 0;
    setTiles(tiles.map((t) => (t.removed ? t : { ...t, icon: shuffledIcons[ptr++] })));
    setHintIds([]);
    sfx.chime();
  };

  const showHint = () => {
    if (paused || over || showVictory) return;
    const counts = new Map<string, number[]>();
    tiles.filter((t) => !t.removed).forEach((t) => {
      const list = counts.get(t.icon) ?? [];
      list.push(t.id);
      counts.set(t.icon, list);
    });
    for (const ids of counts.values()) {
      if (ids.length >= 3) {
        setHintIds(ids.slice(0, 3));
        sfx.sparkle();
        schedule(() => setHintIds([]), 1200);
        return;
      }
    }
  };

  const clearTrayBoost = () => {
    const returned = new Set(tray.map((t) => t.id));
    setTiles((prev) => prev.map((t) => (returned.has(t.id) ? { ...t, removed: false } : t)));
    setTray([]);
    setOver(false);
    sfx.chime();
  };

  const restartAll = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setWave(1);
    setScore(0);
    setCombo(1);
    setTiles(makeTileDeck(1));
    setTray([]);
    setHintIds([]);
    setTripleBadge(null);
    setOver(false);
    setTrophyWon(false);
    setShowVictory(false);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  return (
    <div className="space-y-3 max-w-md mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#d89bff"
        level={wave}
        combo={combo}
        goal={TILE_GOAL}
        won={trophyWon}
        elapsedSec={elapsedSec}
        active={!paused && !over && !showVictory}
        rightText={<span>Tray: {tray.length}/7</span>}
      />

      <div className="flex items-center justify-center gap-3 text-xs font-mono">
        <button type="button" onClick={showHint} className="px-3 py-1 rounded-lg bg-white/10 text-[#ffe08a] hover:bg-white/18 cursor-pointer">
          Hint
        </button>
        <button type="button" onClick={shuffleRemaining} className="px-3 py-1 rounded-lg bg-white/10 text-[#d8b4fe] hover:bg-white/18 cursor-pointer">
          Shuffle Tray
        </button>
      </div>

      {/* Match tray */}
      <div className="relative h-14 rounded-2xl bg-[#1a0b22] border-2 border-[#f2c46d]/35 px-2.5 flex items-center justify-center gap-1.5 shadow-inner">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="w-10 h-10 rounded-xl bg-white/6 border border-white/10 flex items-center justify-center text-xl">
            {tray[i]?.icon}
          </div>
        ))}
        {tripleBadge && (
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#ffd166] text-[#240f29] font-mono text-xs font-extrabold shadow-lg animate-bloom-pop whitespace-nowrap">
            {tripleBadge}
          </span>
        )}
      </div>

      <div className="relative grid grid-cols-5 sm:grid-cols-6 gap-2 p-3 rounded-2xl bg-[#24102b] border border-[#f2c46d]/25 shadow-xl min-h-[210px]">
        {tiles.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={t.removed}
            onClick={() => pickTile(t)}
            className={`aspect-square rounded-xl flex items-center justify-center text-2xl transition cursor-pointer ${
              t.removed
                ? 'opacity-0 pointer-events-none scale-75'
                : hintIds.includes(t.id)
                ? 'bg-gradient-to-br from-[#ffe8a6] to-[#f2b850] ring-2 ring-white scale-110 shadow-lg'
                : 'bg-gradient-to-br from-[#fff5f9] to-[#f3d9e6] border-b-4 border-[#d1a3b9] hover:scale-106 active:scale-95 shadow-md'
            }`}
          >
            {!t.removed && t.icon}
          </button>
        ))}

        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Triple Charm Trophy!"
            reason="6,800 pts / Wave 6 cleared! Keep matching bonus waves."
            score={score}
            goal={TILE_GOAL}
            elapsedSec={elapsedSec}
            accent="#d89bff"
            onContinue={() => setShowVictory(false)}
            onRestart={restartAll}
          />
        )}
        {over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Tray Full!"
            reason="Return tray tiles to the board to keep matching or retry!"
            score={score}
            goal={TILE_GOAL}
            elapsedSec={elapsedSec}
            accent="#d89bff"
            onContinue={clearTrayBoost}
            continueLabel="Empty Tray"
            onRestart={restartAll}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   10. SKY JUMP — Fixed commitRef/setScore throttling perf bug!
       Marshmallow boost clouds, golden rocket jetpack, aurora sky, comet trail
   ========================================================================= */
export const SkyJumpGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const SKY_GOAL = 6800;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    px: 200,
    py: 260,
    vx: 0,
    vy: -9.5,
    jetpack: 0,
    plats: [] as Array<{ x: number; y: number; w: number; spring: boolean; boost: boolean }>,
    coins: [] as Array<{ x: number; y: number; rocket: boolean }>,
    trail: [] as Array<{ x: number; y: number }>,
    keys: { left: false, right: false },
    score: 0,
    hudAcc: 0,
    commitAcc: 0,
    cleared: false,
  });

  const initWorld = () => {
    const plats: typeof stRef.current.plats = [{ x: 165, y: 318, w: 96, spring: false, boost: false }];
    const coins: typeof stRef.current.coins = [];
    for (let i = 1; i <= 10; i++) {
      const x = 24 + Math.random() * 310;
      const y = 318 - i * 54;
      const r = Math.random();
      plats.push({ x, y, w: 78, spring: r < 0.22, boost: !!(r >= 0.22 && r < 0.36) });
      if (Math.random() < 0.55) coins.push({ x: x + 39, y: y - 24, rocket: Math.random() < 0.14 });
    }
    stRef.current.plats = plats;
    stRef.current.coins = coins;
    stRef.current.trail = [];
    stRef.current.px = 205;
    stRef.current.py = 280;
    stRef.current.vy = -10.2;
    stRef.current.jetpack = 0;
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

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#131630');
      bg.addColorStop(0.55, '#2b2048');
      bg.addColorStop(1, '#522b56');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft aurora ribbon
      const au = ctx.createRadialGradient(w * 0.65, 90, 20, w * 0.65, 90, 220);
      au.addColorStop(0, 'rgba(124,232,224,0.16)');
      au.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = au;
      ctx.fillRect(0, 0, w, h);

      if (st.keys.left) st.px -= 5.8 * dt;
      if (st.keys.right) st.px += 5.8 * dt;
      st.px += st.vx * dt;
      st.vx *= Math.pow(0.86, dt);
      if (st.px < -16) st.px = w + 12;
      if (st.px > w + 16) st.px = -12;

      const prevPy = st.py;
      if (st.jetpack > 0) {
        st.jetpack -= dt;
        st.vy = -12.5;
      } else {
        st.vy += 0.34 * dt;
      }
      st.py += st.vy * dt;

      // Swept vertical landing so high fall speeds never tunnel through clouds
      if (st.vy > 0) {
        for (const p of st.plats) {
          if (prevPy + 16 <= p.y + 10 && st.py + 16 >= p.y - 2 && st.px >= p.x - 10 && st.px <= p.x + p.w + 10) {
            st.py = p.y - 16;
            st.vy = p.boost ? -15.5 : p.spring ? -13.2 : -9.8;
            sfx.bounce();
            break;
          }
        }
      }

      // Camera scroll
      if (st.py < 155) {
        const diff = 155 - st.py;
        st.py = 155;
        st.plats.forEach((p) => { p.y += diff; });
        st.coins.forEach((c) => { c.y += diff; });
        st.score += diff * 1.4;
        st.plats = st.plats.filter((p) => p.y < h + 30);
        st.coins = st.coins.filter((c) => c.y < h + 30);
        while (st.plats.length < 10) {
          const topY = st.plats.length > 0 ? Math.min(...st.plats.map((p) => p.y)) : 260;
          const x = 24 + Math.random() * 310;
          const ny = topY - (48 + Math.random() * 14);
          const r = Math.random();
          st.plats.push({ x, y: ny, w: 78, spring: r < 0.24, boost: r >= 0.24 && r < 0.38 });
          if (Math.random() < 0.55) st.coins.push({ x: x + 39, y: ny - 24, rocket: Math.random() < 0.14 });
        }
      }

      // Draw clouds
      for (const p of st.plats) {
        ctx.fillStyle = p.boost ? '#ffd166' : p.spring ? '#7ce8e0' : '#fff5f8';
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, 13, 7);
        ctx.fill();
        if (p.boost || p.spring) {
          ctx.fillStyle = '#240f29';
          ctx.font = 'bold 9px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(p.boost ? 'MEGA' : 'SPRING', p.x + p.w / 2, p.y + 9.5);
        }
      }

      // Coins & jetpack rockets
      st.coins = st.coins.filter((c) => {
        ctx.font = '20px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.rocket ? '🚀' : '🪙', c.x, c.y);
        if (Math.hypot(c.x - st.px, c.y - st.py) < 26) {
          if (c.rocket) {
            st.jetpack = 75;
            st.score += 180;
            sfx.victory();
          } else {
            st.score += 75;
            sfx.coin();
          }
          return false;
        }
        return true;
      });

      // Comet trail + player
      st.trail.push({ x: st.px, y: st.py });
      if (st.trail.length > 9) st.trail.shift();
      st.trail.forEach((pt, idx) => {
        ctx.globalAlpha = ((idx + 1) / st.trail.length) * 0.4;
        ctx.fillStyle = st.jetpack > 0 ? '#ffd166' : '#7ce8e0';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4 + idx * 0.6, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.font = '26px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.jetpack > 0 ? '🚀' : '🌟', st.px, st.py);

      // Throttled HUD & localStorage commits (ZERO per-frame React spam!)
      st.hudAcc += dt;
      st.commitAcc += dt;
      if (st.hudAcc >= 5) {
        st.hudAcc = 0;
        const sc = Math.floor(st.score);
        setScore(sc);
        if (!st.cleared && sc >= SKY_GOAL) {
          st.cleared = true;
          setShowVictory(true);
          sfx.victory();
          commitRef.current(sc, true);
        }
      }
      if (st.commitAcc >= 40) {
        st.commitAcc = 0;
        commitRef.current(Math.floor(st.score), false);
      }

      if (st.py > h + 30) {
        setOver(true);
        sfx.miss();
        commitRef.current(Math.floor(st.score), false);
      }
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over]);

  const movePointer = (clientX: number) => {
    if (pausedRef.current || victoryRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * canvas.width;
    stRef.current.px = Math.max(12, Math.min(canvas.width - 12, raw));
  };

  const startFresh = () => {
    stRef.current.score = 0;
    stRef.current.cleared = false;
    stRef.current.vx = 0;
    stRef.current.hudAcc = 0;
    stRef.current.commitAcc = 0;
    stRef.current.keys = { left: false, right: false };
    initWorld();
    setScore(0);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const rescue = () => {
    stRef.current.keys = { left: false, right: false };
    initWorld();
    stRef.current.jetpack = 55;
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[440px]">
        <ArcadeHud
          score={score}
          accent="#7ce8e0"
          goal={SKY_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={started && !over && !showVictory && !paused}
          rightText={<span>Drag / Arrows</span>}
        />
      </div>
      <div className="relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={420}
          height={350}
          onPointerMove={(e) => { if (e.buttons > 0 || e.pointerType === 'touch') movePointer(e.clientX); }}
          onPointerDown={(e) => movePointer(e.clientX)}
          className="w-full h-auto block touch-none cursor-ew-resize"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#131630]/88 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Sky Jump</h3>
            <p className="text-xs text-[#f0d8e4]/80">Bounce on marshmallow clouds, catch 🪙 coins &amp; 🚀 rocket jetpacks!</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#7ce8e0] to-[#f5cb7a] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Cloud Hopper Trophy!"
            reason="6,800 pts reached! Keep soaring past the aurora sky."
            score={score}
            goal={SKY_GOAL}
            elapsedSec={elapsedSec}
            accent="#7ce8e0"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Fell From the Clouds!"
            reason="Launch back up with a Rocket Boost or start fresh!"
            score={score}
            goal={SKY_GOAL}
            elapsedSec={elapsedSec}
            accent="#7ce8e0"
            onContinue={rescue}
            continueLabel="🚀 Rocket Rescue"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   11. MINI RACER — Car tilt/lean animation, nitro flames, mint shield pickup,
       roadside fairy candy lamps, speed lines & floating +pts
   ========================================================================= */
export const MiniRacerGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [shielded, setShielded] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const RACER_GOAL = 7500;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    lane: 1,
    carX: 210,
    shield: false,
    scroll: 0,
    shake: 0,
    invuln: 0,
    traffic: [] as Array<{ lane: number; y: number; color: string }>,
    items: [] as Array<{ lane: number; y: number; kind: 'coin' | 'shield' }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    spawnAcc: 0,
    hudAcc: 0,
    score: 0,
    lives: 3,
    commitAcc: 0,
    cleared: false,
  });

  const laneX = (lane: number) => 118 + lane * 92;

  const steer = (dir: -1 | 1) => {
    if (!started || over || paused || victoryRef.current) return;
    stRef.current.lane = Math.max(0, Math.min(2, stRef.current.lane + dir));
    sfx.click();
  };

  useEffect(() => {
    if (!started || over) return;
    const onKey = (e: KeyboardEvent) => {
      if (pausedRef.current || victoryRef.current || e.repeat) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (e.key === 'ArrowLeft') e.preventDefault();
        steer(-1);
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (e.key === 'ArrowRight') e.preventDefault();
        steer(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, over]);

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();
    const carColors = ['#ff7aa8', '#7cd4ff', '#f5cb7a', '#c89bff'];

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      const dt = Math.min(2.0, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;
      const speed = 5.0 + Math.min(4.2, st.score / 1200);
      st.scroll += speed * dt;

      ctx.save();
      if (st.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * st.shake * 2, (Math.random() - 0.5) * st.shake * 2);
        st.shake *= Math.pow(0.84, dt);
      }

      // Luxury twilight roadside
      ctx.fillStyle = '#241029';
      ctx.fillRect(0, 0, w, h);
      // Road
      ctx.fillStyle = '#1b1628';
      ctx.fillRect(70, 0, 280, h);
      ctx.fillStyle = '#f5cb7a';
      ctx.fillRect(68, 0, 3, h);
      ctx.fillRect(349, 0, 3, h);

      // Fairy candy lamps on sides
      for (let y = (st.scroll % 68) - 68; y < h; y += 68) {
        ctx.fillStyle = '#ff9ec2';
        ctx.beginPath(); ctx.arc(46, y, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe08a';
        ctx.beginPath(); ctx.arc(374, y, 5, 0, Math.PI * 2); ctx.fill();
        // Dashed lane lines
        ctx.fillStyle = 'rgba(255,245,220,0.45)';
        ctx.fillRect(162, y, 4, 28);
        ctx.fillRect(254, y, 4, 28);
      }

      st.spawnAcc += dt;
      if (st.spawnAcc >= Math.max(30, 56 - st.score / 320)) {
        st.spawnAcc = 0;
        const blocked = new Set(st.traffic.filter((c) => c.y < 85).map((c) => c.lane));
        const openLanes = [0, 1, 2].filter((l) => !blocked.has(l));
        if (openLanes.length > 0) {
          const lane = openLanes[Math.floor(Math.random() * openLanes.length)];
          st.traffic.push({ lane, y: -44, color: carColors[Math.floor(Math.random() * carColors.length)] });
          if (Math.random() < 0.62) {
            const itemLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
            st.items.push({ lane: itemLane, y: -28, kind: Math.random() < 0.14 && !st.shield ? 'shield' : 'coin' });
          }
        }
      }

      // Smooth car steering with tilt angle
      const targetX = laneX(st.lane);
      const dxCar = targetX - st.carX;
      st.carX += dxCar * Math.min(1, 0.22 * dt);
      const tilt = Math.max(-0.26, Math.min(0.26, dxCar * 0.008));

      // Traffic cars
      if (st.invuln > 0) st.invuln -= dt;
      st.traffic = st.traffic.filter((c) => {
        c.y += speed * 0.92 * dt;
        const cx = laneX(c.lane);
        ctx.fillStyle = c.color;
        ctx.beginPath(); ctx.roundRect(cx - 19, c.y - 26, 38, 52, 9); ctx.fill();
        ctx.fillStyle = '#1d1026';
        ctx.beginPath(); ctx.roundRect(cx - 13, c.y - 10, 26, 18, 4); ctx.fill();
        if (st.invuln <= 0 && Math.abs(cx - st.carX) < 32 && Math.abs(c.y - (h - 58)) < 46) {
          if (st.shield) {
            st.shield = false;
            st.shake = 7;
            st.invuln = 45;
            setShielded(false);
            sfx.sparkle();
            st.popups.push({ x: st.carX, y: h - 90, text: 'SHIELD SAVED!', color: '#7ce8e0', life: 36 });
          } else {
            st.lives -= 1;
            st.shake = 12;
            st.invuln = 55;
            setLives(st.lives);
            sfx.miss();
            st.popups.push({ x: st.carX, y: h - 90, text: 'CRASH!', color: '#ff6f9c', life: 34 });
            if (st.lives <= 0) {
              setOver(true);
              commitRef.current(Math.floor(st.score), false);
            }
          }
          return false;
        }
        return c.y < h + 60;
      });

      // Items
      st.items = st.items.filter((it) => {
        it.y += speed * 0.88 * dt;
        const ix = laneX(it.lane);
        ctx.font = '22px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.kind === 'shield' ? '🛡️' : '🪙', ix, it.y);
        if (Math.abs(ix - st.carX) < 30 && Math.abs(it.y - (h - 58)) < 36) {
          if (it.kind === 'shield') {
            st.shield = true;
            setShielded(true);
            sfx.victory();
            st.popups.push({ x: ix, y: it.y, text: 'SHIELD!', color: '#7ce8e0', life: 32 });
          } else {
            st.score += 120;
            sfx.coin();
            st.popups.push({ x: ix, y: it.y, text: '+120', color: '#ffe08a', life: 28 });
          }
          return false;
        }
        return it.y < h + 30;
      });

      // Draw Player Car with tilt, invulnerability blink & nitro exhaust flames
      ctx.save();
      ctx.translate(st.carX, h - 58);
      ctx.rotate(tilt);
      if (st.invuln > 0 && Math.floor(st.invuln / 5) % 2 === 0) {
        ctx.globalAlpha = 0.55;
      }
      if (st.shield) {
        ctx.strokeStyle = 'rgba(124,232,224,0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.stroke();
      }
      // Nitro flame
      const flameLen = 10 + Math.sin(now * 0.04) * 5;
      ctx.fillStyle = '#ffab5e';
      ctx.beginPath(); ctx.moveTo(-8, 25); ctx.lineTo(0, 25 + flameLen); ctx.lineTo(8, 25); ctx.fill();
      ctx.fillStyle = '#fff5e6';
      ctx.beginPath(); ctx.roundRect(-19, -26, 38, 52, 10); ctx.fill();
      ctx.fillStyle = '#ff7aa8';
      ctx.fillRect(-6, -26, 12, 52);
      ctx.fillStyle = '#240f29';
      ctx.beginPath(); ctx.roundRect(-13, -12, 26, 18, 4); ctx.fill();
      ctx.restore();

      st.popups = st.popups.filter((p) => {
        p.y -= 1.2 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 30);
        ctx.font = 'bold 14px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      st.score += speed * 0.25 * dt;
      st.hudAcc += dt;
      st.commitAcc += dt;
      if (st.hudAcc >= 5) {
        st.hudAcc = 0;
        const sc = Math.floor(st.score);
        setScore(sc);
        if (!st.cleared && sc >= RACER_GOAL) {
          st.cleared = true;
          setShowVictory(true);
          sfx.victory();
          commitRef.current(sc, true);
        }
      }
      if (st.commitAcc >= 45) {
        st.commitAcc = 0;
        commitRef.current(Math.floor(st.score), false);
      }
      ctx.restore();
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [started, over]);

  const startFresh = () => {
    stRef.current = { lane: 1, carX: 210, shield: false, scroll: 0, shake: 0, invuln: 0, traffic: [], items: [], popups: [], spawnAcc: 0, hudAcc: 0, score: 0, lives: 3, commitAcc: 0, cleared: false };
    setScore(0);
    setLives(3);
    setShielded(false);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRun = () => {
    stRef.current.lives = 3;
    stRef.current.traffic = [];
    stRef.current.shield = true;
    stRef.current.invuln = 60;
    setLives(3);
    setShielded(true);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[440px]">
        <ArcadeHud
          score={score}
          accent="#ff7066"
          goal={RACER_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={started && !over && !showVictory && !paused}
          rightText={<span>{shielded ? '🛡️ ' : ''}{'♥'.repeat(Math.max(0, lives))}</span>}
        />
      </div>
      <div className="relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={420}
          height={340}
          onPointerDown={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            steer(e.clientX - rect.left < rect.width / 2 ? -1 : 1);
          }}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#1a0a1f]/88 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Mini Racer</h3>
            <p className="text-xs text-[#f0d8e4]/80">Tap Left/Right or Arrow keys! Dodge traffic, grab 🪙 coins &amp; 🛡️ shields.</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ff7066] to-[#f5cb7a] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Grand Tourer Trophy!"
            reason="7,500 pts raced! Keep tearing up the neon candy highway."
            score={score}
            goal={RACER_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff7066"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Pit Stop!"
            reason="Refill +3 ♥ with a Shield to keep racing or restart fresh!"
            score={score}
            goal={RACER_GOAL}
            elapsedSec={elapsedSec}
            accent="#ff7066"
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
   12. PINBALL PARTY — 3 glowing top rollover star targets (+250 jackpot!),
       bumper hit spark bursts, glossy cabinet trim & clean continue reset
   ========================================================================= */
export const PinballPartyGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [score, setScore] = useState(0);
  const [ballsLeft, setBallsLeft] = useState(4);
  const [over, setOver] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const PIN_GOAL = 8500;
  const elapsedSec = useMatchClock(!over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    bx: 210,
    by: 120,
    vx: 2.8,
    vy: 1.5,
    leftFlip: false,
    rightFlip: false,
    stars: [false, false, false],
    bumpers: [
      { x: 145, y: 128, r: 22, flash: 0, color: '#ff7aa8' },
      { x: 275, y: 128, r: 22, flash: 0, color: '#7cd4ff' },
      { x: 210, y: 186, r: 24, flash: 0, color: '#f5cb7a' },
    ],
    trail: [] as Array<{ x: number; y: number }>,
    rings: [] as Array<{ x: number; y: number; r: number; life: number; color: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    score: 0,
    balls: 4,
    cleared: false,
  });

  const resetBall = () => {
    stRef.current.bx = 210 + (Math.random() - 0.5) * 80;
    stRef.current.by = 85;
    stRef.current.vx = (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 1.6);
    stRef.current.vy = 1.4;
    stRef.current.trail = [];
    stRef.current.rings = [];
  };

  useEffect(() => {
    const clearFlips = () => {
      stRef.current.leftFlip = false;
      stRef.current.rightFlip = false;
    };
    const onDown = (e: KeyboardEvent) => {
      if (pausedRef.current || victoryRef.current) return;
      if (e.key === 'ArrowLeft') e.preventDefault();
      if (e.key === 'ArrowRight') e.preventDefault();
      if (e.key === 'z' || e.key === 'Z' || e.key === 'ArrowLeft') stRef.current.leftFlip = true;
      if (e.key === 'm' || e.key === 'M' || e.key === 'ArrowRight') stRef.current.rightFlip = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'z' || e.key === 'Z' || e.key === 'ArrowLeft') stRef.current.leftFlip = false;
      if (e.key === 'm' || e.key === 'M' || e.key === 'ArrowRight') stRef.current.rightFlip = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', clearFlips);
    return () => {
      clearFlips();
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', clearFlips);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();
    const starXs = [135, 210, 285];

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      const dt = Math.min(2.0, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      if (pausedRef.current || over || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1e0b24');
      bg.addColorStop(1, '#3b183a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Cabinet trim
      ctx.strokeStyle = 'rgba(245,203,122,0.5)';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, w - 8, h - 8);

      // Top 3 rollover star targets
      starXs.forEach((sx, i) => {
        const lit = st.stars[i];
        ctx.fillStyle = lit ? '#ffd166' : 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.arc(sx, 48, 12, 0, Math.PI * 2); ctx.fill();
        ctx.font = '13px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', sx, 49);
        if (Math.hypot(st.bx - sx, st.by - 48) < 20 && !lit) {
          st.stars[i] = true;
          st.score += 100;
          sfx.coin();
          if (st.stars.every(Boolean)) {
            st.score += 250;
            st.stars = [false, false, false];
            st.popups.push({ x: w / 2, y: 78, text: 'STAR JACKPOT +250!', color: '#ffd166', life: 44 });
            sfx.victory();
          }
          setScore(st.score);
        }
      });

      // Ball physics (track previous Y for swept flipper collision)
      const prevBy = st.by;
      st.vy += 0.24 * dt;
      st.bx += st.vx * dt;
      st.by += st.vy * dt;
      if (Math.abs(st.vx) < 0.25 && Math.abs(st.vy) < 0.25 && st.by < h - 60) {
        st.vx += st.bx < w / 2 ? 0.8 : -0.8;
        st.vy += 0.6;
      }
      if (st.bx < 16) { st.bx = 16; st.vx = Math.abs(st.vx) * 0.92; sfx.click(); }
      if (st.bx > w - 16) { st.bx = w - 16; st.vx = -Math.abs(st.vx) * 0.92; sfx.click(); }
      if (st.by < 16) { st.by = 16; st.vy = Math.abs(st.vy) * 0.92; sfx.click(); }

      // Bumpers
      for (const b of st.bumpers) {
        if (b.flash > 0) b.flash -= dt;
        const dx = st.bx - b.x, dy = st.by - b.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < b.r + 10) {
          let nx = dx / dist;
          const ny = dy / dist;
          if (Math.abs(nx) < 0.1) nx = nx >= 0 ? 0.18 : -0.18;
          st.bx = b.x + nx * (b.r + 11);
          st.by = b.y + ny * (b.r + 11);
          st.vx = nx * 6.8;
          st.vy = ny * 6.8;
          b.flash = 10;
          st.score += 150;
          st.rings.push({ x: b.x, y: b.y, r: b.r, life: 16, color: b.color });
          st.popups.push({ x: b.x, y: b.y - 16, text: '+150', color: '#ffe08a', life: 26 });
          setScore(st.score);
          sfx.pop(3);
          const markWin = !st.cleared && st.score >= PIN_GOAL;
          if (markWin) { st.cleared = true; setShowVictory(true); sfx.victory(); }
          commitRef.current(st.score, markWin);
        }
        ctx.fillStyle = b.flash > 0 ? '#ffffff' : b.color;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + (b.flash > 0 ? 3 : 0), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      }

      // Flippers (swept vertical collision so fast balls never tunnel past)
      const flipY = h - 42;
      const hitLeft = prevBy <= flipY + 16 && st.by >= flipY - 20 && st.bx > 86 && st.bx < 202 && st.vy > 0;
      const hitRight = prevBy <= flipY + 16 && st.by >= flipY - 20 && st.bx > 218 && st.bx < 334 && st.vy > 0;
      if (hitLeft) {
        st.by = flipY - 20;
        st.vy = st.leftFlip ? -11.0 : -6.4;
        st.vx = (st.bx - 120) * 0.08 + (st.leftFlip ? 1.8 : 0.4);
        sfx.bounce();
      }
      if (hitRight) {
        st.by = flipY - 20;
        st.vy = st.rightFlip ? -11.0 : -6.4;
        st.vx = (st.bx - 300) * 0.08 - (st.rightFlip ? 1.8 : 0.4);
        sfx.bounce();
      }

      // Draw flippers
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(90, flipY); ctx.lineTo(198, flipY + (st.leftFlip ? -20 : 12)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(330, flipY); ctx.lineTo(222, flipY + (st.rightFlip ? -20 : 12)); ctx.stroke();

      // Rings & trail & ball
      st.rings = st.rings.filter((rg) => {
        rg.r += 2.6 * dt;
        rg.life -= dt;
        ctx.globalAlpha = Math.max(0, rg.life / 16);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
        return rg.life > 0;
      });
      st.trail.push({ x: st.bx, y: st.by });
      if (st.trail.length > 8) st.trail.shift();
      st.trail.forEach((pt, idx) => {
        ctx.globalAlpha = ((idx + 1) / st.trail.length) * 0.35;
        ctx.fillStyle = '#ffe8b5';
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4 + idx * 0.6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(st.bx, st.by, 10, 0, Math.PI * 2); ctx.fill();

      st.popups = st.popups.filter((p) => {
        p.y -= 1.1 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 30);
        ctx.font = 'bold 14px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      if (st.by > h + 20) {
        st.balls -= 1;
        setBallsLeft(st.balls);
        sfx.miss();
        if (st.balls <= 0) {
          setOver(true);
          commitRef.current(st.score, false);
        } else {
          resetBall();
        }
      }
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [over]);

  const addBalls = () => {
    stRef.current.balls = 3;
    stRef.current.leftFlip = false;
    stRef.current.rightFlip = false;
    resetBall();
    setBallsLeft(3);
    setOver(false);
    sfx.chime();
  };

  const restart = () => {
    stRef.current.score = 0;
    stRef.current.balls = 4;
    stRef.current.stars = [false, false, false];
    stRef.current.leftFlip = false;
    stRef.current.rightFlip = false;
    stRef.current.popups = [];
    stRef.current.rings = [];
    stRef.current.cleared = false;
    resetBall();
    setScore(0);
    setBallsLeft(4);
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
          accent="#f5cb5c"
          goal={PIN_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={!over && !showVictory && !paused}
          rightText={<span>Balls: <strong className="text-[#f5cb7a]">{ballsLeft}</strong></span>}
        />
      </div>
      <div className="relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas ref={canvasRef} width={420} height={360} className="w-full h-auto block touch-none" />
        <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#1b0b22]">
          <button
            type="button"
            onPointerDown={() => { stRef.current.leftFlip = true; }}
            onPointerUp={() => { stRef.current.leftFlip = false; }}
            onPointerLeave={() => { stRef.current.leftFlip = false; }}
            onPointerCancel={() => { stRef.current.leftFlip = false; }}
            className="py-2.5 rounded-xl bg-white/12 text-[#ffe08a] text-xs font-bold active:bg-[#f5cb7a] active:text-[#240f29] cursor-pointer select-none"
          >
            ◀ LEFT (Z)
          </button>
          <button
            type="button"
            onPointerDown={() => { stRef.current.rightFlip = true; }}
            onPointerUp={() => { stRef.current.rightFlip = false; }}
            onPointerLeave={() => { stRef.current.rightFlip = false; }}
            onPointerCancel={() => { stRef.current.rightFlip = false; }}
            className="py-2.5 rounded-xl bg-white/12 text-[#ffe08a] text-xs font-bold active:bg-[#f5cb7a] active:text-[#240f29] cursor-pointer select-none"
          >
            RIGHT (M) ▶
          </button>
        </div>
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Pinball Sovereign Trophy!"
            reason="8,500 pts racked up! Keep hitting Star Jackpots."
            score={score}
            goal={PIN_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5cb5c"
            onContinue={() => setShowVictory(false)}
            onRestart={restart}
          />
        )}
        {over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title="Out of Balls!"
            reason="Add +3 silver balls to chase the jackpot or restart!"
            score={score}
            goal={PIN_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5cb5c"
            onContinue={addBalls}
            continueLabel="+3 Balls"
            onRestart={restart}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};
