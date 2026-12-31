import React, { useCallback, useEffect, useState } from 'react';
import { CHAPTERS } from './data/wonderlandData';
import { ChapterId, WonderlandProgress } from './types';
import { loadProgress, resetProgress, saveProgress } from './utils/storage';
import { setSfxMuted, setSfxVolume, sfx } from './utils/sound';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AmbientSky } from './components/AmbientSky';
import { TopNav } from './components/TopNav';
import { ChapterGuide, ReminderToast } from './components/ChapterGuide';
import { ChapterCurtain } from './components/ChapterCurtain';
import { MusicPlayer } from './components/MusicPlayer';
import { IntroChapter } from './components/chapters/IntroChapter';
import { BouquetChapter } from './components/chapters/BouquetChapter';
import { GamesChapter } from './components/chapters/GamesChapter';
import { FunnyCornerChapter } from './components/chapters/FunnyCornerChapter';
import { WishesChapter } from './components/chapters/WishesChapter';
import { HiddenNotesChapter } from './components/chapters/HiddenNotesChapter';
import { ScrapbookChapter } from './components/chapters/ScrapbookChapter';
import { GiftsChapter } from './components/chapters/GiftsChapter';
import { FinaleChapter } from './components/chapters/FinaleChapter';
import { CertificateChapter } from './components/chapters/CertificateChapter';

const CHAPTER_ORDER: ChapterId[] = CHAPTERS.map((c) => c.id);

export default function App() {
  const [progress, setProgress] = useState<WonderlandProgress>(() => {
    const loaded = loadProgress();
    setSfxMuted(loaded.sfxMuted);
    setSfxVolume(loaded.sfxVolume);
    return loaded;
  });
  const [history, setHistory] = useState<ChapterId[]>(['welcome']);
  const [musicOpen, setMusicOpen] = useState(false);
  const [curtainId, setCurtainId] = useState<ChapterId | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    setSfxMuted(progress.sfxMuted);
  }, [progress.sfxMuted]);

  useEffect(() => {
    setSfxVolume(progress.sfxVolume);
  }, [progress.sfxVolume]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onFirstPointer = () => {
      sfx.unlockAudio();
      window.removeEventListener('pointerdown', onFirstPointer);
    };
    window.addEventListener('pointerdown', onFirstPointer, { once: true });
    return () => window.removeEventListener('pointerdown', onFirstPointer);
  }, []);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  const markChapterComplete = useCallback((id: ChapterId) => {
    setProgress((prev) =>
      prev.completedChapters.includes(id)
        ? prev
        : { ...prev, completedChapters: [...prev.completedChapters, id] }
    );
  }, []);

  const navigateTo = useCallback(
    (id: ChapterId, withCurtain = true) => {
      if (id === progress.currentChapter) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      sfx.pageTurn();
      markChapterComplete(progress.currentChapter);
      if (withCurtain) setCurtainId(id);
      setHistory((prev) => [...prev.slice(-14), id]);
      setProgress((prev) => ({
        ...prev,
        currentChapter: id,
        completedChapters: prev.completedChapters.includes(id)
          ? prev.completedChapters
          : [...prev.completedChapters, id],
      }));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [progress.currentChapter, markChapterComplete]
  );

  const goNext = useCallback(() => {
    const idx = CHAPTER_ORDER.indexOf(progress.currentChapter);
    if (idx >= 0 && idx < CHAPTER_ORDER.length - 1) {
      navigateTo(CHAPTER_ORDER[idx + 1]);
    }
  }, [progress.currentChapter, navigateTo]);

  const goBack = useCallback(() => {
    if (history.length > 1) {
      const prevId = history[history.length - 2];
      setHistory((prev) => prev.slice(0, -1));
      setProgress((prev) => ({ ...prev, currentChapter: prevId }));
      sfx.pageTurn();
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } else {
      navigateTo('welcome');
    }
  }, [history, navigateTo]);

  const handleToggleSfx = useCallback(() => {
    sfx.unlockAudio();
    setProgress((prev) => {
      const nextMuted = !prev.sfxMuted;
      setSfxMuted(nextMuted);
      showToast(nextMuted ? 'Sound effects muted' : 'Sound effects on');
      return { ...prev, sfxMuted: nextMuted };
    });
  }, [showToast]);

  const handleChangeSfxVolume = useCallback((volume: number) => {
    const clamped = Math.max(0.05, Math.min(1, volume));
    setSfxVolume(clamped);
    setProgress((prev) => ({ ...prev, sfxVolume: clamped }));
  }, []);

  const handleToggleMusicMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, musicMuted: !prev.musicMuted }));
  }, []);

  const handleToggleTuneMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, tuneMuted: !prev.tuneMuted }));
  }, []);

  const handleReset = useCallback(() => {
    resetProgress();
    const fresh = loadProgress();
    setProgress(fresh);
    setHistory(['welcome']);
    setSfxMuted(fresh.sfxMuted);
    setSfxVolume(fresh.sfxVolume);
    showToast('Progress cleared — welcome back to the start!');
  }, [showToast]);

  const handleGameScore = useCallback(
    (gameId: string, score: number, won: boolean) => {
      setProgress((prev) => {
        const prevBest = prev.gameScores[gameId] ?? 0;
        const isNewBest = score > prevBest && score > 0;
        const best = Math.max(prevBest, score);
        const alreadyWon = prev.completedGames.includes(gameId);
        const completedGames =
          won && !alreadyWon
            ? [...prev.completedGames, gameId]
            : prev.completedGames;

        if (won && !alreadyWon) {
          showToast('Trophy unlocked! Best score saved.');
        } else if (isNewBest && prevBest > 0) {
          showToast(`New personal best: ${score.toLocaleString()}!`);
        }

        return {
          ...prev,
          gameScores: { ...prev.gameScores, [gameId]: best },
          completedGames,
        };
      });
    },
    [showToast]
  );

  const handleClaimAward = useCallback(
    (id: string) => {
      setProgress((prev) => {
        const list = prev.claimedAwards ?? [];
        if (list.includes(id)) return prev;
        showToast('Silly Award keepsake claimed!');
        return { ...prev, claimedAwards: [...list, id] };
      });
    },
    [showToast]
  );

  const handleOpenGift = useCallback((id: string) => {
    setProgress((prev) =>
      prev.openedGifts.includes(id)
        ? prev
        : { ...prev, openedGifts: [...prev.openedGifts, id] }
    );
  }, []);

  const handleDiscoverNote = useCallback(
    (id: string) => {
      setProgress((prev) => {
        if (prev.discoveredNotes.includes(id)) return prev;
        const next = [...prev.discoveredNotes, id];
        showToast(`Secret found (${next.length}/10)!`);
        return { ...prev, discoveredNotes: next };
      });
    },
    [showToast]
  );

  const handleViewWish = useCallback((id: number) => {
    setProgress((prev) =>
      prev.viewedWishes.includes(id)
        ? prev
        : { ...prev, viewedWishes: [...prev.viewedWishes, id] }
    );
  }, []);

  const handleToggleFavoriteJoke = useCallback((id: string) => {
    setProgress((prev) => {
      const exists = prev.favoriteJokes.includes(id);
      return {
        ...prev,
        favoriteJokes: exists
          ? prev.favoriteJokes.filter((j) => j !== id)
          : [...prev.favoriteJokes, id],
      };
    });
  }, []);

  const handleCompleteStory = useCallback((id: string) => {
    setProgress((prev) =>
      prev.completedStories.includes(id)
        ? prev
        : { ...prev, completedStories: [...prev.completedStories, id] }
    );
  }, []);

  const handleCompleteComic = useCallback((id: string) => {
    setProgress((prev) =>
      prev.completedComics.includes(id)
        ? prev
        : { ...prev, completedComics: [...prev.completedComics, id] }
    );
  }, []);

  const handleCertificateDownloaded = useCallback(() => {
    setProgress((prev) => ({ ...prev, certificateDownloaded: true }));
    showToast('Portrait 9:16 certificate saved!');
  }, [showToast]);

  const currentMeta =
    CHAPTERS.find((c) => c.id === progress.currentChapter) ?? CHAPTERS[0];

  const renderChapter = () => {
    switch (progress.currentChapter) {
      case 'welcome':
        return <IntroChapter onEnter={() => navigateTo('bouquet')} />;
      case 'bouquet':
        return <BouquetChapter onNext={goNext} />;
      case 'games':
        return (
          <GamesChapter
            gameScores={progress.gameScores}
            completedGames={progress.completedGames}
            tuneMuted={progress.tuneMuted}
            onToggleTuneMute={handleToggleTuneMute}
            onScoreCommit={handleGameScore}
            onNext={goNext}
          />
        );
      case 'funny-corner':
        return (
          <FunnyCornerChapter
            favoriteJokes={progress.favoriteJokes}
            onToggleFavorite={handleToggleFavoriteJoke}
            claimedAwards={progress.claimedAwards}
            onClaimAward={handleClaimAward}
            onNext={goNext}
          />
        );
      case 'wishes':
        return (
          <WishesChapter
            viewedWishes={progress.viewedWishes}
            onViewWish={handleViewWish}
            onNext={goNext}
          />
        );
      case 'hidden-notes':
        return (
          <HiddenNotesChapter
            discoveredNotes={progress.discoveredNotes}
            onDiscoverNote={handleDiscoverNote}
            onResetNotes={() =>
              setProgress((prev) => ({ ...prev, discoveredNotes: [] }))
            }
            onNext={goNext}
          />
        );
      case 'scrapbook':
        return (
          <ScrapbookChapter
            completedStories={progress.completedStories}
            completedComics={progress.completedComics}
            onCompleteStory={handleCompleteStory}
            onCompleteComic={handleCompleteComic}
            onNext={goNext}
          />
        );
      case 'gifts':
        return (
          <GiftsChapter
            openedGifts={progress.openedGifts}
            onOpenGift={handleOpenGift}
            onNext={goNext}
          />
        );
      case 'finale':
        return (
          <FinaleChapter
            sfxMuted={progress.sfxMuted}
            sfxVolume={progress.sfxVolume}
            onToggleSfx={handleToggleSfx}
            onChangeSfxVolume={handleChangeSfxVolume}
            onNext={goNext}
          />
        );
      case 'certificate':
        return (
          <CertificateChapter
            certificateDownloaded={progress.certificateDownloaded}
            onDownloaded={handleCertificateDownloaded}
            stats={{
              gamesWon: progress.completedGames.length,
              totalScore: Object.values(progress.gameScores).reduce((sum, n) => sum + (n || 0), 0),
              secretsFound: progress.discoveredNotes.length,
              giftsOpened: progress.openedGifts.length,
            }}
          />
        );
      default:
        return <IntroChapter onEnter={() => navigateTo('bouquet')} />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="relative min-h-[100svh] overflow-x-clip">
        <AmbientSky theme={currentMeta.navTheme} accent={currentMeta.accent} />

        <TopNav
          currentChapter={currentMeta}
          completedChapters={progress.completedChapters}
          canGoBack={progress.currentChapter !== 'welcome'}
          sfxMuted={progress.sfxMuted}
          musicOpen={musicOpen}
          onHome={() => navigateTo('welcome')}
          onBack={goBack}
          onToggleSfx={handleToggleSfx}
          onToggleMusic={() => setMusicOpen((o) => !o)}
          onSelectChapter={(id) => navigateTo(id)}
          onResetProgress={handleReset}
        />

        <MusicPlayer
          isOpen={musicOpen}
          onClose={() => setMusicOpen(false)}
          muted={progress.musicMuted}
          onToggleMute={handleToggleMusicMute}
        />

        <ReminderToast message={toast} />

        <main key={progress.currentChapter} className="relative z-10">
          {renderChapter()}
        </main>

        {progress.currentChapter !== 'welcome' && (
          <ChapterGuide
            currentChapter={currentMeta}
            completedChapters={progress.completedChapters}
            onSelectChapter={(id) => navigateTo(id)}
          />
        )}

        <ChapterCurtain chapterId={curtainId} onDone={() => setCurtainId(null)} />
      </div>
    </ErrorBoundary>
  );
}
