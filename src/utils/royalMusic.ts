/**
 * Built-in Luxury Royal Ambient Suite Player for the Candy Kingdom header.
 * Plays 3 lush, slow, expensive-feeling Parisian patisserie & gala soundscapes
 * using a procedural stereo concert-hall convolution reverb — zero external stream
 * failures, zero autoplay surprises (starts only when user presses Play).
 */

import { createHallImpulse, midiToHz } from './gameTunes';

export type RoyalSuiteId = 'patisserie' | 'champagne' | 'velvet';

export interface RoyalSuiteMeta {
  id: RoyalSuiteId;
  title: string;
  subtitle: string;
  bpm: number;
  chords: Array<{ notes: number[]; bass: number; melody: number[] }>;
}

export const ROYAL_SUITES: RoyalSuiteMeta[] = [
  {
    id: 'patisserie',
    title: 'Palais de Sucre',
    subtitle: 'Parisian Grand Waltz · Celesta & Harp',
    bpm: 84,
    chords: [
      { notes: [60, 64, 67, 71, 74], bass: 41, melody: [81, 84, 88, 84, 79, 81] }, // Fmaj9
      { notes: [57, 60, 64, 67, 72], bass: 45, melody: [84, 81, 79, 76, 79, 81] }, // Am9
      { notes: [58, 62, 65, 69, 72], bass: 46, melody: [86, 84, 81, 77, 81, 84] }, // Bbmaj9
      { notes: [55, 60, 62, 67, 71], bass: 48, melody: [84, 81, 79, 74, 79, 76] }, // C9add
    ],
  },
  {
    id: 'champagne',
    title: 'Starlight Nocturne',
    subtitle: 'Midnight Grand Piano · Concert Hall',
    bpm: 72,
    chords: [
      { notes: [55, 58, 62, 65, 70], bass: 39, melody: [82, 79, 75, 79, 82, 86] }, // Ebmaj9
      { notes: [51, 55, 58, 62, 67], bass: 36, melody: [84, 82, 79, 75, 77, 79] }, // Cm9
      { notes: [56, 60, 63, 67, 72], bass: 44, melody: [87, 84, 82, 79, 80, 79] }, // Abmaj9
      { notes: [53, 56, 60, 62, 65], bass: 46, melody: [82, 79, 77, 74, 75, 77] }, // Bb9sus
    ],
  },
  {
    id: 'velvet',
    title: 'Champagne Gala Lounge',
    subtitle: 'Warm Silk Rhodes · Rose Gold Haze',
    bpm: 80,
    chords: [
      { notes: [54, 57, 62, 66, 69], bass: 38, melody: [78, 81, 85, 81, 78, 76] }, // Dmaj9
      { notes: [59, 62, 66, 69, 73], bass: 47, melody: [83, 81, 78, 74, 78, 81] }, // Bm9
      { notes: [55, 59, 62, 66, 71], bass: 43, melody: [86, 83, 79, 74, 79, 83] }, // Gmaj9
      { notes: [57, 61, 64, 67, 71], bass: 45, melody: [85, 81, 79, 76, 78, 81] }, // A9
    ],
  },
];

class RoyalMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private timer: number | null = null;
  private nextBarTime = 0;
  private barIdx = 0;
  private suiteId: RoyalSuiteId = 'patisserie';
  private playing = false;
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
        comp.threshold.value = -16;
        comp.knee.value = 20;
        comp.ratio.value = 3;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.72;
        comp.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        const conv = this.ctx.createConvolver();
        conv.buffer = createHallImpulse(this.ctx, 3.1, 2.5);
        const wet = this.ctx.createGain();
        wet.gain.value = 0.52;
        this.reverbBus = this.ctx.createGain();
        this.reverbBus.gain.value = 0.65;
        this.reverbBus.connect(conv);
        conv.connect(wet);
        wet.connect(comp);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playPianoNote(time: number, midi: number, dur: number, vol: number, shimmer = false) {
    if (!this.ctx || !this.masterGain || !this.reverbBus || this.muted) return;
    const freq = midiToHz(midi);
    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const hGain = this.ctx.createGain();
    const filt = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = shimmer ? 'sine' : 'triangle';
    harm.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    harm.frequency.setValueAtTime(freq * (shimmer ? 2.0 : 2.002), time);

    hGain.gain.setValueAtTime(shimmer ? 0.25 : 0.14, time);
    hGain.gain.exponentialRampToValueAtTime(0.001, time + Math.min(0.65, dur * 0.45));

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(shimmer ? 3800 : 1950, time);
    filt.frequency.exponentialRampToValueAtTime(shimmer ? 1600 : 580, time + dur);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + (shimmer ? 0.015 : 0.025));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filt);
    harm.connect(hGain);
    hGain.connect(filt);
    filt.connect(gain);
    gain.connect(this.masterGain);
    gain.connect(this.reverbBus);

    osc.start(time);
    harm.start(time);
    osc.stop(time + dur + 0.08);
    harm.stop(time + dur + 0.08);
  }

  private playPadBass(time: number, midi: number, dur: number, vol: number) {
    if (!this.ctx || !this.masterGain || !this.reverbBus || this.muted) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToHz(midi), time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    g.connect(this.reverbBus);
    osc.start(time);
    osc.stop(time + dur + 0.08);
  }

  private scheduleBar(barTime: number, suite: RoyalSuiteMeta) {
    const chord = suite.chords[this.barIdx % suite.chords.length];
    const beatSec = 60 / suite.bpm;
    const barSec = beatSec * 6; // Luxurious 6/8 waltz sway

    // Deep velvet bass cushion
    this.playPadBass(barTime, chord.bass, barSec * 1.05, 0.14);

    // Rolled harp/piano chord arpeggio across bar
    chord.notes.forEach((n, idx) => {
      this.playPianoNote(barTime + idx * 0.095, n, barSec * 0.92, 0.048, false);
    });

    // Delicate celesta/bell upper melody line
    chord.melody.forEach((m, idx) => {
      if (m <= 0) return;
      const t = barTime + idx * beatSec + (idx % 2 === 1 ? 0.04 : 0);
      const isSpark = idx === 0 || idx === 3;
      this.playPianoNote(t, m, beatSec * (isSpark ? 2.2 : 1.55), isSpark ? 0.068 : 0.046, true);
    });

    this.barIdx += 1;
    return barSec;
  }

  start(suiteId: RoyalSuiteId, mute = false) {
    this.stop();
    this.suiteId = suiteId;
    this.muted = mute;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(mute ? 0.0001 : 0.72, ctx.currentTime);
    }
    this.playing = true;
    this.barIdx = 0;
    this.nextBarTime = ctx.currentTime + 0.05;

    const tick = () => {
      if (!this.ctx || !this.playing) return;
      const suite = ROYAL_SUITES.find((s) => s.id === this.suiteId) ?? ROYAL_SUITES[0];
      while (this.nextBarTime < this.ctx.currentTime + 0.5) {
        const dur = this.scheduleBar(this.nextBarTime, suite);
        this.nextBarTime += dur;
      }
    };

    tick();
    this.timer = window.setInterval(tick, 180);
  }

  setSuite(suiteId: RoyalSuiteId) {
    this.suiteId = suiteId;
    if (this.playing) {
      this.start(suiteId, this.muted);
    }
  }

  setMuted(mute: boolean) {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0.0001 : 0.72, this.ctx.currentTime, 0.06);
    }
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const royalMusic = new RoyalMusicPlayer();
