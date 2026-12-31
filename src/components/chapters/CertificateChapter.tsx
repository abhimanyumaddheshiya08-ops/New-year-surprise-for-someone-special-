import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Download,
  Palette,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ASSETS } from '../../data/wonderlandData';
import { sfx } from '../../utils/sound';

interface CertificateChapterProps {
  certificateDownloaded: boolean;
  onDownloaded: () => void;
  stats?: {
    gamesWon: number;
    totalScore: number;
    secretsFound: number;
    giftsOpened: number;
  };
}

type CertTheme = 'candyCouture' | 'obsidian' | 'champagne' | 'emerald' | 'sapphire';

interface ThemeSpec {
  id: CertTheme;
  label: string;
  swatch: string;
  isDark: boolean;
  bgAsset: string;
  bgOpacity: number;
  bgZoom: number;
  bgStops: [string, string, string, string];
  glowA: string;
  glowB: string;
  foilStops: [string, string, string, string];
  ornament: string;
  guilloche: string;
  rosette: string;
  cardBg: string;
  cardBorder: string;
  eyebrow: string;
  titleStops: [string, string, string];
  subtitle: string;
  nameStops: [string, string, string, string];
  tagline: string;
  body: string;
  ribbonA: string;
  ribbonB: string;
  sealCore: string;
  sealText: string;
  sigColor: string;
  footerMeta: string;
  pageBg: string;
  uiInk: string;
  uiSub: string;
}

const THEMES: Record<CertTheme, ThemeSpec> = {
  candyCouture: {
    id: 'candyCouture',
    label: 'Candy Couture',
    swatch: '#f5a3be',
    isDark: true,
    bgAsset: ASSETS.candyLollipopGarden,
    bgOpacity: 0.34,
    bgZoom: 1.16,
    bgStops: ['#1c0615', '#3b102c', '#260a1f', '#12030e'],
    glowA: 'rgba(245,163,190,0.30)',
    glowB: 'rgba(245,203,122,0.28)',
    foilStops: ['#fff9e8', '#f5cb7a', '#f7b2ca', '#c5802e'],
    ornament: '#f8d58b',
    guilloche: 'rgba(248,200,192,0.30)',
    rosette: 'rgba(248,213,139,0.11)',
    cardBg: 'rgba(28, 7, 23, 0.78)',
    cardBorder: 'rgba(248,213,139,0.52)',
    eyebrow: '#ffcadc',
    titleStops: ['#fff9ec', '#f8d486', '#ffbdd5'],
    subtitle: '#fae8ef',
    nameStops: ['#fffaf0', '#ffe194', '#ff9ec4', '#f8d486'],
    tagline: '#f8d58b',
    body: '#f7ecf0',
    ribbonA: '#a32859',
    ribbonB: '#d9588a',
    sealCore: '#2a0b22',
    sealText: '#ffe8a8',
    sigColor: '#ffe7b3',
    footerMeta: '#f0b8cf',
    pageBg:
      'radial-gradient(circle at 50% 0%, rgba(245,163,190,0.30) 0%, transparent 50%), radial-gradient(circle at 82% 85%, rgba(245,203,122,0.22) 0%, transparent 45%), linear-gradient(180deg, #1b0716 0%, #2e0e26 55%, #160512 100%)',
    uiInk: '#fff6f0',
    uiSub: 'rgba(255,232,240,0.80)',
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Gold',
    swatch: '#f2c46d',
    isDark: true,
    bgAsset: ASSETS.certObsidian,
    bgOpacity: 0.72,
    bgZoom: 1.18,
    bgStops: ['#05060b', '#0d0b14', '#14101c', '#06070c'],
    glowA: 'rgba(245,198,104,0.28)',
    glowB: 'rgba(130,180,255,0.14)',
    foilStops: ['#fff7dc', '#d29a34', '#fde39b', '#a06e1b'],
    ornament: '#f6d27d',
    guilloche: 'rgba(245,204,112,0.26)',
    rosette: 'rgba(245,204,112,0.085)',
    cardBg: 'rgba(9, 10, 18, 0.56)',
    cardBorder: 'rgba(245,204,112,0.36)',
    eyebrow: '#edd08c',
    titleStops: ['#fff9e8', '#f5c768', '#ffe7b3'],
    subtitle: '#f0ead9',
    nameStops: ['#fffaf0', '#ffd985', '#f7b9ce', '#e4eeff'],
    tagline: '#f6d482',
    body: '#eeeae0',
    ribbonA: '#6f1837',
    ribbonB: '#a1274e',
    sealCore: '#12101f',
    sealText: '#fce39c',
    sigColor: '#ffeab3',
    footerMeta: '#c4cce0',
    pageBg:
      'radial-gradient(circle at 50% 0%, rgba(242,196,109,0.24) 0%, transparent 50%), linear-gradient(180deg, #06070e 0%, #100d1d 55%, #05060c 100%)',
    uiInk: '#faf4e6',
    uiSub: 'rgba(250,244,230,0.74)',
  },
  champagne: {
    id: 'champagne',
    label: 'Champagne Rose',
    swatch: '#d695a8',
    isDark: false,
    bgAsset: ASSETS.certPearl,
    bgOpacity: 0.94,
    bgZoom: 1.0,
    bgStops: ['#fffaf2', '#fbf0e8', '#f8e9ef', '#f6eadc'],
    glowA: 'rgba(220,150,175,0.24)',
    glowB: 'rgba(218,172,88,0.22)',
    foilStops: ['#8a5d17', '#c9933a', '#d8839c', '#855817'],
    ornament: '#ae7624',
    guilloche: 'rgba(176,118,40,0.22)',
    rosette: 'rgba(176,118,40,0.065)',
    cardBg: 'rgba(255, 253, 249, 0.54)',
    cardBorder: 'rgba(190,136,56,0.34)',
    eyebrow: '#964c69',
    titleStops: ['#351d2a', '#924063', '#98651c'],
    subtitle: '#553646',
    nameStops: ['#73284b', '#b54d74', '#ac7620', '#692a49'],
    tagline: '#964e6c',
    body: '#382831',
    ribbonA: '#96385c',
    ribbonB: '#be537b',
    sealCore: '#281723',
    sealText: '#fce09c',
    sigColor: '#422233',
    footerMeta: '#845467',
    pageBg:
      'radial-gradient(circle at 50% 0%, rgba(215,130,162,0.24) 0%, transparent 52%), linear-gradient(180deg, #fff9f3 0%, #f8ecf1 55%, #f5ebdf 100%)',
    uiInk: '#2f1c28',
    uiSub: 'rgba(72,44,60,0.8)',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald Sovereign',
    swatch: '#38a17d',
    isDark: true,
    bgAsset: ASSETS.certEmerald,
    bgOpacity: 0.88,
    bgZoom: 1.0,
    bgStops: ['#041510', '#0a2b22', '#0f352b', '#04130f'],
    glowA: 'rgba(242,196,109,0.24)',
    glowB: 'rgba(74,210,164,0.2)',
    foilStops: ['#fff3cc', '#c99434', '#f8dc92', '#9b6d1b'],
    ornament: '#efd38d',
    guilloche: 'rgba(239,211,141,0.24)',
    rosette: 'rgba(239,211,141,0.08)',
    cardBg: 'rgba(4, 24, 19, 0.5)',
    cardBorder: 'rgba(239,211,141,0.34)',
    eyebrow: '#95eccb',
    titleStops: ['#fff7e0', '#f4cd74', '#dcf9ed'],
    subtitle: '#e6f2ec',
    nameStops: ['#fff8e0', '#f6cd72', '#a6f4d8', '#ffedb5'],
    tagline: '#f0d48c',
    body: '#e9f3ee',
    ribbonA: '#825f16',
    ribbonB: '#c09029',
    sealCore: '#061d17',
    sealText: '#fce5a3',
    sigColor: '#ffe9b2',
    footerMeta: '#a6d0be',
    pageBg:
      'radial-gradient(circle at 50% 0%, rgba(74,210,164,0.24) 0%, transparent 52%), linear-gradient(180deg, #051612 0%, #0b2d24 55%, #04130f 100%)',
    uiInk: '#f4f8f5',
    uiSub: 'rgba(226,240,234,0.74)',
  },
  sapphire: {
    id: 'sapphire',
    label: 'Royal Sapphire',
    swatch: '#6b9ce8',
    isDark: true,
    bgAsset: ASSETS.certSapphire,
    bgOpacity: 0.9,
    bgZoom: 1.0,
    bgStops: ['#050c20', '#0a183b', '#10234d', '#040a1a'],
    glowA: 'rgba(165,205,255,0.26)',
    glowB: 'rgba(245,212,135,0.2)',
    foilStops: ['#ffffff', '#9eb8df', '#f7e5be', '#7b98c6'],
    ornament: '#dbe8ff',
    guilloche: 'rgba(219,232,255,0.24)',
    rosette: 'rgba(219,232,255,0.08)',
    cardBg: 'rgba(5, 13, 34, 0.5)',
    cardBorder: 'rgba(219,232,255,0.34)',
    eyebrow: '#bfd8ff',
    titleStops: ['#ffffff', '#d8e8ff', '#fae4b4'],
    subtitle: '#e6eeff',
    nameStops: ['#ffffff', '#c5deff', '#ffe8b8', '#e4d8ff'],
    tagline: '#f4d998',
    body: '#ebf1ff',
    ribbonA: '#1d3b75',
    ribbonB: '#3560ab',
    sealCore: '#081533',
    sealText: '#fce8b6',
    sigColor: '#fff0ca',
    footerMeta: '#b8cbe8',
    pageBg:
      'radial-gradient(circle at 50% 0%, rgba(125,175,255,0.24) 0%, transparent 52%), linear-gradient(180deg, #040917 0%, #0b193c 55%, #040814 100%)',
    uiInk: '#f2f6ff',
    uiSub: 'rgba(220,232,255,0.74)',
  },
};

const DEDICATIONS = [
  { id: 'bestie', label: 'Bestie Supreme', text: 'MERI BESTIEEE JIII  ·  CANDY QUEEN  ·  2027' },
  { id: 'premier', label: 'Premier Edition', text: 'HONOREE  ·  ROYAL CANDY EDITION  ·  2027' },
  { id: 'vibes', label: 'Queen of Vibes', text: 'QUEEN OF GOOD VIBES  ·  MMXXVII' },
] as const;

const CERT_W = 1080;
const CERT_H = 1920;

const COPY = {
  eyebrow: 'GRAND LUXURY CANDY WORLD  ·  MMXXVII',
  title: 'Royal Candy Decree',
  titleSub: 'of Priceless Bestie Friendship',
  presentedTo: 'With sweetest pride, laughter & respect, conferred upon',
  recipient: 'PARITA',
  body:
    'In celebration of rare curiosity, effortless charm, unforgettable laughs, and the magic that makes even an ordinary day shine like spun sugar and champagne gold.\n\nMay 2027 overflow with proud milestones, peaceful mornings, sweet surprises, and every dream your heart deserves.',
  closing: 'With warmest wishes & forever respect,',
  signature: 'Abhimanyu',
  serial: 'CANDY ID: CW27-PRT-0001  ·  ISSUED: 01 JAN 2027',
};

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  paragraphs.forEach((p) => {
    if (!p.trim()) {
      lines.push('');
      return;
    }
    const words = p.trim().split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  });
  return lines;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
  ctx.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
  ctx.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
  ctx.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Authentic Swiss banknote-grade double spirograph guilloché security rosette */
function drawSecurityRosette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  const petals = 24;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / petals);
    ctx.beginPath();
    ctx.ellipse(outerR * 0.42, 0, outerR * 0.46, outerR * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Authentic sine-wave guilloché border + micro-beaded diamond rail */
function drawGuillocheBorder(ctx: CanvasRenderingContext2D, color: string, accent: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  const inset = 78;
  const amp = 6.5;
  const freq = 0.088;

  const drawWaveLine = (x1: number, y1: number, x2: number, y2: number, phase: number) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    for (let d = 0; d <= len; d += 4) {
      const t = d / len;
      const off = Math.sin(d * freq + phase) * amp;
      const px = x1 + dx * t + nx * off;
      const py = y1 + dy * t + ny * off;
      if (d === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };

  [0, Math.PI].forEach((ph) => {
    drawWaveLine(inset, inset, CERT_W - inset, inset, ph);
    drawWaveLine(CERT_W - inset, inset, CERT_W - inset, CERT_H - inset, ph);
    drawWaveLine(CERT_W - inset, CERT_H - inset, inset, CERT_H - inset, ph);
    drawWaveLine(inset, CERT_H - inset, inset, inset, ph);
  });

  // Micro-beaded inner gold dots along frame perimeter
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.65;
  const bi = 104;
  for (let x = bi + 36; x <= CERT_W - bi - 36; x += 28) {
    ctx.beginPath();
    ctx.arc(x, bi, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, CERT_H - bi, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = bi + 36; y <= CERT_H - bi - 36; y += 28) {
    ctx.beginPath();
    ctx.arc(bi, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(CERT_W - bi, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRoyalCorner(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 124);
  ctx.lineTo(0, 32);
  ctx.quadraticCurveTo(0, 0, 32, 0);
  ctx.lineTo(124, 0);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(18, 98);
  ctx.quadraticCurveTo(22, 22, 98, 18);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(32, 74);
  ctx.quadraticCurveTo(38, 38, 74, 32);
  ctx.stroke();

  // Faceted Diamond Corner Jewel
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(30, 13);
  ctx.lineTo(47, 30);
  ctx.lineTo(30, 47);
  ctx.lineTo(13, 30);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.beginPath();
  ctx.arc(28, 28, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Luxury curved text along circular seal ring (top upright & bottom upright left-to-right) */
function drawCurvedSealText(
  ctx: CanvasRenderingContext2D,
  text: string,
  radius: number,
  startAngle: number,
  totalSpan: number,
  color: string,
  flipBottom = false
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = '700 12.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = text.split('');
  const step = totalSpan / Math.max(chars.length - 1, 1);
  chars.forEach((ch, idx) => {
    const a = flipBottom ? startAngle - idx * step : startAngle + idx * step;
    ctx.save();
    if (flipBottom) {
      ctx.rotate(a - Math.PI / 2);
      ctx.fillText(ch, 0, radius);
    } else {
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(ch, 0, -radius);
    }
    ctx.restore();
  });
  ctx.restore();
}

/** Draw luxury golden laurel wreath flanking the embossed seal */
function drawLaurelWreath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 9; i++) {
      const ang = Math.PI * 0.68 - i * 0.22;
      const x = side * Math.sin(ang) * radius;
      const y = Math.cos(ang) * radius;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(side * (-ang + 0.52));
      ctx.beginPath();
      ctx.ellipse(0, 0, 9.5, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
  ctx.restore();
}

interface BurstDot {
  id: number;
  x: number;
  y: number;
  char: string;
}

export const CertificateChapter: React.FC<CertificateChapterProps> = ({
  certificateDownloaded,
  onDownloaded,
  stats,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [theme, setTheme] = useState<CertTheme>('candyCouture');
  const [dedicationId, setDedicationId] = useState<string>('bestie');
  const [includeStats, setIncludeStats] = useState(true);
  const [rendered, setRendered] = useState(false);

  // Interactive 3D tilt + live foil spotlight glare state
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  const [bursts, setBursts] = useState<BurstDot[]>([]);

  const spec = THEMES[theme];
  const dedication = DEDICATIONS.find((d) => d.id === dedicationId) ?? DEDICATIONS[0];

  const fireCelebrateBurst = () => {
    sfx.unlockAudio();
    sfx.victory();
    const chars = ['✨', '👑', '💎', '🌟', '🥂', '💛'];
    const base = Date.now();
    const created: BurstDot[] = Array.from({ length: 14 }, (_, i) => ({
      id: base + i,
      x: 16 + Math.random() * 68,
      y: 22 + Math.random() * 52,
      char: chars[i % chars.length],
    }));
    setBursts((prev) => [...prev.slice(-10), ...created]);
    window.setTimeout(() => {
      const ids = new Set(created.map((c) => c.id));
      setBursts((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 1050);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  const drawCertificate = useCallback(
    (
      selectedTheme: CertTheme,
      bgImg: HTMLImageElement | null,
      showStats: boolean,
      taglineText: string
    ) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const t = THEMES[selectedTheme];
      canvas.width = CERT_W;
      canvas.height = CERT_H;

      // 1. Archival Luxury Base Gradient
      const bg = ctx.createLinearGradient(0, 0, CERT_W, CERT_H);
      bg.addColorStop(0, t.bgStops[0]);
      bg.addColorStop(0.35, t.bgStops[1]);
      bg.addColorStop(0.7, t.bgStops[2]);
      bg.addColorStop(1, t.bgStops[3]);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CERT_W, CERT_H);

      // 2. Bespoke Woven Paper / Marble / Velvet Texture Artwork
      if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = t.bgOpacity;
        const scale =
          Math.max(CERT_W / bgImg.naturalWidth, CERT_H / bgImg.naturalHeight) * t.bgZoom;
        const dw = bgImg.naturalWidth * scale;
        const dh = bgImg.naturalHeight * scale;
        ctx.drawImage(bgImg, (CERT_W - dw) / 2, (CERT_H - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Soft studio radial gallery lighting
      const glowA = ctx.createRadialGradient(CERT_W / 2, 460, 40, CERT_W / 2, 460, 720);
      glowA.addColorStop(0, t.glowA);
      glowA.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowA;
      ctx.fillRect(0, 0, CERT_W, CERT_H);

      const glowB = ctx.createRadialGradient(CERT_W / 2, 1480, 40, CERT_W / 2, 1480, 580);
      glowB.addColorStop(0, t.glowB);
      glowB.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowB;
      ctx.fillRect(0, 0, CERT_W, CERT_H);

      // 3. Elevated Inner Sanctuary Card with Double-Bevel Couture Passe-Partout
      ctx.save();
      ctx.fillStyle = t.cardBg;
      ctx.strokeStyle = t.cardBorder;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(126, 240, CERT_W - 252, 1344, 38);
      ctx.fill();
      ctx.stroke();

      // Fine recessed rose-gold/champagne inner hairline bevel
      ctx.strokeStyle = t.ornament;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(140, 254, CERT_W - 280, 1316, 30);
      ctx.stroke();

      // 4 subtle inner sanctuary filigree corner rosettes
      ctx.globalAlpha = 0.65;
      const innerCorners: Array<[number, number]> = [
        [164, 278],
        [CERT_W - 164, 278],
        [164, 1546],
        [CERT_W - 164, 1546],
      ];
      innerCorners.forEach(([ix, iy]) => {
        ctx.strokeStyle = t.ornament;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ix, iy, 10, 0, Math.PI * 2);
        ctx.stroke();
        drawFourPointStar(ctx, ix, iy, 6.5, t.ornament, 0.9);
      });
      ctx.restore();

      // Banknote Security Guilloché Rosette Watermark behind recipient name
      drawSecurityRosette(ctx, CERT_W / 2, 742, 238, t.rosette);
      drawSecurityRosette(ctx, CERT_W / 2, 1468, 178, t.rosette);

      // Scattered Fine Engraved Diamond Dust Stars
      const dust: Array<[number, number, number]> = [
        [152, 176, 13],
        [928, 192, 14],
        [244, 268, 7],
        [836, 252, 8],
        [152, 750, 10],
        [928, 772, 11],
        [150, 1210, 9],
        [932, 1192, 12],
        [218, 1744, 11],
        [862, 1756, 13],
        [540, 110, 10],
      ];
      dust.forEach(([dx, dy, dr], i) => {
        drawFourPointStar(ctx, dx, dy, dr, t.ornament, i % 2 === 0 ? 0.78 : 0.44);
      });

      // 4. Triple Metallic Foil Frame + Guilloché Wave Engraving + Micro-Beaded Rail
      const foil = ctx.createLinearGradient(0, 0, CERT_W, CERT_H);
      foil.addColorStop(0, t.foilStops[0]);
      foil.addColorStop(0.32, t.foilStops[1]);
      foil.addColorStop(0.68, t.foilStops[2]);
      foil.addColorStop(1, t.foilStops[3]);

      // Museum outer hairline border at 24px
      ctx.save();
      ctx.strokeStyle = t.ornament;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(24, 24, CERT_W - 48, CERT_H - 48);
      ctx.restore();

      ctx.strokeStyle = foil;
      ctx.lineWidth = 11;
      ctx.strokeRect(36, 36, CERT_W - 72, CERT_H - 72);

      ctx.lineWidth = 2.4;
      ctx.strokeRect(56, 56, CERT_W - 112, CERT_H - 112);

      drawGuillocheBorder(ctx, t.guilloche, t.ornament);

      // Gilded pearl micro-beads along top & bottom inner rails
      ctx.save();
      ctx.fillStyle = t.ornament;
      ctx.globalAlpha = 0.65;
      for (let bx = 136; bx <= CERT_W - 136; bx += 36) {
        ctx.beginPath(); ctx.arc(bx, 98, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(bx, CERT_H - 98, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      ctx.strokeStyle = foil;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(98, 98, CERT_W - 196, CERT_H - 196);

      drawRoyalCorner(ctx, 112, 112, 1, 1, t.ornament);
      drawRoyalCorner(ctx, CERT_W - 112, 112, -1, 1, t.ornament);
      drawRoyalCorner(ctx, 112, CERT_H - 112, 1, -1, t.ornament);
      drawRoyalCorner(ctx, CERT_W - 112, CERT_H - 112, -1, -1, t.ornament);

      // 4 Midpoint Diamond Filigree Clasps on the Couture Foil Frame
      const clasps: Array<[number, number]> = [
        [CERT_W / 2, 56],
        [CERT_W / 2, CERT_H - 56],
        [56, CERT_H / 2],
        [CERT_W - 56, CERT_H / 2],
      ];
      clasps.forEach(([cx, cy]) => {
        ctx.save();
        ctx.fillStyle = t.sealCore;
        ctx.strokeStyle = t.ornament;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 16);
        ctx.lineTo(cx + 16, cy);
        ctx.lineTo(cx, cy + 16);
        ctx.lineTo(cx - 16, cy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawFourPointStar(ctx, cx, cy, 8, '#fff7dc', 0.96);
        ctx.restore();
      });

      // 5. Crown Crest Emblem with Faint Champagne Sunburst Rays & Faceted Center Jewel
      ctx.save();
      ctx.translate(CERT_W / 2, 198);
      for (let ri = 0; ri < 12; ri++) {
        const ang = (Math.PI * 2 * ri) / 12;
        ctx.strokeStyle = t.ornament;
        ctx.globalAlpha = ri % 2 === 0 ? 0.24 : 0.13;
        ctx.lineWidth = ri % 2 === 0 ? 2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 44, Math.sin(ang) * 44);
        ctx.lineTo(Math.cos(ang) * (ri % 2 === 0 ? 112 : 84), Math.sin(ang) * (ri % 2 === 0 ? 112 : 84));
        ctx.stroke();
      }
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.save();
      ctx.translate(CERT_W / 2, 198);
      if (t.isDark) {
        ctx.shadowColor = t.glowA;
        ctx.shadowBlur = 24;
      }
      ctx.fillStyle = foil;
      ctx.beginPath();
      ctx.moveTo(-54, 18);
      ctx.lineTo(-64, -26);
      ctx.lineTo(-26, -4);
      ctx.lineTo(0, -38);
      ctx.lineTo(26, -4);
      ctx.lineTo(64, -26);
      ctx.lineTo(54, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-58, 24, 116, 8);
      ctx.restore();

      // Tiny diamond tips + glowing core jewel in crown
      drawFourPointStar(ctx, CERT_W / 2, 196, 9, '#ffffff', 0.92);
      drawFourPointStar(ctx, CERT_W / 2 - 64, 168, 6, t.ornament, 0.95);
      drawFourPointStar(ctx, CERT_W / 2 + 64, 168, 6, t.ornament, 0.95);
      drawFourPointStar(ctx, CERT_W / 2, 155, 8, '#ffffff', 0.95);

      // Satin Confectionery Ribbon Bow Crest with Gilded Double Tails below Crown
      ctx.save();
      ctx.translate(CERT_W / 2, 240);
      ctx.fillStyle = t.ribbonA;
      ctx.strokeStyle = t.ornament;
      ctx.lineWidth = 1.5;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.beginPath();
        ctx.moveTo(6, 4);
        ctx.quadraticCurveTo(22, 26, 36, 48);
        ctx.lineTo(24, 42);
        ctx.lineTo(18, 54);
        ctx.quadraticCurveTo(8, 28, 0, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = t.ribbonB;
      ctx.strokeStyle = t.ornament;
      ctx.lineWidth = 1.6;
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(28, -22, 62, -16, 56, 4);
        ctx.bezierCurveTo(50, 20, 20, 14, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = foil;
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.fill();
      drawFourPointStar(ctx, 0, 0, 6, '#fff8de', 0.92);
      ctx.restore();

      // 6. Eyebrow & Monumental Engraved Title
      ctx.fillStyle = t.eyebrow;
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText(COPY.eyebrow, CERT_W / 2, 326);

      const tGrad = ctx.createLinearGradient(180, 360, CERT_W - 180, 480);
      tGrad.addColorStop(0, t.titleStops[0]);
      tGrad.addColorStop(0.5, t.titleStops[1]);
      tGrad.addColorStop(1, t.titleStops[2]);
      ctx.fillStyle = tGrad;
      ctx.font = '700 76px "Fraunces", Georgia, serif';
      ctx.fillText(COPY.title, CERT_W / 2, 424);

      ctx.fillStyle = t.subtitle;
      ctx.font = 'italic 46px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(COPY.titleSub, CERT_W / 2, 488);

      // Ornate rule with triple diamond cluster
      const rule = ctx.createLinearGradient(210, 0, CERT_W - 210, 0);
      rule.addColorStop(0, 'rgba(245,204,112,0)');
      rule.addColorStop(0.5, t.ornament);
      rule.addColorStop(1, 'rgba(245,204,112,0)');
      ctx.strokeStyle = rule;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(210, 536);
      ctx.lineTo(CERT_W - 210, 536);
      ctx.stroke();
      drawFourPointStar(ctx, CERT_W / 2, 536, 13, t.ornament, 1);
      drawFourPointStar(ctx, CERT_W / 2 - 42, 536, 6, t.ornament, 0.72);
      drawFourPointStar(ctx, CERT_W / 2 + 42, 536, 6, t.ornament, 0.72);

      // Presented to line
      ctx.fillStyle = t.subtitle;
      ctx.font = 'italic 33px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(COPY.presentedTo, CERT_W / 2, 610);

      // 7. Hero Metallic Foil Recipient Name: PARITA
      const nGrad = ctx.createLinearGradient(200, 645, CERT_W - 200, 795);
      nGrad.addColorStop(0, t.nameStops[0]);
      nGrad.addColorStop(0.32, t.nameStops[1]);
      nGrad.addColorStop(0.68, t.nameStops[2]);
      nGrad.addColorStop(1, t.nameStops[3]);

      ctx.save();
      if (t.isDark) {
        ctx.shadowColor = t.glowA;
        ctx.shadowBlur = 34;
      }
      ctx.fillStyle = nGrad;
      ctx.font = '700 144px "Fraunces", Georgia, serif';
      ctx.fillText(COPY.recipient, CERT_W / 2, 766);
      ctx.restore();

      // Letter-spaced personalized dedication pill-less rule
      ctx.fillStyle = t.tagline;
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText(taglineText, CERT_W / 2, 826);

      // 8. Decree Body
      ctx.fillStyle = t.body;
      ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
      const lines = wrapLines(ctx, COPY.body, CERT_W - 304);
      let y = 886;
      for (const line of lines) {
        if (!line) {
          y += 18;
          continue;
        }
        ctx.fillText(line, CERT_W / 2, y);
        y += 43;
      }

      // Fine collector archive engraving above honors / seal
      ctx.fillStyle = t.footerMeta;
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(
        'ONE OF ONE  ·  PRIVATE KEEPSAKE EDITION  ·  NO. 0001 / 0001',
        CERT_W / 2,
        showStats && stats ? 1222 : 1296
      );

      // 9. Optional Live Journey Honors Strip with Hairline Dividers
      if (showStats && stats) {
        const sy = 1250;
        ctx.save();
        ctx.strokeStyle = t.cardBorder;
        ctx.fillStyle = t.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(180,122,42,0.075)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(178, sy, CERT_W - 356, 98, 22);
        ctx.fill();
        ctx.stroke();
        // Inner hairline gold rail inside Honors Strip
        ctx.strokeStyle = t.ornament;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(184, sy + 6, CERT_W - 368, 86, 17);
        ctx.stroke();
        ctx.globalAlpha = 1;

        const items = [
          { k: 'GAMES WON', v: `${stats.gamesWon}/15` },
          { k: 'ARCADE PTS', v: stats.totalScore.toLocaleString() },
          { k: 'SECRETS', v: `${stats.secretsFound}/10` },
          { k: 'GIFTS', v: `${stats.giftsOpened}/3` },
        ];
        const colW = (CERT_W - 356) / 4;
        items.forEach((it, idx) => {
          const cx = 178 + colW * (idx + 0.5);
          if (idx > 0) {
            ctx.strokeStyle = t.cardBorder;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(178 + colW * idx, sy + 20);
            ctx.lineTo(178 + colW * idx, sy + 78);
            ctx.stroke();
          }
          ctx.fillStyle = t.ornament;
          ctx.font = '700 26px "JetBrains Mono", monospace';
          ctx.fillText(it.v, cx, sy + 49);
          ctx.fillStyle = t.footerMeta;
          ctx.font = '600 12px "JetBrains Mono", monospace';
          ctx.fillText(it.k, cx, sy + 77);
        });
        ctx.restore();
      }

      // 10. Sculpted 3D Metallic Embossed Laurel Seal + Gold-Trimmed Silk Ribbons
      const sealY = showStats && stats ? 1488 : 1456;
      ctx.save();
      ctx.translate(CERT_W / 2, sealY);

      // Left & right silk ribbon tails with metallic edge stroke
      [
        { color: t.ribbonA, side: -1 },
        { color: t.ribbonB, side: 1 },
      ].forEach(({ color, side }) => {
        ctx.save();
        ctx.scale(side, 1);
        ctx.fillStyle = color;
        ctx.strokeStyle = t.ornament;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(42, 32);
        ctx.lineTo(80, 142);
        ctx.lineTo(40, 116);
        ctx.lineTo(10, 144);
        ctx.lineTo(6, 32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Golden Laurel Wreath
      drawLaurelWreath(ctx, 0, 0, 134, t.ornament);

      // Scalloped Outer Foil Medallion with 3D glow
      ctx.save();
      if (t.isDark) {
        ctx.shadowColor = t.glowA;
        ctx.shadowBlur = 24;
      }
      ctx.fillStyle = foil;
      ctx.beginPath();
      for (let i = 0; i < 56; i++) {
        const r = i % 2 === 0 ? 106 : 94;
        const a = (Math.PI * 2 * i) / 56;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Core disc
      ctx.fillStyle = t.sealCore;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = t.ornament;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.stroke();

      // Embossed specular wax highlight arc on upper-left rim
      ctx.save();
      ctx.strokeStyle = 'rgba(255,250,235,0.48)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 78, -Math.PI * 0.85, -Math.PI * 0.28);
      ctx.stroke();
      ctx.restore();

      // Curved Seal Ring Engraving (top & bottom both upright left-to-right)
      drawCurvedSealText(ctx, '★ CANDY KINGDOM ★', 62, -Math.PI * 0.84, Math.PI * 0.68, t.sealText, false);
      drawCurvedSealText(ctx, 'PARITA RESERVE · 27', 62, Math.PI * 0.82, Math.PI * 0.64, t.sealText, true);

      // Inner emblem disc
      ctx.strokeStyle = t.cardBorder;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = t.sealText;
      ctx.font = '700 36px "Fraunces", Georgia, serif';
      ctx.fillText('2027', 0, 8);
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText('AUTHENTIC', 0, -24);
      ctx.fillText('EDITION', 0, 30);
      ctx.restore();

      // 11. Signature & Authentic Archival Security Strip Footer
      ctx.fillStyle = t.subtitle;
      ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(COPY.closing, CERT_W / 2, 1664);

      ctx.fillStyle = t.sigColor;
      ctx.font = '600 84px "Great Vibes", Georgia, serif';
      ctx.fillText(COPY.signature, CERT_W / 2, 1742);

      ctx.strokeStyle = rule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(310, 1764);
      ctx.lineTo(CERT_W - 310, 1764);
      ctx.stroke();

      ctx.fillStyle = t.footerMeta;
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.fillText(COPY.serial, CERT_W / 2, 1796);

      // Fine holographic-style metallic authentication micro-bar
      const authGrad = ctx.createLinearGradient(340, 0, CERT_W - 340, 0);
      authGrad.addColorStop(0, 'rgba(245,204,112,0)');
      authGrad.addColorStop(0.25, t.ornament);
      authGrad.addColorStop(0.5, '#ffffff');
      authGrad.addColorStop(0.75, t.ornament);
      authGrad.addColorStop(1, 'rgba(245,204,112,0)');
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = authGrad;
      ctx.fillRect(360, 1814, CERT_W - 720, 4);
      ctx.restore();

      setRendered(true);
    },
    [stats]
  );

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = THEMES[theme].bgAsset;
    img.onload = () => {
      if (active) drawCertificate(theme, img, includeStats, dedication.text);
    };
    img.onerror = () => {
      if (active) drawCertificate(theme, null, includeStats, dedication.text);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) drawCertificate(theme, img.complete ? img : null, includeStats, dedication.text);
      });
    } else {
      drawCertificate(theme, null, includeStats, dedication.text);
    }
    return () => {
      active = false;
    };
  }, [theme, includeStats, dedication.text, drawCertificate]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement('a');
      link.download = `Parita-Royal-Certificate-2027-${theme}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      fireCelebrateBurst();
      onDownloaded();
    } catch {
      // Ignore tainted canvas errors
    }
  };

  return (
    <section
      className="relative min-h-[100svh] pt-20 pb-28 overflow-x-clip transition-colors duration-500"
      style={{ background: spec.pageBg, color: spec.uiInk }}
    >
      {/* Ultra-luxury animated gallery lighting (screen only) */}
      <div className="no-print fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Top museum ceiling spotlight cone */}
        <div
          className="absolute -top-10 left-1/2 -translate-x-1/2 w-[560px] h-[520px] blur-3xl opacity-50"
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${spec.glowA} 0%, transparent 68%)`,
          }}
        />
        <div
          className="absolute top-[16%] left-[10%] w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full blur-3xl animate-orb-drift"
          style={{ background: `radial-gradient(circle, ${spec.glowA} 0%, transparent 70%)` }}
        />
        <div
          className="absolute bottom-[10%] right-[8%] w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full blur-3xl animate-orb-drift"
          style={{
            background: `radial-gradient(circle, ${spec.glowB} 0%, transparent 70%)`,
            animationDelay: '-7s',
          }}
        />
        {[
          { left: '12%', top: '24%', size: 5, delay: '0s' },
          { left: '86%', top: '18%', size: 6, delay: '1.1s' },
          { left: '20%', top: '74%', size: 4, delay: '2.2s' },
          { left: '80%', top: '68%', size: 5, delay: '0.6s' },
          { left: '50%', top: '12%', size: 4, delay: '1.8s' },
          { left: '62%', top: '86%', size: 5, delay: '2.9s' },
          { left: '36%', top: '32%', size: 3.5, delay: '3.4s' },
        ].map((dot, idx) => (
          <span
            key={idx}
            className="absolute rounded-full animate-gold-sparkle"
            style={{
              left: dot.left,
              top: dot.top,
              width: `${dot.size}px`,
              height: `${dot.size}px`,
              animationDelay: dot.delay,
              backgroundColor: spec.ornament,
              boxShadow: `0 0 ${dot.size * 3.5}px ${spec.ornament}`,
            }}
          />
        ))}
      </div>

      {/* Golden celebration burst particles */}
      <div className="no-print fixed inset-0 pointer-events-none z-40 overflow-hidden" aria-hidden="true">
        {bursts.map((b) => (
          <span
            key={b.id}
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
            className="absolute text-3xl animate-petal-burst drop-shadow-lg"
          >
            {b.char}
          </span>
        ))}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <header className="no-print text-center max-w-3xl mx-auto animate-fade-up">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[11px] font-mono uppercase tracking-[0.24em] backdrop-blur-md"
            style={{
              borderColor: `${spec.ornament}55`,
              color: spec.eyebrow,
              backgroundColor: spec.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.78)',
            }}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>10 · Sugar Seal Vault · One of One</span>
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-5xl tracking-tight leading-tight">
            Royal Candy Couture Certificate
          </h1>
          <div className="mt-2.5 flex items-center justify-center gap-2.5" aria-hidden="true">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#d4a04a]" />
            <span className="w-2.5 h-2.5 rotate-45 bg-gradient-to-br from-[#fff2c8] to-[#c48b2f] shadow-sm" />
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#d4a04a]" />
          </div>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto" style={{ color: spec.uiSub }}>
            5 ultra-luxury editions — spun-gold filigree, crown sunburst halo, satin bow crest, sugar-crystal diamonds, embossed Candy Kingdom seal &amp; live 3D foil shine!
          </p>

          {/* 5 Luxury Edition Swatches */}
          <div
            className="mt-6 inline-flex flex-wrap justify-center items-center gap-1.5 p-1.5 rounded-2xl border backdrop-blur-md"
            style={{
              borderColor: `${spec.ornament}42`,
              backgroundColor: spec.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.88)',
            }}
          >
            <Palette className="w-4 h-4 ml-2 mr-1 opacity-75" />
            {(Object.keys(THEMES) as CertTheme[]).map((key) => {
              const t = THEMES[key];
              const active = theme === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    sfx.sparkle();
                    setTheme(key);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    active ? 'shadow-md scale-[1.03]' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={
                    active
                      ? { backgroundColor: t.swatch, color: '#14101f' }
                      : { color: spec.uiInk }
                  }
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/25"
                    style={{ backgroundColor: t.swatch }}
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Interactive 3D Tilt Museum Pedestal with Live Specular Foil Glare */}
          <div className="lg:col-span-7 flex flex-col items-center gap-3">
            <div
              className="relative flex items-center justify-center"
              style={{ perspective: '1200px' }}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
            >
              {/* Delicate rotating circular gold halo ring behind pedestal */}
              <div
                className="no-print pointer-events-none absolute w-[390px] h-[390px] sm:w-[490px] sm:h-[490px] rounded-full border border-dashed opacity-35 animate-ring-spin"
                style={{ borderColor: spec.ornament, animationDuration: '44s' }}
                aria-hidden="true"
              />
              {/* Soft breathing museum halo behind frame */}
              <div
                className="no-print pointer-events-none absolute -inset-4 rounded-[44px] blur-2xl opacity-60 animate-orb-drift"
                style={{ background: `radial-gradient(circle, ${spec.glowA} 0%, transparent 72%)` }}
                aria-hidden="true"
              />

              <div
                ref={frameRef}
                className="relative p-3.5 sm:p-5 rounded-[36px] shadow-[0_40px_110px_rgba(0,0,0,0.68)] border-2 ring-1 ring-inset ring-white/30 animate-seal-glow transition-transform duration-200 ease-out"
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                  borderColor: `${spec.ornament}b8`,
                  background: spec.isDark
                    ? `linear-gradient(145deg, ${spec.glowA}, rgba(18,8,24,0.96) 52%, rgba(8,4,14,0.98))`
                    : 'linear-gradient(145deg, #fffdf8, #ecd8c2)',
                }}
              >
                {/* 4 Metallic Museum Corner Bracket Clasps */}
                <span className="no-print pointer-events-none absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 rounded-tl-xl" style={{ borderColor: spec.ornament }} aria-hidden="true" />
                <span className="no-print pointer-events-none absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 rounded-tr-xl" style={{ borderColor: spec.ornament }} aria-hidden="true" />
                <span className="no-print pointer-events-none absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 rounded-bl-xl" style={{ borderColor: spec.ornament }} aria-hidden="true" />
                <span className="no-print pointer-events-none absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 rounded-br-xl" style={{ borderColor: spec.ornament }} aria-hidden="true" />
                <div
                  className="relative w-full max-w-[360px] sm:max-w-[420px] rounded-[24px] overflow-hidden shadow-2xl border"
                  style={{ borderColor: `${spec.ornament}66` }}
                >
                  <canvas
                    ref={canvasRef}
                    className="w-full h-auto block"
                    aria-label="Parita Luxury New Year 2027 Certificate 9:16"
                  />
                  {/* Live cursor-tracked specular 24K foil glare */}
                  <div
                    className="no-print pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: tilt.active ? 0.65 : 0.25,
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,250,230,0.34) 0%, transparent 52%)`,
                    }}
                    aria-hidden="true"
                  />
                  {/* Sweeping diagonal luxury metallic foil sheen */}
                  <div
                    className="no-print pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/24 to-transparent animate-cert-sheen"
                    aria-hidden="true"
                  />
                  {/* Corner diamond glint */}
                  <span
                    className="no-print pointer-events-none absolute top-4 right-5 w-2.5 h-2.5 rounded-full animate-twinkle"
                    style={{
                      backgroundColor: spec.isDark ? '#fff8dd' : spec.ornament,
                      boxShadow: `0 0 18px 5px ${spec.ornament}`,
                    }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>

            <div
              className="no-print px-5 py-2 rounded-full border text-[10px] font-mono font-bold tracking-[0.22em] uppercase text-center shadow-lg"
              style={{
                borderColor: `${spec.ornament}66`,
                backgroundColor: spec.isDark ? 'rgba(20,10,24,0.88)' : 'rgba(255,250,240,0.92)',
                color: spec.ornament,
              }}
            >
              ✦ Archival One-of-One Keepsake · Parita 2027 ✦
            </div>
            <p className="no-print text-[11px] font-mono opacity-65 text-center">
              Tilt or glide over the certificate to catch the live 24K foil light ✨
            </p>
          </div>

          {/* Concierge Details & Download Panel */}
          <div className="no-print lg:col-span-5 space-y-5">
            <div
              className="relative rounded-[30px] border-2 p-6 sm:p-7 shadow-[0_28px_72px_rgba(0,0,0,0.38)] backdrop-blur-md space-y-5 overflow-hidden"
              style={{
                backgroundColor: spec.isDark ? 'rgba(12,14,28,0.88)' : 'rgba(255,255,255,0.95)',
                borderColor: `${spec.ornament}70`,
              }}
            >
              <span className="pointer-events-none absolute inset-2 rounded-[22px] border" style={{ borderColor: `${spec.ornament}2e` }} aria-hidden="true" />
              <span className="pointer-events-none absolute top-3.5 left-3.5 w-1.5 h-1.5 rotate-45" style={{ backgroundColor: spec.ornament }} aria-hidden="true" />
              <span className="pointer-events-none absolute top-3.5 right-3.5 w-1.5 h-1.5 rotate-45" style={{ backgroundColor: spec.ornament }} aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-3.5 left-3.5 w-1.5 h-1.5 rotate-45" style={{ backgroundColor: spec.ornament }} aria-hidden="true" />
              <span className="pointer-events-none absolute bottom-3.5 right-3.5 w-1.5 h-1.5 rotate-45" style={{ backgroundColor: spec.ornament }} aria-hidden="true" />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2" style={{ color: spec.ornament }}>
                  <Award className="w-5 h-5" />
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em] font-bold">
                    1080 × 1920 · 4K Print
                  </span>
                </div>
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-full border"
                  style={{ borderColor: `${spec.ornament}48`, color: spec.ornament }}
                >
                  <ShieldCheck className="w-3 h-3" /> Edition 0001
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl leading-snug">
                  Own Your Royal Keepsake
                </h2>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed" style={{ color: spec.uiSub }}>
                  Bespoke woven marble, silk &amp; velvet artwork paired with Swiss-style guilloché rosettes, curved archive wax seal, aur Abhimanyu ki calligraphy signature.
                </p>
              </div>

              {/* Dedication Title Switcher */}
              <div className="space-y-2">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em]" style={{ color: spec.eyebrow }}>
                  Honoree Title
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {DEDICATIONS.map((d) => {
                    const active = d.id === dedicationId;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          sfx.click();
                          setDedicationId(d.id);
                        }}
                        className="px-2 py-2 rounded-xl border text-[11px] font-semibold transition cursor-pointer"
                        style={
                          active
                            ? {
                                backgroundColor: spec.swatch,
                                borderColor: spec.swatch,
                                color: '#14101f',
                              }
                            : {
                                borderColor: `${spec.ornament}32`,
                                backgroundColor: spec.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(180,122,42,0.05)',
                                color: spec.uiInk,
                              }
                        }
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toggle live Candy Kingdom stats baked into PNG */}
              {stats && (
                <label
                  className="flex items-center justify-between gap-3 rounded-2xl border p-3.5 cursor-pointer"
                  style={{
                    borderColor: `${spec.ornament}32`,
                    backgroundColor: spec.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(180,122,42,0.06)',
                  }}
                >
                  <div>
                    <p className="text-xs font-bold">Show Candy Kingdom Honors</p>
                    <p className="text-[11px] opacity-70">Include your games, score, secrets &amp; gifts</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeStats}
                    onChange={(e) => {
                      sfx.click();
                      setIncludeStats(e.target.checked);
                    }}
                    className="w-4 h-4 accent-[#d69d36] cursor-pointer"
                  />
                </label>
              )}

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={!rendered}
                  className="group relative overflow-hidden w-full inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl text-sm font-extrabold shadow-[0_12px_34px_rgba(242,196,109,0.34)] hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
                  style={{
                    color: spec.isDark ? '#14101f' : '#fffaf2',
                    background: spec.isDark
                      ? `linear-gradient(135deg, ${spec.foilStops[0]} 0%, ${spec.foilStops[2]} 55%, ${spec.foilStops[1]} 100%)`
                      : 'linear-gradient(135deg, #8b3b5d 0%, #b55479 52%, #9a691e 100%)',
                  }}
                >
                  <span
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/38 to-transparent animate-cert-sheen"
                    aria-hidden="true"
                  />
                  <Download className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">Download {spec.label} Edition</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      window.print();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl border text-xs font-semibold transition cursor-pointer hover:opacity-90"
                    style={{
                      borderColor: `${spec.ornament}45`,
                      backgroundColor: spec.isDark ? 'rgba(255,255,255,0.06)' : '#fff9f0',
                      color: spec.uiInk,
                    }}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Save PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={fireCelebrateBurst}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl border text-xs font-semibold transition cursor-pointer hover:opacity-90"
                    style={{
                      borderColor: `${spec.ornament}45`,
                      backgroundColor: spec.isDark ? 'rgba(255,255,255,0.06)' : '#fff9f0',
                      color: spec.ornament,
                    }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Celebrate ✨</span>
                  </button>
                </div>
              </div>

              {certificateDownloaded && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3fd49b]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Saved to your device in Ultra HD!</span>
                </p>
              )}
            </div>

            <div
              className="rounded-2xl border p-5 flex items-start gap-3"
              style={{
                borderColor: `${spec.ornament}35`,
                backgroundColor: spec.isDark ? 'rgba(242,196,109,0.08)' : 'rgba(255,255,255,0.85)',
              }}
            >
              <Sparkles className="w-5 h-5 shrink-0 mt-0.5" style={{ color: spec.ornament }} />
              <p className="text-xs leading-relaxed" style={{ color: spec.uiSub }}>
                Thank you for completing all 10 realms of{' '}
                <strong style={{ color: spec.uiInk }}>Parita&apos;s Grand Luxury Candy World 2027</strong>. Keep smiling, keep shining, and come back whenever you want a laugh or a high score!
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
