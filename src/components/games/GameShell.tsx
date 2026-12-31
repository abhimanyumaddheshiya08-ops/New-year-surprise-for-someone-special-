import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  HelpCircle,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Target,
  Timer,
  Trophy,
  VolumeX,
  X,
} from 'lucide-react';
import { GameMeta } from '../../types';
import { sfx } from '../../utils/sound';
import { GAME_TUNES, gameTunePlayer } from '../../utils/gameTunes';
import { GAME_DURATION_LABELS } from '../../data/gamePersonality';
import { GameIdentityContext } from './arcadeHud';

interface GameShellProps {
  game: GameMeta;
  bestScore?: number;
  paused: boolean;
  tuneMuted?: boolean;
  onToggleTuneMute?: () => void;
  reactionText?: string;
  onTogglePause: () => void;
  onExit: () => void;
  onRestart: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  bestScore,
  paused,
  tuneMuted: controlledTuneMuted,
  onToggleTuneMute,
  reactionText,
  onTogglePause,
  onExit,
  onRestart,
  children,
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const [localTuneMuted, setLocalTuneMuted] = useState(false);
  const tuneMuted = controlledTuneMuted ?? localTuneMuted;
  const tune = GAME_TUNES[game.id];
  const durationLabel = GAME_DURATION_LABELS[game.id] ?? '2–10 min';

  // Auto-play this game's unique tune while active, pause/stop cleanly
  useEffect(() => {
    if (paused) {
      gameTunePlayer.stop();
      return;
    }
    gameTunePlayer.start(game.id, tuneMuted);
    return () => {
      gameTunePlayer.stop();
    };
  }, [game.id, paused, tuneMuted]);

  const handleToggleTune = () => {
    if (onToggleTuneMute) {
      onToggleTuneMute();
    } else {
      setLocalTuneMuted((m) => !m);
    }
    sfx.click();
  };

  return (
    <GameIdentityContext.Provider value={{ gameId: game.id, durationLabel, missionLabel: game.goal }}>
      <div className="space-y-3.5 animate-fade-up">
        <div className="candy-glass-dark rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                gameTunePlayer.stop();
                sfx.click();
                onExit();
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/18 text-[#ffe6be] cursor-pointer shrink-0"
              aria-label="Back to Candy Arcade"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-[#ecc8da]/78 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>Arcade #{String(game.number).padStart(2, '0')} · {game.category}</span>
                <span className="inline-flex items-center gap-1 text-[#f7cf86]">
                  <Target className="w-3 h-3" /> Win/Loss Task
                </span>
                <span className="inline-flex items-center gap-1 text-[#ffbfd6]">
                  <Timer className="w-3 h-3" /> {durationLabel}
                </span>
              </p>
              <h2 className="font-display text-lg sm:text-xl text-[#fff6ea] truncate">{game.title}</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {typeof bestScore === 'number' && bestScore > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono text-[#f7cf86] tabular-nums">
                <Trophy className="w-3.5 h-3.5" /> Best {bestScore.toLocaleString()}
              </span>
            )}
            <button
              type="button"
              onClick={handleToggleTune}
              title={tune ? `${tune.title} (${tune.bpm} BPM)` : 'Toggle game tune'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition ${
                tuneMuted
                  ? 'bg-white/8 text-white/55 hover:bg-white/14'
                  : 'bg-[#f5a3be]/22 text-[#ffd8e8] border border-[#f5a3be]/38 hover:bg-[#f5a3be]/32'
              }`}
            >
              {tuneMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Music2 className="w-3.5 h-3.5" />}
              <span className="hidden md:inline max-w-[130px] truncate">
                {tuneMuted ? 'Tune Off' : tune?.title ?? 'Tune On'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onTogglePause();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHelp((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Rules</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.pageTurn();
                onRestart();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restart</span>
            </button>
          </div>
        </div>

        {/* Always-visible compact Mission Task Strip */}
        <div className="rounded-xl bg-[#2a1130]/82 border border-[#f2c46d]/24 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#fff0e6]">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <Trophy className="w-3.5 h-3.5 text-[#f5cb7a] shrink-0" />
            <span className="leading-snug">{game.goal}</span>
          </span>
          <span className="text-[10px] font-mono text-[#ffbfd6] shrink-0">{game.controls}</span>
        </div>

        {showHelp && (
          <div className="rounded-2xl bg-[#2f1535]/94 border border-[#f2c46d]/24 p-4 text-sm text-[#fff2e6]/90 relative">
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="absolute top-3 right-3 p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Close help"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="font-semibold text-white pr-8">{game.goal}</p>
            <p className="text-xs text-[#ecd6e2]/80 mt-1">{game.controls}</p>
            <p className="text-xs text-[#f7cf86] mt-1.5">
              Expected task time: {durationLabel} · Jeet aur haar dono pe Parita ke liye special note milega!
            </p>
            {tune && (
              <p className="text-[11px] font-mono text-[#ffbfd6] mt-1.5">
                ♪ Unique Game Tune: {tune.title} · {tune.bpm} BPM
              </p>
            )}
          </div>
        )}

        {reactionText && !paused && (
          <div className="rounded-xl bg-[#311536]/84 border border-[#f5cb7a]/35 px-4 py-2 text-xs sm:text-[13px] text-[#ffe9be] text-center leading-snug">
            {reactionText}
          </div>
        )}

        <div className="candy-glass-dark relative rounded-3xl p-4 sm:p-6 text-white overflow-hidden">
          {paused && (
            <div className="absolute inset-0 z-30 bg-[#1c0b1e]/86 backdrop-blur-xs flex flex-col items-center justify-center gap-4 text-center p-6">
              <h3 className="font-display text-3xl text-gold-gradient">Paused</h3>
              <p className="text-sm text-[#f0dae6]/75">Take a breather whenever you like, Parita.</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="candy-satin-cta px-6 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
                >
                  Resume Game
                </button>
                <button
                  type="button"
                  onClick={onRestart}
                  className="px-5 py-2.5 rounded-xl bg-white/12 text-white text-sm font-semibold cursor-pointer hover:bg-white/20"
                >
                  Restart
                </button>
              </div>
            </div>
          )}
          {children}
        </div>
      </div>
    </GameIdentityContext.Provider>
  );
};

