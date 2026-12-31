export type ChapterId =
  | 'welcome'
  | 'bouquet'
  | 'games'
  | 'funny-corner'
  | 'wishes'
  | 'hidden-notes'
  | 'scrapbook'
  | 'gifts'
  | 'finale'
  | 'certificate';

export interface ChapterMeta {
  id: ChapterId;
  number: number;
  title: string;
  shortTitle: string;
  realm: string;
  accent: string;
  navTheme: 'dark' | 'light';
}

export type GameCategory = 'match' | 'action' | 'puzzle' | 'reflex';

export interface GameMeta {
  id: string;
  number: number;
  title: string;
  tagline: string;
  category: GameCategory;
  accent: string;
  iconName: string;
  goal: string;
  controls: string;
}

export interface ComicPanel {
  id: number;
  lines: { speaker?: string; text: string }[];
  character: string;
  mood: string;
  palette: [string, string];
}

export interface ComicData {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  accent: string;
  ending: string;
  panels: ComicPanel[];
}

export interface StoryPage {
  id: number;
  title: string;
  setting: string;
  palette: [string, string];
  character: string;
  mood: string;
  text: string;
  dialogue?: { speaker: string; line: string };
}

export interface StoryData {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  protagonist: string;
  accent: string;
  pages: StoryPage[];
}

export type FunnyKind =
  | 'joke'
  | 'one-liner'
  | 'situation'
  | 'announcement'
  | 'compliment'
  | 'chat'
  | 'surprise';

export interface FunnyItem {
  id: string;
  kind: FunnyKind;
  label: string;
  setup: string;
  punchline: string;
  extra?: string;
  accent: string;
}

export interface SillyAward {
  id: string;
  title: string;
  reason: string;
  accent: string;
}

export interface FunnyChallenge {
  id: string;
  prompt: string;
  choices: string[];
  reactions: string[];
}

export interface WishItem {
  id: number;
  theme: string;
  title: string;
  tone: 'cheerful' | 'funny' | 'thoughtful' | 'touching';
  body: string;
  closing: string;
  accent: string;
  surface: string;
}

export interface HiddenNoteItem {
  id: string;
  number: number;
  category: string;
  title: string;
  hint: string;
  message: string;
  accent: string;
}

export interface GiftMeta {
  id: 'memory-box' | 'happiness-machine' | 'infinity-star';
  number: number;
  title: string;
  subtitle: string;
  accent: string;
}

export interface WonderlandProgress {
  currentChapter: ChapterId;
  completedChapters: ChapterId[];
  gameScores: Record<string, number>;
  completedGames: string[];
  openedGifts: string[];
  discoveredNotes: string[];
  viewedWishes: number[];
  favoriteJokes: string[];
  completedStories: string[];
  completedComics: string[];
  certificateDownloaded: boolean;
  sfxMuted: boolean;
  sfxVolume: number;
  musicMuted: boolean;
  tuneMuted?: boolean;
  claimedAwards?: string[];
}
