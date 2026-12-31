import React from 'react';

interface StickerFrameProps {
  children: React.ReactNode;
  accent?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  tilt?: number;
  className?: string;
  glow?: boolean;
}

const SIZE_CLS: Record<NonNullable<StickerFrameProps['size']>, string> = {
  xs: 'h-7 w-7 rounded-lg',
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-12 w-12 rounded-2xl',
  lg: 'h-16 w-16 rounded-2xl',
  xl: 'h-24 w-24 rounded-3xl',
};

/**
 * Embossed die-cut enchanted sticker medallion with metallic rim,
 * soft inner highlight, and warm studio depth shadow.
 */
export const StickerBadge: React.FC<StickerFrameProps> = ({
  children,
  accent = '#f2c46d',
  size = 'md',
  tilt = 0,
  className = '',
  glow = false,
}) => (
  <span
    style={{
      borderColor: `${accent}88`,
      background: `radial-gradient(circle at 30% 24%, rgba(255,255,255,0.22), ${accent}24 58%, rgba(16,14,34,0.88) 100%)`,
      boxShadow: glow
        ? `0 10px 26px -6px ${accent}70, inset 0 1px 0 rgba(255,255,255,0.45)`
        : `0 6px 18px -6px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.35)`,
      transform: tilt ? `rotate(${tilt}deg)` : undefined,
    }}
    className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border-[1.5px] ${SIZE_CLS[size]} ${className}`}
  >
    {/* Subtle diagonal gloss sheen */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -left-1/3 -top-1/2 h-[140%] w-[90%] rotate-[24deg] bg-gradient-to-r from-transparent via-white/18 to-transparent"
    />
    <span className="relative z-10 flex h-[74%] w-[74%] items-center justify-center">
      {children}
    </span>
  </span>
);

/* =========================================================================
   Custom Illustrated Vector Art Pieces (Rich multi-layer SVGs)
   ========================================================================= */

export const StickerIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'h-full w-full',
}) => {
  switch (name) {
    /* ---------- 15 Games Kingdom Icons ---------- */
    case 'find-different-one':
    case 'hide-and-seek':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <radialGradient id="hsGlass" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#e6f9ff" stopOpacity="0.92" />
              <stop offset="65%" stopColor="#7bdff2" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#28466e" stopOpacity="0.55" />
            </radialGradient>
            <linearGradient id="hsGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff4b8" />
              <stop offset="100%" stopColor="#c98826" />
            </linearGradient>
          </defs>
          <path d="M39 39 L55 55" stroke="url(#hsGold)" strokeWidth="7" strokeLinecap="round" />
          <path d="M39 39 L55 55" stroke="#6b420c" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.45" />
          <circle cx="27" cy="27" r="18" fill="url(#hsGlass)" stroke="url(#hsGold)" strokeWidth="4.5" />
          <path d="M18 19 C21 15 26 14 31 16" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeOpacity="0.82" />
          <path d="M27 21 L29 25 L33 27 L29 29 L27 33 L25 29 L21 27 L25 25 Z" fill="#ffe066" />
        </svg>
      );

    case 'royal-air-hockey':
    case 'soccer':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <radialGradient id="fbBody" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#e3e8ee" />
              <stop offset="100%" stopColor="#9aa7b8" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill="url(#fbBody)" stroke="#1b263b" strokeWidth="2.5" />
          <polygon points="32,20 42,27 38,39 26,39 22,27" fill="#1e293b" />
          <path d="M32 20 L32 9 M42 27 L53 23 M38 39 L45 50 M26 39 L19 50 M22 27 L11 23" stroke="#1e293b" strokeWidth="2.6" />
          <polygon points="24,11 32,8 40,11 36,15 28,15" fill="#1e293b" opacity="0.85" />
          <ellipse cx="23" cy="19" rx="6" ry="3" transform="rotate(-28 23 19)" fill="#ffffff" opacity="0.7" />
        </svg>
      );

    case 'glove':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="gvGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe58f" />
              <stop offset="100%" stopColor="#e08d22" />
            </linearGradient>
          </defs>
          <path d="M18 46 V24 a4 4 0 0 1 8 0 V18 a4 4 0 0 1 8 0 V16 a4 4 0 0 1 8 0 V22 a4 4 0 0 1 8 0 V40 C50 48 44 54 34 54 H26 C20 54 18 50 18 46 Z" fill="url(#gvGrad)" stroke="#5c3605" strokeWidth="2.5" />
          <path d="M18 36 L11 30 a4 4 0 0 1 5 -6 L20 29" fill="url(#gvGrad)" stroke="#5c3605" strokeWidth="2.5" />
          <rect x="20" y="45" width="26" height="6" rx="3" fill="#ffffff" stroke="#5c3605" strokeWidth="1.5" />
        </svg>
      );

    case 'chocolate-rain':
    case 'chocolate':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="chBar" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9c5933" />
              <stop offset="55%" stopColor="#5e3018" />
              <stop offset="100%" stopColor="#301609" />
            </linearGradient>
            <linearGradient id="chFoil" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe99e" />
              <stop offset="100%" stopColor="#d18b22" />
            </linearGradient>
          </defs>
          <rect x="14" y="8" width="36" height="48" rx="6" fill="url(#chBar)" stroke="#241007" strokeWidth="2" />
          <rect x="19" y="13" width="11" height="10" rx="2" fill="#824626" stroke="#3c1b0c" strokeWidth="1.2" />
          <rect x="34" y="13" width="11" height="10" rx="2" fill="#824626" stroke="#3c1b0c" strokeWidth="1.2" />
          <rect x="19" y="26" width="11" height="10" rx="2" fill="#703b1f" stroke="#3c1b0c" strokeWidth="1.2" />
          <rect x="34" y="26" width="11" height="10" rx="2" fill="#703b1f" stroke="#3c1b0c" strokeWidth="1.2" />
          {/* Torn gold foil wrapper */}
          <path d="M12 36 L22 39 L30 33 L41 39 L52 34 V56 a4 4 0 0 1 -4 4 H16 a4 4 0 0 1 -4 -4 Z" fill="url(#chFoil)" stroke="#7a4c09" strokeWidth="1.8" />
          <path d="M12 43 H52 V56 a4 4 0 0 1 -4 4 H16 a4 4 0 0 1 -4 -4 Z" fill="#a82c56" />
          <path d="M20 16 H25" stroke="#ffdfc2" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.6" />
        </svg>
      );

    case 'memory-magic':
    case 'memory-duel':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="mcFront" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff7e2" />
              <stop offset="100%" stopColor="#e5d0ff" />
            </linearGradient>
            <linearGradient id="mcBack" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7251a1" />
              <stop offset="100%" stopColor="#2c1d52" />
            </linearGradient>
          </defs>
          <rect x="10" y="14" width="28" height="38" rx="5" transform="rotate(-12 24 33)" fill="url(#mcBack)" stroke="#ffe082" strokeWidth="2.4" />
          <rect x="24" y="12" width="28" height="38" rx="5" transform="rotate(8 38 31)" fill="url(#mcFront)" stroke="#d49e38" strokeWidth="2.4" />
          <path d="M38 22 L41 28 L47 31 L41 34 L38 40 L35 34 L29 31 L35 28 Z" fill="#c94f86" />
        </svg>
      );

    case 'magical-treasure-hunt':
    case 'treasure-hunt':
    case 'key':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="kyGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff7be" />
              <stop offset="50%" stopColor="#f2c44e" />
              <stop offset="100%" stopColor="#9c620a" />
            </linearGradient>
          </defs>
          <circle cx="22" cy="24" r="13" fill="none" stroke="url(#kyGold)" strokeWidth="6" />
          <circle cx="22" cy="24" r="5" fill="#ff9ec7" />
          <path d="M31 33 L53 55 M46 48 L52 42 M40 42 L45 37" stroke="url(#kyGold)" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );

    case 'secret-code-breaker':
    case 'lock':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="lkGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="55%" stopColor="#e8b84b" />
              <stop offset="100%" stopColor="#9c6b12" />
            </linearGradient>
            <linearGradient id="lkVault" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#284c6b" />
              <stop offset="100%" stopColor="#122138" />
            </linearGradient>
          </defs>
          <path d="M22 28 V20 a10 10 0 0 1 20 0 V28" stroke="url(#lkGold)" strokeWidth="5.5" strokeLinecap="round" />
          <rect x="13" y="27" width="38" height="29" rx="7" fill="url(#lkVault)" stroke="url(#lkGold)" strokeWidth="2.8" />
          <circle cx="24" cy="34" r="2.2" fill="#ffe066" />
          <circle cx="32" cy="34" r="2.2" fill="#ff9ec7" />
          <circle cx="40" cy="34" r="2.2" fill="#7bdff2" />
          <circle cx="32" cy="43" r="4.2" fill="#7bdff2" stroke="#e0fbff" strokeWidth="1.2" />
          <path d="M32 47 V51" stroke="#ffe066" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'mystery-sound-detective':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="sdBell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5d0fe" />
              <stop offset="55%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#6b21a8" />
            </linearGradient>
          </defs>
          <path d="M12 22 C8 28 8 36 12 42" stroke="#7bdff2" strokeWidth="3" strokeLinecap="round" />
          <path d="M52 22 C56 28 56 36 52 42" stroke="#7bdff2" strokeWidth="3" strokeLinecap="round" />
          <path d="M6 17 C1 26 1 38 6 47" stroke="#f4b6c8" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <path d="M58 17 C63 26 63 38 58 47" stroke="#f4b6c8" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <path d="M32 10 V14" stroke="#ffe066" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M19 42 C19 25 22 15 32 15 C42 15 45 25 45 42 L49 47 H15 Z" fill="url(#sdBell)" stroke="#ffe082" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="51" r="4.5" fill="#ffe066" />
        </svg>
      );

    case 'hidden-object-detective':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="hoTube" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff3b0" />
              <stop offset="55%" stopColor="#d99d3b" />
              <stop offset="100%" stopColor="#7a4c09" />
            </linearGradient>
          </defs>
          <path d="M14 44 L44 14 L52 22 L22 52 Z" fill="url(#hoTube)" stroke="#5c3605" strokeWidth="2" />
          <path d="M23 35 L31 43 M34 24 L42 32" stroke="#5c3605" strokeWidth="2.4" />
          <circle cx="48" cy="18" r="9" fill="#9be7e2" stroke="#ffe082" strokeWidth="3" />
          <path d="M44 14 C46 12 49 12 51 14" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <path d="M15 17 L17 22 L22 24 L17 26 L15 31 L13 26 L8 24 L13 22 Z" fill="#ffe066" />
          <circle cx="49" cy="46" r="3" fill="#ff9ec7" />
        </svg>
      );

    case 'pattern-master':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="9" y="10" width="20" height="20" rx="5" fill="#ff99c8" stroke="#fff0f6" strokeWidth="1.8" />
          <circle cx="19" cy="20" r="5" fill="#fff7fa" />
          <rect x="35" y="10" width="20" height="20" rx="5" fill="#ffe066" stroke="#fff9d6" strokeWidth="1.8" />
          <polygon points="45,14 51,25 39,25" fill="#fff9db" />
          <rect x="9" y="36" width="20" height="20" rx="5" fill="#7bdff2" stroke="#e0fbff" strokeWidth="1.8" />
          <rect x="14" y="41" width="10" height="10" rx="2" fill="#e6fbff" />
          <rect x="35" y="36" width="20" height="20" rx="5" fill="#7c3aed" stroke="#f2c46d" strokeWidth="2" strokeDasharray="3 2" />
          <path d="M45 40 L47 44 L51 46 L47 48 L45 52 L43 48 L39 46 L43 44 Z" fill="#ffe066" />
        </svg>
      );

    case 'cupcake-tower-stack':
    case 'kitchen-rush':
    case 'cupcake':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="ckWrap" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d95f97" />
              <stop offset="50%" stopColor="#ff9ec7" />
              <stop offset="100%" stopColor="#b03a6e" />
            </linearGradient>
            <linearGradient id="ckFrost" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff9fc" />
              <stop offset="100%" stopColor="#f2c4df" />
            </linearGradient>
          </defs>
          <path d="M16 34 L20 55 H44 L48 34 Z" fill="url(#ckWrap)" stroke="#6e2144" strokeWidth="1.8" />
          <path d="M25 34 L27 55 M39 34 L37 55 M32 34 V55" stroke="#fff0f6" strokeWidth="1.6" strokeOpacity="0.55" />
          <ellipse cx="32" cy="33" rx="18" ry="8" fill="url(#ckFrost)" />
          <ellipse cx="32" cy="24" rx="13.5" ry="7" fill="url(#ckFrost)" />
          <circle cx="32" cy="18" r="7.5" fill="url(#ckFrost)" />
          <circle cx="32" cy="11" r="5" fill="#e63963" />
          <circle cx="30" cy="9.5" r="1.6" fill="#ffffff" opacity="0.8" />
        </svg>
      );

    case 'emoji-detective':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="detHat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5e548e" />
              <stop offset="100%" stopColor="#231942" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="26" rx="24" ry="6.5" fill="url(#detHat)" stroke="#f2c46d" strokeWidth="1.8" />
          <path d="M19 25 L23 11 C25 9 39 9 41 11 L45 25 Z" fill="url(#detHat)" stroke="#f2c46d" strokeWidth="1.8" />
          <rect x="21" y="21" width="22" height="4.5" fill="#f2c46d" />
          {/* Stylish glasses */}
          <circle cx="23" cy="41" r="8" fill="rgba(123,223,242,0.28)" stroke="#ffe082" strokeWidth="3" />
          <circle cx="41" cy="41" r="8" fill="rgba(123,223,242,0.28)" stroke="#ffe082" strokeWidth="3" />
          <path d="M31 41 H33" stroke="#ffe082" strokeWidth="3" />
          <path d="M19 37 L23 39 M37 37 L41 39" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.8" />
        </svg>
      );

    case 'lantern-pop-frenzy':
    case 'bubble-pop':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <radialGradient id="bb1" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#7bdff2" stopOpacity="0.22" />
              <stop offset="90%" stopColor="#ff9ec7" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.92" />
            </radialGradient>
            <radialGradient id="bb2" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#fff9db" stopOpacity="0.9" />
              <stop offset="65%" stopColor="#ffe066" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.88" />
            </radialGradient>
          </defs>
          <circle cx="26" cy="36" r="18" fill="url(#bb1)" stroke="#d9f9ff" strokeWidth="1.6" />
          <ellipse cx="19" cy="27" rx="5.5" ry="2.6" transform="rotate(-38 19 27)" fill="#ffffff" opacity="0.85" />
          <circle cx="44" cy="21" r="11" fill="url(#bb2)" stroke="#fff3b0" strokeWidth="1.4" />
          <ellipse cx="40" cy="16" rx="3.2" ry="1.6" transform="rotate(-38 40 16)" fill="#ffffff" opacity="0.9" />
          <circle cx="48" cy="46" r="6" fill="url(#bb1)" stroke="#d9f9ff" strokeWidth="1" />
        </svg>
      );

    case 'flappy-butterfly':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="bfWing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffd1e8" />
              <stop offset="50%" stopColor="#ec62a0" />
              <stop offset="100%" stopColor="#7251a1" />
            </linearGradient>
          </defs>
          <path d="M32 30 C20 8 2 14 10 34 C12 38 22 36 32 34 Z" fill="url(#bfWing)" stroke="#ffe082" strokeWidth="1.6" />
          <path d="M32 30 C44 8 62 14 54 34 C52 38 42 36 32 34 Z" fill="url(#bfWing)" stroke="#ffe082" strokeWidth="1.6" />
          <path d="M31 35 C18 38 12 52 24 54 C30 55 31 45 32 38 Z" fill="url(#bfWing)" stroke="#ffe082" strokeWidth="1.4" />
          <path d="M33 35 C46 38 52 52 40 54 C34 55 33 45 32 38 Z" fill="url(#bfWing)" stroke="#ffe082" strokeWidth="1.4" />
          <ellipse cx="32" cy="35" rx="3.4" ry="13" fill="#fff4d1" />
          <path d="M30 23 Q24 13 20 14 M34 23 Q40 13 44 14" stroke="#ffe082" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'candy-sorting':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="cbPaddle" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7bdff2" />
              <stop offset="50%" stopColor="#ffe066" />
              <stop offset="100%" stopColor="#ff9ec7" />
            </linearGradient>
          </defs>
          <rect x="8" y="10" width="14" height="9" rx="3" fill="#ff7aa2" stroke="#ffe4ef" strokeWidth="1.2" />
          <rect x="25" y="10" width="14" height="9" rx="3" fill="#ffe066" stroke="#fff7cc" strokeWidth="1.2" />
          <rect x="42" y="10" width="14" height="9" rx="3" fill="#7bdff2" stroke="#e0fbff" strokeWidth="1.2" />
          <rect x="16" y="22" width="14" height="9" rx="3" fill="#d8b4fe" stroke="#f3e8ff" strokeWidth="1.2" />
          <rect x="34" y="22" width="14" height="9" rx="3" fill="#ffb703" stroke="#fff3c4" strokeWidth="1.2" />
          <circle cx="36" cy="39" r="5" fill="#fff9d6" stroke="#ffe066" strokeWidth="1.5" />
          <rect x="14" y="49" width="36" height="7" rx="3.5" fill="url(#cbPaddle)" stroke="#ffffff" strokeWidth="1.4" />
        </svg>
      );

    case 'candy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="cdGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff9ec7" />
              <stop offset="50%" stopColor="#ffe066" />
              <stop offset="100%" stopColor="#7bdff2" />
            </linearGradient>
          </defs>
          <path d="M16 32 L7 22 V42 Z M48 32 L57 22 V42 Z" fill="#ff9ec7" stroke="#9e2a5b" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="16" fill="url(#cdGrad)" stroke="#ffffff" strokeWidth="2" />
          <path d="M22 25 Q32 19 42 25 M20 34 Q32 28 44 34 M23 41 Q32 37 41 41" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.85" />
        </svg>
      );

    case 'magical-maze':
    case 'maze-escape':
    case 'compass':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="cpRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff4b8" />
              <stop offset="100%" stopColor="#b87612" />
            </linearGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill="#102a38" stroke="url(#cpRing)" strokeWidth="4.5" />
          <circle cx="32" cy="32" r="17" stroke="rgba(123,223,242,0.45)" strokeWidth="1.4" strokeDasharray="3 3" />
          <polygon points="32,12 38,32 32,29 26,32" fill="#f45d7b" />
          <polygon points="32,52 38,32 32,35 26,32" fill="#e0fbff" />
          <circle cx="32" cy="32" r="4" fill="#ffe066" />
        </svg>
      );

    case 'word-wizard':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="wdShaft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#d8b4fe" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
          </defs>
          <path d="M13 51 L43 21" stroke="url(#wdShaft)" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M36 28 L43 21" stroke="#ffe066" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M46 8 L49 16 L57 19 L49 22 L46 30 L43 22 L35 19 L43 16 Z" fill="#ffe066" />
          <circle cx="24" cy="18" r="2.6" fill="#ff9ec7" />
          <circle cx="52" cy="36" r="2.4" fill="#7bdff2" />
        </svg>
      );

    case 'lucky-star-challenge':
    case 'star-catcher':
    case 'star':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="stTrail" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7bdff2" stopOpacity="0" />
              <stop offset="100%" stopColor="#ffe066" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <path d="M8 50 L36 26 L42 32 Z" fill="url(#stTrail)" />
          <path d="M41 9 L45 20 L56 24 L45 28 L41 39 L37 28 L26 24 L37 20 Z" fill="#ffe066" stroke="#fff9d6" strokeWidth="1.5" />
          <circle cx="18" cy="18" r="2.5" fill="#7bdff2" />
          <circle cx="52" cy="48" r="3" fill="#ff9ec7" />
        </svg>
      );

    case 'the-missing-piece':
    case 'fantasy-jigsaw':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 14 H28 C28 10 34 10 34 14 H50 C52 14 52 16 52 18 V30 C48 30 48 36 52 36 V48 C52 50 50 52 48 52 H36 C36 46 28 46 28 52 H16 C14 52 12 50 12 48 V36 C17 36 17 28 12 28 V18 C12 16 14 14 12 14 Z" fill="url(#pjGrad)" stroke="#e0fbff" strokeWidth="2.2" />
          <defs>
            <linearGradient id="pjGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7bdff2" />
              <stop offset="55%" stopColor="#5e60ce" />
              <stop offset="100%" stopColor="#ff9ec7" />
            </linearGradient>
          </defs>
          <path d="M32 23 L35 29 L41 32 L35 35 L32 41 L29 35 L23 32 L29 29 Z" fill="#fff4b8" />
        </svg>
      );

    case 'sparkle-whack':
    case 'lightning-reaction':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="wmHead" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe58f" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <path d="M18 48 L36 30" stroke="#c98842" strokeWidth="6.5" strokeLinecap="round" />
          <rect x="26" y="10" width="22" height="16" rx="5" transform="rotate(42 37 18)" fill="url(#wmHead)" stroke="#fff4cc" strokeWidth="1.8" />
          <path d="M16 14 L19 20 L25 22 L19 24 L16 30 L13 24 L7 22 L13 20 Z" fill="#ffe066" />
          <circle cx="52" cy="40" r="3.5" fill="#ff9ec7" />
        </svg>
      );

    case 'starlight-snake':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="snkBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="50%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
          </defs>
          <path
            d="M14 48 C14 34 32 42 36 30 C40 18 20 18 22 14 C25 9 48 11 48 26 C48 40 28 40 30 50 C31 54 46 53 50 47"
            stroke="url(#snkBody)"
            strokeWidth="9.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="23" cy="14" r="7.5" fill="#6ee7b7" stroke="#ffe066" strokeWidth="1.8" />
          <circle cx="20.5" cy="12.5" r="1.6" fill="#0f172a" />
          <circle cx="25.5" cy="12.5" r="1.6" fill="#0f172a" />
          <path d="M50 38 L52 42 L56 44 L52 46 L50 50 L48 46 L44 44 L48 42 Z" fill="#ffe066" />
        </svg>
      );

    case 'reaction-challenge':
    case 'lightning':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <defs>
            <linearGradient id="ltGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff9cc" />
              <stop offset="50%" stopColor="#ffe066" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <path d="M38 6 L14 36 H30 L26 58 L50 28 H34 Z" fill="url(#ltGrad)" stroke="#7a4c08" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );

    /* ---------- Scrapbook, Seasons, Joy & Game Stickers ---------- */
    case 'sunrise':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="36" r="14" fill="#ffb703" />
          <path d="M32 10 V17 M14 20 L19 25 M50 20 L45 25" stroke="#ffe066" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M6 42 H58" stroke="#c9883a" strokeWidth="4" strokeLinecap="round" />
          <path d="M12 49 H52 M18 55 H46" stroke="#f2c46d" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.65" />
        </svg>
      );

    case 'sparkle':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M30 8 L35 24 L52 29 L35 34 L30 50 L25 34 L8 29 L25 24 Z" fill="#ffe066" stroke="#c98826" strokeWidth="1.8" />
          <path d="M48 40 L50 45 L55 47 L50 49 L48 54 L46 49 L41 47 L46 45 Z" fill="#ff9ec7" />
        </svg>
      );

    case 'sky':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="6" y="6" width="52" height="52" rx="14" fill="#141840" />
          <path d="M34 16 A16 16 0 1 0 48 38 A12 12 0 1 1 34 16 Z" fill="#ffe082" />
          <circle cx="44" cy="20" r="2.2" fill="#fff5cc" />
          <circle cx="22" cy="44" r="1.8" fill="#7bdff2" />
          <circle cx="48" cy="44" r="2" fill="#ff9ec7" />
        </svg>
      );

    case 'trophy':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M18 16 H46 V29 C46 38 39 43 32 43 C25 43 18 38 18 29 Z" fill="#f2c44e" stroke="#8a5a08" strokeWidth="2" />
          <path d="M18 20 H10 C10 30 15 32 18 32 M46 20 H54 C54 30 49 32 46 32" stroke="#f2c44e" strokeWidth="3.5" />
          <rect x="29" y="42" width="6" height="8" fill="#d4961a" />
          <rect x="21" y="50" width="22" height="6" rx="2" fill="#8a5a08" />
          <path d="M32 21 L34 26 L39 27 L35 30 L36 35 L32 32 L28 35 L29 30 L25 27 L30 26 Z" fill="#fff8cc" />
        </svg>
      );

    case 'laugh':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="24" fill="#ffe066" stroke="#c98826" strokeWidth="2.2" />
          <path d="M19 25 Q24 20 28 25 M36 25 Q40 20 45 25" stroke="#5c3605" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M18 36 C21 48 43 48 46 36 Z" fill="#5c3605" />
          <path d="M23 43 Q32 49 41 43" fill="#ff7aa2" />
          <circle cx="15" cy="35" r="4" fill="#ff9ec7" opacity="0.65" />
          <circle cx="49" cy="35" r="4" fill="#ff9ec7" opacity="0.65" />
        </svg>
      );

    case 'book':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M10 18 Q21 13 32 20 V50 Q21 43 10 48 Z" fill="#fff6e0" stroke="#7c4d2b" strokeWidth="2.2" />
          <path d="M54 18 Q43 13 32 20 V50 Q43 43 54 48 Z" fill="#f2dfc0" stroke="#7c4d2b" strokeWidth="2.2" />
          <path d="M16 26 H26 M16 33 H25 M38 26 H48 M38 33 H47" stroke="#a87043" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'leaf':
    case 'mint':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M14 50 C14 24 30 12 52 12 C52 34 40 50 14 50 Z" fill="#52b788" stroke="#1b4332" strokeWidth="2.2" />
          <path d="M14 50 C26 38 36 28 48 16" stroke="#d8f3dc" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'sprout':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 54 V30" stroke="#40916c" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 34 C16 34 12 20 14 14 C26 14 32 22 32 34 Z" fill="#74c69d" stroke="#1b4332" strokeWidth="1.8" />
          <path d="M32 30 C48 30 52 18 50 12 C38 12 32 20 32 30 Z" fill="#52b788" stroke="#1b4332" strokeWidth="1.8" />
        </svg>
      );

    case 'sun':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="32" r="14" fill="#ffb703" stroke="#d97706" strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="7"
              x2="32"
              y2="13"
              stroke="#ffe066"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
        </svg>
      );

    case 'moon':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M38 10 A22 22 0 1 0 54 42 A17 17 0 1 1 38 10 Z" fill="#ffe082" stroke="#c98826" strokeWidth="1.8" />
          <circle cx="44" cy="20" r="2.6" fill="#fff7cc" />
        </svg>
      );

    /* ---------- Kitchen Ingredients & Treasure Landmarks ---------- */
    case 'starlight-slice':
    case 'strawberry':
    case 'fruit':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M18 22 C16 38 25 54 32 54 C39 54 48 38 46 22 Z" fill="#e63963" stroke="#7f1d3a" strokeWidth="2" />
          <path d="M22 22 L32 14 L42 22 L36 18 L32 23 L28 18 Z" fill="#52b788" stroke="#1b4332" strokeWidth="1.5" />
          <circle cx="26" cy="30" r="1.5" fill="#ffe082" />
          <circle cx="38" cy="30" r="1.5" fill="#ffe082" />
          <circle cx="32" cy="38" r="1.5" fill="#ffe082" />
          <circle cx="26" cy="42" r="1.4" fill="#ffe082" />
          <circle cx="38" cy="42" r="1.4" fill="#ffe082" />
        </svg>
      );

    case 'honey':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M18 24 H46 C50 24 52 38 47 50 C44 54 20 54 17 50 C12 38 14 24 18 24 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
          <rect x="20" y="16" width="24" height="8" rx="3" fill="#fde68a" stroke="#78350f" strokeWidth="1.8" />
          <path d="M22 24 C22 33 27 33 27 24 M34 24 C34 36 40 36 40 24" fill="#fde047" />
        </svg>
      );

    case 'bridge':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M6 42 Q32 14 58 42" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" />
          <path d="M12 42 V32 M22 42 V26 M32 42 V24 M42 42 V26 M52 42 V32" stroke="#94a3b8" strokeWidth="2.5" />
          <path d="M6 46 Q20 52 32 46 Q44 40 58 46" stroke="#7bdff2" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="27" y="36" width="10" height="20" rx="2" fill="#7c4d2b" />
          <circle cx="32" cy="24" r="16" fill="#2d6a4f" />
          <circle cx="23" cy="28" r="10" fill="#40916c" />
          <circle cx="41" cy="28" r="10" fill="#40916c" />
          <circle cx="24" cy="22" r="3" fill="#ffe066" />
          <circle cx="40" cy="20" r="2.8" fill="#ffe066" />
          <circle cx="33" cy="30" r="2.6" fill="#ffe066" />
        </svg>
      );

    case 'fountain':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <ellipse cx="32" cy="48" rx="22" ry="7" fill="#7bdff2" stroke="#e0fbff" strokeWidth="2" />
          <rect x="28" y="28" width="8" height="20" fill="#cbd5e1" />
          <ellipse cx="32" cy="28" rx="12" ry="4" fill="#e2e8f0" />
          <path d="M32 24 C22 10 14 22 18 42 M32 24 C42 10 50 22 46 42" stroke="#90e0ef" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'clock':
    case 'alarm':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="34" r="20" fill="#fff7e0" stroke="#c98826" strokeWidth="4" />
          <path d="M16 14 L24 18 M48 14 L40 18" stroke="#c98826" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 22 V34 L41 39" stroke="#3c2614" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="34" r="2.5" fill="#e63963" />
        </svg>
      );

    case 'build-magical-garden':
    case 'rose':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 34 V56" stroke="#40916c" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="24" cy="46" rx="7" ry="3.5" transform="rotate(-24 24 46)" fill="#52b788" />
          <circle cx="32" cy="24" r="14" fill="#ec4899" />
          <circle cx="32" cy="24" r="9" fill="#f472b6" />
          <circle cx="32" cy="24" r="4.5" fill="#be185d" />
        </svg>
      );

    case 'gem':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <polygon points="18,16 46,16 56,28 32,54 8,28" fill="#7bdff2" stroke="#e0fbff" strokeWidth="2" />
          <polygon points="18,16 32,28 8,28" fill="#b8f0ff" />
          <polygon points="46,16 56,28 32,28" fill="#4cc9f0" />
          <polygon points="32,28 56,28 32,54" fill="#219ebc" />
        </svg>
      );

    case 'crown':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M10 44 L8 20 L22 30 L32 12 L42 30 L56 20 L54 44 Z" fill="#f2c44e" stroke="#8a5a08" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="10" y="44" width="44" height="6" rx="3" fill="#c98826" />
          <circle cx="32" cy="14" r="3.5" fill="#ff6b9e" />
          <circle cx="22" cy="37" r="2.6" fill="#7bdff2" />
          <circle cx="42" cy="37" r="2.6" fill="#7bdff2" />
        </svg>
      );

    case 'castle':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="12" y="28" width="40" height="26" rx="2" fill="#4c3a7a" stroke="#ffe082" strokeWidth="1.8" />
          <polygon points="12,28 18,12 24,28" fill="#e9a3b8" />
          <polygon points="26,28 32,8 38,28" fill="#f2c46d" />
          <polygon points="40,28 46,12 52,28" fill="#e9a3b8" />
          <path d="M26 54 V41 a6 6 0 0 1 12 0 V54 Z" fill="#1b1533" />
        </svg>
      );

    case 'cloud-hop-dash':
    case 'rocket':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M20 44 L10 54 L22 50 Z M44 44 L54 54 L42 50 Z" fill="#ff6b6b" />
          <path d="M32 8 C44 18 44 38 40 48 H24 C20 38 20 18 32 8 Z" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
          <path d="M25 18 H39" stroke="#f45d7b" strokeWidth="4" />
          <circle cx="32" cy="28" r="5" fill="#7bdff2" stroke="#1e293b" strokeWidth="1.8" />
          <path d="M27 48 L32 58 L37 48 Z" fill="#ffe066" />
        </svg>
      );

    case 'firework':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
            <line
              key={deg}
              x1="32"
              y1="20"
              x2="32"
              y2="9"
              stroke={idx % 3 === 0 ? '#ffe066' : idx % 3 === 1 ? '#ff9ec7' : '#7bdff2'}
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="6" fill="#fff9d6" />
        </svg>
      );

    case 'ultimate-mystery-box':
    case 'gift':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="12" y="26" width="40" height="28" rx="4" fill="#d94f82" stroke="#7a1b3e" strokeWidth="2" />
          <rect x="10" y="18" width="44" height="10" rx="3" fill="#f472b6" stroke="#7a1b3e" strokeWidth="2" />
          <rect x="29" y="18" width="6" height="36" fill="#ffe066" />
          <path d="M32 18 C22 6 16 14 26 18 M32 18 C42 6 48 14 38 18" stroke="#ffe066" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'flame':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 6 C38 18 52 24 50 40 C48 52 40 58 32 58 C24 58 14 50 16 38 C17 30 23 26 24 20 C27 24 28 24 32 6 Z" fill="#ff784f" stroke="#991b1b" strokeWidth="2" />
          <path d="M32 24 C36 32 42 36 40 44 C38 50 35 53 32 53 C28 53 24 48 25 42 C26 36 30 34 32 24 Z" fill="#ffe066" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 8 L37 25 L54 32 L37 39 L32 56 L27 39 L10 32 L27 25 Z" fill="#ffe066" stroke="#c98826" strokeWidth="1.8" />
        </svg>
      );
  }
};
