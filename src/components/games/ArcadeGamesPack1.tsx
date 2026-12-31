import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../../utils/sound';
import { ArcadeHud, MissionResultOverlay, useMatchClock } from './arcadeHud';

export interface ArcadeGameProps {
  paused: boolean;
  onScoreCommit: (score: number, won: boolean) => void;
}

/* =========================================================================
   1. CANDY BLAST — 6x6 match-3 with Striped (4), Rainbow Crown (5),
      burst particles, floating +pts, micro-shake, pointer capture & clean timers
   ========================================================================= */
const CANDIES = ['🍓', '🍋', '🍇', '🍬', '🫐', '🍑'];
const CANDY_BG: Record<string, string> = {
  '🍓': 'linear-gradient(145deg, rgba(255,112,158,0.52), rgba(145,26,68,0.7))',
  '🍋': 'linear-gradient(145deg, rgba(255,226,102,0.52), rgba(168,110,16,0.7))',
  '🍇': 'linear-gradient(145deg, rgba(196,136,255,0.52), rgba(88,36,144,0.7))',
  '🍬': 'linear-gradient(145deg, rgba(255,172,220,0.54), rgba(148,50,108,0.7))',
  '🫐': 'linear-gradient(145deg, rgba(110,196,255,0.52), rgba(34,74,148,0.7))',
  '🍑': 'linear-gradient(145deg, rgba(255,172,118,0.54), rgba(158,64,28,0.7))',
};
const SIZE = 6;
type CandySpecial = 'none' | 'striped-h' | 'striped-v' | 'rainbow';

interface CandyCell {
  icon: string;
  special: CandySpecial;
}

interface BurstPopup {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
}

function findMatchGroups(board: CandyCell[]): Array<{ indices: number[]; dir: 'h' | 'v' }> {
  const groups: Array<{ indices: number[]; dir: 'h' | 'v' }> = [];
  for (let r = 0; r < SIZE; r++) {
    let runStart = 0;
    for (let c = 1; c <= SIZE; c++) {
      const prev = board[r * SIZE + (c - 1)];
      const cur = c < SIZE ? board[r * SIZE + c] : null;
      if (cur && prev.icon && cur.icon === prev.icon && prev.special !== 'rainbow' && cur.special !== 'rainbow') {
        continue;
      }
      const len = c - runStart;
      if (prev.icon && prev.special !== 'rainbow' && len >= 3) {
        groups.push({ indices: Array.from({ length: len }, (_, k) => r * SIZE + runStart + k), dir: 'h' });
      }
      runStart = c;
    }
  }
  for (let c = 0; c < SIZE; c++) {
    let runStart = 0;
    for (let r = 1; r <= SIZE; r++) {
      const prev = board[(r - 1) * SIZE + c];
      const cur = r < SIZE ? board[r * SIZE + c] : null;
      if (cur && prev.icon && cur.icon === prev.icon && prev.special !== 'rainbow' && cur.special !== 'rainbow') {
        continue;
      }
      const len = r - runStart;
      if (prev.icon && prev.special !== 'rainbow' && len >= 3) {
        groups.push({ indices: Array.from({ length: len }, (_, k) => (runStart + k) * SIZE + c), dir: 'v' });
      }
      runStart = r;
    }
  }
  return groups;
}

function findMatches(board: CandyCell[]): Set<number> {
  const hits = new Set<number>();
  for (const g of findMatchGroups(board)) {
    g.indices.forEach((idx) => hits.add(idx));
  }
  return hits;
}

function hasAnyValidSwap(grid: CandyCell[]): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const i = r * SIZE + c;
      const neighbors = [c < SIZE - 1 ? i + 1 : -1, r < SIZE - 1 ? i + SIZE : -1];
      for (const n of neighbors) {
        if (n < 0) continue;
        if (grid[i].special === 'rainbow' || grid[n].special === 'rainbow') return true;
        const copy = [...grid];
        [copy[i], copy[n]] = [copy[n], copy[i]];
        if (findMatches(copy).size > 0) return true;
      }
    }
  }
  return false;
}

function makeCandyBoard(numKinds: number): CandyCell[] {
  const pool = CANDIES.slice(0, numKinds);
  for (let attempt = 0; attempt < 24; attempt++) {
    const b: CandyCell[] = [];
    for (let i = 0; i < SIZE * SIZE; i++) {
      let pick = pool[Math.floor(Math.random() * pool.length)];
      const r = Math.floor(i / SIZE);
      const c = i % SIZE;
      while (
        (c >= 2 && b[i - 1].icon === pick && b[i - 2].icon === pick) ||
        (r >= 2 && b[i - SIZE].icon === pick && b[i - SIZE * 2].icon === pick)
      ) {
        pick = pool[Math.floor(Math.random() * pool.length)];
      }
      b.push({ icon: pick, special: 'none' });
    }
    if (hasAnyValidSwap(b)) return b;
  }
  const b: CandyCell[] = Array.from({ length: SIZE * SIZE }, (_, i) => ({ icon: pool[i % numKinds], special: 'none' }));
  b[0].icon = pool[0]; b[1].icon = pool[0]; b[SIZE + 2].icon = pool[0];
  return b;
}

function collapseBoard(
  board: CandyCell[],
  hits: Set<number>,
  numKinds: number,
  spawns: Map<number, CandyCell>
): CandyCell[] {
  const pool = CANDIES.slice(0, numKinds);
  const next = board.map((cell) => ({ ...cell }));
  hits.forEach((idx) => {
    if (spawns.has(idx)) {
      next[idx] = spawns.get(idx)!;
    } else {
      next[idx] = { icon: '', special: 'none' };
    }
  });
  for (let c = 0; c < SIZE; c++) {
    const col: CandyCell[] = [];
    for (let r = SIZE - 1; r >= 0; r--) {
      const val = next[r * SIZE + c];
      if (val.icon) col.push(val);
    }
    while (col.length < SIZE) {
      col.push({ icon: pool[Math.floor(Math.random() * pool.length)], special: 'none' });
    }
    for (let r = SIZE - 1; r >= 0; r--) {
      next[r * SIZE + c] = col[SIZE - 1 - r];
    }
  }
  return next;
}

function expandSpecialHits(board: CandyCell[], initial: Set<number>): Set<number> {
  const expanded = new Set(initial);
  const queue = Array.from(initial);
  while (queue.length > 0) {
    const idx = queue.shift()!;
    const cell = board[idx];
    if (!cell) continue;
    const r = Math.floor(idx / SIZE);
    const c = idx % SIZE;
    if (cell.special === 'striped-h') {
      for (let cc = 0; cc < SIZE; cc++) {
        const t = r * SIZE + cc;
        if (!expanded.has(t)) { expanded.add(t); queue.push(t); }
      }
    } else if (cell.special === 'striped-v') {
      for (let rr = 0; rr < SIZE; rr++) {
        const t = rr * SIZE + c;
        if (!expanded.has(t)) { expanded.add(t); queue.push(t); }
      }
    }
  }
  return expanded;
}

export const CandyBlastGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const [board, setBoard] = useState<CandyCell[]>(() => makeCandyBoard(5));
  const [selected, setSelected] = useState<number | null>(null);
  const [hintSet, setHintSet] = useState<Set<number>>(new Set());
  const [flashSet, setFlashSet] = useState<Set<number>>(new Set());
  const [badPair, setBadPair] = useState<Set<number>>(new Set());
  const [popups, setPopups] = useState<BurstPopup[]>([]);
  const [shaking, setShaking] = useState(false);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [nextGoal, setNextGoal] = useState(320);
  const [moves, setMoves] = useState(18);
  const [combo, setCombo] = useState(1);
  const [comboNote, setComboNote] = useState('Match 4 for Striped Beam · Match 5 for Rainbow Crown!');
  const [outOfMoves, setOutOfMoves] = useState(false);
  const [won, setWon] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const clearedRef = useRef(false);
  const dragStartRef = useRef<{ idx: number; x: number; y: number; pointerId: number } | null>(null);
  const timersRef = useRef<number[]>([]);
  const VICTORY_GOAL = 7500;
  const elapsedSec = useMatchClock(!paused && !outOfMoves && !showVictory, resetTick);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  };

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const spawnPopup = (idx: number, text: string, color = '#ffe8a6') => {
    const r = Math.floor(idx / SIZE);
    const c = idx % SIZE;
    const id = Date.now() + Math.random();
    setPopups((p) => [...p.slice(-6), { id, text, x: ((c + 0.5) / SIZE) * 100, y: ((r + 0.5) / SIZE) * 100, color }]);
    schedule(() => setPopups((p) => p.filter((x) => x.id !== id)), 750);
  };

  const commit = (nextScore: number) => {
    const markWin = !clearedRef.current && nextScore >= VICTORY_GOAL;
    if (markWin) {
      clearedRef.current = true;
      setWon(true);
      setShowVictory(true);
      sfx.victory();
    }
    onScoreCommit(nextScore, markWin);
  };

  const trySwap = (a: number, b: number) => {
    if (paused || outOfMoves || showVictory || a === b) return;
    const r1 = Math.floor(a / SIZE), c1 = a % SIZE;
    const r2 = Math.floor(b / SIZE), c2 = b % SIZE;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    const swapped = board.map((cell) => ({ ...cell }));
    [swapped[a], swapped[b]] = [swapped[b], swapped[a]];

    const isRainbowA = swapped[a].special === 'rainbow';
    const isRainbowB = swapped[b].special === 'rainbow';
    let groups = findMatchGroups(swapped);
    let initialSpecialHits = new Set<number>();
    let usedRainbow = false;

    let isDoubleRainbow = false;
    if (isRainbowA || isRainbowB) {
      usedRainbow = true;
      if (isRainbowA && isRainbowB) {
        isDoubleRainbow = true;
        for (let idx = 0; idx < SIZE * SIZE; idx++) initialSpecialHits.add(idx);
      } else {
        const targetIcon = isRainbowA ? swapped[b].icon : swapped[a].icon;
        const rainbowIdx = isRainbowA ? a : b;
        initialSpecialHits.add(rainbowIdx);
        swapped.forEach((cell, idx) => {
          if (targetIcon && cell.icon === targetIcon) initialSpecialHits.add(idx);
        });
      }
    }

    if (!usedRainbow && groups.length === 0) {
      sfx.bump();
      setBadPair(new Set([a, b]));
      schedule(() => setBadPair(new Set()), 260);
      setCombo(1);
      setComboNote('No match there—try another swap!');
      setSelected(null);
      return;
    }

    const numKinds = level >= 4 ? 6 : 5;
    let totalGained = 0;
    let chain = 0;
    let cur = swapped;
    const firstHits = new Set<number>();
    let createdSpecialLabel = '';

    let pendingHits = usedRainbow ? initialSpecialHits : null;
    while ((pendingHits && pendingHits.size > 0) || groups.length > 0) {
      if (chain >= 8) break;
      chain += 1;
      const spawns = new Map<number, CandyCell>();
      const hits = new Set<number>();

      if (pendingHits) {
        pendingHits.forEach((idx) => hits.add(idx));
        pendingHits = null;
      } else {
        for (const g of groups) {
          g.indices.forEach((idx) => hits.add(idx));
          if (g.indices.length >= 5) {
            const pivot = g.indices.includes(b) ? b : g.indices.includes(a) ? a : g.indices[Math.floor(g.indices.length / 2)];
            spawns.set(pivot, { icon: '👑', special: 'rainbow' });
            createdSpecialLabel = 'Rainbow Sugar Crown forged!';
          } else if (g.indices.length === 4) {
            const pivot = g.indices.includes(b) ? b : g.indices.includes(a) ? a : g.indices[1];
            const srcIcon = cur[pivot]?.icon || cur[g.indices[0]].icon;
            spawns.set(pivot, { icon: srcIcon, special: g.dir === 'h' ? 'striped-h' : 'striped-v' });
            if (!createdSpecialLabel) createdSpecialLabel = 'Striped Candy created!';
          }
        }
      }

      const finalHits = expandSpecialHits(cur, hits);
      if (chain === 1) finalHits.forEach((idx) => firstHits.add(idx));
      totalGained += finalHits.size * 26 * chain * Math.min(4, Math.max(1, combo));
      cur = collapseBoard(cur, finalHits, numKinds, spawns);
      groups = findMatchGroups(cur);
    }

    setFlashSet(firstHits);
    if (chain >= 2 || usedRainbow) {
      setShaking(true);
      schedule(() => setShaking(false), 260);
    }
    schedule(() => setFlashSet(new Set()), 250);
    spawnPopup(b, isDoubleRainbow ? `NOVA! +${totalGained}` : usedRainbow ? `CROWN! +${totalGained}` : chain > 1 ? `${chain}x +${totalGained}` : `+${totalGained}`, usedRainbow ? '#ffd166' : '#ffe8a6');

    const nextScore = score + totalGained;
    let nextLevel = level;
    let nextTarget = nextGoal;
    let nextMoves = moves - 1;
    let msg = isDoubleRainbow
      ? `👑 GRAND CROWN NOVA! Full Board Cleared (+${totalGained.toLocaleString()})`
      : usedRainbow
      ? `🌈 Sugar Crown Blast! +${totalGained.toLocaleString()} pts`
      : chain > 1
      ? `🔥 ${chain}x Cascade! +${totalGained.toLocaleString()} pts`
      : createdSpecialLabel
      ? `✨ ${createdSpecialLabel} (+${totalGained.toLocaleString()})`
      : `+${totalGained.toLocaleString()} pts!`;

    if (nextScore >= nextTarget) {
      nextLevel += 1;
      nextTarget = nextTarget + 480 + nextLevel * 180;
      nextMoves += 8;
      sfx.victory();
      msg = `🎉 Level ${nextLevel}! +8 Moves (+${totalGained.toLocaleString()})`;
    } else {
      sfx.pop(chain + (usedRainbow ? 3 : 0));
    }

    if (!hasAnyValidSwap(cur)) {
      cur = makeCandyBoard(numKinds);
      msg = `${msg} · Board auto-shuffled!`;
    }

    setBoard(cur);
    setScore(nextScore);
    setLevel(nextLevel);
    setNextGoal(nextTarget);
    setMoves(nextMoves);
    setCombo((c) => (chain >= 2 || usedRainbow ? Math.min(4, c + Math.max(1, chain - 1)) : Math.max(1, c - 1)));
    setSelected(null);
    setHintSet(new Set());
    setComboNote(msg);
    commit(nextScore);

    if (nextMoves <= 0) setOutOfMoves(true);
  };

  const tapTile = (idx: number) => {
    if (paused || outOfMoves || showVictory) return;
    if (selected === null) {
      setSelected(idx);
      sfx.click();
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const r1 = Math.floor(selected / SIZE), c1 = selected % SIZE;
    const r2 = Math.floor(idx / SIZE), c2 = idx % SIZE;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) {
      setSelected(idx);
      sfx.click();
      return;
    }
    trySwap(selected, idx);
  };

  const handleTilePointerDown = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    if (paused || outOfMoves || showVictory) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    dragStartRef.current = { idx, x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  };

  const handleTilePointerUp = (idx: number, e: React.PointerEvent<HTMLButtonElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (!start) {
      tapTile(idx);
      return;
    }
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.hypot(dx, dy) > 20) {
      const r = Math.floor(start.idx / SIZE);
      const c = start.idx % SIZE;
      let target = -1;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && c < SIZE - 1) target = start.idx + 1;
        else if (dx < 0 && c > 0) target = start.idx - 1;
      } else {
        if (dy > 0 && r < SIZE - 1) target = start.idx + SIZE;
        else if (dy < 0 && r > 0) target = start.idx - SIZE;
      }
      if (target >= 0) {
        trySwap(start.idx, target);
        return;
      }
    }
    tapTile(idx);
  };

  const findHintSwap = () => {
    if (paused || outOfMoves || showVictory) return;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const i = r * SIZE + c;
        const neighbors = [c < SIZE - 1 ? i + 1 : -1, r < SIZE - 1 ? i + SIZE : -1];
        for (const n of neighbors) {
          if (n < 0) continue;
          if (board[i].special === 'rainbow' || board[n].special === 'rainbow') {
            setHintSet(new Set([i, n]));
            setComboNote('Swap the glowing Rainbow Crown with any candy! 👑');
            sfx.sparkle();
            return;
          }
          const copy = [...board];
          [copy[i], copy[n]] = [copy[n], copy[i]];
          if (findMatches(copy).size > 0) {
            setHintSet(new Set([i, n]));
            setComboNote('Try swapping the glowing candies! ✨');
            sfx.sparkle();
            return;
          }
        }
      }
    }
    shuffleBoard();
  };

  const shuffleBoard = () => {
    if (paused || outOfMoves || showVictory) return;
    setBoard(makeCandyBoard(level >= 4 ? 6 : 5));
    setSelected(null);
    setHintSet(new Set());
    sfx.chime();
    setComboNote('Fresh tray shuffled! Keep chaining!');
  };

  const refillMoves = () => {
    setMoves(12);
    setOutOfMoves(false);
    sfx.chime();
    setComboNote('+12 Moves added—keep stacking!');
  };

  const restartCandy = () => {
    clearTimers();
    setBoard(makeCandyBoard(5));
    setSelected(null);
    setHintSet(new Set());
    setFlashSet(new Set());
    setBadPair(new Set());
    setPopups([]);
    setScore(0);
    setLevel(1);
    setNextGoal(320);
    setMoves(18);
    setCombo(1);
    setOutOfMoves(false);
    setWon(false);
    setShowVictory(false);
    clearedRef.current = false;
    setResetTick((n) => n + 1);
    setComboNote('Match 4 for Striped Beam · Match 5 for Rainbow Crown!');
    sfx.chime();
  };

  return (
    <div className="space-y-3.5 max-w-md mx-auto text-center">
      <ArcadeHud
        score={score}
        accent="#f5a3be"
        level={level}
        combo={combo}
        goal={VICTORY_GOAL}
        won={won}
        elapsedSec={elapsedSec}
        active={!paused && !outOfMoves && !showVictory}
        rightText={<span>Moves: <strong className="text-[#f5cb7a]">{moves}</strong></span>}
      />

      <div className="flex items-center justify-between text-[11px] font-mono text-[#f0d8e4]/80 px-1">
        <span>Next +8 Moves: <strong className="text-[#f5cb7a]">{nextGoal.toLocaleString()}</strong></span>
        <span className="flex items-center gap-3">
          <button type="button" onClick={findHintSwap} className="text-[#f5cb7a] hover:underline cursor-pointer">
            Hint
          </button>
          <button type="button" onClick={shuffleBoard} className="text-[#ffbfd6] hover:underline cursor-pointer">
            Shuffle Board
          </button>
        </span>
      </div>

      <div
        className={`relative grid grid-cols-6 gap-1.5 p-2.5 rounded-2xl bg-[#2a1130] border border-[#f2c46d]/32 shadow-[0_18px_45px_rgba(12,4,16,0.58)] select-none touch-none transition-transform ${
          shaking ? 'animate-vault-shake' : ''
        }`}
        onPointerCancel={() => { dragStartRef.current = null; }}
      >
        {board.map((cell, i) => {
          const isRainbow = cell.special === 'rainbow';
          const isStripedH = cell.special === 'striped-h';
          const isStripedV = cell.special === 'striped-v';
          return (
            <button
              key={i}
              type="button"
              onPointerDown={(e) => handleTilePointerDown(i, e)}
              onPointerUp={(e) => handleTilePointerUp(i, e)}
              style={{
                background: flashSet.has(i)
                  ? 'linear-gradient(145deg,#fff1bf,#f2b850)'
                  : isRainbow
                  ? 'linear-gradient(135deg,#ff7eb3,#ffd166,#7ce8e0,#c89bff)'
                  : CANDY_BG[cell.icon],
              }}
              className={`relative aspect-square rounded-xl flex items-center justify-center text-2xl transition-all duration-150 cursor-pointer border-t border-white/35 border-b-2 border-b-black/40 shadow-sm overflow-hidden ${
                flashSet.has(i)
                  ? 'scale-115 shadow-lg ring-2 ring-[#ffe8a6]'
                  : badPair.has(i)
                  ? 'scale-95 ring-2 ring-[#ff6f9c] -translate-x-0.5'
                  : selected === i
                  ? 'scale-[1.09] ring-2 ring-[#f5cb7a] shadow-lg'
                  : hintSet.has(i)
                  ? 'ring-2 ring-[#ffd9e8] scale-105'
                  : 'hover:brightness-115 active:scale-95'
              }`}
            >
              {isStripedH && (
                <span className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-white/75 shadow-sm" />
              )}
              {isStripedV && (
                <span className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-1.5 bg-white/75 shadow-sm" />
              )}
              <span className="relative z-10 drop-shadow-sm pointer-events-none">{cell.icon}</span>
            </button>
          );
        })}

        {/* Floating +pts popups */}
        {popups.map((p) => (
          <span
            key={p.id}
            style={{ left: `${p.x}%`, top: `${p.y}%`, color: p.color }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 font-mono font-extrabold text-sm drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] animate-petal-burst z-20 whitespace-nowrap"
          >
            {p.text}
          </span>
        ))}

        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Sweet Master Trophy!"
            reason="7,500 pts cleared! Keep triggering Rainbow Crowns in Bonus Play."
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5a3be"
            onContinue={() => { setShowVictory(false); if (outOfMoves) refillMoves(); }}
            onRestart={restartCandy}
          />
        )}

        {outOfMoves && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Out of Moves · Lv ${level}`}
            reason="Your best score is saved. Grab +12 moves or retry the mission!"
            score={score}
            goal={VICTORY_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5a3be"
            onContinue={refillMoves}
            continueLabel="+12 Moves"
            onRestart={restartCandy}
            restartLabel="Retry Mission"
          />
        )}
      </div>

      <p className="text-xs text-[#f2dce7]/85 font-medium min-h-[18px]">{comboNote}</p>
    </div>
  );
};

/* =========================================================================
   2. FRUIT SLICE RUSH — Pointer-capture swiping, multi-slice combo banners,
      lingering glossy juice splats, rose-gold katana core & bomb shake
   ========================================================================= */
export const FruitSliceGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(1);
  const [level, setLevel] = useState(1);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const lastPtrRef = useRef<{ x: number; y: number } | null>(null);
  const [resetTick, setResetTick] = useState(0);
  const SLICE_GOAL = 7000;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    fruits: [] as Array<{ x: number; y: number; vx: number; vy: number; r: number; rot: number; vRot: number; emoji: string; bomb: boolean; star: boolean; sliced: boolean }>,
    halves: [] as Array<{ x: number; y: number; vx: number; vy: number; rot: number; vRot: number; emoji: string; life: number; side: -1 | 1 }>,
    splats: [] as Array<{ x: number; y: number; r: number; color: string; alpha: number }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; r: number; life: number; maxLife: number; color: string }>,
    rings: [] as Array<{ x: number; y: number; r: number; life: number; color: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; life: number; color: string; big?: boolean }>,
    trail: [] as Array<{ x: number; y: number; life: number }>,
    score: 0,
    lives: 3,
    level: 1,
    combo: 0,
    swipeStreak: 0,
    lastSliceAt: 0,
    nextHeartAt: 350,
    spawnAcc: 0,
    shake: 0,
    dragging: false,
    cleared: false,
  });

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();
    const fruitIcons = ['🍉', '🍊', '🍓', '🥝', '🍍', '🥭'];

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
      bg.addColorStop(0, '#1e0b22');
      bg.addColorStop(0.55, '#351434');
      bg.addColorStop(1, '#4c1e3c');
      ctx.fillStyle = bg;
      ctx.fillRect(-12, -12, w + 24, h + 24);

      const spot = ctx.createRadialGradient(w / 2, h * 0.22, 20, w / 2, h * 0.22, 280);
      spot.addColorStop(0, 'rgba(245,203,122,0.14)');
      spot.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      // Lingering glossy juice splats
      st.splats = st.splats.filter((sp) => {
        sp.alpha -= 0.004 * dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.alpha);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sp.x + sp.r * 0.65, sp.y - sp.r * 0.4, sp.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return sp.alpha > 0.02;
      });

      st.spawnAcc += dt;
      const spawnGap = Math.max(36, 62 - st.level * 2.5);
      if (st.spawnAcc >= spawnGap) {
        st.spawnAcc = 0;
        const wave = st.level >= 4 && Math.random() < 0.32 ? 3 : st.level >= 2 && Math.random() < 0.46 ? 2 : 1;
        const usedXs: number[] = [];
        for (let i = 0; i < wave; i++) {
          let sx = 66 + Math.random() * (w - 132);
          if (usedXs.some((u) => Math.abs(sx - u) < 92)) {
            sx = Math.max(60, Math.min(w - 60, sx + (sx > w / 2 ? -120 : 120)));
          }
          usedXs.push(sx);
          const r = Math.random();
          const isBomb = r < 0.13;
          const isStar = !isBomb && r < 0.27;
          st.fruits.push({
            x: sx,
            y: h + 28,
            vx: (w / 2 - sx) * 0.006 + (Math.random() - 0.5) * 2.1,
            vy: -(9.3 + Math.random() * 2.1),
            r: isStar ? 31 : 29,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.09,
            emoji: isBomb ? '💣' : isStar ? '🌟' : fruitIcons[Math.floor(Math.random() * fruitIcons.length)],
            bomb: isBomb,
            star: isStar,
            sliced: false,
          });
        }
      }

      st.fruits = st.fruits.filter((f) => {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.vy += 0.165 * dt;
        f.rot += f.vRot * dt;
        if (f.sliced) return false;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        if (f.star) { ctx.shadowColor = '#f5cb7a'; ctx.shadowBlur = 18; }
        else if (f.bomb) { ctx.shadowColor = '#ff5a8a'; ctx.shadowBlur = 14; }
        ctx.font = f.star ? '44px serif' : '40px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(f.emoji, 0, 0);
        ctx.restore();
        if (f.y >= h + 56) {
          if (!f.bomb && st.combo > 1) {
            st.combo = 0;
            setCombo(1);
            st.popups.push({ x: Math.max(44, Math.min(w - 44, f.x)), y: h - 22, text: 'MISS', life: 24, color: '#f2b8cb' });
          }
          return false;
        }
        return true;
      });

      st.halves = st.halves.filter((hf) => {
        hf.x += hf.vx * dt;
        hf.y += hf.vy * dt;
        hf.vy += 0.24 * dt;
        hf.rot += hf.vRot * dt;
        hf.life -= dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, hf.life / 30);
        ctx.translate(hf.x, hf.y);
        ctx.rotate(hf.rot);
        ctx.beginPath();
        ctx.rect(hf.side === -1 ? -26 : 0, -26, 26, 52);
        ctx.clip();
        ctx.font = '38px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hf.emoji, 0, 0);
        ctx.restore();
        return hf.life > 0;
      });

      st.rings = st.rings.filter((rg) => {
        rg.r += 2.8 * dt;
        rg.life -= dt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, rg.life / 18);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return rg.life > 0;
      });

      st.particles = st.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.19 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      // Rose-gold katana trail with bright champagne core
      st.trail = st.trail.filter((p) => {
        p.life -= dt;
        return p.life > 0;
      });
      if (st.trail.length > 1) {
        for (let i = 1; i < st.trail.length; i++) {
          const p0 = st.trail[i - 1];
          const p1 = st.trail[i];
          const ratio = p1.life / 11;
          ctx.strokeStyle = `rgba(255, 130, 175, ${ratio * 0.7})`;
          ctx.lineWidth = Math.max(2, 10 * ratio);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 245, 210, ${ratio})`;
          ctx.lineWidth = Math.max(1, 3.6 * ratio);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
      }

      st.popups = st.popups.filter((p) => {
        p.y -= (p.big ? 0.9 : 1.35) * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / (p.big ? 44 : 34));
        ctx.font = p.big ? 'bold 20px ui-monospace, monospace' : 'bold 16px ui-monospace, monospace';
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

  const handlePointer = (clientX: number, clientY: number) => {
    if (!started || over || paused || victoryRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const prev = lastPtrRef.current ?? { x, y };
    lastPtrRef.current = { x, y };
    const st = stRef.current;
    st.trail.push({ x, y, life: 11 });

    const distToSeg = (px: number, py: number) => {
      const dx = x - prev.x;
      const dy = y - prev.y;
      const lenSq = dx * dx + dy * dy;
      if (lenSq < 1) return Math.hypot(px - x, py - y);
      const t = Math.max(0, Math.min(1, ((px - prev.x) * dx + (py - prev.y) * dy) / lenSq));
      return Math.hypot(px - (prev.x + t * dx), py - (prev.y + t * dy));
    };

    const now = performance.now();
    for (const f of st.fruits) {
      if (f.sliced) continue;
      if (distToSeg(f.x, f.y) < f.r + 20) {
        f.sliced = true;
        if (f.bomb) {
          st.lives -= 1;
          st.combo = 0;
          st.swipeStreak = 0;
          st.shake = 12;
          setLives(st.lives);
          setCombo(1);
          sfx.miss();
          st.rings.push({ x: f.x, y: f.y, r: 16, life: 18, color: '#ff6f9c' });
          st.popups.push({ x: f.x, y: f.y, text: 'BOOM!', life: 36, color: '#ff6f9c', big: true });
          for (let i = 0; i < 16; i++) {
            const a = (Math.PI * 2 * i) / 16;
            const sp = 3 + Math.random() * 2.5;
            st.particles.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4, life: 24, maxLife: 24, color: '#ff7aa8' });
          }
          if (st.lives <= 0) {
            setOver(true);
            commitRef.current(st.score, false);
            break;
          }
        } else {
          if (now - st.lastSliceAt < 1200) st.combo = Math.min(6, st.combo + 1);
          else st.combo = 1;
          st.swipeStreak += 1;
          st.lastSliceAt = now;
          const base = f.star ? 58 : 20;
          const pts = base * st.combo;
          st.score += pts;
          const newLvl = 1 + Math.floor(st.score / 280);
          if (newLvl > st.level) st.level = newLvl;
          if (st.score >= st.nextHeartAt && st.lives < 5) {
            st.lives += 1;
            st.nextHeartAt += 480;
            setLives(st.lives);
            st.popups.push({ x: f.x, y: f.y - 26, text: '+1 ♥', life: 40, color: '#67e0a3', big: true });
          }
          setCombo(st.combo);
          setLevel(st.level);
          sfx.slice();
          const clr = f.star ? '#f5cb7a' : '#ff9ec2';
          st.splats.push({ x: f.x, y: f.y, r: 16 + Math.random() * 14, color: f.star ? 'rgba(245,203,122,0.22)' : 'rgba(255,112,160,0.2)', alpha: 0.9 });
          if (st.splats.length > 14) st.splats.shift();
          st.rings.push({ x: f.x, y: f.y, r: 12, life: 16, color: clr });
          st.halves.push(
            { x: f.x - 4, y: f.y, vx: -2.7, vy: -2.5, rot: f.rot, vRot: -0.14, emoji: f.emoji, life: 30, side: -1 },
            { x: f.x + 4, y: f.y, vx: 2.7, vy: -2.5, rot: f.rot, vRot: 0.14, emoji: f.emoji, life: 30, side: 1 }
          );
          if (st.swipeStreak >= 2) {
            const label = st.swipeStreak >= 4 ? 'FRENZY! +50' : st.swipeStreak === 3 ? 'TRIPLE SLICE!' : 'DOUBLE SLICE!';
            st.popups.push({ x: canvas.width / 2, y: 58, text: label, life: 42, color: '#ffe08a', big: true });
            if (st.swipeStreak >= 4) st.score += 50;
          }
          setScore(st.score);
          const markWin = !st.cleared && st.score >= SLICE_GOAL;
          if (markWin) {
            st.cleared = true;
            setShowVictory(true);
            sfx.victory();
          }
          commitRef.current(st.score, markWin);
          st.popups.push({
            x: f.x,
            y: f.y,
            text: f.star ? `★ +${pts}` : st.combo > 1 ? `${st.combo}x +${pts}` : `+${pts}`,
            life: 32,
            color: f.star ? '#f5cb7a' : '#fff6ec',
          });
          for (let i = 0; i < 12; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 2 + Math.random() * 3.8;
            st.particles.push({ x: f.x, y: f.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, r: 2.8 + Math.random() * 2.5, life: 22, maxLife: 22, color: clr });
          }
        }
      }
    }
  };

  const startFresh = () => {
    stRef.current = {
      fruits: [], halves: [], splats: [], particles: [], rings: [], popups: [], trail: [],
      score: 0, lives: 3, level: 1, combo: 0, swipeStreak: 0, lastSliceAt: 0, nextHeartAt: 350, spawnAcc: 0, shake: 0, dragging: false, cleared: false,
    };
    setScore(0);
    setLives(3);
    setCombo(1);
    setLevel(1);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRun = () => {
    stRef.current.lives = 3;
    stRef.current.fruits = [];
    stRef.current.halves = [];
    stRef.current.combo = 0;
    stRef.current.swipeStreak = 0;
    stRef.current.shake = 0;
    setCombo(1);
    setLives(3);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3">
      <ArcadeHud
        score={score}
        accent="#f5a3be"
        level={level}
        combo={combo}
        goal={SLICE_GOAL}
        won={stRef.current.cleared}
        elapsedSec={elapsedSec}
        active={started && !over && !showVictory && !paused}
        rightText={<strong className="text-[#ff9ec2]">{'♥'.repeat(Math.max(0, lives))}</strong>}
      />
      <div className="relative rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={560}
          height={320}
          onPointerDown={(e) => {
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            stRef.current.dragging = true;
            stRef.current.swipeStreak = 0;
            lastPtrRef.current = null;
            handlePointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => { if (stRef.current.dragging) handlePointer(e.clientX, e.clientY); }}
          onPointerUp={(e) => {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
            stRef.current.dragging = false;
            lastPtrRef.current = null;
          }}
          onPointerCancel={() => { stRef.current.dragging = false; lastPtrRef.current = null; }}
          className="w-full h-[290px] sm:h-[320px] block touch-none bg-[#220e28] cursor-crosshair"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#1a0a1f]/86 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Fruit Slice Rush</h3>
            <p className="text-xs text-[#f0d8e4]/80">Swipe multi-fruit arcs for Double/Triple/Frenzy combos! Skip 💣 &amp; catch 🌟.</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#f5cb7a] to-[#f5a3be] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Blade Master Trophy!"
            reason="7,000 pts sliced! Keep chaining Frenzy combos in Bonus Play."
            score={score}
            goal={SLICE_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5a3be"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Sliced Out · ${score.toLocaleString()} pts`}
            reason="Out of hearts! Refill +3 ♥ to keep your run or restart."
            score={score}
            goal={SLICE_GOAL}
            elapsedSec={elapsedSec}
            accent="#f5a3be"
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
   3. BUBBLE SHOOTER — Swap Next Bubble, accurate dotted ricochet aim,
      pop particles, floating +pts, orphan drop shake & pointer capture
   ========================================================================= */
const B_COLORS = ['#ff7aa8', '#7cd4ff', '#f5cb7a', '#67e0a3', '#c89bff'];

export const BubbleShooterGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [shotsLeft, setShotsLeft] = useState(24);
  const [leftCount, setLeftCount] = useState(0);
  const [status, setStatus] = useState<'play' | 'out'>('play');
  const statusRef = useRef<'play' | 'out'>('play');
  statusRef.current = status;
  const aimingRef = useRef(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const aimAngleRef = useRef(-Math.PI / 2);
  const BUBBLE_GOAL = 6500;
  const elapsedSec = useMatchClock(status === 'play' && !showVictory && !paused, resetTick);

  const stRef = useRef({
    grid: [] as Array<{ x: number; y: number; color: string; r: number }>,
    pops: [] as Array<{ x: number; y: number; vy: number; vx: number; color: string; r: number; life: number }>,
    sparks: [] as Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    shot: null as null | { x: number; y: number; vx: number; vy: number; color: string },
    nextColor: B_COLORS[0],
    reserveColor: B_COLORS[1],
    shake: 0,
    score: 0,
    wave: 1,
    shotsLeft: 24,
    cleared: false,
  });

  const spawnWave = (waveNum: number, resetScore: boolean) => {
    const colors = B_COLORS.slice(0, waveNum >= 3 ? 5 : 4);
    const rows = Math.min(5, 3 + (waveNum % 2));
    const bubbles: typeof stRef.current.grid = [];
    for (let r = 0; r < rows; r++) {
      const cols = 8 - (r % 2);
      const offsetX = r % 2 === 1 ? 66 : 44;
      for (let c = 0; c < cols; c++) {
        bubbles.push({
          x: offsetX + c * 50,
          y: 34 + r * 42,
          r: 20,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    }
    stRef.current.grid = bubbles;
    stRef.current.pops = [];
    stRef.current.sparks = [];
    stRef.current.popups = [];
    stRef.current.shot = null;
    stRef.current.nextColor = colors[Math.floor(Math.random() * colors.length)];
    stRef.current.reserveColor = colors[Math.floor(Math.random() * colors.length)];
    stRef.current.wave = waveNum;
    stRef.current.shotsLeft = resetScore ? 24 : stRef.current.shotsLeft + 14;
    if (resetScore) {
      stRef.current.score = 0;
      stRef.current.cleared = false;
      setScore(0);
      setShowVictory(false);
      setResetTick((n) => n + 1);
    }
    setWave(waveNum);
    setLeftCount(bubbles.length);
    setShotsLeft(stRef.current.shotsLeft);
    setStatus('play');
  };

  useEffect(() => {
    spawnWave(1, true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();

    const drawGlossSphere = (x: number, y: number, r: number, color: string) => {
      const g = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.12, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.28, color);
      g.addColorStop(1, '#1a0a24');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.24)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      const dt = Math.min(2.0, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      if (pausedRef.current || victoryRef.current || statusRef.current !== 'play') return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;

      ctx.save();
      if (st.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * st.shake * 2, (Math.random() - 0.5) * st.shake * 2);
        st.shake *= Math.pow(0.84, dt);
      }

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1e0c25');
      bg.addColorStop(1, '#331538');
      ctx.fillStyle = bg;
      ctx.fillRect(-10, -10, w + 20, h + 20);

      for (const b of st.grid) drawGlossSphere(b.x, b.y, b.r, b.color);

      st.pops = st.pops.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.32 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 28);
        drawGlossSphere(p.x, p.y, p.r, p.color);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      st.sparks = st.sparks.filter((sp) => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt;
        ctx.globalAlpha = Math.max(0, sp.life / 18);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return sp.life > 0;
      });

      ctx.strokeStyle = 'rgba(245,163,190,0.45)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(0, h - 70);
      ctx.lineTo(w, h - 70);
      ctx.stroke();
      ctx.setLineDash([]);

      // Accurate dotted pearl ricochet trajectory
      const sx = w / 2, sy = h - 26;
      let tx = sx, ty = sy;
      let dvx = Math.cos(aimAngleRef.current) * 18;
      let dvy = Math.sin(aimAngleRef.current) * 18;
      for (let i = 0; i < 18; i++) {
        tx += dvx;
        ty += dvy;
        if (tx < 20) { tx = 40 - tx; dvx = -dvx; }
        if (tx > w - 20) { tx = 2 * (w - 20) - tx; dvx = -dvx; }
        if (ty < 24 || st.grid.some((b) => Math.hypot(b.x - tx, b.y - ty) < b.r + 12)) break;
        ctx.globalAlpha = 0.82 - i * 0.036;
        ctx.fillStyle = st.nextColor;
        ctx.beginPath();
        ctx.arc(tx, ty, 3.2 - i * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (st.shot) {
        const steps = 2;
        for (let s = 0; s < steps && st.shot; s++) {
          st.shot.x += (st.shot.vx * dt) / steps;
          st.shot.y += (st.shot.vy * dt) / steps;
          if (st.shot.x < 20) { st.shot.x = 20; st.shot.vx = Math.abs(st.shot.vx); sfx.click(); }
          if (st.shot.x > w - 20) { st.shot.x = w - 20; st.shot.vx = -Math.abs(st.shot.vx); sfx.click(); }

          const hit = st.grid.find((b) => Math.hypot(b.x - st.shot!.x, b.y - st.shot!.y) < b.r + 17);
          if (hit || st.shot.y < 24) {
            let lx = Math.max(22, Math.min(w - 22, st.shot.x));
            let ly = Math.max(28, st.shot.y);
            if (hit) {
              const dx = lx - hit.x;
              const dy = ly - hit.y;
              const d = Math.hypot(dx, dy) || 1;
              lx = Math.max(22, Math.min(w - 22, hit.x + (dx / d) * (hit.r + 20)));
              ly = Math.max(28, hit.y + (dy / d) * (hit.r + 20));
            }
            const landed = { x: lx, y: ly, color: st.shot.color, r: 20 };
            st.grid.push(landed);
            const cluster = [landed];
            const visited = new Set<typeof landed>([landed]);
            for (let i = 0; i < cluster.length; i++) {
              const cur = cluster[i];
              for (const other of st.grid) {
                if (!visited.has(other) && other.color === landed.color && Math.hypot(other.x - cur.x, other.y - cur.y) < 58) {
                  visited.add(other);
                  cluster.push(other);
                }
              }
            }
            if (cluster.length >= 3) {
              cluster.forEach((c) => {
                st.pops.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 3, vy: -2.2, color: c.color, r: 16, life: 22 });
                for (let k = 0; k < 5; k++) {
                  const a = Math.random() * Math.PI * 2;
                  st.sparks.push({ x: c.x, y: c.y, vx: Math.cos(a) * (2 + Math.random() * 2), vy: Math.sin(a) * (2 + Math.random() * 2), color: c.color, life: 16 });
                }
              });
              st.grid = st.grid.filter((b) => !visited.has(b));
              const anchored = new Set<typeof landed>();
              const queue = st.grid.filter((b) => b.y < 48);
              queue.forEach((q) => anchored.add(q));
              for (let i = 0; i < queue.length; i++) {
                const cur = queue[i];
                for (const other of st.grid) {
                  if (!anchored.has(other) && Math.hypot(other.x - cur.x, other.y - cur.y) < 56) {
                    anchored.add(other);
                    queue.push(other);
                  }
                }
              }
              const dropped = st.grid.filter((b) => !anchored.has(b));
              if (dropped.length > 0) {
                st.shake = 7;
                dropped.forEach((d) => {
                  st.pops.push({ x: d.x, y: d.y, vx: (Math.random() - 0.5) * 2.5, vy: 1.5, color: d.color, r: 18, life: 32 });
                });
                st.grid = st.grid.filter((b) => anchored.has(b));
              }
              const gained = (cluster.length * 28 + dropped.length * 42) * st.wave;
              st.score += gained;
              st.popups.push({ x: landed.x, y: landed.y, text: dropped.length > 0 ? `DROP! +${gained}` : `+${gained}`, color: '#ffe08a', life: 30 });
              setScore(st.score);
              sfx.pop(cluster.length + dropped.length);
              const markWin = !st.cleared && st.score >= BUBBLE_GOAL;
              if (markWin) {
                st.cleared = true;
                setShowVictory(true);
                sfx.victory();
              }
              commitRef.current(st.score, markWin);
            } else {
              sfx.bounce();
            }
            st.shot = null;
            st.shotsLeft -= 1;
            setShotsLeft(st.shotsLeft);
            setLeftCount(st.grid.length);
            const palette = B_COLORS.slice(0, st.wave >= 3 ? 5 : 4);
            st.nextColor = st.reserveColor;
            st.reserveColor = palette[Math.floor(Math.random() * palette.length)];

            if (st.grid.length === 0) {
              const bonus = 300 * st.wave;
              st.score += bonus;
              setScore(st.score);
              sfx.victory();
              const wonNow = !st.cleared && st.score >= BUBBLE_GOAL;
              if (wonNow) { st.cleared = true; setShowVictory(true); }
              commitRef.current(st.score, wonNow);
              spawnWave(st.wave + 1, false);
              st.popups.push({ x: w / 2, y: h * 0.56, text: `WAVE ${st.wave}! +${bonus}`, color: '#ffe08a', life: 52 });
            } else if (st.shotsLeft <= 0 || landed.y > h - 70) {
              setStatus('out');
              sfx.miss();
              commitRef.current(st.score, false);
            }
          }
        }
        if (st.shot) drawGlossSphere(st.shot.x, st.shot.y, 18, st.shot.color);
      }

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

      // Launcher ring + loaded bubble + reserve preview bubble
      ctx.strokeStyle = 'rgba(245,203,122,0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 23, 0, Math.PI * 2);
      ctx.stroke();
      drawGlossSphere(sx, sy, 18, st.nextColor);
      drawGlossSphere(sx + 48, sy + 4, 11, st.reserveColor);
      ctx.restore();
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const updateAim = (clientX: number, clientY: number) => {
    if (pausedRef.current || statusRef.current !== 'play' || victoryRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ang = Math.atan2(y - (canvas.height - 26), x - canvas.width / 2);
    aimAngleRef.current = Math.max(-Math.PI + 0.18, Math.min(-0.18, ang));
  };

  const shoot = () => {
    if (paused || status !== 'play' || victoryRef.current || stRef.current.shot) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    stRef.current.shot = {
      x: canvas.width / 2,
      y: canvas.height - 26,
      vx: Math.cos(aimAngleRef.current) * 9.2,
      vy: Math.sin(aimAngleRef.current) * 9.2,
      color: stRef.current.nextColor,
    };
    sfx.click();
  };

  const swapBubble = () => {
    if (paused || status !== 'play' || victoryRef.current || stRef.current.shot) return;
    const tmp = stRef.current.nextColor;
    stRef.current.nextColor = stRef.current.reserveColor;
    stRef.current.reserveColor = tmp;
    sfx.sparkle();
  };

  const addShots = () => {
    const canvas = canvasRef.current;
    const safeLimit = canvas ? canvas.height - 96 : 264;
    const filtered = stRef.current.grid.filter((b) => b.y < safeLimit);
    if (filtered.length !== stRef.current.grid.length) {
      stRef.current.grid = filtered;
      setLeftCount(filtered.length);
    }
    stRef.current.shotsLeft += 15;
    setShotsLeft(stRef.current.shotsLeft);
    setStatus('play');
    sfx.chime();
  };

  return (
    <div className="space-y-3 flex flex-col items-center">
      <div className="w-full max-w-[460px]">
        <ArcadeHud
          score={score}
          accent="#7cd4ff"
          level={wave}
          goal={BUBBLE_GOAL}
          won={stRef.current.cleared}
          elapsedSec={elapsedSec}
          active={status === 'play' && !showVictory && !paused}
          rightText={<span>Left: {leftCount} · Shots: <strong className="text-[#f5cb7a]">{shotsLeft}</strong></span>}
        />
      </div>
      <div className="relative w-full max-w-[460px] rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={440}
          height={360}
          onPointerDown={(e) => {
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
            aimingRef.current = true;
            updateAim(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => updateAim(e.clientX, e.clientY)}
          onPointerUp={(e) => {
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
            if (aimingRef.current) {
              aimingRef.current = false;
              updateAim(e.clientX, e.clientY);
              shoot();
            }
          }}
          onPointerCancel={() => { aimingRef.current = false; }}
          className="w-full h-auto block touch-none cursor-pointer"
        />
        {showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Bubble Sky Champion!"
            reason="6,500 pts cleared! Keep popping waves in Bonus Play."
            score={score}
            goal={BUBBLE_GOAL}
            elapsedSec={elapsedSec}
            accent="#7cd4ff"
            onContinue={() => setShowVictory(false)}
            onRestart={() => spawnWave(1, true)}
          />
        )}
        {status === 'out' && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Out of Shots · Wave ${wave}`}
            reason="Reload +15 shots to finish clearing this sky or start fresh!"
            score={score}
            goal={BUBBLE_GOAL}
            elapsedSec={elapsedSec}
            accent="#7cd4ff"
            onContinue={addShots}
            continueLabel="+15 Shots"
            onRestart={() => spawnWave(1, true)}
            restartLabel="Retry Mission"
          />
        )}
      </div>
      <button
        type="button"
        onClick={swapBubble}
        className="px-4 py-1.5 rounded-xl bg-white/10 border border-[#f2c46d]/35 text-[11px] font-mono text-[#ffe3a3] hover:bg-white/18 cursor-pointer"
      >
        Swap Next Bubble ⇄
      </button>
    </div>
  );
};

/* =========================================================================
   4. WONDERLAND RUNNER — Candy-cane hurdles, chocolate gates, running legs,
      golden crown, mint shield pickup, parallax hills, +pts popups & shake
   ========================================================================= */
export const WonderlandRunnerGame: React.FC<ArcadeGameProps> = ({ paused, onScoreCommit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const commitRef = useRef(onScoreCommit);
  commitRef.current = onScoreCommit;

  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [level, setLevel] = useState(1);
  const [shielded, setShielded] = useState(false);
  const [showVictory, setShowVictory] = useState(false);
  const victoryRef = useRef(false);
  victoryRef.current = showVictory;
  const [resetTick, setResetTick] = useState(0);
  const RUNNER_GOAL = 6800;
  const elapsedSec = useMatchClock(started && !over && !showVictory && !paused, resetTick);

  const stRef = useRef({
    y: 220,
    vy: 0,
    jumps: 0,
    shield: false,
    shake: 0,
    scroll: 0,
    obs: [] as Array<{ x: number; w: number; h: number; kind: 'cane' | 'choco' }>,
    items: [] as Array<{ x: number; y: number; kind: 'star' | 'gem' | 'shield' }>,
    puffs: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
    popups: [] as Array<{ x: number; y: number; text: string; color: string; life: number }>,
    bgStars: Array.from({ length: 30 }, () => ({ x: Math.random() * 560, y: Math.random() * 170, r: 1 + Math.random() * 1.8 })),
    score: 0,
    combo: 1,
    obsAcc: 0,
    itemAcc: 0,
    scoreAcc: 0,
    commitAcc: 0,
    cleared: false,
  });

  const jump = () => {
    if (!started || over || paused || victoryRef.current) return;
    const st = stRef.current;
    if (st.jumps < 2) {
      st.vy = st.jumps === 0 ? -9.9 : -9.0;
      st.jumps += 1;
      for (let i = 0; i < 6; i++) {
        st.puffs.push({
          x: 82 + (Math.random() - 0.5) * 14,
          y: st.y + 28,
          vx: -1.5 - Math.random() * 2,
          vy: -0.5 + Math.random() * 1.4,
          life: 16,
          color: st.jumps === 2 ? '#f5cb7a' : '#ffbfd6',
        });
      }
      sfx.bounce();
    }
  };

  useEffect(() => {
    if (!started || over) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || pausedRef.current || victoryRef.current) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.code === 'Space' || e.key === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, over, paused]);

  useEffect(() => {
    if (!started || over) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();
    const groundY = 250;

    const loop = (now: number) => {
      raf = window.requestAnimationFrame(loop);
      const dt = Math.min(2.0, Math.max(0.4, (now - lastTime) / 16.667));
      lastTime = now;
      if (pausedRef.current || victoryRef.current) return;
      const w = canvas.width;
      const h = canvas.height;
      const st = stRef.current;
      const lvl = 1 + Math.floor(st.score / 420);
      const speed = 3.8 + Math.min(3.6, (lvl - 1) * 0.36);
      st.scroll += speed * dt;

      ctx.save();
      if (st.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * st.shake * 2, (Math.random() - 0.5) * st.shake * 2);
        st.shake *= Math.pow(0.84, dt);
      }

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#1a0c26');
      sky.addColorStop(0.62, '#3a1a42');
      sky.addColorStop(1, '#582246');
      ctx.fillStyle = sky;
      ctx.fillRect(-10, -10, w + 20, h + 20);

      // Moon halo + stars
      const moon = ctx.createRadialGradient(w - 92, 54, 8, w - 92, 54, 62);
      moon.addColorStop(0, 'rgba(255,244,200,0.92)');
      moon.addColorStop(0.35, 'rgba(245,203,122,0.28)');
      moon.addColorStop(1, 'rgba(245,203,122,0)');
      ctx.fillStyle = moon;
      ctx.fillRect(w - 160, 0, 140, 120);
      ctx.fillStyle = 'rgba(255,244,225,0.75)';
      for (const sr of st.bgStars) {
        sr.x -= speed * 0.1 * dt;
        if (sr.x < -4) sr.x = w + 4;
        ctx.beginPath();
        ctx.arc(sr.x, sr.y, sr.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layered candy hills parallax
      ctx.fillStyle = 'rgba(92,38,76,0.65)';
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      for (let x = 0; x <= w; x += 28) {
        ctx.lineTo(x, groundY - 38 - Math.sin((x + st.scroll * 0.28) * 0.014) * 20);
      }
      ctx.lineTo(w, groundY);
      ctx.fill();

      // Ground candy runway
      const gGrad = ctx.createLinearGradient(0, groundY, 0, h);
      gGrad.addColorStop(0, '#5a2346');
      gGrad.addColorStop(1, '#260d21');
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.fillStyle = '#f5cb7a';
      ctx.fillRect(0, groundY, w, 3);
      ctx.fillStyle = 'rgba(255,190,218,0.28)';
      for (let x = -(st.scroll % 44); x < w; x += 44) {
        ctx.fillRect(x, groundY + 12, 22, 4);
      }

      // Physics for runner
      st.vy += 0.56 * dt;
      st.y += st.vy * dt;
      if (st.y >= groundY - 30) {
        st.y = groundY - 30;
        st.vy = 0;
        st.jumps = 0;
      }

      // Spawn obstacles (candy cane hurdles & chocolate gates)
      st.obsAcc += dt;
      const obsGap = Math.max(66, 108 - lvl * 4);
      if (st.obsAcc >= obsGap) {
        st.obsAcc = 0;
        const kind = Math.random() < 0.5 ? 'cane' : 'choco';
        st.obs.push({
          x: w + 30,
          w: kind === 'cane' ? 24 : 30,
          h: kind === 'cane' ? 38 + Math.random() * 14 : 32 + Math.random() * 16,
          kind,
        });
      }

      // Spawn collectibles (star, gem, rare mint shield)
      st.itemAcc += dt;
      if (st.itemAcc >= 58) {
        st.itemAcc = 0;
        const r = Math.random();
        const kind: 'star' | 'gem' | 'shield' = r < 0.14 && !st.shield ? 'shield' : r < 0.4 ? 'gem' : 'star';
        st.items.push({ x: w + 24, y: groundY - 58 - Math.random() * 78, kind });
      }

      // Draw & collide obstacles
      st.obs = st.obs.filter((o) => {
        o.x -= speed * dt;
        if (o.kind === 'cane') {
          ctx.fillStyle = '#fff5f8';
          ctx.fillRect(o.x, groundY - o.h, o.w, o.h);
          ctx.fillStyle = '#e04f7c';
          for (let sy = groundY - o.h + 4; sy < groundY; sy += 12) {
            ctx.fillRect(o.x, sy, o.w, 6);
          }
          ctx.strokeStyle = '#ffd6e5';
          ctx.lineWidth = 2;
          ctx.strokeRect(o.x, groundY - o.h, o.w, o.h);
        } else {
          ctx.fillStyle = '#4e2718';
          ctx.fillRect(o.x, groundY - o.h, o.w, o.h);
          ctx.fillStyle = '#f5cb7a';
          ctx.fillRect(o.x, groundY - o.h, o.w, 6);
          ctx.fillStyle = '#733b24';
          ctx.fillRect(o.x + 4, groundY - o.h + 10, o.w - 8, 8);
        }

        const hit = 68 + 20 > o.x + 4 && 68 < o.x + o.w - 4 && st.y + 28 > groundY - o.h + 4;
        if (hit) {
          if (st.shield) {
            st.shield = false;
            st.shake = 8;
            setShielded(false);
            sfx.sparkle();
            st.popups.push({ x: 82, y: st.y - 12, text: 'SHIELD SAVED!', color: '#7ce8e0', life: 38 });
            return false;
          }
          st.shake = 12;
          setOver(true);
          sfx.miss();
          commitRef.current(Math.floor(st.score), false);
          return false;
        }
        return o.x + o.w > -20;
      });

      // Collectibles
      st.items = st.items.filter((it) => {
        it.x -= speed * dt;
        const icon = it.kind === 'shield' ? '🛡️' : it.kind === 'gem' ? '💎' : '⭐';
        ctx.font = '24px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, it.x, it.y);

        if (Math.hypot(it.x - 82, it.y - (st.y + 15)) < 28) {
          if (it.kind === 'shield') {
            st.shield = true;
            setShielded(true);
            sfx.victory();
            st.popups.push({ x: it.x, y: it.y, text: 'SHIELD!', color: '#7ce8e0', life: 34 });
          } else {
            st.combo = Math.min(8, st.combo + 1);
            const pts = (it.kind === 'gem' ? 85 : 42) * st.combo;
            st.score += pts;
            setCombo(st.combo);
            sfx.coin();
            st.popups.push({ x: it.x, y: it.y, text: `+${pts}`, color: '#ffe08a', life: 30 });
          }
          return false;
        }
        return it.x > -30;
      });

      // Dust puffs
      st.puffs = st.puffs.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 16);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      // Animated Runner with flowing scarf, running legs & golden crown
      const legSwing = st.y < groundY - 32 ? 6 : Math.sin(st.scroll * 0.25) * 7;
      if (st.shield) {
        ctx.strokeStyle = 'rgba(124,232,224,0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(82, st.y + 14, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Flowing scarf
      ctx.strokeStyle = '#ff85b3';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(76, st.y + 12);
      ctx.quadraticCurveTo(58, st.y + 10 + Math.sin(st.scroll * 0.2) * 6, 44, st.y + 16);
      ctx.stroke();
      // Legs
      ctx.strokeStyle = '#f5cb7a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(78, st.y + 22);
      ctx.lineTo(78 - legSwing, st.y + 30);
      ctx.moveTo(86, st.y + 22);
      ctx.lineTo(86 + legSwing, st.y + 30);
      ctx.stroke();
      // Body & head
      ctx.fillStyle = '#fff5ea';
      ctx.beginPath();
      ctx.roundRect(70, st.y + 2, 24, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#ffd6e5';
      ctx.fillRect(73, st.y + 8, 18, 6);
      // Golden crown
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.moveTo(72, st.y + 2);
      ctx.lineTo(75, st.y - 7);
      ctx.lineTo(82, st.y - 1);
      ctx.lineTo(89, st.y - 7);
      ctx.lineTo(92, st.y + 2);
      ctx.closePath();
      ctx.fill();

      // Popups
      st.popups = st.popups.filter((p) => {
        p.y -= 1.2 * dt;
        p.life -= dt;
        ctx.globalAlpha = Math.max(0, p.life / 32);
        ctx.font = 'bold 14px ui-monospace, monospace';
        ctx.fillStyle = p.color;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
        return p.life > 0;
      });

      // Score tick
      st.score += speed * 0.25 * dt;
      st.scoreAcc += dt;
      st.commitAcc += dt;
      if (st.scoreAcc >= 4) {
        st.scoreAcc = 0;
        const sc = Math.floor(st.score);
        setScore(sc);
        setLevel(lvl);
        if (!st.cleared && sc >= RUNNER_GOAL) {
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
    stRef.current = {
      y: 220, vy: 0, jumps: 0, shield: false, shake: 0, scroll: 0,
      obs: [], items: [], puffs: [], popups: [],
      bgStars: Array.from({ length: 30 }, () => ({ x: Math.random() * 560, y: Math.random() * 170, r: 1 + Math.random() * 1.8 })),
      score: 0, combo: 1, obsAcc: 0, itemAcc: 0, scoreAcc: 0, commitAcc: 0, cleared: false,
    };
    setScore(0);
    setCombo(1);
    setLevel(1);
    setShielded(false);
    setOver(false);
    setShowVictory(false);
    setStarted(true);
    setResetTick((n) => n + 1);
    sfx.chime();
  };

  const continueRun = () => {
    stRef.current.obs = [];
    stRef.current.y = 220;
    stRef.current.vy = 0;
    stRef.current.jumps = 0;
    stRef.current.obsAcc = 0;
    stRef.current.shake = 0;
    stRef.current.combo = 1;
    stRef.current.shield = true;
    setCombo(1);
    setShielded(true);
    setOver(false);
    sfx.chime();
  };

  return (
    <div className="space-y-3">
      <ArcadeHud
        score={score}
        accent="#c89bff"
        level={level}
        combo={combo}
        goal={RUNNER_GOAL}
        won={stRef.current.cleared}
        elapsedSec={elapsedSec}
        active={started && !over && !showVictory && !paused}
        rightText={<span>{shielded ? '🛡️ Shield' : 'Double Jump'}</span>}
      />
      <div className="relative rounded-2xl overflow-hidden border border-[#f2c46d]/28 shadow-xl">
        <canvas
          ref={canvasRef}
          width={560}
          height={290}
          onPointerDown={() => jump()}
          className="w-full h-[270px] sm:h-[290px] block touch-none bg-[#1a0c26] cursor-pointer"
        />
        {!started && (
          <div className="absolute inset-0 bg-[#1a0a1f]/86 flex flex-col items-center justify-center gap-3 text-center p-4">
            <h3 className="font-display text-2xl text-gold-gradient">Wonderland Runner</h3>
            <p className="text-xs text-[#f0d8e4]/80">Tap / Space to double-jump candy canes &amp; chocolate gates! Grab 🛡️ shields.</p>
            <button type="button" onClick={startFresh} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#f5cb7a] to-[#c89bff] text-[#240f29] text-sm font-bold cursor-pointer">
              Start Mission
            </button>
          </div>
        )}
        {started && showVictory && (
          <MissionResultOverlay
            mode="victory"
            title="Skyline Sprinter Trophy!"
            reason="6,800 pts dashed! Keep sprinting through Candy Kingdom."
            score={score}
            goal={RUNNER_GOAL}
            elapsedSec={elapsedSec}
            accent="#c89bff"
            onContinue={() => setShowVictory(false)}
            onRestart={startFresh}
          />
        )}
        {started && over && !showVictory && (
          <MissionResultOverlay
            mode="gameover"
            title={`Run Ended · ${score.toLocaleString()} pts`}
            reason="Continue with a fresh Mint Shield or retry from the start!"
            score={score}
            goal={RUNNER_GOAL}
            elapsedSec={elapsedSec}
            accent="#c89bff"
            onContinue={continueRun}
            continueLabel="Shield Continue"
            onRestart={startFresh}
            restartLabel="Retry Mission"
          />
        )}
      </div>
    </div>
  );
};
