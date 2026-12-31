import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Download,
  Flower2,
  Heart,
  MailOpen,
  Palette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ASSETS, BOUQUET_MESSAGE } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface BouquetChapterProps {
  onNext: () => void;
}

interface BouquetArrangement {
  id: 'rose-quartz' | 'champagne-sunset' | 'blossom-classic';
  name: string;
  subtitle: string;
  image: string;
  notes: string;
  accent: string;
  mood: string;
  cardBg: string;
}

interface RibbonStyle {
  id: 'champagne' | 'strawberry' | 'ivory';
  label: string;
  swatch: string;
  ribbonGrad: string;
  halo: string;
  border: string;
}

interface BloomCharm {
  id: string;
  label: string;
  emoji: string;
  x: number;
  y: number;
  blessing: string;
  accent: string;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  alpha: number;
  decay: number;
  color: string;
  kind: 'petal' | 'spark';
}

const ARRANGEMENTS: BouquetArrangement[] = [
  {
    id: 'rose-quartz',
    name: 'Rose Quartz Silk',
    subtitle: 'Peonies, garden roses & rose-gold sugar crystals',
    image: ASSETS.bouquetRoyalRose,
    notes: 'Soft blush silk · Vanilla sugar · Fresh peony',
    accent: '#be4e77',
    mood: 'Calm & elegant',
    cardBg: 'linear-gradient(150deg, #fff6f9 0%, #f9e4ec 100%)',
  },
  {
    id: 'champagne-sunset',
    name: 'Champagne Sunset',
    subtitle: 'Strawberry roses, peach dahlias & gilded petals',
    image: ASSETS.bouquetChampagneGlow,
    notes: 'Rosewood wrap · Spun honey · Golden chamomile',
    accent: '#b45848',
    mood: 'Warm & bold',
    cardBg: 'linear-gradient(150deg, #fff5ef 0%, #f6dfd4 100%)',
  },
  {
    id: 'blossom-classic',
    name: 'Classic Blossom',
    subtitle: 'The original enchanted blossom edition',
    image: ASSETS.flowerBouquet,
    notes: 'Pearl ribbon · Spring mist · Sweet jasmine',
    accent: '#9c436f',
    mood: 'Timeless sweet',
    cardBg: 'linear-gradient(150deg, #fcf4f9 0%, #eddce9 100%)',
  },
];

const RIBBONS: RibbonStyle[] = [
  {
    id: 'champagne',
    label: 'Champagne Gold',
    swatch: '#d9a44b',
    ribbonGrad: 'linear-gradient(135deg, #f6dc9c 0%, #cf953e 52%, #a87124 100%)',
    halo: 'rgba(245, 203, 122, 0.55)',
    border: 'rgba(207, 149, 62, 0.58)',
  },
  {
    id: 'strawberry',
    label: 'Strawberry Rose',
    swatch: '#d45484',
    ribbonGrad: 'linear-gradient(135deg, #ffadc9 0%, #d45484 55%, #9e315d 100%)',
    halo: 'rgba(245, 130, 175, 0.5)',
    border: 'rgba(212, 84, 132, 0.52)',
  },
  {
    id: 'ivory',
    label: 'Pearl Ivory',
    swatch: '#e8ddd2',
    ribbonGrad: 'linear-gradient(135deg, #ffffff 0%, #efe4d7 55%, #cfc0af 100%)',
    halo: 'rgba(255, 245, 232, 0.72)',
    border: 'rgba(186, 166, 144, 0.58)',
  },
];

const BLOOM_CHARMS: BloomCharm[] = [
  {
    id: 'peony',
    label: 'Peony of Peace',
    emoji: '🌸',
    x: 24,
    y: 40,
    blessing: 'Bina wajah stress aur rush kam ho—2027 mein sukoon wali subah aur clear mind hamesha saath rahe.',
    accent: '#c44c7a',
  },
  {
    id: 'rose',
    label: 'Garden Rose',
    emoji: '🌹',
    x: 50,
    y: 33,
    blessing: 'Genuine respect aur achhe logon ka circle hamesha bana rahe—jahan mask pehenne ki zaroorat na pade.',
    accent: '#b83c5c',
  },
  {
    id: 'gold-sugar',
    label: 'Sugar Crystal',
    emoji: '✨',
    x: 73,
    y: 45,
    blessing: 'Chhote-chhote sweet surprises, sudden good news aur proud milestones poora saal line mein lage rahein!',
    accent: '#b57b24',
  },
  {
    id: 'chamomile',
    label: 'Sunshine Bud',
    emoji: '🌼',
    x: 33,
    y: 62,
    blessing: 'Har boring Tuesday bhi ek silly joke, tasty treat ya acchi playlist se bright ho jaaye.',
    accent: '#c48324',
  },
  {
    id: 'jasmine',
    label: 'Velvet Jasmine',
    emoji: '🤍',
    x: 67,
    y: 64,
    blessing: 'Apne wild ideas aur curiosity pe trust rakhna—2027 mein tumhari kahani aur bhi interesting honi chahiye.',
    accent: '#8c5496',
  },
];

const PETAL_COLORS = ['#f9bfd4', '#ffe0b2', '#fff0f5', '#f5cb7a', '#f7a6c4'];

export const BouquetChapter: React.FC<BouquetChapterProps> = ({ onNext }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstsRef = useRef<FloatingParticle[]>([]);

  const [arrangementIdx, setArrangementIdx] = useState(0);
  const [ribbonIdx, setRibbonIdx] = useState(0);
  const [unwrapped, setUnwrapped] = useState(false);
  const [bloomSeq, setBloomSeq] = useState(0);
  const [discoveredCharms, setDiscoveredCharms] = useState<string[]>([]);
  const [activeCharmId, setActiveCharmId] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadedOnce, setDownloadedOnce] = useState(false);
  const [customWish, setCustomWish] = useState('Happy New Year 2027, Parita — keep blooming!');

  const arrangement = ARRANGEMENTS[arrangementIdx];
  const ribbon = RIBBONS[ribbonIdx];
  const allBloomsRead = discoveredCharms.length === BLOOM_CHARMS.length;
  const activeCharm = useMemo(
    () => BLOOM_CHARMS.find((c) => c.id === activeCharmId) ?? null,
    [activeCharmId]
  );
  const nextUnreadCharm = useMemo(
    () => BLOOM_CHARMS.find((c) => !discoveredCharms.includes(c.id)) ?? null,
    [discoveredCharms]
  );
  const currentStep = !unwrapped ? 1 : !allBloomsRead ? 2 : 3;

  // Ambient rose-petal + gold-leaf particle canvas with tap/bloom bursts
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const ambient: FloatingParticle[] = Array.from({ length: reduceMotion ? 6 : 22 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 0.35 + Math.random() * 0.55,
      size: 6 + (i % 5) * 2.2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.025,
      alpha: 0.45 + Math.random() * 0.35,
      decay: 0,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
      kind: i % 4 === 0 ? 'spark' : 'petal',
    }));

    let rafId = 0;
    const drawPetal = (p: FloatingParticle) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.fillStyle = p.color;
      if (p.kind === 'spark') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.38, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of ambient) {
        if (!reduceMotion) {
          p.x += p.vx + Math.sin(p.y * 0.012) * 0.32;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.y > h + 24) {
            p.y = -20;
            p.x = Math.random() * w;
          }
          if (p.x < -24) p.x = w + 20;
          if (p.x > w + 24) p.x = -20;
        }
        drawPetal(p);
      }

      for (let i = burstsRef.current.length - 1; i >= 0; i--) {
        const b = burstsRef.current[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy = b.vy * 0.96 + 0.06;
        b.rot += b.vrot;
        b.alpha -= b.decay;
        if (b.alpha <= 0.02) {
          burstsRef.current.splice(i, 1);
          continue;
        }
        drawPetal(b);
      }

      if (!reduceMotion || burstsRef.current.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const spawnPetalShower = (x: number, y: number, count = 20) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 5.2;
      burstsRef.current.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 1.6,
        size: 5 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        alpha: 0.95,
        decay: 0.011 + Math.random() * 0.01,
        color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        kind: i % 3 === 0 ? 'spark' : 'petal',
      });
    }
    if (burstsRef.current.length > 260) {
      burstsRef.current.splice(0, burstsRef.current.length - 260);
    }
  };

  const handleStageTap = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button, input, textarea')) return;
    sfx.sparkle();
    spawnPetalShower(e.clientX, e.clientY, 16);
  };

  const handleUnwrap = (e?: React.MouseEvent<HTMLButtonElement>) => {
    sfx.ribbonSnap();
    sfx.giftOpen();
    setUnwrapped(true);
    setBloomSeq((s) => s + 1);
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnPetalShower(rect.left + rect.width / 2, rect.top + rect.height / 2, 34);
    } else {
      spawnPetalShower(window.innerWidth * 0.5, window.innerHeight * 0.4, 34);
    }
    window.setTimeout(() => spawnPetalShower(window.innerWidth * 0.3, window.innerHeight * 0.36, 22), 180);
    window.setTimeout(() => spawnPetalShower(window.innerWidth * 0.7, window.innerHeight * 0.36, 22), 320);
  };

  const handlePickArrangement = (idx: number) => {
    if (idx === arrangementIdx) return;
    sfx.pageTurn();
    setArrangementIdx(idx);
    setBloomSeq((s) => s + 1);
    spawnPetalShower(window.innerWidth * 0.38, window.innerHeight * 0.45, 18);
  };

  const handlePickCharm = (charm: BloomCharm, e?: React.MouseEvent<HTMLButtonElement>) => {
    const isNew = !discoveredCharms.includes(charm.id);
    if (isNew) {
      const nextCount = discoveredCharms.length + 1;
      setDiscoveredCharms((prev) => (prev.includes(charm.id) ? prev : [...prev, charm.id]));
      if (nextCount === BLOOM_CHARMS.length) {
        sfx.victory();
        setNoteOpen(true);
        spawnPetalShower(window.innerWidth * 0.5, window.innerHeight * 0.34, 46);
        window.setTimeout(() => spawnPetalShower(window.innerWidth * 0.25, window.innerHeight * 0.4, 24), 220);
        window.setTimeout(() => spawnPetalShower(window.innerWidth * 0.75, window.innerHeight * 0.4, 24), 360);
      } else {
        sfx.note(nextCount + 2);
      }
    } else {
      sfx.chime();
    }
    setActiveCharmId(charm.id);
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      spawnPetalShower(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    } else {
      spawnPetalShower(window.innerWidth * 0.45, window.innerHeight * 0.45, 18);
    }
  };

  const handleResetSeal = () => {
    sfx.click();
    setUnwrapped(false);
    setDiscoveredCharms([]);
    setActiveCharmId(null);
    setNoteOpen(false);
  };

  const handleDownloadBouquet = () => {
    if (downloading) return;
    setDownloading(true);
    sfx.unlockAudio();
    sfx.sparkle();

    const W = 1080;
    const H = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setDownloading(false);
      return;
    }

    const finalize = (photo: HTMLImageElement | null) => {
      // Soft blush-pearl couture paper background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#fff9f5');
      bg.addColorStop(0.5, '#fcedf2');
      bg.addColorStop(1, '#faefe4');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Soft warm gallery glow
      const glow = ctx.createRadialGradient(W / 2, 480, 60, W / 2, 480, 560);
      glow.addColorStop(0, 'rgba(245, 203, 122, 0.25)');
      glow.addColorStop(1, 'rgba(245, 203, 122, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Double Champagne-Gold Outer Frame
      const gold = ctx.createLinearGradient(0, 0, W, H);
      gold.addColorStop(0, '#f3d286');
      gold.addColorStop(0.5, '#c88d32');
      gold.addColorStop(1, '#e8bc68');
      ctx.strokeStyle = gold;
      ctx.lineWidth = 6;
      ctx.strokeRect(38, 38, W - 76, H - 76);
      ctx.lineWidth = 1.8;
      ctx.strokeRect(56, 56, W - 112, H - 112);

      // Corner diamond ornaments
      const drawDiamond = (cx: number, cy: number, r: number) => {
        ctx.fillStyle = '#c88d32';
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx + r, cy);
        ctx.lineTo(cx, cy + r);
        ctx.lineTo(cx - r, cy);
        ctx.closePath();
        ctx.fill();
      };
      drawDiamond(56, 56, 7);
      drawDiamond(W - 56, 56, 7);
      drawDiamond(56, H - 56, 7);
      drawDiamond(W - 56, H - 56, 7);

      // Atelier Eyebrow
      ctx.textAlign = 'center';
      ctx.fillStyle = '#a4486d';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText('CANDY KINGDOM ATELIER  ·  NEW YEAR 2027', W / 2, 114);

      // Framed Bouquet Portrait
      const frameX = 165;
      const frameY = 152;
      const frameW = 750;
      const frameH = 900;

      ctx.save();
      ctx.shadowColor = 'rgba(64, 22, 42, 0.22)';
      ctx.shadowBlur = 42;
      ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#fffdf9';
      ctx.beginPath();
      ctx.roundRect(frameX - 18, frameY - 18, frameW + 36, frameH + 36, 36);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = gold;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(frameX - 18, frameY - 18, frameW + 36, frameH + 36, 36);
      ctx.stroke();

      if (photo && photo.complete && photo.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(frameX, frameY, frameW, frameH, 24);
        ctx.clip();
        const scale = Math.max(frameW / photo.naturalWidth, frameH / photo.naturalHeight);
        const dw = photo.naturalWidth * scale;
        const dh = photo.naturalHeight * scale;
        ctx.drawImage(photo, frameX + (frameW - dw) / 2, frameY + (frameH - dh) / 2, dw, dh);
        ctx.restore();
      } else {
        ctx.fillStyle = '#f5dae5';
        ctx.beginPath();
        ctx.roundRect(frameX, frameY, frameW, frameH, 24);
        ctx.fill();
      }

      // Ribbon Accent Bar
      ctx.fillStyle = ribbon.swatch;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 48, 1106, 96, 6, 3);
      ctx.fill();

      // Arrangement Title
      ctx.fillStyle = '#331a27';
      ctx.font = '700 48px "Fraunces", Georgia, serif';
      ctx.fillText(arrangement.name, W / 2, 1168);

      // Botanical notes
      ctx.fillStyle = '#8d526a';
      ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(arrangement.notes, W / 2, 1210);

      // Sweet Message for Parita (wrapped cleanly)
      const noteText =
        '“Parita, ye phool kabhi murjhayenge nahi — bilkul waise hi jaise tumhari smile har din ko special banati hai.”';
      ctx.fillStyle = '#4f2a3d';
      ctx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
      const words = noteText.split(' ');
      const maxW = 790;
      const rows: string[] = [];
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          rows.push(line);
          line = word;
        } else {
          line = test;
        }
      }
      if (line) rows.push(line);
      rows.slice(0, 3).forEach((r, idx) => {
        ctx.fillText(r, W / 2, 1272 + idx * 34);
      });

      // Keepsake Footer
      ctx.fillStyle = '#a66b2d';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText(`FOR PARITA  ·  ${ribbon.label.toUpperCase()} RIBBON  ·  01 JAN 2027`, W / 2, 1384);

      try {
        const link = document.createElement('a');
        link.download = `Parita-Bouquet-2027-${arrangement.id}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        setDownloadedOnce(true);
        sfx.victory();
        spawnPetalShower(window.innerWidth * 0.4, window.innerHeight * 0.55, 28);
      } catch {
        // Ignore tainted canvas
      }
      setDownloading(false);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = arrangement.image;
    img.onload = () => {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => finalize(img)).catch(() => finalize(img));
      } else {
        finalize(img);
      }
    };
    img.onerror = () => finalize(null);
  };

  return (
    <section
      onClick={handleStageTap}
      className="relative min-h-[100svh] pt-20 pb-28 px-4 sm:px-6 overflow-x-clip text-[#331a27] cursor-pointer"
    >
      {/* Strawberry Blossom Confectionery Conservatory Backdrop */}
      <div className="fixed inset-0 -z-20 overflow-hidden pointer-events-none bg-[#fff5f1]">
        <img
          src={ASSETS.blossomConservatory}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-74 animate-ken-burns"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 30% 24%, rgba(255,244,234,0.42) 0%, rgba(255,237,243,0.74) 58%, rgba(255,247,241,0.92) 100%)',
          }}
        />
      </div>

      {/* Live Petal & Gold-Dust Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 -z-10 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto space-y-6">
        <header className="text-center max-w-2xl mx-auto animate-fade-up space-y-2.5">
          <div className="flex items-center justify-center gap-3 text-[11px] font-mono tracking-[0.26em] text-[#a63d66] uppercase tabular-nums">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#d4a04a]" aria-hidden="true" />
            <span>02 · Blossom Conservatory · {discoveredCharms.length}/{BLOOM_CHARMS.length}</span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#d4a04a]" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl sm:text-5xl text-[#2f1724] leading-tight [text-wrap:balance]">
            Couture Bouquet Atelier 2027
          </h1>
          <div className="flex items-center justify-center gap-2.5 py-0.5" aria-hidden="true">
            <span className="h-px w-14 bg-gradient-to-r from-transparent to-[#d4a04a]/75" />
            <span className="w-2 h-2 rotate-45 bg-gradient-to-br from-[#f8dca0] to-[#c48b2f] shadow-xs" />
            <span className="h-px w-14 bg-gradient-to-l from-transparent to-[#d4a04a]/75" />
          </div>
          <p className="text-sm sm:text-base text-[#633c4e] leading-relaxed">
            Sirf 3 simple steps mein apna royal bouquet kholo—har flower ke peeche ek sweet New Year blessing chhupi hai!
          </p>
        </header>

        {/* CRYSTAL-CLEAR 3-STEP LUXURY GUIDE BAR */}
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-2 sm:gap-3">
          {[
            { num: 1, title: 'Open Seal', sub: unwrapped ? 'Unwrapped ✓' : 'Tap gold seal' },
            { num: 2, title: 'Read 5 Blooms', sub: `${discoveredCharms.length}/5 blessings` },
            { num: 3, title: 'Gift Card', sub: allBloomsRead ? 'Unlocked ✓' : 'Opens at 5/5' },
          ].map((s) => {
            const done = currentStep > s.num || (s.num === 3 && allBloomsRead);
            const active = currentStep === s.num && !(s.num === 3 && allBloomsRead);
            return (
              <div
                key={s.num}
                className={`relative rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 border text-center transition overflow-hidden ${
                  done
                    ? 'bg-gradient-to-b from-[#3d182b] to-[#290f1d] text-[#fff6ec] border-[#e2b664]/80 shadow-[0_12px_28px_rgba(42,14,28,0.28),inset_0_0_0_1px_rgba(245,209,122,0.28)]'
                    : active
                    ? 'bg-gradient-to-b from-[#fffdf9] to-[#fdf3e7] text-[#361a2a] border-[#cf953e] ring-2 ring-[#e2b664]/35 shadow-[0_8px_22px_rgba(120,62,24,0.12)]'
                    : 'bg-[#fffaf5]/75 text-[#865b6e] border-[#d9a64c]/35'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono font-bold">
                  {done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#f5cb7a]" />
                  ) : (
                    <span
                      className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] ${
                        active ? 'bg-gradient-to-br from-[#e2b058] to-[#b57a22] text-[#260e1b]' : 'bg-[#e3b2c4]/45 text-[#6e4255]'
                      }`}
                    >
                      {s.num}
                    </span>
                  )}
                  <span className="truncate">{s.title}</span>
                </div>
                <p className={`mt-0.5 text-[10px] ${done ? 'text-[#f6d99e]' : 'opacity-80'}`}>
                  {s.sub}
                </p>
              </div>
            );
          })}
        </div>

        {/* Main 2-Column Luxury Atelier Showcase */}
        <div
          className="rounded-[32px] candy-glass-light overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_28px_80px_rgba(72,26,48,0.14)]"
          style={{ borderColor: ribbon.border }}
        >
          {/* LEFT: Museum-Grade Couture Bouquet Frame (100% Pure, Unobstructed Flowers) */}
          <div className="lg:col-span-6 relative p-6 sm:p-10 flex flex-col items-center justify-center min-h-[440px] sm:min-h-[540px] bg-[radial-gradient(circle_at_50%_30%,_#fffaf5_0%,_#f9e9f0_52%,_#f2dde6_100%)] overflow-hidden cursor-default">
            <div
              className="absolute w-96 h-96 rounded-full blur-3xl transition-all duration-700 pointer-events-none"
              style={{
                background: `radial-gradient(circle, ${ribbon.halo} 0%, transparent 70%)`,
                opacity: unwrapped ? 0.92 : 0.55,
              }}
              aria-hidden="true"
            />

            {/* Royal Double-Matte 24K Gold Passe-Partout Frame */}
            <div className="relative p-3 sm:p-4 rounded-[36px] bg-gradient-to-br from-[#fffdf9] via-[#f7ecdc] to-[#f1dfe8] border-2 border-[#d8a755]/80 shadow-[0_36px_88px_rgba(64,22,42,0.24),inset_0_0_0_1px_rgba(255,255,255,0.9)]">
              {/* Outer 24K Gold Hairline Inner Bevel */}
              <div className="relative p-2 rounded-[28px] bg-gradient-to-b from-[#3d1729] via-[#2c1020] to-[#3f192d] border border-[#e5be70]/75 shadow-[inset_0_2px_10px_rgba(0,0,0,0.45)]">
                {/* Filigree Corner Brackets */}
                <span className="pointer-events-none absolute top-1.5 left-1.5 w-4 h-4 border-t-2 border-l-2 border-[#f2cb79] rounded-tl-md" aria-hidden="true" />
                <span className="pointer-events-none absolute top-1.5 right-1.5 w-4 h-4 border-t-2 border-r-2 border-[#f2cb79] rounded-tr-md" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-4 h-4 border-b-2 border-l-2 border-[#f2cb79] rounded-bl-md" aria-hidden="true" />
                <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-4 h-4 border-b-2 border-r-2 border-[#f2cb79] rounded-br-md" aria-hidden="true" />

                {/* 100% Pure, Untouched Bouquet Photograph — Zero Pins, Dots, Ribbons, or Text Overlays */}
                <div
                  key={`${arrangement.id}-${bloomSeq}`}
                  className={`relative w-full max-w-[330px] aspect-[3/4] rounded-[22px] overflow-hidden border-[3px] border-[#fffaf5] transition-all duration-700 ${
                    unwrapped ? 'animate-bloom-pop' : ''
                  }`}
                  style={{ boxShadow: `0 16px 40px rgba(18,5,14,0.38), 0 0 0 1px ${ribbon.border}` }}
                >
                  <img
                    src={arrangement.image}
                    alt={`${arrangement.name} luxury bouquet for Parita`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>

                {/* Engraved Velvet-Gold Museum Plaque Cleanly BELOW the Bouquet Photo */}
                <div className="mt-2.5 px-4 py-3 rounded-[18px] bg-gradient-to-r from-[#2c1020] via-[#3d182b] to-[#2c1020] border border-[#e3b968]/55 text-center shadow-inner">
                  <p className="text-[9px] font-mono uppercase tracking-[0.26em] text-[#f2cb79]/85">
                    ✦ Couture Edition · MMXXVII ✦
                  </p>
                  <p className="font-display text-lg sm:text-xl text-[#fff6ea] leading-tight mt-0.5">
                    {arrangement.name}
                  </p>
                  <p className="text-[11px] text-[#f7d9d0]/88 mt-0.5">{arrangement.notes}</p>
                </div>
              </div>
            </div>

            {/* Clean Below-Frame Action & Heartfelt Message for Parita */}
            <div className="relative z-10 mt-6 max-w-[380px] text-center space-y-3 px-2">
              {!unwrapped && (
                <button
                  type="button"
                  onClick={handleUnwrap}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide shadow-[0_12px_28px_rgba(64,22,42,0.28)] border border-[#f5d88e] hover:scale-[1.03] active:scale-[0.97] transition cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, #f6d892 0%, #c98f32 58%, #8f5c18 100%)',
                    color: '#28101c',
                  }}
                >
                  <Flower2 className="w-4 h-4" />
                  <span>Break Gold Seal &amp; Unlock 5 Blessings</span>
                </button>
              )}

              <div className="flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[#b44872]">
                <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#d8a755]/70" aria-hidden="true" />
                <Heart className="w-3 h-3 fill-[#d45484] text-[#d45484]" />
                <span>For Parita</span>
                <Heart className="w-3 h-3 fill-[#d45484] text-[#d45484]" />
                <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#d8a755]/70" aria-hidden="true" />
              </div>
              <p className="font-serif-accent italic text-[17px] sm:text-lg text-[#4b2337] leading-relaxed">
                &ldquo;Ye phool kabhi murjhayenge nahi — bilkul waise hi jaise tumhari smile har din ko thoda aur khoobsurat bana deti hai. Happy New Year 2027!&rdquo;
              </p>

              {/* Download Bouquet Keepsake Button */}
              <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadBouquet}
                  disabled={downloading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#381929] via-[#512039] to-[#381929] text-[#ffe9be] text-xs font-semibold border border-[#e2b664]/65 shadow-[0_10px_24px_rgba(40,12,24,0.22)] hover:brightness-110 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5 text-[#f5cb7a]" />
                  <span>
                    {downloading
                      ? 'Saving Bouquet…'
                      : downloadedOnce
                      ? 'Download Bouquet Again'
                      : 'Download Bouquet'}
                  </span>
                </button>
              </div>

              <p className="text-[11px] font-medium text-[#7c4d63]">
                {!unwrapped
                  ? 'Step 1: Golden seal button dabao aur 5 blessings unlock karo'
                  : !allBloomsRead
                  ? `Step 2: Right side ke 5 blessing cards ek-ek karke kholo (${discoveredCharms.length}/5)`
                  : 'All 5 blessings unlocked — apna bouquet save kar sakti ho!'}
              </p>
            </div>
          </div>

          {/* RIGHT: Crystal-Clear Step-by-Step Guided Panel */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5 cursor-default bg-[#fffaf6]/82">
            <div className="space-y-5">
              {/* STEP 1 VIEW */}
              {!unwrapped && (
                <div className="rounded-3xl bg-white/95 border-2 border-[#e2b47c]/55 p-6 shadow-sm space-y-4 animate-fade-up">
                  <p className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#b44872]">
                    Step 1 of 3 · Unwrap Your Gift
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#361a2a] leading-snug">
                    {BOUQUET_MESSAGE.title}
                  </h2>
                  <p className="text-sm text-[#5e384b] leading-relaxed">
                    Parita, ye bouquet tumhare liye hai! Pehle neeche style &amp; ribbon choose kar lo, phir golden wax seal tod kar 5 secret New Year blessings unlock karo.
                  </p>
                  <button
                    type="button"
                    onClick={handleUnwrap}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold shadow-lg hover:scale-[1.01] active:scale-[0.98] transition cursor-pointer"
                    style={{
                      background: ribbon.ribbonGrad,
                      color: ribbon.id === 'ivory' ? '#361a2a' : '#fffdf8',
                    }}
                  >
                    <Flower2 className="w-4 h-4" />
                    <span>Break Gold Seal &amp; Open Bouquet</span>
                  </button>
                </div>
              )}

              {/* STEP 2 & 3: Clear 5-Bloom Blessing List + Active Card */}
              {unwrapped && (
                <div className="space-y-4 animate-fade-up">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#b44872]">
                      {allBloomsRead
                        ? 'Step 3 Complete · All 5 Blooms Read ✓'
                        : `Step 2 of 3 · Tap Each Bloom (${discoveredCharms.length}/5)`}
                    </p>
                    {nextUnreadCharm && (
                      <button
                        type="button"
                        onClick={() => handlePickCharm(nextUnreadCharm)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#d45484] text-white text-[11px] font-bold hover:brightness-105 cursor-pointer shadow-xs"
                      >
                        <span>Open Next</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Active Blessing Note Card */}
                  {activeCharm ? (
                    <div
                      key={activeCharm.id}
                      className="rounded-2xl p-4 sm:p-5 border-2 shadow-sm animate-bloom-pop space-y-1.5"
                      style={{
                        background: arrangement.cardBg,
                        borderColor: `${activeCharm.accent}55`,
                      }}
                    >
                      <p
                        className="text-xs font-mono font-bold tracking-[0.14em] uppercase"
                        style={{ color: activeCharm.accent }}
                      >
                        {activeCharm.emoji} {activeCharm.label}
                      </p>
                      <p className="text-sm sm:text-base text-[#361a2a] leading-relaxed">
                        {activeCharm.blessing}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-2xl p-4 sm:p-5 border border-dashed border-[#d45484]/50 bg-[#fff3f7] text-sm text-[#5b2e43] space-y-1">
                      {BOUQUET_MESSAGE.lines.slice(0, 2).map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  )}

                  {/* Crystal-Clear Interactive 5-Bloom Checklist */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {BLOOM_CHARMS.map((c, idx) => {
                      const seen = discoveredCharms.includes(c.id);
                      const active = activeCharmId === c.id;
                      const isNext = nextUnreadCharm?.id === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={(e) => handlePickCharm(c, e)}
                          className={`text-left rounded-xl px-3.5 py-2.5 border transition cursor-pointer flex items-center justify-between gap-2 ${
                            active
                              ? 'bg-[#381929] text-[#ffe9be] border-[#381929] shadow-sm'
                              : seen
                              ? 'bg-white text-[#3f1f30] border-[#e2b47c]/60 hover:bg-[#fff7ef]'
                              : isNext
                              ? 'bg-[#fff0f5] text-[#8d2c53] border-[#d45484] ring-1 ring-[#d45484]/35 font-semibold'
                              : 'bg-white/70 text-[#724a5e] border-[#e3b2c4]/45 hover:bg-white'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 text-xs truncate">
                            <span className="text-sm">{seen ? c.emoji : '✦'}</span>
                            <span className="truncate">{c.label}</span>
                          </span>
                          {seen ? (
                            <Check className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#f5cb7a]' : 'text-[#208a60]'}`} />
                          ) : (
                            <span className="text-[10px] font-mono opacity-80 shrink-0">
                              {isNext ? 'Tap →' : 'Locked'}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: Auto-Unlocked Keepsake Gift Card (or manual toggle once unwrapped) */}
              {unwrapped && (
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.cardFlip();
                      setNoteOpen((v) => !v);
                    }}
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#a4436a] hover:text-[#7c2e4f] cursor-pointer"
                  >
                    <MailOpen className="w-4 h-4" />
                    <span>
                      {noteOpen
                        ? 'Hide Keepsake Gift Card'
                        : allBloomsRead
                        ? 'Open Your Unlocked Gift Card ✨'
                        : 'Preview Attached Gift Card'}
                    </span>
                  </button>

                  {noteOpen && (
                    <div
                      className="relative rounded-2xl border-2 p-5 sm:p-6 shadow-[0_18px_40px_rgba(64,22,42,0.14),inset_0_0_0_1px_rgba(255,255,255,0.85)] animate-bloom-pop space-y-3 overflow-hidden"
                      style={{
                        background: arrangement.cardBg,
                        borderColor: '#d9a64c',
                      }}
                    >
                      <span className="pointer-events-none absolute inset-1.5 rounded-[14px] border border-[#e3b968]/45" aria-hidden="true" />
                      <span className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#c88d2c]" aria-hidden="true" />
                      <span className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#c88d2c]" aria-hidden="true" />
                      <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#c88d2c]" aria-hidden="true" />
                      <span className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#c88d2c]" aria-hidden="true" />
                      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-[#8d526a] uppercase tracking-[0.14em]">
                        <span>✦ To: Parita</span>
                        <span>{arrangement.name}</span>
                      </div>
                      <input
                        type="text"
                        maxLength={70}
                        value={customWish}
                        onChange={(e) => setCustomWish(e.target.value)}
                        aria-label="Edit gift card note"
                        className="relative z-10 w-full rounded-xl bg-white/95 border border-[#d9a64c]/60 px-3.5 py-2.5 text-sm font-serif-accent italic text-[#361a2a] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#cf953e]/45"
                      />
                      <p className="relative z-10 text-[11px] font-mono text-[#694054]">
                        {allBloomsRead
                          ? '✨ All 5 blessings unlocked · Ribbon: '
                          : 'Ribbon: '}
                        {ribbon.label} · Candy Palace 2027
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="gold-divider">
                <Sparkles className="w-3.5 h-3.5 text-[#cf953e]" />
              </div>

              {/* Compact Visual Style Pickers (with real mini thumbnails!) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono tracking-[0.16em] text-[#a6446b] uppercase">
                  <span>Change Bouquet Style</span>
                  <span className="inline-flex items-center gap-1 normal-case tracking-normal text-[#7a4f62]">
                    <Palette className="w-3 h-3" /> {ribbon.label}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {ARRANGEMENTS.map((item, idx) => {
                    const selected = idx === arrangementIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handlePickArrangement(idx)}
                        className={`text-left rounded-2xl p-1.5 border-2 transition cursor-pointer ${
                          selected
                            ? 'bg-gradient-to-b from-[#3d182b] to-[#260e1b] text-[#ffe9be] border-[#e2b664] shadow-[0_12px_28px_rgba(40,12,26,0.28)]'
                            : 'bg-[#fffdf9] text-[#4b2738] border-[#d9a64c]/40 hover:border-[#cf953e]/75 hover:bg-[#fff6ee]'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt=""
                          className="w-full h-14 object-cover rounded-xl mb-1.5 border border-white/60"
                        />
                        <div className="px-1 pb-0.5 flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold leading-tight truncate">{item.name}</span>
                          {selected && <Check className="w-3 h-3 text-[#f5cb7a] shrink-0" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2">
                  {RIBBONS.map((r, idx) => {
                    const selected = idx === ribbonIdx;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setRibbonIdx(idx);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${
                          selected
                            ? 'bg-gradient-to-r from-[#3d182b] to-[#2b1020] text-[#ffe9be] border-[#e2b664] shadow-sm'
                            : 'bg-[#fffdf9] text-[#542e40] border-[#d9a64c]/45 hover:bg-[#fff5ec]'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/70 shadow-xs shrink-0"
                          style={{ backgroundColor: r.swatch }}
                          aria-hidden="true"
                        />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="pt-4 border-t border-[#e2b47c]/30 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUnwrap()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#fff0f5] text-[#be4e77] text-xs font-semibold border border-[#e3b2c4] hover:bg-[#fde2ec] transition cursor-pointer"
                >
                  <Flower2 className="w-3.5 h-3.5" />
                  <span>Petal Shower</span>
                </button>
                {unwrapped && (
                  <button
                    type="button"
                    onClick={handleResetSeal}
                    className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-white/85 text-[#7a4f62] text-xs font-semibold border border-[#e2b47c]/40 hover:bg-white transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Re-wrap</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  sfx.pageTurn();
                  onNext();
                }}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold hover:brightness-110 transition cursor-pointer ${
                  allBloomsRead
                    ? 'bg-gradient-to-r from-[#d45484] via-[#c98838] to-[#b54d74] text-white shadow-lg ring-2 ring-[#f5cb7a]/55'
                    : 'candy-cocoa-cta'
                }`}
              >
                <span>Next: Royal Candy Arcade (15 Games)</span>
                <ArrowRight className="w-4 h-4 text-[#ffe9b5]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
