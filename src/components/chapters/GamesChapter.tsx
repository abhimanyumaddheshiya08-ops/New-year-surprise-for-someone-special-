import React, { useState } from 'react';
import {
  Candy,
  Swords,
  CircleDot,
  Footprints,
  LayoutGrid,
  Smile,
  Cherry,
  TestTubes,
  Layers,
  Cloud,
  Car,
  Disc,
  Music,
  Building2,
  Sparkles,
  Trophy,
  ArrowRight,
  Music2,
  Timer,
} from 'lucide-react';
import { ASSETS, GAMES } from '../../data/wonderlandData';
import { GAME_DURATION_LABELS, pickGameReaction } from '../../data/gamePersonality';
import { GameShell } from '../games/GameShell';
import { GAME_TUNES, gameTunePlayer } from '../../utils/gameTunes';
import {
  CandyBlastGame,
  FruitSliceGame,
  BubbleShooterGame,
  WonderlandRunnerGame,
} from '../games/ArcadeGamesPack1';
import {
  BrickBreakerGame,
  PopMonstersGame,
  FruitMergeGame,
  BallSortGame,
} from '../games/ArcadeGamesPack2';
import {
  TripleTileGame,
  SkyJumpGame,
  MiniRacerGame,
  PinballPartyGame,
} from '../games/ArcadeGamesPack3';
import {
  RhythmTilesGame,
  TowerStackGame,
  BalloonPopGame,
} from '../games/ArcadeGamesPack4';
import { sfx } from '../../utils/sound';

interface GamesChapterProps {
  completedGames: string[];
  gameScores: Record<string, number>;
  tuneMuted?: boolean;
  onToggleTuneMute?: () => void;
  onScoreCommit: (gameId: string, score: number, won: boolean) => void;
  onNext: () => void;
}

const ICONS: Record<string, React.FC<{ className?: string }>> = {
  Candy, Swords, CircleDot, Footprints, LayoutGrid, Smile, Cherry, TestTubes,
  Layers, Cloud, Car, Disc, Music, Building2, Sparkles,
};

export const GamesChapter: React.FC<GamesChapterProps> = ({
  completedGames,
  gameScores,
  tuneMuted,
  onToggleTuneMute,
  onScoreCommit,
  onNext,
}) => {
  const [filter, setFilter] = useState<'all' | 'match' | 'action' | 'puzzle' | 'reflex'>('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [restartKey, setRestartKey] = useState(0);
  const [reaction, setReaction] = useState('');

  const activeGame = GAMES.find((g) => g.id === activeId) ?? null;
  const shown = filter === 'all' ? GAMES : GAMES.filter((g) => g.category === filter);
  const totalPoints = Object.values(gameScores).reduce((sum, n) => sum + (Number.isFinite(n) ? n : 0), 0);

  const handleGameCommit = (id: string, score: number, won: boolean) => {
    const prevBest = gameScores[id] ?? 0;
    if (score > prevBest && prevBest > 0) {
      setReaction(pickGameReaction(id, 'newBest'));
    } else if (won) {
      setReaction(pickGameReaction(id, 'win'));
    } else if (score === 0) {
      setReaction(pickGameReaction(id, 'lose'));
    }
    onScoreCommit(id, score, won);
  };

  const renderGame = (id: string) => {
    const props = {
      paused,
      onScoreCommit: (score: number, won: boolean) => handleGameCommit(id, score, won),
    };
    switch (id) {
      case 'candy-blast': return <CandyBlastGame key={restartKey} {...props} />;
      case 'fruit-slice': return <FruitSliceGame key={restartKey} {...props} />;
      case 'bubble-shooter': return <BubbleShooterGame key={restartKey} {...props} />;
      case 'wonderland-runner': return <WonderlandRunnerGame key={restartKey} {...props} />;
      case 'brick-breaker': return <BrickBreakerGame key={restartKey} {...props} />;
      case 'pop-monsters': return <PopMonstersGame key={restartKey} {...props} />;
      case 'fruit-merge': return <FruitMergeGame key={restartKey} {...props} />;
      case 'ball-sort': return <BallSortGame key={restartKey} {...props} />;
      case 'triple-tile': return <TripleTileGame key={restartKey} {...props} />;
      case 'sky-jump': return <SkyJumpGame key={restartKey} {...props} />;
      case 'mini-racer': return <MiniRacerGame key={restartKey} {...props} />;
      case 'pinball-party': return <PinballPartyGame key={restartKey} {...props} />;
      case 'rhythm-tiles': return <RhythmTilesGame key={restartKey} {...props} />;
      case 'tower-stack': return <TowerStackGame key={restartKey} {...props} />;
      case 'balloon-pop': return <BalloonPopGame key={restartKey} {...props} />;
      default: return null;
    }
  };

  return (
    <section className="relative min-h-[100svh] w-full text-white pt-20 pb-24 px-4 overflow-x-clip">
      {/* Royal Candy Arcade Palace Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#1e0b1a]">
        <img
          src={ASSETS.gamesBanner}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-58 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 18%, rgba(245,163,190,0.22), transparent 44%), radial-gradient(circle at 82% 20%, rgba(245,203,122,0.24), transparent 46%), linear-gradient(170deg, rgba(28,11,26,0.78) 0%, rgba(38,14,32,0.85) 55%, rgba(20,7,18,0.94) 100%)',
          }}
        />
      </div>

      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono text-[#ffbfd6] tracking-[0.18em] inline-flex flex-wrap items-center justify-center gap-2 tabular-nums">
            <span>03 · Royal Candy Arcade · {completedGames.length}/15 cleared</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-[#f5cb7a]">
              <Music2 className="w-3 h-3" /> 15 Unique Tunes
            </span>
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-gold-gradient">
            Royal Candy Arcade
          </h1>
          <div className="mt-2 flex items-center justify-center gap-2.5" aria-hidden="true">
            <span className="w-12 h-px bg-gradient-to-r from-transparent to-[#f5cb7a]/70" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#f5cb7a]" />
            <span className="w-12 h-px bg-gradient-to-l from-transparent to-[#f5cb7a]/70" />
          </div>
          <p className="mt-2 text-sm text-[#f3dde8]/84">
            15 real Win/Loss mission games (2–10 min tasks) — har jeet &amp; haar pe Parita ke liye ek special note aur unique soundtrack!
          </p>

          <div className="relative mt-4 inline-flex items-center gap-4 px-6 py-3 rounded-2xl candy-glass-dark border-2 border-[#e3b968]/55 shadow-[0_14px_38px_rgba(12,4,18,0.48),inset_0_0_0_1px_rgba(255,245,210,0.16)]">
            <span className="pointer-events-none absolute inset-1 rounded-[12px] border border-[#f5cb7a]/22" aria-hidden="true" />
            <div className="text-left">
              <div className="text-[10px] font-mono tracking-wider text-[#e9c8d8]/80">Total Arcade Points</div>
              <div className="font-mono text-xl font-bold text-[#f7cf86] tabular-nums flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                {totalPoints.toLocaleString()}
              </div>
            </div>
            <span className="w-px h-7 bg-[#f2c46d]/35" />
            <div className="text-xs font-mono text-[#ffbfd6] flex items-center gap-1">
              <Timer className="w-4 h-4" />
              2–10 min Missions
            </div>
          </div>
        </div>

        {activeGame ? (
          <GameShell
            game={activeGame}
            bestScore={gameScores[activeGame.id]}
            paused={paused}
            tuneMuted={tuneMuted}
            onToggleTuneMute={onToggleTuneMute}
            reactionText={reaction}
            onTogglePause={() => setPaused((p) => !p)}
            onExit={() => {
              gameTunePlayer.stop();
              setActiveId(null);
              setPaused(false);
            }}
            onRestart={() => {
              setPaused(false);
              setReaction(pickGameReaction(activeGame.id, 'replay'));
              setRestartKey((k) => k + 1);
            }}
          >
            {renderGame(activeGame.id)}
          </GameShell>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-1.5">
              {(['all', 'match', 'action', 'puzzle', 'reflex'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setFilter(cat); sfx.click(); }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition cursor-pointer ${
                    filter === cat
                      ? 'bg-gradient-to-r from-[#f5cb7a] to-[#f4a6c2] text-[#281122] font-bold'
                      : 'bg-[#2c1330]/80 text-[#f2d8e4] border border-white/10 hover:bg-[#3a1a3f]'
                  }`}
                >
                  {cat === 'all' ? 'All 15 Games' : cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-up">
              {shown.map((game) => {
                const Icon = ICONS[game.iconName] ?? Sparkles;
                const best = gameScores[game.id];
                const done = completedGames.includes(game.id);
                const tune = GAME_TUNES[game.id];
                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => {
                      sfx.unlockAudio();
                      setActiveId(game.id);
                      setPaused(false);
                      setReaction(pickGameReaction(game.id, 'welcome'));
                      setRestartKey((k) => k + 1);
                      sfx.pop();
                    }}
                    className="group relative overflow-hidden text-left rounded-2xl p-5 candy-glass-dark border border-[#e3b968]/38 hover:border-[#f5cb7a]/82 hover:-translate-y-1 hover:shadow-[0_20px_46px_rgba(12,4,18,0.56),0_0_26px_rgba(245,203,122,0.22)] transition-all duration-300 cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <span className="pointer-events-none absolute inset-1.5 rounded-[12px] border border-[#f5cb7a]/16 group-hover:border-[#f5cb7a]/35 transition-colors" aria-hidden="true" />
                    <span
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/12 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex items-start justify-between gap-3">
                      <span
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-[#24101f] shadow-md group-hover:scale-105 transition-transform ring-1 ring-white/40"
                        style={{ backgroundColor: game.accent }}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="text-right text-[11px] font-mono text-[#e8c6d8]/75 tabular-nums">
                        <div>#{String(game.number).padStart(2, '0')} · {game.category}</div>
                        {(done || best) && (
                          <div className="mt-1 text-[#f7cf86] inline-flex items-center gap-1">
                            <Trophy className="w-3 h-3" /> {typeof best === 'number' ? best.toLocaleString() : 'Cleared'}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h2 className="font-display text-lg text-[#fff7f0]">{game.title}</h2>
                      <p className="mt-1 text-xs text-[#ecd6e2]/78 leading-relaxed">{game.tagline}</p>
                      <p className="mt-2 text-[10px] font-mono text-[#f7cf86]/90">
                        ⏱ {GAME_DURATION_LABELS[game.id] ?? '2–10 min'} · Win/Loss Mission
                      </p>
                      {tune && (
                        <p className="mt-1 text-[10px] font-mono text-[#ffbfd6]/95 inline-flex items-center gap-1">
                          <Music2 className="w-3 h-3" /> {tune.title} · {tune.vibe}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  gameTunePlayer.stop();
                  sfx.pageTurn();
                  onNext();
                }}
                className="candy-satin-cta inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer hover:brightness-105"
              >
                <span>Enter Sugarplum Comedy Salon</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
