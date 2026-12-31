import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  Pin,
  Smile,
} from 'lucide-react';
import {
  ASSETS,
  COMICS,
  PALACE_NOTES,
  STORIES,
} from '../../data/wonderlandData';
import { WonderlandCharacter } from '../StoryArtSvg';
import { sfx } from '../../utils/sound';

interface ScrapbookChapterProps {
  completedStories: string[];
  completedComics: string[];
  onCompleteStory: (id: string) => void;
  onCompleteComic: (id: string) => void;
  onNext: () => void;
}

type LoungeTab = 'stories' | 'comics' | 'notes';

const NOTE_EMOJIS = ['✨', '😂', '🤝', '🌈'];
const NOTE_COLORS = ['#c4507a', '#b88332', '#6f428a', '#9c3d62'];
const NOTE_TILTS = ['-rotate-1', 'rotate-1', 'rotate-1', '-rotate-1'];

export const ScrapbookChapter: React.FC<ScrapbookChapterProps> = ({
  completedStories,
  completedComics,
  onCompleteStory,
  onCompleteComic,
  onNext,
}) => {
  const [tab, setTab] = useState<LoungeTab>('stories');
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyPageIdx, setStoryPageIdx] = useState(0);
  const [comicIdx, setComicIdx] = useState(0);
  const [comicPanelIdx, setComicPanelIdx] = useState(0);
  const [comicStripMode, setComicStripMode] = useState(false);
  const [focusedNote, setFocusedNote] = useState<string | null>(null);

  const activeStory = STORIES[storyIdx];
  const currentPage = activeStory.pages[storyPageIdx] ?? activeStory.pages[0];
  const activeComic = COMICS[comicIdx];
  const currentPanel = activeComic.panels[comicPanelIdx] ?? activeComic.panels[0];

  const handleStorySwitch = (idx: number) => {
    sfx.pageTurn();
    setStoryIdx(idx);
    setStoryPageIdx(0);
  };

  const handleComicSwitch = (idx: number) => {
    sfx.pageTurn();
    setComicIdx(idx);
    setComicPanelIdx(0);
  };

  const nextStoryPage = () => {
    if (storyPageIdx < activeStory.pages.length - 1) {
      sfx.pageTurn();
      const next = storyPageIdx + 1;
      setStoryPageIdx(next);
      if (next === activeStory.pages.length - 1 && !completedStories.includes(activeStory.id)) {
        sfx.victory();
        onCompleteStory(activeStory.id);
      }
    } else if (!completedStories.includes(activeStory.id)) {
      sfx.victory();
      onCompleteStory(activeStory.id);
    }
  };

  const nextComicPanel = () => {
    if (comicPanelIdx < activeComic.panels.length - 1) {
      sfx.pageTurn();
      const next = comicPanelIdx + 1;
      setComicPanelIdx(next);
      if (next === activeComic.panels.length - 1 && !completedComics.includes(activeComic.id)) {
        sfx.applause();
        onCompleteComic(activeComic.id);
      }
    } else if (!completedComics.includes(activeComic.id)) {
      sfx.applause();
      onCompleteComic(activeComic.id);
    }
  };

  const totalDone = completedStories.length + completedComics.length;
  const totalItems = STORIES.length + COMICS.length;

  return (
    <section className="relative min-h-[100svh] pt-20 pb-28 overflow-x-clip bg-[#fffaf6] text-[#361a2a]">
      {/* Luxury Confectionery Library Backdrop */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#fdf6f0]">
        <img src={ASSETS.royalPalace} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover opacity-64 animate-ken-burns" />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 12%, rgba(227,178,196,0.28), transparent 46%), radial-gradient(circle at 82% 14%, rgba(226,180,124,0.24), transparent 44%), linear-gradient(180deg, rgba(255,250,245,0.8) 0%, rgba(252,243,237,0.74) 48%, rgba(247,234,228,0.9) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <header className="text-center max-w-2xl mx-auto animate-fade-up">
          <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-[#9a5c22] tabular-nums">
            07 · Confectionery Library · {totalDone}/{totalItems} Read
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl text-[#361a2a]">
            Luxury Confectionery Memory Album
          </h1>
          <div className="mt-2 flex items-center justify-center gap-2.5" aria-hidden="true">
            <span className="w-12 h-px bg-gradient-to-r from-transparent to-[#c9953b]/75" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#c9953b]" />
            <span className="w-12 h-px bg-gradient-to-l from-transparent to-[#c9953b]/75" />
          </div>
          <p className="mt-2.5 text-sm sm:text-base text-[#664152]">
            Candy Kingdom ka royal reading lounge—kahaniyaan flip karo, full comic strip padho, ya pinned Polaroid notes explore karo!
          </p>

          {/* 3 Crystal-Clear Royal Tabs */}
          <div className="mt-6 inline-flex flex-wrap justify-center gap-1.5 rounded-2xl bg-[#fffdf9]/95 p-1.5 border-2 border-[#d9a64c]/55 shadow-[0_14px_38px_rgba(54,26,42,0.12),inset_0_0_0_1px_rgba(255,255,255,0.85)]">
            {[
              { id: 'stories' as LoungeTab, label: `Stories (${completedStories.length}/${STORIES.length})`, icon: BookOpen },
              { id: 'comics' as LoungeTab, label: `Comics (${completedComics.length}/${COMICS.length})`, icon: Smile },
              { id: 'notes' as LoungeTab, label: 'Polaroid Notes (4)', icon: Heart },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  sfx.click();
                  setTab(id);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  tab === id
                    ? 'bg-[#381929] text-[#f8e1b0] shadow-sm'
                    : 'text-[#623e4f] hover:bg-[#e3b2c4]/22'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </header>

        {/* TAB 1: ILLUSTRATED STORYBOOK */}
        {tab === 'stories' && (
          <div className="space-y-5 animate-page-reveal">
            <div className="flex flex-wrap justify-center gap-2.5">
              {STORIES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleStorySwitch(idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    storyIdx === idx
                      ? 'bg-[#381929] text-[#f8e1b0] border-[#381929] shadow-md'
                      : 'bg-[#fffdf9] text-[#4d2838] border-[#e2b47c]/45 hover:bg-[#fff4ee]'
                  }`}
                >
                  <span>📖 {s.title}</span>
                  {completedStories.includes(s.id) && (
                    <CheckCircle2 className="w-4 h-4 text-[#f2c46d]" />
                  )}
                </button>
              ))}
            </div>

            <div className="relative rounded-[30px] p-1.5 bg-gradient-to-br from-[#fffdf9] via-[#f6ebd9] to-[#f2dfe8] border-2 border-[#d9a64c]/65 shadow-[0_28px_78px_rgba(54,26,42,0.18)]">
              <div className="rounded-[24px] overflow-hidden border border-[#e3b968]/55 grid grid-cols-1 md:grid-cols-12 bg-[#fffdf9]">
              <div
                className="md:col-span-5 p-8 flex flex-col items-center justify-center text-white min-h-[280px] relative"
                style={{
                  background: `linear-gradient(150deg, ${currentPage.palette[0]} 0%, ${currentPage.palette[1]} 100%)`,
                }}
              >
                <span className="absolute top-4 left-4 text-[10px] font-mono uppercase tracking-[0.2em] text-white/75">
                  Chapter {activeStory.number} · {activeStory.protagonist}
                </span>
                <div className="animate-float-slow" key={`${activeStory.id}-${currentPage.id}`}>
                  <WonderlandCharacter
                    character={currentPage.character}
                    mood={currentPage.mood}
                    className="w-48 h-48 drop-shadow-xl"
                  />
                </div>
                <p className="mt-3 text-xs font-mono uppercase tracking-[0.18em] text-[#ffe8b5]">
                  {currentPage.setting}
                </p>
              </div>

              <div className="md:col-span-7 bg-[#fffaf6] p-6 sm:p-9 flex flex-col justify-between relative">
                {completedStories.includes(activeStory.id) && storyPageIdx === activeStory.pages.length - 1 && (
                  <span className="absolute top-5 right-5 px-3 py-1 rounded-full bg-[#e8f6ef] text-[#1c7c56] text-[11px] font-bold border border-[#1c7c56]/25">
                    ✓ Story Finished
                  </span>
                )}
                <div key={`p-${activeStory.id}-${storyPageIdx}`} className="animate-fade-up">
                  <div className="flex items-center justify-between text-xs font-mono text-[#9c3d62] tabular-nums">
                    <span>Page {storyPageIdx + 1} of {activeStory.pages.length}</span>
                    <div className="flex gap-1.5">
                      {activeStory.pages.map((p, i) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => { sfx.pageTurn(); setStoryPageIdx(i); }}
                          aria-label={`Go to page ${i + 1}`}
                          className={`h-2.5 rounded-full transition-all cursor-pointer ${
                            i === storyPageIdx ? 'w-7 bg-[#9c3d62]' : 'w-2.5 bg-[#e3b2c4] hover:bg-[#c4507a]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <h2 className="mt-3 font-display text-2xl sm:text-3xl text-[#361a2a]">
                    {currentPage.title}
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-[#543242] leading-relaxed">
                    {currentPage.text}
                  </p>
                  {currentPage.dialogue && (
                    <blockquote className="mt-5 rounded-2xl bg-[#fbf1f4] border border-[#e3b2c4]/70 px-4 py-3.5 text-sm text-[#3c1e2e] shadow-xs">
                      <span className="font-bold text-[#9c3d62] mr-1.5">
                        {currentPage.dialogue.speaker}:
                      </span>
                      &ldquo;{currentPage.dialogue.line}&rdquo;
                    </blockquote>
                  )}
                </div>

                <div className="mt-7 pt-4 border-t border-[#361a2a]/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={storyPageIdx === 0}
                    onClick={() => {
                      sfx.pageTurn();
                      setStoryPageIdx((i) => Math.max(0, i - 1));
                    }}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#361a2a]/18 text-xs font-semibold text-[#543242] hover:bg-[#361a2a]/5 disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={nextStoryPage}
                    className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[#381929] text-[#f8e1b0] text-xs font-semibold hover:bg-[#4e243a] cursor-pointer shadow-sm"
                  >
                    <span>
                      {storyPageIdx < activeStory.pages.length - 1
                        ? 'Turn Page'
                        : completedStories.includes(activeStory.id)
                        ? 'Finished ✓'
                        : 'Finish Story ✨'}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMIC THEATER (SINGLE PANEL OR FULL STRIP) */}
        {tab === 'comics' && (
          <div className="space-y-5 animate-page-reveal">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {COMICS.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleComicSwitch(idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    comicIdx === idx
                      ? 'bg-[#381929] text-[#f8e1b0] border-[#381929] shadow-md'
                      : 'bg-[#fffdf9] text-[#4d2838] border-[#e2b47c]/45 hover:bg-[#fff4ee]'
                  }`}
                >
                  <span>😄 {c.title}</span>
                  {completedComics.includes(c.id) && (
                    <CheckCircle2 className="w-4 h-4 text-[#f2c46d]" />
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  sfx.click();
                  setComicStripMode((v) => !v);
                  if (!comicStripMode && !completedComics.includes(activeComic.id)) {
                    onCompleteComic(activeComic.id);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#fffdf9] border border-[#e3b2c4] text-xs font-bold text-[#7c3050] hover:bg-[#fff2f6] cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{comicStripMode ? 'Panel View' : 'Full Strip View'}</span>
              </button>
            </div>

            {comicStripMode ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {activeComic.panels.map((p, idx) => (
                  <div
                    key={p.id}
                    className="relative rounded-[28px] overflow-hidden shadow-[0_20px_52px_rgba(44,14,30,0.18),inset_0_0_0_1px_rgba(255,255,255,0.85)] border-2 border-[#d9a64c]/75 bg-[#fffdf9] p-1.5 flex flex-col"
                  >
                    <div className="rounded-[22px] overflow-hidden border border-[#e3b968]/40 flex-1 flex flex-col bg-[#fffaf5]">
                      <div
                        className="relative p-6 flex items-center justify-center min-h-[190px]"
                        style={{ background: `linear-gradient(150deg, ${p.palette[0]}, ${p.palette[1]})` }}
                      >
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#2e1222]/85 text-[#f7d894] font-mono text-[9px] font-bold tracking-[0.16em] border border-[#e2b664]/55 tabular-nums">
                          ✦ PANEL 0{idx + 1}
                        </span>
                        <WonderlandCharacter character={p.character} mood={p.mood} className="w-32 h-32" />
                      </div>
                      <div className="p-4 space-y-2 flex-1">
                        {p.lines.map((line, i) => (
                          <div key={i} className="rounded-xl bg-[#fbf2f5] border border-[#e3b2c4]/55 px-3 py-2 text-xs text-[#3b1f2d]">
                            {line.speaker && <strong className="text-[#9c3d62] mr-1">{line.speaker}:</strong>}
                            {line.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                <div className="md:col-span-3 text-center text-xs font-mono font-bold text-[#1c7c56] py-1">
                  ✦ {activeComic.ending} ✦
                </div>
              </div>
            ) : (
              <div className="rounded-[32px] p-2 bg-gradient-to-br from-[#fffdf9] via-[#f7ebda] to-[#f1dde6] shadow-[0_28px_72px_rgba(44,14,30,0.22)] border-2 border-[#d9a64c]/80">
                <div className="rounded-[25px] overflow-hidden border border-[#e3b968]/50 bg-[#fffdf9]">
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div
                      className="relative md:col-span-5 p-8 flex flex-col items-center justify-center min-h-[260px]"
                      style={{
                        background: `linear-gradient(150deg, ${currentPanel.palette[0]} 0%, ${currentPanel.palette[1]} 100%)`,
                      }}
                    >
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#2e1222]/85 text-[#f7d894] font-mono text-[9px] font-bold tracking-[0.18em] border border-[#e2b664]/55 tabular-nums">
                        ✦ 0{comicPanelIdx + 1} / 0{activeComic.panels.length}
                      </span>
                      <div className="animate-float-slow" key={`${activeComic.id}-${comicPanelIdx}`}>
                        <WonderlandCharacter
                          character={currentPanel.character}
                          mood={currentPanel.mood}
                          className="w-44 h-44"
                        />
                      </div>
                    </div>
                  <div className="md:col-span-7 p-6 sm:p-9 flex flex-col justify-between bg-[#fffaf6]">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#9a5c22] tabular-nums">
                        Panel {comicPanelIdx + 1} of {activeComic.panels.length}
                      </p>
                      <h2 className="mt-1 font-display text-2xl text-[#361a2a]">
                        {activeComic.title}
                      </h2>
                      <div className="mt-4 space-y-3">
                        {currentPanel.lines.map((line, i) => (
                          <div
                            key={i}
                            className="rounded-2xl bg-[#fbf2f5] px-4 py-3 border border-[#e3b2c4]/60 shadow-xs"
                          >
                            {line.speaker && (
                              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9c3d62] mb-0.5">
                                {line.speaker}
                              </p>
                            )}
                            <p className="text-sm sm:text-base font-medium text-[#3b1f2d]">
                              {line.text}
                            </p>
                          </div>
                        ))}
                      </div>
                      {comicPanelIdx === activeComic.panels.length - 1 && (
                        <p className="mt-4 text-xs font-mono text-[#1c7c56] font-bold">
                          ✓ {activeComic.ending}
                        </p>
                      )}
                    </div>

                    <div className="mt-7 pt-4 border-t border-[#361a2a]/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={comicPanelIdx === 0}
                        onClick={() => {
                          sfx.pageTurn();
                          setComicPanelIdx((i) => Math.max(0, i - 1));
                        }}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-[#361a2a]/18 text-xs font-semibold text-[#543242] hover:bg-[#361a2a]/5 disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" /> Prev
                      </button>
                      <button
                        type="button"
                        onClick={nextComicPanel}
                        className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-[#381929] text-[#f8e1b0] text-xs font-semibold hover:bg-[#4e243a] cursor-pointer"
                      >
                        <span>
                          {comicPanelIdx < activeComic.panels.length - 1
                            ? 'Next Panel'
                            : completedComics.includes(activeComic.id)
                            ? 'Done! ✓'
                            : 'Finish Comic 😂'}
                        </span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ROYAL KEEPSAKE POLAROID NOTES */}
        {tab === 'notes' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-page-reveal py-2">
            {PALACE_NOTES.map((item, idx) => {
              const color = NOTE_COLORS[idx % NOTE_COLORS.length];
              const isFocused = focusedNote === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    sfx.cardFlip();
                    setFocusedNote(isFocused ? null : item.id);
                  }}
                  className={`relative text-left rounded-[28px] bg-gradient-to-b from-[#fffdf9] to-[#faf2e6] border-2 border-[#d9a64c]/75 p-6 sm:p-7 shadow-[0_20px_50px_rgba(48,16,32,0.16),inset_0_0_0_1px_rgba(255,255,255,0.92)] transition cursor-pointer hover:rotate-0 hover:scale-[1.02] ${
                    isFocused ? 'rotate-0 scale-[1.03] shadow-[0_28px_68px_rgba(48,16,32,0.24)] ring-2 ring-[#e2b664]/60' : NOTE_TILTS[idx % NOTE_TILTS.length]
                  }`}
                >
                  <span className="pointer-events-none absolute inset-2 rounded-[20px] border border-[#e3b968]/40" aria-hidden="true" />
                  <span
                    className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#fff8e6] shadow-[0_6px_16px_rgba(40,12,24,0.3)] border-2 border-[#f3cb77]"
                    style={{ background: `linear-gradient(135deg, ${color}, #381929)` }}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </span>
                  <div className="relative z-10 flex items-center justify-between pt-2">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em]" style={{ color }}>
                      ✦ {item.tag}
                    </span>
                    <span className="text-2xl drop-shadow-xs">{NOTE_EMOJIS[idx % NOTE_EMOJIS.length]}</span>
                  </div>
                  <div className="relative z-10 my-2.5 h-px w-full bg-gradient-to-r from-[#d9a64c]/60 via-[#e3b968]/25 to-transparent" aria-hidden="true" />
                  <h2 className="relative z-10 font-display text-2xl text-[#361a2a]">{item.title}</h2>
                  <p className="relative z-10 mt-2 text-sm sm:text-base text-[#5b3847] leading-relaxed">
                    {item.note}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNext();
            }}
            className="candy-cocoa-cta inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-semibold hover:brightness-110 transition cursor-pointer"
          >
            <span>Next: Royal Candy Gift Gallery</span>
            <ArrowRight className="w-4 h-4 text-[#f5cb7a]" />
          </button>
        </div>
      </div>
    </section>
  );
};
