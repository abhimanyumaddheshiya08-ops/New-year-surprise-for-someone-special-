import { CHAPTERS, FUNNY_ITEMS, GAMES, GIFTS, HIDDEN_NOTES, WISHES } from '../data/wonderlandData';
import { WonderlandProgress } from '../types';

const STORAGE_KEY = 'parita_wonderland_v3';

export const DEFAULT_PROGRESS: WonderlandProgress = {
  currentChapter: 'welcome',
  completedChapters: [],
  gameScores: {},
  completedGames: [],
  openedGifts: [],
  discoveredNotes: [],
  viewedWishes: [],
  favoriteJokes: [],
  completedStories: [],
  completedComics: [],
  certificateDownloaded: false,
  sfxMuted: false,
  sfxVolume: 0.95,
  musicMuted: true,
  tuneMuted: false,
  claimedAwards: [],
};

function canUseStorage(): boolean {
  try {
    const k = '__wl_t__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

export function loadProgress(): WonderlandProgress {
  if (typeof window === 'undefined' || !canUseStorage()) return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<WonderlandProgress>;
    const validChapters = new Set(CHAPTERS.map((c) => c.id));
    const validGames = new Set(GAMES.map((g) => g.id));
    const validGifts = new Set<string>(GIFTS.map((g) => g.id));
    const validNotes = new Set(HIDDEN_NOTES.map((n) => n.id));
    const validWishes = new Set(WISHES.map((w) => w.id));
    const validJokes = new Set(FUNNY_ITEMS.map((j) => j.id));

    const cleanScores: Record<string, number> = {};
    if (parsed.gameScores && typeof parsed.gameScores === 'object') {
      Object.entries(parsed.gameScores).forEach(([k, v]) => {
        if (validGames.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          cleanScores[k] = v;
        }
      });
    }

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      currentChapter:
        parsed.currentChapter && validChapters.has(parsed.currentChapter)
          ? parsed.currentChapter
          : DEFAULT_PROGRESS.currentChapter,
      completedChapters: Array.isArray(parsed.completedChapters)
        ? Array.from(new Set(parsed.completedChapters.filter((id) => validChapters.has(id))))
        : [],
      gameScores: cleanScores,
      completedGames: Array.isArray(parsed.completedGames)
        ? Array.from(new Set(parsed.completedGames.filter((id) => validGames.has(id))))
        : [],
      openedGifts: Array.isArray(parsed.openedGifts)
        ? Array.from(new Set(parsed.openedGifts.filter((id) => validGifts.has(id))))
        : [],
      discoveredNotes: Array.isArray(parsed.discoveredNotes)
        ? Array.from(new Set(parsed.discoveredNotes.filter((id) => validNotes.has(id))))
        : [],
      viewedWishes: Array.isArray(parsed.viewedWishes)
        ? Array.from(new Set(parsed.viewedWishes.filter((id) => validWishes.has(id))))
        : [],
      favoriteJokes: Array.isArray(parsed.favoriteJokes)
        ? Array.from(new Set(parsed.favoriteJokes.filter((id) => validJokes.has(id))))
        : [],
      completedStories: Array.isArray(parsed.completedStories) ? Array.from(new Set(parsed.completedStories)) : [],
      completedComics: Array.isArray(parsed.completedComics) ? Array.from(new Set(parsed.completedComics)) : [],
      tuneMuted: Boolean(parsed.tuneMuted),
      claimedAwards: Array.isArray(parsed.claimedAwards)
        ? Array.from(new Set(parsed.claimedAwards.filter((id): id is string => typeof id === 'string')))
        : [],
      sfxVolume:
        typeof parsed.sfxVolume === 'number' && Number.isFinite(parsed.sfxVolume)
          ? Math.max(0.05, Math.min(1, parsed.sfxVolume))
          : DEFAULT_PROGRESS.sfxVolume,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: WonderlandProgress): void {
  if (typeof window === 'undefined' || !canUseStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors
  }
}

export function resetProgress(): void {
  if (typeof window === 'undefined' || !canUseStorage()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem('parita_wishes_lanterns_v1');
  } catch {
    // Ignore
  }
}
