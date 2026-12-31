/**
 * Studio-grade Luxury Web Audio Soundtrack Engine (15 Unique A/B Soundtracks).
 * Features:
 * - Procedural stereo concert-hall convolution reverb + dotted-eighth shimmer echo
 * - True stereo panning across melodies, counter-arps, and silk percussion
 * - 7 bespoke instruments: celesta, rhodes, harp, synthbell, marimba, grandpiano, plucky
 * - Lush maj7/min9 boutique chord voicings + warm sub-bass + brushed crash transitions
 * - Unique 32-step A-section AND 32-step B-section melody for ALL 15 arcade games
 * - Smooth gain fade-down on stop() so game switching & muting never clicks
 */

export type LeadInstrument =
  | 'celesta'
  | 'rhodes'
  | 'harp'
  | 'synthbell'
  | 'marimba'
  | 'grandpiano'
  | 'plucky';

export interface GameTuneSpec {
  title: string;
  vibe: string;
  bpm: number;
  instrument: LeadInstrument;
  cutoff: number;
  gain: number;
  /** 32-step melody MIDI notes (0 = rest) */
  melody: number[];
  /** Distinct 32-step B-section variation (alternates every loop) */
  melodyB: number[];
  /** 32-step bassline MIDI notes (0 = rest) */
  bass: number[];
  /** Lush maj7/min9 chord voicings triggered on phrase steps */
  chords: Array<{ step: number; notes: number[] }>;
  /** 32-step soft groove pattern: k=kick, c=clap/rim, h=shaker hat, o=open shimmer, .=rest */
  drums: string;
  /** Optional delicate counter-arpeggio */
  arp?: number[];
  /** Swing ratio (0 to 0.22) */
  swing?: number;
}

export const GAME_TUNES: Record<string, GameTuneSpec> = {
  'candy-blast': {
    title: 'Patisserie Royale',
    vibe: 'Parisian Velvet Pop',
    bpm: 118,
    instrument: 'celesta',
    cutoff: 3300,
    gain: 0.145,
    swing: 0.08,
    drums: 'k..h.c.hk..h.c.ok..h.c.hk.kh.c.o',
    melody: [
      77, 0, 81, 84, 88, 0, 84, 81, 79, 0, 82, 86, 84, 0, 79, 0,
      77, 81, 84, 89, 88, 0, 84, 81, 79, 82, 84, 86, 84, 0, 81, 0,
    ],
    melodyB: [
      84, 0, 88, 86, 84, 0, 81, 79, 82, 0, 86, 84, 81, 0, 77, 0,
      81, 84, 88, 91, 89, 0, 86, 84, 82, 84, 86, 89, 88, 0, 84, 0,
    ],
    bass: [
      41, 0, 48, 0, 45, 0, 52, 0, 46, 0, 53, 0, 48, 0, 55, 0,
      41, 0, 48, 0, 50, 0, 57, 0, 46, 0, 53, 0, 48, 0, 55, 52,
    ],
    chords: [
      { step: 0, notes: [53, 57, 60, 64] },
      { step: 8, notes: [50, 53, 57, 60] },
      { step: 16, notes: [58, 62, 65, 69] },
      { step: 24, notes: [55, 58, 62, 64] },
    ],
    arp: [89, 0, 84, 0, 88, 0, 81, 0, 86, 0, 82, 0, 84, 0, 79, 0, 89, 0, 84, 0, 91, 0, 88, 0, 86, 0, 84, 0, 81, 0, 0, 0],
  },
  'fruit-slice': {
    title: 'Velvet Katana',
    vibe: 'Crisp Pluck Pulse',
    bpm: 128,
    instrument: 'plucky',
    cutoff: 3000,
    gain: 0.14,
    swing: 0.05,
    drums: 'k.h.c.h.k.h.c.hok.h.c.h.k.khc.ho',
    melody: [
      69, 0, 72, 76, 79, 0, 76, 74, 72, 0, 76, 79, 81, 0, 76, 0,
      74, 0, 77, 81, 84, 0, 81, 79, 76, 79, 81, 79, 76, 0, 72, 0,
    ],
    melodyB: [
      81, 0, 84, 81, 79, 76, 72, 0, 77, 0, 81, 84, 86, 0, 84, 81,
      79, 0, 83, 86, 84, 81, 76, 0, 74, 76, 79, 83, 81, 0, 76, 0,
    ],
    bass: [
      45, 0, 45, 52, 45, 0, 50, 48, 41, 0, 41, 48, 43, 0, 48, 43,
      38, 0, 38, 45, 43, 0, 43, 50, 40, 0, 47, 52, 45, 0, 52, 0,
    ],
    chords: [
      { step: 0, notes: [57, 60, 64, 67] },
      { step: 8, notes: [53, 57, 60, 64] },
      { step: 16, notes: [50, 53, 57, 60] },
      { step: 24, notes: [52, 55, 59, 62] },
    ],
    arp: [81, 0, 0, 84, 0, 0, 79, 0, 76, 0, 0, 81, 0, 0, 84, 0, 86, 0, 0, 81, 0, 0, 79, 0, 83, 0, 0, 79, 76, 0, 0, 0],
  },
  'bubble-shooter': {
    title: 'Champagne Clouds',
    vibe: 'Luxury Chill Rhodes',
    bpm: 100,
    instrument: 'rhodes',
    cutoff: 2450,
    gain: 0.16,
    swing: 0.12,
    drums: 'k..h.c..k..h.c.ok..h.c..k..h.c..',
    melody: [
      75, 0, 79, 0, 82, 0, 79, 77, 75, 0, 72, 0, 74, 0, 77, 0,
      79, 0, 82, 84, 82, 0, 79, 75, 77, 0, 74, 72, 70, 0, 75, 0,
    ],
    melodyB: [
      82, 0, 84, 82, 79, 0, 75, 0, 80, 0, 84, 87, 86, 0, 82, 79,
      75, 0, 79, 82, 87, 0, 84, 82, 80, 79, 77, 0, 74, 0, 75, 0,
    ],
    bass: [
      39, 0, 0, 46, 36, 0, 0, 43, 44, 0, 0, 51, 46, 0, 0, 53,
      39, 0, 0, 46, 48, 0, 0, 43, 44, 0, 0, 46, 39, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [55, 58, 62, 65] },
      { step: 8, notes: [51, 55, 58, 62] },
      { step: 16, notes: [56, 60, 63, 67] },
      { step: 24, notes: [53, 56, 60, 62] },
    ],
    arp: [87, 0, 0, 82, 0, 0, 86, 0, 84, 0, 0, 79, 0, 0, 82, 0, 87, 0, 0, 84, 0, 0, 82, 0, 80, 0, 0, 79, 0, 0, 0, 0],
  },
  'wonderland-runner': {
    title: 'Aurora Boulevard',
    vibe: 'Shimmering Runway Pop',
    bpm: 134,
    instrument: 'synthbell',
    cutoff: 3250,
    gain: 0.135,
    swing: 0.04,
    drums: 'k.h.c.h.k.h.c.hok.h.c.h.k.khc.ho',
    melody: [
      74, 78, 81, 86, 85, 0, 81, 78, 76, 79, 83, 86, 83, 0, 79, 76,
      78, 81, 86, 88, 86, 0, 83, 81, 79, 81, 83, 81, 78, 0, 74, 0,
    ],
    melodyB: [
      86, 0, 88, 90, 88, 86, 83, 81, 83, 86, 88, 90, 86, 0, 81, 78,
      79, 83, 86, 91, 90, 86, 83, 79, 81, 83, 85, 88, 86, 0, 81, 0,
    ],
    bass: [
      38, 0, 45, 50, 47, 0, 54, 47, 43, 0, 50, 43, 45, 0, 52, 45,
      38, 0, 45, 50, 47, 0, 54, 47, 43, 0, 50, 45, 38, 0, 45, 0,
    ],
    chords: [
      { step: 0, notes: [54, 57, 62, 66] },
      { step: 8, notes: [59, 62, 66, 69] },
      { step: 16, notes: [55, 59, 62, 66] },
      { step: 24, notes: [57, 61, 64, 67] },
    ],
  },
  'brick-breaker': {
    title: 'Rose Gold Club',
    vibe: 'Velvet House Groove',
    bpm: 122,
    instrument: 'plucky',
    cutoff: 2750,
    gain: 0.145,
    swing: 0.07,
    drums: 'k.h.c.h.k.h.c.hok.h.c.h.k.khc.ho',
    melody: [
      72, 0, 76, 79, 83, 0, 79, 76, 74, 0, 77, 81, 79, 0, 74, 0,
      76, 0, 79, 84, 83, 0, 79, 74, 72, 74, 76, 79, 81, 0, 79, 0,
    ],
    melodyB: [
      84, 0, 83, 79, 76, 0, 79, 81, 83, 0, 81, 79, 77, 0, 74, 0,
      79, 81, 84, 86, 84, 0, 81, 79, 76, 79, 81, 83, 84, 0, 79, 0,
    ],
    bass: [
      48, 0, 48, 55, 45, 0, 45, 52, 41, 0, 41, 48, 43, 0, 50, 47,
      48, 0, 48, 55, 50, 0, 50, 57, 41, 0, 48, 43, 48, 0, 55, 0,
    ],
    chords: [
      { step: 0, notes: [60, 64, 67, 71] },
      { step: 8, notes: [57, 60, 64, 67] },
      { step: 16, notes: [53, 57, 60, 64] },
      { step: 24, notes: [55, 59, 62, 65] },
    ],
  },
  'pop-monsters': {
    title: 'Macaron Bounce',
    vibe: 'Playful Marimba Funk',
    bpm: 120,
    instrument: 'marimba',
    cutoff: 3150,
    gain: 0.16,
    swing: 0.11,
    drums: 'k.h.c.h.k.h.c.hok.h.c.khk.h.c.ho',
    melody: [
      70, 0, 74, 77, 81, 0, 77, 74, 72, 0, 75, 79, 82, 0, 77, 0,
      74, 77, 81, 82, 81, 0, 77, 74, 72, 0, 75, 74, 70, 0, 0, 0,
    ],
    melodyB: [
      77, 81, 82, 0, 86, 82, 79, 77, 75, 79, 82, 0, 84, 82, 79, 0,
      74, 77, 81, 84, 82, 81, 77, 74, 75, 77, 79, 81, 82, 0, 77, 0,
    ],
    bass: [
      46, 0, 53, 46, 43, 0, 50, 43, 48, 0, 55, 48, 41, 0, 48, 41,
      46, 0, 53, 46, 43, 0, 50, 43, 48, 0, 53, 41, 46, 0, 53, 0,
    ],
    chords: [
      { step: 0, notes: [58, 62, 65, 69] },
      { step: 8, notes: [55, 58, 62, 65] },
      { step: 16, notes: [51, 55, 58, 62] },
      { step: 24, notes: [53, 57, 60, 63] },
    ],
  },
  'fruit-merge': {
    title: 'Orchard Silk Sunset',
    vibe: 'Warm Marimba Lounge',
    bpm: 92,
    instrument: 'marimba',
    cutoff: 2350,
    gain: 0.165,
    swing: 0.14,
    drums: 'k...h.c..k..h.c.k...h.c..k.h.c.o',
    melody: [
      68, 0, 71, 75, 0, 76, 75, 71, 69, 0, 73, 76, 0, 75, 71, 0,
      71, 0, 75, 80, 0, 78, 76, 75, 73, 0, 71, 68, 0, 64, 0, 0,
    ],
    melodyB: [
      75, 0, 76, 80, 0, 83, 80, 76, 73, 0, 76, 80, 0, 78, 76, 0,
      76, 78, 80, 83, 0, 80, 78, 75, 73, 75, 76, 75, 71, 0, 68, 0,
    ],
    bass: [
      40, 0, 0, 47, 44, 0, 0, 49, 42, 0, 0, 49, 47, 0, 44, 0,
      40, 0, 0, 47, 49, 0, 0, 52, 42, 0, 45, 0, 47, 0, 40, 0,
    ],
    chords: [
      { step: 0, notes: [56, 59, 63, 66] },
      { step: 8, notes: [54, 57, 61, 64] },
      { step: 16, notes: [56, 59, 64, 68] },
      { step: 24, notes: [57, 61, 64, 66] },
    ],
    arp: [80, 0, 0, 75, 0, 0, 83, 0, 80, 0, 0, 76, 0, 0, 78, 0, 80, 0, 0, 83, 0, 0, 76, 0, 78, 0, 0, 75, 0, 0, 0, 0],
  },
  'ball-sort': {
    title: 'Crystal Glass Harp',
    vibe: 'Spa Conservatory Harp',
    bpm: 92,
    instrument: 'harp',
    cutoff: 3300,
    gain: 0.155,
    swing: 0.04,
    drums: 'k...h...c...h...k...h...c...h.o.',
    melody: [
      74, 0, 78, 0, 81, 0, 85, 0, 83, 0, 79, 0, 78, 0, 74, 0,
      76, 0, 79, 0, 83, 0, 86, 0, 85, 0, 81, 78, 74, 0, 0, 0,
    ],
    melodyB: [
      86, 0, 85, 0, 81, 0, 78, 0, 83, 0, 86, 0, 88, 0, 85, 0,
      81, 0, 83, 0, 86, 0, 90, 0, 88, 0, 85, 81, 78, 0, 74, 0,
    ],
    bass: [
      50, 0, 0, 0, 57, 0, 0, 0, 55, 0, 0, 0, 54, 0, 0, 0,
      52, 0, 0, 0, 59, 0, 0, 0, 57, 0, 52, 0, 50, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [62, 66, 69, 73] },
      { step: 8, notes: [59, 62, 66, 69] },
      { step: 16, notes: [55, 59, 62, 66] },
      { step: 24, notes: [57, 61, 64, 67] },
    ],
  },
  'triple-tile': {
    title: 'Atelier Music Box',
    vibe: 'Royal Celesta Waltz',
    bpm: 96,
    instrument: 'celesta',
    cutoff: 3500,
    gain: 0.145,
    swing: 0.05,
    drums: 'k..h..h.c..h..h.k..h..h.c..h..o.',
    melody: [
      73, 76, 80, 0, 85, 0, 80, 76, 74, 78, 81, 0, 83, 0, 76, 0,
      73, 76, 81, 0, 80, 0, 76, 73, 71, 73, 76, 0, 69, 0, 0, 0,
    ],
    melodyB: [
      85, 0, 83, 80, 76, 0, 80, 85, 86, 0, 85, 81, 78, 0, 81, 83,
      85, 0, 88, 85, 81, 0, 76, 80, 83, 80, 76, 73, 73, 0, 0, 0,
    ],
    bass: [
      45, 0, 0, 52, 49, 0, 0, 52, 47, 0, 0, 54, 52, 0, 0, 45,
      45, 0, 0, 52, 50, 0, 0, 54, 47, 0, 52, 0, 45, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [57, 61, 64, 68] },
      { step: 8, notes: [59, 62, 66, 69] },
      { step: 16, notes: [61, 64, 68, 71] },
      { step: 24, notes: [59, 64, 68, 71] },
    ],
    arp: [88, 0, 85, 0, 80, 0, 85, 0, 86, 0, 83, 0, 81, 0, 76, 0, 85, 0, 81, 0, 80, 0, 76, 0, 83, 0, 80, 0, 76, 0, 0, 0],
  },
  'sky-jump': {
    title: 'Cloud Nine Celesta',
    vibe: 'Weightless Sky Harp',
    bpm: 114,
    instrument: 'harp',
    cutoff: 3400,
    gain: 0.15,
    swing: 0.06,
    drums: 'k.h.c.h.k.h.c.hok.h.c.h.k.h.c.ho',
    melody: [
      79, 83, 86, 90, 86, 83, 79, 0, 76, 79, 83, 86, 83, 81, 78, 0,
      79, 83, 86, 91, 88, 86, 83, 0, 81, 79, 78, 74, 79, 0, 0, 0,
    ],
    melodyB: [
      91, 0, 90, 86, 83, 86, 90, 0, 88, 0, 86, 83, 79, 83, 86, 0,
      84, 88, 91, 95, 91, 88, 84, 0, 86, 83, 81, 78, 79, 0, 86, 0,
    ],
    bass: [
      43, 0, 50, 0, 47, 0, 54, 0, 48, 0, 55, 0, 50, 0, 57, 0,
      43, 0, 50, 0, 48, 0, 55, 0, 50, 0, 57, 0, 43, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [55, 59, 62, 66] },
      { step: 8, notes: [52, 55, 59, 62] },
      { step: 16, notes: [48, 52, 55, 59] },
      { step: 24, notes: [50, 54, 57, 60] },
    ],
  },
  'mini-racer': {
    title: 'Monaco Midnight',
    vibe: 'Turbo Grand Tourer',
    bpm: 130,
    instrument: 'synthbell',
    cutoff: 2950,
    gain: 0.135,
    swing: 0.02,
    drums: 'k.h.c.h.k.h.c.hok.h.c.h.k.khc.ho',
    melody: [
      71, 0, 74, 78, 83, 0, 81, 78, 76, 0, 79, 83, 81, 78, 74, 71,
      74, 0, 78, 83, 85, 0, 83, 81, 79, 0, 81, 83, 86, 83, 78, 0,
    ],
    melodyB: [
      83, 83, 0, 86, 88, 0, 86, 83, 81, 0, 83, 86, 88, 86, 83, 81,
      79, 83, 86, 88, 90, 0, 88, 86, 83, 81, 79, 81, 83, 0, 78, 0,
    ],
    bass: [
      40, 0, 40, 47, 43, 0, 43, 50, 45, 0, 45, 52, 47, 0, 45, 43,
      40, 0, 40, 47, 47, 0, 47, 54, 48, 0, 48, 55, 47, 0, 43, 47,
    ],
    chords: [
      { step: 0, notes: [52, 55, 59, 62] },
      { step: 8, notes: [57, 60, 64, 67] },
      { step: 16, notes: [55, 59, 62, 66] },
      { step: 24, notes: [59, 62, 66, 69] },
    ],
    arp: [76, 0, 79, 0, 83, 0, 79, 0, 81, 0, 83, 0, 86, 0, 83, 0, 79, 0, 83, 0, 86, 0, 90, 0, 86, 0, 83, 0, 78, 0, 0, 0],
  },
  'pinball-party': {
    title: 'Golden Casino Swing',
    vibe: 'Champagne Jazz Piano',
    bpm: 126,
    instrument: 'grandpiano',
    cutoff: 3200,
    gain: 0.155,
    swing: 0.16,
    drums: 'k.h.c.h.k.h.c.hok.h.c.h.k.khc.ho',
    melody: [
      72, 76, 79, 82, 84, 0, 82, 79, 77, 81, 84, 86, 84, 81, 76, 0,
      79, 82, 84, 86, 84, 81, 77, 0, 74, 77, 79, 81, 79, 76, 72, 0,
    ],
    melodyB: [
      84, 86, 88, 0, 86, 84, 82, 79, 81, 84, 86, 89, 86, 84, 81, 0,
      82, 84, 86, 88, 86, 82, 79, 0, 77, 79, 81, 83, 84, 0, 79, 0,
    ],
    bass: [
      48, 0, 52, 55, 58, 0, 55, 52, 53, 0, 57, 60, 55, 0, 50, 55,
      48, 0, 55, 58, 53, 0, 57, 53, 55, 0, 50, 55, 48, 0, 55, 0,
    ],
    chords: [
      { step: 0, notes: [60, 64, 67, 70] },
      { step: 8, notes: [53, 57, 60, 64] },
      { step: 16, notes: [50, 53, 57, 60] },
      { step: 24, notes: [55, 59, 62, 65] },
    ],
  },
  'rhythm-tiles': {
    title: 'Lumiere Grand Piano',
    vibe: 'Cinematic Concert Grand',
    bpm: 120,
    instrument: 'grandpiano',
    cutoff: 3600,
    gain: 0.16,
    swing: 0.04,
    drums: 'k.h.c.h.k.h.c.hok.h.c.h.k.h.c.ho',
    melody: [
      68, 72, 75, 80, 79, 75, 72, 75, 70, 73, 77, 82, 80, 77, 75, 72,
      75, 80, 84, 82, 80, 77, 75, 72, 73, 77, 80, 82, 80, 75, 72, 0,
    ],
    melodyB: [
      80, 84, 87, 89, 87, 84, 80, 75, 82, 85, 89, 87, 85, 82, 80, 77,
      84, 87, 92, 89, 87, 84, 80, 75, 77, 80, 84, 87, 84, 80, 75, 0,
    ],
    bass: [
      44, 0, 51, 0, 46, 0, 53, 0, 48, 0, 55, 0, 49, 0, 46, 0,
      44, 0, 51, 0, 48, 0, 55, 0, 49, 0, 56, 0, 51, 0, 44, 0,
    ],
    chords: [
      { step: 0, notes: [56, 60, 63, 67] },
      { step: 8, notes: [58, 61, 65, 68] },
      { step: 16, notes: [60, 63, 67, 70] },
      { step: 24, notes: [61, 65, 68, 72] },
    ],
    arp: [80, 0, 84, 0, 87, 0, 84, 0, 82, 0, 85, 0, 87, 0, 84, 0, 80, 0, 84, 0, 89, 0, 87, 0, 85, 0, 82, 0, 80, 0, 0, 0],
  },
  'tower-stack': {
    title: 'Penthouse Velvet',
    vibe: 'Deep Lounge Ambient',
    bpm: 108,
    instrument: 'rhodes',
    cutoff: 2500,
    gain: 0.155,
    swing: 0.08,
    drums: 'k..h.c..k..h.c.ok..h.c..k.kh.c.o',
    melody: [
      73, 0, 78, 0, 81, 80, 76, 0, 73, 0, 76, 0, 80, 78, 73, 0,
      74, 0, 78, 0, 83, 81, 78, 0, 76, 0, 80, 76, 73, 0, 0, 0,
    ],
    melodyB: [
      81, 0, 85, 0, 83, 81, 78, 0, 80, 0, 83, 0, 85, 81, 78, 0,
      83, 0, 86, 0, 85, 83, 81, 0, 80, 81, 83, 80, 78, 0, 73, 0,
    ],
    bass: [
      42, 0, 0, 49, 45, 0, 0, 52, 47, 0, 0, 54, 49, 0, 45, 0,
      42, 0, 0, 49, 50, 0, 0, 54, 49, 0, 52, 0, 42, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [54, 57, 61, 64] },
      { step: 8, notes: [57, 61, 64, 68] },
      { step: 16, notes: [59, 62, 66, 69] },
      { step: 24, notes: [56, 61, 64, 68] },
    ],
  },
  'balloon-pop': {
    title: 'Gala Confetti Waltz',
    vibe: 'Royal Celebration Pop',
    bpm: 124,
    instrument: 'celesta',
    cutoff: 3450,
    gain: 0.145,
    swing: 0.06,
    drums: 'k.h.c.h.k.h.c.hok.k.c.h.k.h.c.ho',
    melody: [
      77, 81, 84, 88, 86, 84, 81, 0, 79, 82, 86, 89, 86, 84, 81, 0,
      81, 84, 89, 93, 89, 86, 84, 0, 82, 81, 79, 76, 77, 0, 0, 0,
    ],
    melodyB: [
      89, 88, 86, 84, 86, 89, 93, 0, 91, 89, 86, 82, 84, 86, 89, 0,
      93, 0, 91, 89, 88, 86, 84, 81, 82, 84, 86, 88, 89, 0, 84, 0,
    ],
    bass: [
      41, 0, 48, 0, 45, 0, 52, 0, 46, 0, 53, 0, 48, 0, 55, 0,
      41, 0, 48, 0, 50, 0, 57, 0, 46, 0, 48, 0, 41, 0, 0, 0,
    ],
    chords: [
      { step: 0, notes: [53, 57, 60, 64] },
      { step: 8, notes: [50, 53, 57, 60] },
      { step: 16, notes: [58, 62, 65, 69] },
      { step: 24, notes: [55, 58, 62, 67] },
    ],
    arp: [89, 0, 0, 93, 0, 0, 88, 0, 86, 0, 0, 91, 0, 0, 89, 0, 89, 0, 0, 93, 0, 0, 89, 0, 86, 0, 84, 0, 89, 0, 0, 0],
  },
};

export function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Generate a velvety stereo concert-hall impulse response buffer. */
export function createHallImpulse(ctx: AudioContext, seconds = 2.4, decay = 2.8): AudioBuffer {
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(rate * seconds));
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      const n = Math.random() * 2 - 1;
      lp = lp * 0.72 + n * 0.28;
      channelData[i] = lp * env;
    }
  }
  return impulse;
}

class GameTunePlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private delaySend: DelayNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private timer: number | null = null;
  private nextNoteTime = 0;
  private step = 0;
  private loopCount = 0;
  private currentId: string | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 3.5;
        comp.attack.value = 0.01;
        comp.release.value = 0.18;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        comp.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        const convolver = this.ctx.createConvolver();
        convolver.buffer = createHallImpulse(this.ctx, 2.2, 3.0);
        const revOut = this.ctx.createGain();
        revOut.gain.value = 0.34;
        this.reverbSend = this.ctx.createGain();
        this.reverbSend.gain.value = 0.56;
        this.reverbSend.connect(convolver);
        convolver.connect(revOut);
        revOut.connect(comp);

        this.delaySend = this.ctx.createDelay(0.6);
        this.delaySend.delayTime.value = 0.27;
        const fb = this.ctx.createGain();
        fb.gain.value = 0.24;
        const dFilt = this.ctx.createBiquadFilter();
        dFilt.type = 'lowpass';
        dFilt.frequency.value = 2500;
        const dWet = this.ctx.createGain();
        dWet.gain.value = 0.17;
        this.delaySend.connect(dFilt);
        dFilt.connect(fb);
        fb.connect(this.delaySend);
        dFilt.connect(dWet);
        dWet.connect(comp);

        const len = Math.floor(this.ctx.sampleRate * 0.45);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createPanNode(pan: number): AudioNode | null {
    if (!this.ctx) return null;
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
      return panner;
    }
    return null;
  }

  private connectOutput(node: AudioNode, pan = 0, sendReverb = true, sendDelay = false) {
    if (!this.masterGain) return;
    const panner = this.createPanNode(pan);
    const source = panner ?? node;
    if (panner) node.connect(panner);
    source.connect(this.masterGain);
    if (sendReverb && this.reverbSend) source.connect(this.reverbSend);
    if (sendDelay && this.delaySend) source.connect(this.delaySend);
  }

  private playVelvetKick(time: number, vol = 0.22) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.12);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.2);
  }

  private playBrushedClap(time: number, vol = 0.055) {
    if (!this.ctx || !this.masterGain || !this.noiseBuf || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 1750;
    filt.Q.value = 1.1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
    src.connect(filt);
    filt.connect(g);
    this.connectOutput(g, 0.12, true, false);
    src.start(time);
    src.stop(time + 0.13);
  }

  private playSilkHat(time: number, open: boolean, vol = 0.022, pan = -0.2) {
    if (!this.ctx || !this.masterGain || !this.noiseBuf || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = open ? 6800 : 7600;
    const g = this.ctx.createGain();
    const dur = open ? 0.18 : 0.04;
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    src.connect(filt);
    filt.connect(g);
    this.connectOutput(g, pan, open, false);
    src.start(time);
    src.stop(time + dur + 0.02);
  }

  private playLoopCrash(time: number, vol = 0.032) {
    if (!this.ctx || !this.masterGain || !this.noiseBuf || this.muted) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(9200, time);
    filt.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.42);
    src.connect(filt);
    filt.connect(g);
    this.connectOutput(g, 0.25, true, false);
    src.start(time);
    src.stop(time + 0.45);
  }

  private playVoice(
    time: number,
    midi: number,
    instrument: LeadInstrument,
    vol: number,
    durSec: number,
    cutoff: number,
    pan = 0
  ) {
    if (!this.ctx || !this.masterGain || this.muted || midi <= 0) return;
    const freq = midiToHz(midi);
    const out = this.ctx.createGain();
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(Math.min(5800, cutoff * 1.45), time);
    filt.frequency.exponentialRampToValueAtTime(Math.max(420, cutoff * 0.52), time + durSec);

    if (instrument === 'celesta') {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 2, time);
      g2.gain.setValueAtTime(0.28, time);
      g2.gain.exponentialRampToValueAtTime(0.001, time + Math.min(0.18, durSec * 0.55));
      osc1.connect(filt);
      osc2.connect(g2);
      g2.connect(filt);
      out.gain.setValueAtTime(0.0001, time);
      out.gain.linearRampToValueAtTime(vol, time + 0.008);
      out.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 1.45);
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + durSec * 1.5 + 0.05);
      osc2.stop(time + durSec * 1.5 + 0.05);
    } else if (instrument === 'rhodes') {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const tine = this.ctx.createOscillator();
      const tineG = this.ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      tine.type = 'sine';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.frequency.setValueAtTime(freq * 1.0022, time);
      tine.frequency.setValueAtTime(freq * 3, time);
      tineG.gain.setValueAtTime(0.14, time);
      tineG.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      const o2g = this.ctx.createGain();
      o2g.gain.value = 0.25;
      osc1.connect(filt);
      osc2.connect(o2g);
      o2g.connect(filt);
      tine.connect(tineG);
      tineG.connect(filt);
      out.gain.setValueAtTime(0.0001, time);
      out.gain.linearRampToValueAtTime(vol, time + 0.012);
      out.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 1.65);
      osc1.start(time);
      osc2.start(time);
      tine.start(time);
      osc1.stop(time + durSec * 1.7 + 0.05);
      osc2.stop(time + durSec * 1.7 + 0.05);
      tine.stop(time + 0.14);
    } else if (instrument === 'harp') {
      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const hG = this.ctx.createGain();
      osc.type = 'triangle';
      harm.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      harm.frequency.setValueAtTime(freq * 2, time);
      hG.gain.setValueAtTime(0.22, time);
      hG.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
      osc.connect(filt);
      harm.connect(hG);
      hG.connect(filt);
      out.gain.setValueAtTime(0.0001, time);
      out.gain.linearRampToValueAtTime(vol, time + 0.006);
      out.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 1.9);
      osc.start(time);
      harm.start(time);
      osc.stop(time + durSec * 1.95 + 0.05);
      harm.stop(time + 0.25);
    } else if (instrument === 'marimba') {
      // Warm woody rosewood marimba: fast rounded sine + tuned 4th-harmonic mallet pop
      const body = this.ctx.createOscillator();
      const mallet = this.ctx.createOscillator();
      const mG = this.ctx.createGain();
      body.type = 'sine';
      mallet.type = 'triangle';
      body.frequency.setValueAtTime(freq, time);
      mallet.frequency.setValueAtTime(freq * 4, time);
      mG.gain.setValueAtTime(0.32, time);
      mG.gain.exponentialRampToValueAtTime(0.001, time + 0.048);
      body.connect(filt);
      mallet.connect(mG);
      mG.connect(filt);
      out.gain.setValueAtTime(0.0001, time);
      out.gain.linearRampToValueAtTime(vol, time + 0.004);
      out.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(0.42, durSec * 1.25));
      body.start(time);
      mallet.start(time);
      body.stop(time + Math.min(0.48, durSec * 1.32));
      mallet.stop(time + 0.06);
    } else if (instrument === 'grandpiano') {
      // Expressive concert grand piano: detuned triple unison + gentle hammer click
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const o3 = this.ctx.createOscillator();
      const hammer = this.ctx.createOscillator();
      const hG = this.ctx.createGain();
      const g2 = this.ctx.createGain();
      const g3 = this.ctx.createGain();
      o1.type = 'triangle';
      o2.type = 'sine';
      o3.type = 'sawtooth';
      hammer.type = 'triangle';
      o1.frequency.setValueAtTime(freq, time);
      o2.frequency.setValueAtTime(freq * 1.0018, time);
      o3.frequency.setValueAtTime(freq * 0.9982, time);
      hammer.frequency.setValueAtTime(freq * 2, time);
      g2.gain.value = 0.45;
      g3.gain.value = 0.14;
      hG.gain.setValueAtTime(0.24, time);
      hG.gain.exponentialRampToValueAtTime(0.001, time + 0.055);
      o1.connect(filt);
      o2.connect(g2);
      g2.connect(filt);
      o3.connect(g3);
      g3.connect(filt);
      hammer.connect(hG);
      hG.connect(filt);
      out.gain.setValueAtTime(0.0001, time);
      out.gain.linearRampToValueAtTime(vol * 0.92, time + 0.005);
      out.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 1.85);
      o1.start(time);
      o2.start(time);
      o3.start(time);
      hammer.start(time);
      o1.stop(time + durSec * 1.9 + 0.06);
      o2.stop(time + durSec * 1.9 + 0.06);
      o3.stop(time + durSec * 1.9 + 0.06);
      hammer.stop(time + 0.08);
    } else if (instrument === 'plucky') {
      // Snappy luxury boutique synth pluck (saw + triangle chorus through resonant filter drop)
      const o1 = this.ctx.createOscillator();
      const o2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      o1.type = 'sawtooth';
      o2.type = 'triangle';
      o1.frequency.setValueAtTime(freq * 0.997, time);
      o2.frequency.setValueAtTime(freq * 1.003, time);
      g2.gain.value = 0.65;
      filt.Q.value = 2.4;
      filt.frequency.setValueAtTime(Math.min(6200, cutoff * 1.9), time);
      filt.frequency.exponentialRampToValueAtTime(Math.max(360, cutoff * 0.34), time + durSec * 0.65);
      o1.connect(filt);
      o2.connect(g2);
      g2.connect(filt);
      out.gain.setValueAtTime(0.0001, time);
      out.gain.linearRampToValueAtTime(vol * 0.56, time + 0.004);
      out.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 1.1);
      o1.start(time);
      o2.start(time);
      o1.stop(time + durSec * 1.18 + 0.04);
      o2.stop(time + durSec * 1.18 + 0.04);
    } else {
      // Silky luxury synth-bell (detuned stereo pair)
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(freq * 0.998, time);
      osc2.frequency.setValueAtTime(freq * 1.0025, time);
      osc1.connect(filt);
      osc2.connect(filt);
      out.gain.setValueAtTime(0.0001, time);
      out.gain.linearRampToValueAtTime(vol * 0.85, time + 0.01);
      out.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 1.4);
      osc1.start(time);
      osc2.start(time);
      osc1.stop(time + durSec * 1.45 + 0.05);
      osc2.stop(time + durSec * 1.45 + 0.05);
    }

    filt.connect(out);
    this.connectOutput(out, pan, true, true);
  }

  private playWarmBass(time: number, midi: number, vol: number, durSec: number) {
    if (!this.ctx || !this.masterGain || this.muted || midi <= 0) return;
    const freq = midiToHz(midi);
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    sub.frequency.setValueAtTime(freq * 0.5, time);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(480, time);
    const subG = this.ctx.createGain();
    subG.gain.value = 0.45;
    osc.connect(filt);
    sub.connect(subG);
    subG.connect(filt);
    filt.connect(g);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, time + durSec * 1.25);
    g.connect(this.masterGain);
    osc.start(time);
    sub.start(time);
    osc.stop(time + durSec * 1.3 + 0.04);
    sub.stop(time + durSec * 1.3 + 0.04);
  }

  private playSilkChordPad(time: number, notes: number[], durSec: number, vol = 0.022) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    notes.forEach((midi, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      const detune = (idx - 1.5) * 3.8;
      osc.frequency.setValueAtTime(midiToHz(midi), time);
      osc.detune.setValueAtTime(detune, time);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1180, time);
      const tStart = time + idx * 0.018;
      g.gain.setValueAtTime(0.0001, tStart);
      g.gain.linearRampToValueAtTime(vol, tStart + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, tStart + durSec);
      osc.connect(filt);
      filt.connect(g);
      const pan = (idx - (notes.length - 1) / 2) * 0.28;
      this.connectOutput(g, pan, true, false);
      osc.start(tStart);
      osc.stop(tStart + durSec + 0.08);
    });
  }

  setMuted(mute: boolean) {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0.0001 : 0.85, this.ctx.currentTime, 0.05);
    }
  }

  start(gameId: string, mute = false) {
    this.stop();
    const spec = GAME_TUNES[gameId];
    if (!spec) return;
    this.muted = mute;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setValueAtTime(mute ? 0.0001 : 0.85, ctx.currentTime);
    }
    this.currentId = gameId;
    this.step = 0;
    this.loopCount = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;

    const baseStepSec = (60 / spec.bpm) * 0.5;
    const swing = spec.swing ?? 0.05;

    const scheduleStep = (stepIdx: number, when: number) => {
      const i = stepIdx % 32;
      const isBSection = Math.floor(stepIdx / 32) % 2 === 1;
      const leadArr = isBSection ? spec.melodyB : spec.melody;
      const stepDur = baseStepSec * 0.96;

      // Subtle loop transition shimmer crash cymbal
      if (i === 0 && stepIdx > 0) {
        this.playLoopCrash(when, 0.032);
      }

      // Drums
      const d = spec.drums[i % spec.drums.length];
      if (d === 'k') this.playVelvetKick(when, 0.2);
      else if (d === 'c') this.playBrushedClap(when, 0.05);
      else if (d === 'h') this.playSilkHat(when, false, i % 4 === 2 ? 0.022 : 0.015, i % 2 === 0 ? -0.24 : 0.24);
      else if (d === 'o') this.playSilkHat(when, true, 0.026, 0.32);

      // Lead Melody with subtle stereo sway
      const m = leadArr[i] ?? 0;
      if (m > 0) {
        const vel = spec.gain * (i % 4 === 0 ? 1.0 : 0.86);
        const leadPan = Math.sin(stepIdx * 0.38) * 0.22;
        this.playVoice(when, m, spec.instrument, vel, stepDur * 1.18, spec.cutoff, leadPan);
      }

      // Warm Bass
      const b = spec.bass[i] ?? 0;
      if (b > 0) {
        this.playWarmBass(when, b, spec.gain * 0.7, stepDur * 1.35);
      }

      // Shimmer Counter-Arp panned opposite the lead
      const a = spec.arp?.[i] ?? 0;
      if (a > 0) {
        const arpPan = i % 4 < 2 ? -0.45 : 0.45;
        this.playVoice(when, a, 'celesta', spec.gain * 0.28, stepDur * 0.88, 3900, arpPan);
      }

      // Lush maj7/min9 Chords
      const chordHit = spec.chords.find((c) => c.step === i);
      if (chordHit) {
        this.playSilkChordPad(when, chordHit.notes, baseStepSec * 7.5, 0.025);
      }
    };

    const scheduler = () => {
      if (!this.ctx || this.currentId !== gameId) return;
      while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
        const swingOffset = this.step % 2 === 1 ? baseStepSec * swing : 0;
        scheduleStep(this.step, this.nextNoteTime + swingOffset);
        this.nextNoteTime += baseStepSec;
        this.step += 1;
        if (this.step % 32 === 0) this.loopCount += 1;
      }
    };

    scheduler();
    this.timer = window.setInterval(scheduler, 35);
  }

  stop() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.03);
      } catch {
        // Ignore if context already closed
      }
    }
    this.currentId = null;
  }
}

export const gameTunePlayer = new GameTunePlayer();
