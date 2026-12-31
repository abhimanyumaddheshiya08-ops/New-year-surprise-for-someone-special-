// Hybrid audio engine: REAL public-domain recorded fireworks/rocket MP3s (from Wikimedia Commons File:Fireworks.ogg)
// plus lightweight procedural Web Audio SFX for arcade games & UI feedback.
// Strictly unlocks audio only after explicit user interaction (no autoplay surprises).

const REAL_AUDIO_PATHS = {
  boomBig1: '/src/assets/audio/firework_big_1.mp3',
  boomBig2: '/src/assets/audio/firework_big_2.mp3',
  boomMed1: '/src/assets/audio/firework_boom_1.mp3',
  boomMed2: '/src/assets/audio/firework_boom_2.mp3',
  crackle: '/src/assets/audio/firework_crackle.mp3',
  rocket1: '/src/assets/audio/rocket_launch_1.mp3',
  rocket2: '/src/assets/audio/rocket_launch_2.mp3',
} as const;

type RealAudioKey = keyof typeof REAL_AUDIO_PATHS;

let audioCtx: AudioContext | null = null;
let sfxMutedState = false;
let sfxVolume = 0.95;
let masterCompressor: DynamicsCompressorNode | null = null;
let masterGainNode: GainNode | null = null;
let audioBuffers: Partial<Record<RealAudioKey, AudioBuffer>> = {};
let loadingPromise: Promise<void> | null = null;
let realAudioLoadedCount = 0;
let realAudioFailed = false;
let scheduledTimers: number[] = [];

export type AudioLoadStatus = 'idle' | 'loading' | 'ready' | 'fallback';

export function getAudioLoadStatus(): AudioLoadStatus {
  if (realAudioLoadedCount >= 3) return 'ready';
  if (loadingPromise) return 'loading';
  if (realAudioFailed) return 'fallback';
  return 'idle';
}

export function setSfxMuted(muted: boolean): void {
  sfxMutedState = muted;
  if (masterGainNode && audioCtx) {
    try {
      masterGainNode.gain.setTargetAtTime(muted ? 0 : sfxVolume, audioCtx.currentTime, 0.02);
    } catch {
      // Ignore Web Audio ramp edge cases
    }
  }
}

export function isSfxMuted(): boolean {
  return sfxMutedState;
}

export function setSfxVolume(vol: number): void {
  sfxVolume = Math.max(0.05, Math.min(1, vol));
  if (masterGainNode && audioCtx && !sfxMutedState) {
    try {
      masterGainNode.gain.setTargetAtTime(sfxVolume, audioCtx.currentTime, 0.025);
    } catch {
      // Ignore
    }
  }
}

export function getSfxVolume(): number {
  return sfxVolume;
}

function getContext(allowWhenMuted = false): AudioContext | null {
  if ((!allowWhenMuted && sfxMutedState) || typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getMasterBus(ctx: AudioContext): AudioNode {
  if (masterCompressor && masterCompressor.context === ctx) {
    return masterCompressor;
  }
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-8, ctx.currentTime);
  compressor.knee.setValueAtTime(10, ctx.currentTime);
  compressor.ratio.setValueAtTime(9, ctx.currentTime);
  compressor.attack.setValueAtTime(0.002, ctx.currentTime);
  compressor.release.setValueAtTime(0.14, ctx.currentTime);

  const makeup = ctx.createGain();
  makeup.gain.setValueAtTime(1.45, ctx.currentTime);

  const out = ctx.createGain();
  out.gain.setValueAtTime(sfxMutedState ? 0 : sfxVolume, ctx.currentTime);

  compressor.connect(makeup);
  makeup.connect(out);
  out.connect(ctx.destination);

  masterCompressor = compressor;
  masterGainNode = out;
  return compressor;
}

function connectPanned(ctx: AudioContext, node: AudioNode, pan = 0): void {
  const dest = getMasterBus(ctx);
  if (typeof ctx.createStereoPanner === 'function' && Math.abs(pan) > 0.02) {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, pan)), ctx.currentTime);
    node.connect(panner);
    panner.connect(dest);
  } else {
    node.connect(dest);
  }
}

/** Preloads real public-domain fireworks recordings after user interaction. */
export function preloadFireworksAudio(): Promise<void> {
  if (loadingPromise) return loadingPromise;
  const ctx = getContext(true);
  if (!ctx) return Promise.resolve();

  loadingPromise = (async () => {
    const entries = Object.entries(REAL_AUDIO_PATHS) as Array<[RealAudioKey, string]>;
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const buf = await ctx.decodeAudioData(arr);
          audioBuffers[key] = buf;
          realAudioLoadedCount += 1;
        } catch {
          // Leave unloaded; fallback handles gracefully
        }
      })
    );
    if (realAudioLoadedCount === 0) {
      realAudioFailed = true;
    }
  })();

  return loadingPromise;
}

export function unlockAudio(): void {
  const ctx = getContext(true);
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
    // Start decoding real fireworks MP3s right after first user gesture
    void preloadFireworksAudio();
  } catch {
    // Ignore unlock errors
  }
}

function playBuffer(key: RealAudioKey, gainLevel: number, pan = 0, playbackRate = 1): boolean {
  const ctx = getContext();
  if (!ctx) return false;
  const buf = audioBuffers[key];
  if (!buf) return false;
  try {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(playbackRate, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
    src.connect(gain);
    connectPanned(ctx, gain, pan);
    src.start(0);
    return true;
  } catch {
    return false;
  }
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainValue = 0.06,
  delay = 0,
  endFrequency?: number,
  pan = 0
): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(24, frequency), start);
    if (endFrequency) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFrequency), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainValue, start + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    connectPanned(ctx, gain, pan);
    osc.start(start);
    osc.stop(start + duration + 0.04);
  } catch {
    // Ignore audio edge cases
  }
}

function noiseBurstFallback(duration: number, freqStart: number, freqEnd: number, gainPeak: number, pan = 0): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freqStart, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), ctx.currentTime + duration);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    src.connect(filter);
    filter.connect(gain);
    connectPanned(ctx, gain, pan);
    src.start(0);
  } catch {
    // Ignore
  }
}

function addSubBoomLayer(big: boolean, pan = 0): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(big ? 115 : 130, t);
    osc.frequency.exponentialRampToValueAtTime(big ? 30 : 38, t + (big ? 0.42 : 0.28));
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(big ? 0.62 : 0.42, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + (big ? 0.48 : 0.32));
    osc.connect(gain);
    connectPanned(ctx, gain, pan);
    osc.start(t);
    osc.stop(t + 0.52);
  } catch {
    // Ignore
  }
}

function addTransientSnap(big: boolean, pan = 0): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const dur = big ? 0.14 : 0.09;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(big ? 1350 : 1750, ctx.currentTime);
    hp.Q.setValueAtTime(0.9, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(big ? 0.55 : 0.38, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(hp);
    hp.connect(gain);
    connectPanned(ctx, gain, pan);
    src.start(0);
  } catch {
    // Ignore
  }
}

function addRocketWhoosh(pan = 0): void {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const dur = 0.62;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, ctx.currentTime);
    bp.frequency.exponentialRampToValueAtTime(2900, ctx.currentTime + dur);
    bp.Q.setValueAtTime(2.4, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.02, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.32, ctx.currentTime + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(bp);
    bp.connect(gain);
    connectPanned(ctx, gain, pan);
    src.start(0);
  } catch {
    // Ignore
  }
}

export function rocketLaunch(pan = 0): void {
  const key: RealAudioKey = Math.random() < 0.5 ? 'rocket1' : 'rocket2';
  const rate = 0.92 + Math.random() * 0.2;
  const ok = playBuffer(key, 1.32, pan, rate);
  // Layer a crisp ascending sky-rocket whoosh/whistle
  addRocketWhoosh(pan);
  if (!ok) {
    noiseBurstFallback(0.65, 650, 2400, 0.34, pan);
  }
}

export function patakheBurst(big = false, pan = 0): void {
  const pool: RealAudioKey[] = big ? ['boomBig1', 'boomBig2'] : ['boomMed1', 'boomMed2'];
  const key = pool[Math.floor(Math.random() * pool.length)];
  const rate = 0.88 + Math.random() * 0.22;
  const ok = playBuffer(key, big ? 1.55 : 1.18, pan, rate);
  // Layer punchy chest-thump sub bass + crisp high-frequency snap
  addSubBoomLayer(big, pan);
  addTransientSnap(big, pan);
  if (!ok) {
    noiseBurstFallback(big ? 1.0 : 0.65, big ? 1200 : 1500, 85, big ? 0.58 : 0.42, pan);
  }
  // Subtle sky-echo reflection on big shells
  if (big) {
    const echoId = window.setTimeout(() => {
      playBuffer(key, 0.36, -pan * 0.55, rate * 0.92);
    }, 210);
    scheduledTimers.push(echoId);
  }
}

export function goldenCrackle(): void {
  const ok = playBuffer('crackle', 1.25, 0, 0.95 + Math.random() * 0.12);
  if (!ok) {
    noiseBurstFallback(1.3, 2800, 400, 0.26, 0);
  }
  // Add a few bright pinpoint crackle snaps across stereo field
  for (let i = 0; i < 4; i++) {
    const tid = window.setTimeout(() => {
      addTransientSnap(false, (Math.random() - 0.5) * 1.4);
    }, i * 110 + Math.random() * 60);
    scheduledTimers.push(tid);
  }
}

export function cancelScheduledFireworks(): void {
  scheduledTimers.forEach((id) => window.clearTimeout(id));
  scheduledTimers = [];
}

export function playFireworkSalvo(): void {
  cancelScheduledFireworks();
  const delays = [0, 320, 680, 1120];
  delays.forEach((ms, i) => {
    const id = window.setTimeout(() => {
      const pan = (i % 2 === 0 ? -1 : 1) * (0.25 + Math.random() * 0.45);
      patakheBurst(i === delays.length - 1 || i === 0, pan);
    }, ms);
    scheduledTimers.push(id);
  });
  const crackleId = window.setTimeout(() => goldenCrackle(), 850);
  scheduledTimers.push(crackleId);
}

export const sfx = {
  unlockAudio,
  preloadFireworksAudio,
  rocketLaunch,
  patakheBurst,
  goldenCrackle,
  playFireworkSalvo,
  cancelScheduledFireworks,
  click: () => {
    playTone(620, 0.045, 'sine', 0.032, 0, 740);
    playTone(1240, 0.04, 'triangle', 0.012, 0, 1480);
  },
  pageTurn: () => {
    playTone(340, 0.09, 'triangle', 0.028, 0, 260);
    noiseBurstFallback(0.06, 2200, 900, 0.025);
  },
  pop: (combo = 1) => {
    const pitch = Math.min(1180, 440 + combo * 62);
    playTone(pitch, 0.095, 'sine', 0.072, 0, pitch * 1.52);
    playTone(pitch * 1.5, 0.075, 'triangle', 0.028, 0.01, pitch * 2);
  },
  slice: () => {
    noiseBurstFallback(0.075, 4200, 980, 0.075);
    playTone(980, 0.08, 'sine', 0.045, 0, 420);
    playTone(1480, 0.055, 'triangle', 0.018, 0, 620);
  },
  bounce: () => {
    playTone(310, 0.085, 'sine', 0.058, 0, 520);
    playTone(620, 0.05, 'triangle', 0.018, 0, 740);
  },
  coin: () => {
    playTone(987.77, 0.09, 'sine', 0.055, 0);
    playTone(1318.51, 0.16, 'sine', 0.052, 0.055);
    playTone(1975.53, 0.18, 'triangle', 0.016, 0.06);
  },
  miss: () => {
    playTone(210, 0.17, 'triangle', 0.048, 0, 108);
    playTone(140, 0.22, 'sine', 0.04, 0.05, 82);
  },
  bump: () => playTone(168, 0.085, 'triangle', 0.052, 0, 98),
  chime: () => {
    playTone(587.33, 0.26, 'sine', 0.048, 0);
    playTone(880, 0.34, 'sine', 0.044, 0.065);
    playTone(1174.66, 0.38, 'triangle', 0.018, 0.12);
  },
  sparkle: () => {
    playTone(880, 0.18, 'sine', 0.04, 0);
    playTone(1174.66, 0.22, 'sine', 0.038, 0.055);
    playTone(1567.98, 0.28, 'triangle', 0.025, 0.105);
  },
  giftOpen: () => {
    playTone(523.25, 0.18, 'sine', 0.052, 0);
    playTone(659.25, 0.18, 'sine', 0.052, 0.075);
    playTone(783.99, 0.24, 'sine', 0.056, 0.15);
    playTone(1046.5, 0.45, 'triangle', 0.042, 0.225);
  },
  victory: () => {
    playTone(523.25, 0.2, 'sine', 0.06, 0);
    playTone(659.25, 0.2, 'sine', 0.06, 0.085);
    playTone(783.99, 0.24, 'sine', 0.062, 0.17);
    playTone(1046.5, 0.48, 'sine', 0.068, 0.26);
    playTone(1318.51, 0.52, 'triangle', 0.028, 0.28);
  },
  note: (idx = 0) => {
    // Lush Fmaj9 pentatonic celesta scale so Rhythm Tiles always sounds gorgeous
    const scale = [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const f = scale[Math.abs(idx) % scale.length];
    playTone(f, 0.28, 'sine', 0.066, 0);
    playTone(f * 2, 0.16, 'triangle', 0.022, 0.004);
  },
  countdownTick: (final = false) => {
    playTone(final ? 1046.5 : 659.25, final ? 0.36 : 0.12, 'sine', final ? 0.08 : 0.05, 0, final ? 1318.5 : 587.33);
  },
  cardFlip: () => playTone(420, 0.06, 'triangle', 0.032, 0, 580),
  ribbonSnap: () => {
    noiseBurstFallback(0.11, 2600, 700, 0.085);
    playTone(587.33, 0.16, 'sine', 0.05, 0.02, 880);
  },
  boing: () => {
    playTone(200, 0.24, 'sine', 0.072, 0, 460);
    playTone(440, 0.18, 'triangle', 0.04, 0.08, 280);
  },
  drumroll: () => {
    for (let i = 0; i < 8; i++) {
      window.setTimeout(() => {
        noiseBurstFallback(0.045, 1800, 400, 0.052 + i * 0.008);
      }, i * 52);
    }
  },
  baDumTss: () => {
    playTone(128, 0.14, 'triangle', 0.12, 0, 62);
    playTone(98, 0.16, 'triangle', 0.12, 0.17, 50);
    window.setTimeout(() => noiseBurstFallback(0.45, 5800, 1200, 0.09), 320);
  },
  applause: () => {
    for (let i = 0; i < 10; i++) {
      window.setTimeout(() => {
        const pan = (Math.random() - 0.5) * 1.2;
        noiseBurstFallback(0.08 + Math.random() * 0.06, 2600 + Math.random() * 1400, 900, 0.042, pan);
      }, i * 65 + Math.random() * 25);
    }
  },
  uhOh: () => {
    playTone(392, 0.18, 'triangle', 0.055, 0, 360);
    playTone(293.66, 0.34, 'triangle', 0.055, 0.18, 220);
  },
};
