import React, { useEffect, useRef } from 'react';

export type WelcomeSceneId = 'castle' | 'aurora' | 'sakura' | 'fireworks';

export interface WelcomeSceneMeta {
  id: WelcomeSceneId;
  label: string;
  swatch: string;
  accent: string;
}

export const WELCOME_SCENES: WelcomeSceneMeta[] = [
  { id: 'castle', label: 'Moonlit Sky', swatch: 'from-[#1a2257] via-[#4a2f78] to-[#f2c46d]', accent: '#ffe066' },
  { id: 'aurora', label: 'Aurora', swatch: 'from-[#0e2a47] via-[#2ab7a9] to-[#a78bfa]', accent: '#6ee7d8' },
  { id: 'sakura', label: 'Sakura', swatch: 'from-[#34163e] via-[#9d426c] to-[#ffc2d9]', accent: '#ffb3cf' },
  { id: 'fireworks', label: 'Gala Sky', swatch: 'from-[#111234] via-[#46215c] to-[#ffbe5c]', accent: '#ffd166' },
];

interface WelcomeAnimatedBgProps {
  scene: WelcomeSceneId;
  burstRef: React.MutableRefObject<Array<{ x: number; y: number; at: number }>>;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

interface Lantern {
  x: number;
  y: number;
  vy: number;
  sway: number;
  size: number;
  alpha: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  sway: number;
  tint: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: string;
  isStar?: boolean;
}

interface FireworkRocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  scale: number;
  color: string;
}

function makeGlowSprite(size: number, rgb: string, peakAlpha: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (octx) {
    const r = size / 2;
    const g = octx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, `rgba(${rgb}, ${peakAlpha})`);
    g.addColorStop(0.4, `rgba(${rgb}, ${peakAlpha * 0.42})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    octx.fillStyle = g;
    octx.fillRect(0, 0, size, size);
  }
  return off;
}

function drawRoundedLantern(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = Math.min(w * 0.42, 4);
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + r, y - h / 2);
  ctx.lineTo(x + w / 2 - r, y - h / 2);
  ctx.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
  ctx.lineTo(x + w / 2, y + h / 2 - r * 0.6);
  ctx.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r * 0.6, y + h / 2);
  ctx.lineTo(x - w / 2 + r * 0.6, y + h / 2);
  ctx.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r * 0.6);
  ctx.lineTo(x - w / 2, y - h / 2 + r);
  ctx.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
  ctx.closePath();
  ctx.fill();
}

function drawTinyStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.34;
    const ang = (Math.PI * i) / 4;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCastleSilhouette(ctx: CanvasRenderingContext2D, w: number, h: number, horizonY: number) {
  const cx = w * 0.5;
  const s = Math.min(1.15, Math.max(0.68, w / 920));
  ctx.save();
  ctx.fillStyle = '#090b1f';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, horizonY - 14 * s);

  // Rolling hills
  ctx.quadraticCurveTo(w * 0.14, horizonY - 46 * s, w * 0.28, horizonY - 16 * s);
  ctx.quadraticCurveTo(w * 0.36, horizonY - 30 * s, cx - 108 * s, horizonY - 18 * s);
  ctx.lineTo(cx - 108 * s, horizonY + 8);
  ctx.lineTo(cx + 108 * s, horizonY + 8);
  ctx.lineTo(cx + 108 * s, horizonY - 18 * s);
  ctx.quadraticCurveTo(w * 0.66, horizonY - 32 * s, w * 0.78, horizonY - 14 * s);
  ctx.quadraticCurveTo(w * 0.9, horizonY - 44 * s, w, horizonY - 16 * s);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Enchanted castle base & spires
  const drawTower = (tx: number, tw: number, th: number, spireH: number) => {
    ctx.fillStyle = '#0b0e26';
    ctx.fillRect(tx - tw / 2, horizonY - th, tw, th + 6);
    ctx.beginPath();
    ctx.moveTo(tx - tw * 0.64, horizonY - th);
    ctx.lineTo(tx, horizonY - th - spireH);
    ctx.lineTo(tx + tw * 0.64, horizonY - th);
    ctx.closePath();
    ctx.fill();
  };

  drawTower(cx - 82 * s, 26 * s, 72 * s, 44 * s);
  drawTower(cx + 82 * s, 26 * s, 72 * s, 44 * s);
  drawTower(cx - 46 * s, 32 * s, 102 * s, 54 * s);
  drawTower(cx + 46 * s, 32 * s, 102 * s, 54 * s);
  ctx.fillStyle = '#0b0e26';
  ctx.fillRect(cx - 72 * s, horizonY - 62 * s, 144 * s, 66 * s);
  drawTower(cx, 44 * s, 134 * s, 72 * s);

  // Warm glowing castle windows
  ctx.fillStyle = 'rgba(255, 224, 128, 0.78)';
  const winCoords = [
    [-82, -48], [82, -48], [-46, -78], [46, -78], [-46, -50], [46, -50],
    [0, -108], [0, -82], [-20, -40], [20, -40],
  ];
  for (const [wx, wy] of winCoords) {
    ctx.beginPath();
    ctx.arc(cx + wx * s, horizonY + wy * s, 2.8 * s, Math.PI, 0);
    ctx.lineTo(cx + (wx + 2.8) * s, horizonY + (wy + 6) * s);
    ctx.lineTo(cx + (wx - 2.8) * s, horizonY + (wy + 6) * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMountainRange(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseY: number,
  color: string,
  peaks: number[]
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, baseY - peaks[0]);
  const step = w / (peaks.length - 1);
  for (let i = 1; i < peaks.length; i++) {
    const xPrev = (i - 1) * step;
    const xCur = i * step;
    const yPrev = baseY - peaks[i - 1];
    const yCur = baseY - peaks[i];
    ctx.quadraticCurveTo((xPrev + xCur) / 2, Math.min(yPrev, yCur) - 8, xCur, yCur);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

export const WelcomeAnimatedBg: React.FC<WelcomeAnimatedBgProps> = ({ scene, burstRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Cached glow sprites — zero shadowBlur cost!
    const goldGlow = makeGlowSprite(128, '255, 224, 128', 0.45);
    const pinkGlow = makeGlowSprite(128, '255, 168, 204', 0.36);
    const tealGlow = makeGlowSprite(128, '105, 235, 215', 0.34);
    const moonGlow = makeGlowSprite(256, '255, 242, 198', 0.32);
    const sakuraMoonGlow = makeGlowSprite(256, '255, 196, 218', 0.34);

    const starPalette =
      scene === 'aurora'
        ? ['#e0fff9', '#a5f3fc', '#fde68a', '#e9d5ff']
        : scene === 'sakura'
        ? ['#fff0f6', '#ffd6e6', '#ffe8a3', '#ffffff']
        : ['#fff7d6', '#f2c46d', '#ffc2d9', '#dbeafe'];

    const starCount = width < 640 ? 64 : 115;
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.78),
      r: Math.random() * 1.65 + 0.45,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.02,
      color: starPalette[Math.floor(Math.random() * starPalette.length)],
    }));

    const lanternCount = scene === 'sakura' ? 3 : width < 640 ? 6 : 11;
    const lanterns: Lantern[] = Array.from({ length: lanternCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.22 + Math.random() * 0.28,
      sway: Math.random() * Math.PI * 2,
      size: 7 + Math.random() * 7,
      alpha: 0.5 + Math.random() * 0.38,
    }));

    const petalColors = ['#ffd6e7', '#ffb3cf', '#ff8fb8', '#fff0f6', '#ffe6a3'];
    const petalCount = scene === 'sakura' ? (width < 640 ? 28 : 48) : 0;
    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.4 + Math.random() * 0.8,
      vy: 0.65 + Math.random() * 1.1,
      size: 4.5 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      sway: Math.random() * Math.PI * 2,
      tint: petalColors[Math.floor(Math.random() * petalColors.length)],
    }));

    const butterflies: Butterfly[] =
      scene === 'castle' || scene === 'sakura'
        ? Array.from({ length: width < 640 ? 3 : 5 }, (_, i) => ({
            x: width * (0.15 + Math.random() * 0.7),
            y: height * (0.28 + Math.random() * 0.42),
            vx: (i % 2 === 0 ? 1 : -1) * (0.35 + Math.random() * 0.32),
            vy: (Math.random() - 0.5) * 0.18,
            phase: Math.random() * Math.PI * 2,
            scale: 0.75 + Math.random() * 0.4,
            color: i % 2 === 0 ? '#ffe699' : '#ffc2dd',
          }))
        : [];

    const shootingStars: ShootingStar[] = [];
    const burstParticles: BurstParticle[] = [];
    const rockets: FireworkRocket[] = [];

    let nextShootAt = 2400;
    let nextRocketAt = 400;
    let lastTime = performance.now();
    let rafId = 0;

    const spawnBurst = (bx: number, by: number, colors: string[], count = 18, speed = 3.2) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.32;
        const sp = (0.45 + Math.random() * 0.9) * speed;
        burstParticles.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          r: 2.2 + Math.random() * 3,
          life: 0,
          maxLife: 44 + Math.random() * 24,
          color: colors[i % colors.length],
          isStar: i % 4 === 0,
        });
      }
      if (burstParticles.length > 260) {
        burstParticles.splice(0, burstParticles.length - 260);
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(2.0, Math.max(0.25, (now - lastTime) / 16.67));
      lastTime = now;
      const t = now * 0.001;

      // Consume queued interactive sky taps
      while (burstRef.current.length > 0) {
        const req = burstRef.current.shift();
        if (req) {
          const cols =
            scene === 'aurora'
              ? ['#6ee7d8', '#a5f3fc', '#ffe066', '#c4b5fd']
              : scene === 'sakura'
              ? ['#ffb3cf', '#fff0f6', '#ffe066', '#ff85b3']
              : ['#ffe066', '#fff5d6', '#ffb3cf', '#7bdff2'];
          spawnBurst(req.x, req.y, cols, 22, 3.8);
        }
      }

      // 1) Rich Scene Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      if (scene === 'aurora') {
        sky.addColorStop(0, '#040a1a');
        sky.addColorStop(0.45, '#0b1e38');
        sky.addColorStop(0.78, '#13284a');
        sky.addColorStop(1, '#091124');
      } else if (scene === 'sakura') {
        sky.addColorStop(0, '#140c29');
        sky.addColorStop(0.38, '#2d1542');
        sky.addColorStop(0.72, '#5c234d');
        sky.addColorStop(1, '#220f2b');
      } else if (scene === 'fireworks') {
        sky.addColorStop(0, '#06081b');
        sky.addColorStop(0.48, '#141136');
        sky.addColorStop(0.8, '#261742');
        sky.addColorStop(1, '#0b0a1f');
      } else {
        // Moonlit castle wonderland
        sky.addColorStop(0, '#070b22');
        sky.addColorStop(0.42, '#13163d');
        sky.addColorStop(0.74, '#241a4a');
        sky.addColorStop(1, '#0a0d24');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 2) Ambient drifting nebulae (cached sprites)
      const neb1X = width * 0.25 + Math.sin(t * 0.18) * 38;
      const neb1Y = height * 0.3 + Math.cos(t * 0.14) * 24;
      const neb2X = width * 0.76 + Math.cos(t * 0.16) * 42;
      const neb2Y = height * 0.36 + Math.sin(t * 0.19) * 28;
      const nSize = Math.max(width, height) * 0.56;
      ctx.globalAlpha = 0.42;
      ctx.drawImage(scene === 'aurora' ? tealGlow : pinkGlow, neb1X - nSize / 2, neb1Y - nSize / 2, nSize, nSize);
      ctx.drawImage(scene === 'sakura' ? pinkGlow : goldGlow, neb2X - nSize / 2, neb2Y - nSize / 2, nSize, nSize);
      ctx.globalAlpha = 1;

      // 3) Aurora Ribbons for 'aurora' scene
      if (scene === 'aurora') {
        const bands = [
          { yBase: height * 0.26, amp: 34, freq: 0.0042, speed: 0.55, color: 'rgba(64, 224, 208, 0.20)', h: 120 },
          { yBase: height * 0.34, amp: 42, freq: 0.0034, speed: -0.42, color: 'rgba(167, 139, 250, 0.18)', h: 135 },
          { yBase: height * 0.22, amp: 28, freq: 0.0052, speed: 0.68, color: 'rgba(255, 179, 207, 0.11)', h: 95 },
        ];
        for (const b of bands) {
          ctx.beginPath();
          ctx.moveTo(0, b.yBase + b.h);
          for (let x = 0; x <= width + 24; x += 24) {
            const wave = Math.sin(x * b.freq + t * b.speed) * b.amp + Math.sin(x * b.freq * 1.9 - t * 0.35) * 14;
            ctx.lineTo(x, b.yBase + wave);
          }
          ctx.lineTo(width, b.yBase + b.h + 40);
          ctx.closePath();
          const ag = ctx.createLinearGradient(0, b.yBase - b.amp, 0, b.yBase + b.h);
          ag.addColorStop(0, 'rgba(0,0,0,0)');
          ag.addColorStop(0.32, b.color);
          ag.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = ag;
          ctx.fill();
        }
      }

      // 4) Glowing Moon (Castle & Sakura scenes)
      if (scene === 'castle' || scene === 'sakura') {
        const mx = scene === 'sakura' ? width * 0.5 : width * 0.78;
        const my = scene === 'sakura' ? height * 0.28 : height * 0.2;
        const mr = scene === 'sakura' ? (width < 640 ? 54 : 84) : width < 640 ? 28 : 42;
        const glowR = mr * 4.2;
        ctx.drawImage(scene === 'sakura' ? sakuraMoonGlow : moonGlow, mx - glowR / 2, my - glowR / 2, glowR, glowR);

        const mg = ctx.createRadialGradient(mx - mr * 0.25, my - mr * 0.25, mr * 0.1, mx, my, mr);
        mg.addColorStop(0, '#fffdf2');
        mg.addColorStop(0.7, scene === 'sakura' ? '#ffdbe8' : '#ffe9ad');
        mg.addColorStop(1, scene === 'sakura' ? '#f5a8c5' : '#f2c46d');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5) Twinkling Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!prefersReduced) s.phase += s.speed * dt;
        const a = prefersReduced ? 0.6 : 0.25 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.72;
        ctx.globalAlpha = a;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 6) Shooting Stars
      if (!prefersReduced && now >= nextShootAt) {
        nextShootAt = now + 3800 + Math.random() * 4400;
        shootingStars.push({
          x: width * (0.45 + Math.random() * 0.52),
          y: height * (0.04 + Math.random() * 0.28),
          vx: -(6.8 + Math.random() * 3.5),
          vy: 3.1 + Math.random() * 1.8,
          life: 0,
          maxLife: 42 + Math.random() * 16,
        });
      }
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const ss = shootingStars[i];
        ss.x += ss.vx * dt;
        ss.y += ss.vy * dt;
        ss.life += dt;
        const p = ss.life / ss.maxLife;
        if (p >= 1) {
          shootingStars.splice(i, 1);
          continue;
        }
        const alpha = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
        const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 11, ss.y - ss.vy * 11);
        grad.addColorStop(0, `rgba(255, 248, 214, ${alpha.toFixed(2)})`);
        grad.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 11, ss.y - ss.vy * 11);
        ctx.stroke();
      }

      // 7) Gentle Celebration Fireworks for 'fireworks' scene
      if (scene === 'fireworks' && !prefersReduced) {
        if (now >= nextRocketAt) {
          nextRocketAt = now + 900 + Math.random() * 1050;
          const colors = ['#ffe066', '#ff9ec4', '#7bdff2', '#e0b3ff', '#ffd166'];
          rockets.push({
            x: width * (0.14 + Math.random() * 0.72),
            y: height * 0.9,
            vy: -(7.2 + Math.random() * 2.4),
            targetY: height * (0.14 + Math.random() * 0.34),
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }
        for (let i = rockets.length - 1; i >= 0; i--) {
          const rk = rockets[i];
          rk.y += rk.vy * dt;
          ctx.fillStyle = rk.color;
          ctx.beginPath();
          ctx.arc(rk.x, rk.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
          if (rk.y <= rk.targetY) {
            spawnBurst(rk.x, rk.y, [rk.color, '#fff6d6', '#ffd1e8'], 28, 3.6);
            rockets.splice(i, 1);
          }
        }
      }

      // 8) Horizon Landscape & Animated Water Reflections
      const horizonY = height * 0.8;
      if (scene === 'castle') {
        drawCastleSilhouette(ctx, width, height, horizonY);
        // Shimmering moonlit river below castle
        const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
        waterGrad.addColorStop(0, '#0c1538');
        waterGrad.addColorStop(1, '#070a1c');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, horizonY, width, height - horizonY);

        for (let r = 0; r < 16; r++) {
          const ry = horizonY + 8 + r * ((height - horizonY - 12) / 16);
          const rw = 40 + r * 14 + Math.sin(t * 2 + r) * 18;
          const rx = width * 0.78 + Math.sin(t * 1.4 + r * 0.8) * 14;
          ctx.fillStyle = `rgba(255, 232, 165, ${(0.22 - r * 0.011).toFixed(3)})`;
          ctx.fillRect(rx - rw / 2, ry, rw, 2);
        }
      } else if (scene === 'aurora') {
        drawMountainRange(ctx, width, height, horizonY + 12, '#071426', [46, 86, 58, 108, 72, 92, 48]);
        const lake = ctx.createLinearGradient(0, horizonY + 12, 0, height);
        lake.addColorStop(0, '#0d2638');
        lake.addColorStop(1, '#060c1a');
        ctx.fillStyle = lake;
        ctx.fillRect(0, horizonY + 12, width, height - horizonY);
        for (let r = 0; r < 10; r++) {
          const ry = horizonY + 20 + r * ((height - horizonY) / 11);
          ctx.fillStyle = r % 2 === 0 ? 'rgba(110, 231, 216, 0.14)' : 'rgba(167, 139, 250, 0.12)';
          const rw = 90 + Math.sin(t * 1.5 + r) * 40;
          ctx.fillRect(width * (0.28 + (r % 3) * 0.22) - rw / 2, ry, rw, 2.2);
        }
      } else if (scene === 'sakura') {
        drawMountainRange(ctx, width, height, horizonY + 20, '#240f2c', [34, 62, 48, 78, 52, 68, 36]);
        drawMountainRange(ctx, width, height, horizonY + 34, '#180a21', [22, 42, 30, 56, 36, 44, 24]);
      } else {
        drawMountainRange(ctx, width, height, horizonY + 24, '#0c0b22', [26, 58, 36, 68, 44, 54, 28]);
      }

      // 9) Rising Golden Sky Lanterns
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i];
        if (!prefersReduced) {
          l.y -= l.vy * dt;
          l.sway += 0.012 * dt;
          l.x += Math.sin(l.sway) * 0.35 * dt;
          if (l.y < -36) {
            l.y = height + 30;
            l.x = Math.random() * width;
          }
        }
        const gSize = l.size * 6;
        ctx.globalAlpha = l.alpha * 0.75;
        ctx.drawImage(goldGlow, l.x - gSize / 2, l.y - gSize / 2, gSize, gSize);
        ctx.globalAlpha = Math.min(0.9, l.alpha);
        ctx.fillStyle = '#ffe599';
        drawRoundedLantern(ctx, l.x, l.y, l.size * 0.85, l.size * 1.15);
      }
      ctx.globalAlpha = 1;

      // 10) Fluttering Sakura Petals
      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        if (!prefersReduced) {
          pt.sway += 0.024 * dt;
          pt.x += (pt.vx + Math.sin(pt.sway) * 0.85) * dt;
          pt.y += pt.vy * dt;
          pt.rot += pt.vRot * dt;
          if (pt.y > height + 20) {
            pt.y = -18;
            pt.x = Math.random() * width;
          }
          if (pt.x > width + 20) pt.x = -18;
        }
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.tint;
        ctx.globalAlpha = 0.86;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 11) Delicate Golden/Rose Butterflies
      for (let i = 0; i < butterflies.length; i++) {
        const b = butterflies[i];
        if (!prefersReduced) {
          b.phase += 0.16 * dt;
          b.x += b.vx * dt;
          b.y += (b.vy + Math.sin(t * 2 + i) * 0.25) * dt;
          if (b.x < -30) b.x = width + 30;
          if (b.x > width + 30) b.x = -30;
        }
        const wing = 0.35 + Math.abs(Math.sin(b.phase)) * 0.65;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(b.scale, b.scale);
        ctx.fillStyle = b.color;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(-5 * wing, -2, 6 * wing, 3.8, -0.4, 0, Math.PI * 2);
        ctx.ellipse(5 * wing, -2, 6 * wing, 3.8, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // 12) Fireworks & Interactive Tap Star Bursts
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.life += dt;
        bp.x += bp.vx * dt;
        bp.y += bp.vy * dt;
        bp.vy += 0.045 * dt;
        bp.vx *= Math.pow(0.985, dt);
        const a = Math.max(0, 1 - bp.life / bp.maxLife);
        if (a <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = a;
        if (bp.isStar) {
          drawTinyStar(ctx, bp.x, bp.y, bp.r * 1.9, bp.color);
        } else {
          ctx.fillStyle = bp.color;
          ctx.beginPath();
          ctx.arc(bp.x, bp.y, bp.r * (0.4 + 0.6 * a), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (!prefersReduced) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    drawFrame(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [scene, burstRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};
