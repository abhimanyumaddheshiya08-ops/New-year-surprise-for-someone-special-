import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Flame,
  Heart,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { getParitaGameLine } from '../../data/gamePersonality';

export interface GameIdentity {
  gameId: string;
  durationLabel?: string;
  missionLabel?: string;
}

export const GameIdentityContext = createContext<GameIdentity>({ gameId: '' });

export function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function useMatchClock(active: boolean, resetKey: number | string = 0): number {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    setSec(0);
  }, [resetKey]);
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return sec;
}

interface ArcadeHudProps {
  score: number;
  accent: string;
  level?: number;
  combo?: number;
  goal?: number;
  goalLabel?: string;
  won?: boolean;
  active?: boolean;
  elapsedSec?: number;
  rightText?: React.ReactNode;
  scoreLabel?: string;
}

/** Shared high-contrast HUD header for all 15 arcade games: live timer, win/loss task bar, duration & combo. */
export const ArcadeHud: React.FC<ArcadeHudProps> = ({
  score,
  accent,
  level,
  combo = 1,
  goal,
  goalLabel,
  won = false,
  active = true,
  elapsedSec,
  rightText,
  scoreLabel = 'Score',
}) => {
  const [internalSec, setInternalSec] = useState(0);
  const { durationLabel } = useContext(GameIdentityContext);

  useEffect(() => {
    if (typeof elapsedSec === 'number' || !active) return;
    const t = window.setInterval(() => setInternalSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [active, elapsedSec]);

  const displaySec = typeof elapsedSec === 'number' ? elapsedSec : internalSec;
  const pct = goal ? Math.min(100, Math.round((score / goal) * 100)) : 0;

  return (
    <div className="w-full space-y-1.5">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#fff3ea]/90 tabular-nums bg-[#341638]/80 border border-[#f2c46d]/25 rounded-xl px-3 py-2">
        <div className="flex items-center gap-2.5">
          <span>
            {scoreLabel}:{' '}
            <strong className="text-sm font-bold" style={{ color: accent }}>
              {score.toLocaleString()}
            </strong>
          </span>
          {typeof level === 'number' && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] text-[#f7cf86]">
              <Sparkles className="w-2.5 h-2.5" /> Lv {level}
            </span>
          )}
          {combo > 1 && (
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#f5a3be]/28 text-[#ffe3a3] text-[10px] font-bold">
              <Flame className="w-2.5 h-2.5" /> x{combo}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 text-[11px] text-[#edd5e2]/85">
          <span className="inline-flex items-center gap-1 text-[#ffe3a3]/90">
            <Timer className="w-3 h-3" /> {formatClock(displaySec)}
          </span>
          {rightText}
          {durationLabel && (
            <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] text-[#ffbfd6]">
              <Target className="w-3 h-3" /> {durationLabel}
            </span>
          )}
        </div>
      </div>

      {goal && (
        <div className="flex items-center gap-2 px-1 text-[10px] font-mono text-white/75">
          <span className="inline-flex items-center gap-1 shrink-0">
            <Trophy className={`w-3 h-3 ${won || pct >= 100 ? 'text-[#ffd166]' : 'text-white/50'}`} />
            {won || pct >= 100
              ? 'WIN! Task Complete · Bonus Play Open'
              : goalLabel ?? `Task to Win: ${goal.toLocaleString()} pts`}
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-white/12 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${pct}%`,
                background: won || pct >= 100
                  ? 'linear-gradient(90deg, #ffd166, #67e0a3)'
                  : accent,
              }}
            />
          </div>
          <span className="tabular-nums shrink-0">{pct}%</span>
        </div>
      )}
    </div>
  );
};

interface MissionResultOverlayProps {
  mode: 'victory' | 'gameover';
  title?: string;
  reason?: string;
  paritaLine?: string;
  score: number;
  goal: number;
  elapsedSec?: number;
  maxCombo?: number;
  level?: number;
  accent: string;
  onContinue: () => void;
  continueLabel?: string;
  onRestart: () => void;
  restartLabel?: string;
}

/** Shared dramatic Win/Loss result overlay inside every arcade game with a dedicated fine line for Parita. */
export const MissionResultOverlay: React.FC<MissionResultOverlayProps> = ({
  mode,
  title,
  reason,
  paritaLine,
  score,
  goal,
  elapsedSec = 0,
  maxCombo,
  level,
  accent,
  onContinue,
  continueLabel,
  onRestart,
  restartLabel,
}) => {
  const { gameId } = useContext(GameIdentityContext);
  const isWin = mode === 'victory';
  const pct = Math.min(100, Math.round((score / Math.max(1, goal)) * 100));
  const isCloseCall = !isWin && pct >= 75 && pct < 100;
  const paritaNote = paritaLine ?? getParitaGameLine(gameId, mode);

  return (
    <div className="absolute inset-0 z-20 rounded-2xl bg-[#1a091f]/95 border border-[#f2c46d]/38 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center animate-fade-up overflow-y-auto">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg mb-2 shrink-0"
        style={{
          background: isWin
            ? 'linear-gradient(135deg, #ffe39b, #d89b32)'
            : 'linear-gradient(135deg, #ff99b8, #b52a59)',
        }}
      >
        {isWin ? '🏆' : isCloseCall ? '🔥' : '💔'}
      </div>

      <p
        className="text-[10px] font-mono font-bold uppercase tracking-[0.22em]"
        style={{ color: isWin ? '#f5cb7a' : isCloseCall ? '#f7b267' : '#ff9ec0' }}
      >
        {isWin ? 'JEET! MISSION WON' : isCloseCall ? 'HAAR · ITNA CLOSE!' : 'HAAR · TRY AGAIN'}
      </p>

      <h3 className="mt-1 font-display text-2xl text-[#fff6ec] leading-tight">
        {title ?? (isWin ? 'Parita Won the Trophy!' : `${score.toLocaleString()} pts`)}
      </h3>

      {reason && <p className="mt-1 text-xs text-[#f2dce7]/82 max-w-xs">{reason}</p>}
      {!reason && isCloseCall && (
        <p className="mt-1 text-xs text-[#ffe0a8] max-w-xs">
          Uff, {pct}% tak pahunch gayi thi! Bas thoda sa aur push aur jeet pakki.
        </p>
      )}

      {/* Dedicated Fine Line for Parita */}
      <div
        className="mt-3 w-full max-w-[310px] rounded-2xl border px-3.5 py-2.5 text-left"
        style={{
          borderColor: isWin ? 'rgba(245,203,122,0.55)' : 'rgba(255,158,192,0.5)',
          background: isWin
            ? 'linear-gradient(135deg, rgba(245,203,122,0.16), rgba(212,84,132,0.12))'
            : 'linear-gradient(135deg, rgba(255,130,175,0.16), rgba(108,42,96,0.22))',
        }}
      >
        <p className="text-[9px] font-mono uppercase tracking-[0.18em] text-[#f7cf86] inline-flex items-center gap-1 font-bold">
          <Heart className="w-2.5 h-2.5 fill-current text-[#ff9ec0]" /> For Parita
        </p>
        <p className="mt-1 text-xs text-[#fff4ec] leading-relaxed font-medium">
          {paritaNote}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 w-full max-w-[310px] rounded-xl bg-[#2d1433]/85 border border-[#f2c46d]/24 p-2.5 text-[11px] font-mono tabular-nums">
        <div>
          <span className="block text-[9px] text-[#e8c6d8]/65 uppercase">Score</span>
          <strong style={{ color: accent }}>{score.toLocaleString()}</strong>
        </div>
        <div>
          <span className="block text-[9px] text-[#e8c6d8]/65 uppercase">Task</span>
          <strong className="text-[#fff6ec]">{pct}%</strong>
        </div>
        <div>
          <span className="block text-[9px] text-[#e8c6d8]/65 uppercase">
            {elapsedSec > 0 ? 'Time' : level ? 'Level' : 'Max Combo'}
          </span>
          <strong className="text-[#f5cb7a]">
            {elapsedSec > 0
              ? formatClock(elapsedSec)
              : level
              ? `Lv ${level}`
              : `x${maxCombo ?? 1}`}
          </strong>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-[#240f29] shadow-md hover:brightness-105 cursor-pointer"
          style={{ backgroundColor: isWin ? '#f5cb7a' : accent }}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{continueLabel ?? (isWin ? 'Keep Playing Bonus' : 'Continue Round')}</span>
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-[#f2c46d]/24 text-[#fff3ea] text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{restartLabel ?? 'Play Again'}</span>
        </button>
      </div>
    </div>
  );
};

export interface PopNumber {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}
