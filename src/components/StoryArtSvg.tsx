import React from 'react';

interface CharacterProps {
  character: string;
  mood?: string;
  className?: string;
}

/**
 * Original hand-crafted inline SVG character illustrations for the 4 comics and 4 animated stories.
 * No copyrighted characters or external URLs.
 */
export const WonderlandCharacter: React.FC<CharacterProps> = ({ character, mood = 'happy', className = 'w-40 h-40' }) => {
  const renderEyes = (cxLeft: number, cxRight: number, cy: number, color = '#1d1626') => {
    if (mood === 'laugh') {
      return (
        <g stroke={color} strokeWidth="3.5" fill="none" strokeLinecap="round">
          <path d={`M ${cxLeft - 6} ${cy + 2} Q ${cxLeft} ${cy - 6} ${cxLeft + 6} ${cy + 2}`} />
          <path d={`M ${cxRight - 6} ${cy + 2} Q ${cxRight} ${cy - 6} ${cxRight + 6} ${cy + 2}`} />
        </g>
      );
    }
    if (mood === 'surprised' || mood === 'shocked') {
      return (
        <g>
          <circle cx={cxLeft} cy={cy} r="6.5" fill="#fff" stroke={color} strokeWidth="2.5" />
          <circle cx={cxLeft} cy={cy} r="2.8" fill={color} />
          <circle cx={cxRight} cy={cy} r="6.5" fill="#fff" stroke={color} strokeWidth="2.5" />
          <circle cx={cxRight} cy={cy} r="2.8" fill={color} />
        </g>
      );
    }
    if (mood === 'suspicious') {
      return (
        <g>
          <path d={`M ${cxLeft - 7} ${cy - 2} L ${cxLeft + 6} ${cy - 5}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <path d={`M ${cxRight - 6} ${cy - 5} L ${cxRight + 7} ${cy - 2}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx={cxLeft} cy={cy + 2} rx="4.5" ry="3.2" fill={color} />
          <ellipse cx={cxRight} cy={cy + 2} rx="4.5" ry="3.2" fill={color} />
        </g>
      );
    }
    return (
      <g>
        <circle cx={cxLeft} cy={cy} r="4.5" fill={color} />
        <circle cx={cxLeft - 1.5} cy={cy - 1.5} r="1.4" fill="#fff" />
        <circle cx={cxRight} cy={cy} r="4.5" fill={color} />
        <circle cx={cxRight - 1.5} cy={cy - 1.5} r="1.4" fill="#fff" />
      </g>
    );
  };

  const renderMouth = (cx: number, cy: number, color = '#1d1626') => {
    if (mood === 'surprised' || mood === 'shocked') {
      return <ellipse cx={cx} cy={cy + 3} rx="6" ry="8" fill={color} />;
    }
    if (mood === 'confused' || mood === 'thinking') {
      return <path d={`M ${cx - 8} ${cy + 2} Q ${cx - 2} ${cy - 2} ${cx + 8} ${cy + 4}`} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />;
    }
    if (mood === 'laugh' || mood === 'excited') {
      return (
        <g>
          <path d={`M ${cx - 13} ${cy - 1} Q ${cx} ${cy + 16} ${cx + 13} ${cy - 1} Z`} fill="#8b2d4a" stroke={color} strokeWidth="2" />
          <path d={`M ${cx - 9} ${cy + 1} Q ${cx} ${cy + 4} ${cx + 9} ${cy + 1}`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    }
    if (mood === 'suspicious') {
      return <path d={`M ${cx - 8} ${cy + 3} L ${cx + 8} ${cy + 1}`} stroke={color} strokeWidth="3" strokeLinecap="round" />;
    }
    return <path d={`M ${cx - 10} ${cy} Q ${cx} ${cy + 10} ${cx + 10} ${cy}`} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />;
  };

  switch (character) {
    case 'cookie':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Talking Cookie character">
          <ellipse cx="90" cy="158" rx="48" ry="10" fill="rgba(0,0,0,0.28)" />
          <circle cx="90" cy="92" r="56" fill="#d39652" stroke="#7d4b24" strokeWidth="4" />
          <circle cx="58" cy="64" r="7" fill="#593218" />
          <circle cx="122" cy="60" r="8" fill="#593218" />
          <circle cx="128" cy="108" r="6" fill="#593218" />
          <circle cx="56" cy="116" r="7" fill="#593218" />
          <circle cx="92" cy="130" r="5" fill="#593218" />
          <rect x="64" y="28" width="52" height="16" rx="5" fill="#f2c46d" stroke="#8a5a18" strokeWidth="2" />
          <polygon points="72,28 84,12 96,28 106,14 112,28" fill="#f2c46d" stroke="#8a5a18" strokeWidth="2" />
          {renderEyes(72, 108, 86)}
          {renderMouth(90, 104)}
          <circle cx="60" cy="98" r="6" fill="#e98aa0" opacity="0.55" />
          <circle cx="120" cy="98" r="6" fill="#e98aa0" opacity="0.55" />
        </svg>
      );

    case 'dragon':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Dramatic Dragon character">
          <ellipse cx="90" cy="158" rx="52" ry="10" fill="rgba(0,0,0,0.28)" />
          <path d="M40 100 Q18 68 48 56 Q58 84 62 104 Z" fill="#8b4e7d" stroke="#421c3c" strokeWidth="3" />
          <path d="M140 100 Q162 68 132 56 Q122 84 118 104 Z" fill="#8b4e7d" stroke="#421c3c" strokeWidth="3" />
          <polygon points="62,56 54,28 74,46" fill="#f2c46d" stroke="#6e4b12" strokeWidth="2.5" />
          <polygon points="118,56 126,28 106,46" fill="#f2c46d" stroke="#6e4b12" strokeWidth="2.5" />
          <ellipse cx="90" cy="98" rx="46" ry="50" fill="#a85e96" stroke="#421c3c" strokeWidth="4" />
          <ellipse cx="90" cy="118" rx="28" ry="24" fill="#f6d5e6" />
          {renderEyes(72, 108, 80)}
          {renderMouth(90, 102, '#421c3c')}
          <circle cx="62" cy="93" r="6" fill="#f48fb1" opacity="0.65" />
          <circle cx="118" cy="93" r="6" fill="#f48fb1" opacity="0.65" />
        </svg>
      );

    case 'wizard':
    case 'tiny_king':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Wizard character">
          <ellipse cx="90" cy="158" rx="44" ry="10" fill="rgba(0,0,0,0.28)" />
          <path d="M46 150 Q90 106 134 150 Z" fill="#3a337a" stroke="#1b1640" strokeWidth="3.5" />
          <circle cx="90" cy="100" r="34" fill="#f6d8bd" stroke="#6b4432" strokeWidth="3.5" />
          <path d="M58 108 Q90 156 122 108 Q90 124 58 108 Z" fill="#f4f1ea" stroke="#c5bfb3" strokeWidth="2" />
          {character === 'wizard' ? (
            <g>
              <polygon points="44,74 92,16 136,74" fill="#4c3d99" stroke="#1e1847" strokeWidth="3.5" />
              <ellipse cx="90" cy="75" rx="52" ry="12" fill="#4c3d99" stroke="#1e1847" strokeWidth="3" />
              <polygon points="88,36 92,46 102,46 94,52 97,62 88,56 79,62 82,52 74,46 84,46" fill="#f2c46d" />
            </g>
          ) : (
            <g>
              <polygon points="62,72 68,42 82,60 90,34 98,60 112,42 118,72" fill="#f2c46d" stroke="#8a5a18" strokeWidth="3" />
              <circle cx="90" cy="60" r="4.5" fill="#e95c8c" />
            </g>
          )}
          {renderEyes(76, 104, 96)}
          {renderMouth(90, 110, '#5a382c')}
        </svg>
      );

    case 'robot':
    case 'time_bot':
    case 'keeper':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Friendly Robot character">
          <ellipse cx="90" cy="158" rx="46" ry="10" fill="rgba(0,0,0,0.28)" />
          <line x1="90" y1="44" x2="90" y2="24" stroke="#f2c46d" strokeWidth="4" />
          <circle cx="90" cy="20" r="8" fill="#f2c46d" />
          <rect x="44" y="46" width="92" height="72" rx="18" fill={character === 'keeper' ? '#4a7fa8' : '#5881a8'} stroke="#1b2d42" strokeWidth="4" />
          <rect x="56" y="60" width="68" height="44" rx="10" fill="#182738" />
          {renderEyes(74, 106, 78, '#7bdff2')}
          <g>
            {mood === 'laugh' || mood === 'excited' || mood === 'happy' ? (
              <path d="M 76 92 Q 90 102 104 92" stroke="#f2c46d" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            ) : (
              <line x1="76" y1="94" x2="104" y2="94" stroke="#f2c46d" strokeWidth="3.5" strokeLinecap="round" />
            )}
          </g>
          <rect x="58" y="122" width="64" height="30" rx="8" fill="#3a5978" stroke="#1b2d42" strokeWidth="3.5" />
          <circle cx="90" cy="137" r="7" fill="#f2c46d" />
        </svg>
      );

    case 'cupcake':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Suspicious Cupcake character">
          <ellipse cx="90" cy="158" rx="44" ry="10" fill="rgba(0,0,0,0.28)" />
          <polygon points="50,98 130,98 118,150 62,150" fill="#c9855a" stroke="#5e3622" strokeWidth="3.5" />
          <path d="M40 98 Q42 54 90 50 Q138 54 140 98 Q115 110 90 100 Q65 110 40 98 Z" fill="#f497b6" stroke="#7c3650" strokeWidth="3.5" />
          <path d="M62 66 Q70 40 90 42 Q110 40 118 66 Z" fill="#ffd3e1" />
          <circle cx="90" cy="34" r="9" fill="#d9385f" stroke="#661428" strokeWidth="2.5" />
          <rect x="66" y="70" width="8" height="3" rx="1.5" fill="#f2c46d" transform="rotate(-18 70 71)" />
          <rect x="108" y="68" width="8" height="3" rx="1.5" fill="#7bdff2" transform="rotate(24 112 69)" />
          {renderEyes(74, 106, 118)}
          {renderMouth(90, 132)}
        </svg>
      );

    case 'football':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Talking Football character">
          <ellipse cx="90" cy="156" rx="42" ry="9" fill="rgba(0,0,0,0.28)" />
          <circle cx="90" cy="92" r="52" fill="#f7f5f0" stroke="#222a38" strokeWidth="4" />
          <polygon points="90,56 106,68 100,86 80,86 74,68" fill="#222a38" opacity="0.22" />
          <polygon points="52,112 66,118 64,132 48,128" fill="#222a38" />
          <polygon points="128,112 114,118 116,132 132,128" fill="#222a38" />
          <rect x="66" y="34" width="48" height="10" rx="5" fill="#e9a3b8" />
          {renderEyes(72, 108, 92)}
          {renderMouth(90, 112)}
        </svg>
      );

    case 'choco_dancer':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Dancing Chocolate Bar character">
          <ellipse cx="90" cy="158" rx="44" ry="9" fill="rgba(0,0,0,0.28)" />
          <rect x="52" y="34" width="76" height="98" rx="12" fill="#6b3e26" stroke="#361d10" strokeWidth="4" />
          <rect x="60" y="42" width="26" height="20" rx="4" fill="#824c30" />
          <rect x="94" y="42" width="26" height="20" rx="4" fill="#824c30" />
          <rect x="50" y="102" width="80" height="34" rx="4" fill="#f2c46d" stroke="#8a5a18" strokeWidth="2.5" />
          <line x1="74" y1="136" x2="66" y2="152" stroke="#361d10" strokeWidth="5" strokeLinecap="round" />
          <line x1="106" y1="136" x2="116" y2="152" stroke="#361d10" strokeWidth="5" strokeLinecap="round" />
          {renderEyes(74, 106, 80, '#fff4df')}
          {renderMouth(90, 92, '#fff4df')}
        </svg>
      );

    case 'clock':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Backward Clock character">
          <ellipse cx="90" cy="158" rx="46" ry="10" fill="rgba(0,0,0,0.28)" />
          <circle cx="54" cy="48" r="16" fill="#f2c46d" stroke="#7d5314" strokeWidth="3.5" />
          <circle cx="126" cy="48" r="16" fill="#f2c46d" stroke="#7d5314" strokeWidth="3.5" />
          <circle cx="90" cy="96" r="52" fill="#f2c46d" stroke="#7d5314" strokeWidth="4" />
          <circle cx="90" cy="96" r="42" fill="#fbf5e8" stroke="#c89e48" strokeWidth="2" />
          <line x1="90" y1="96" x2="90" y2="66" stroke="#2d2138" strokeWidth="4" strokeLinecap="round" />
          <line x1="90" y1="96" x2="64" y2="86" stroke="#e0568a" strokeWidth="3.5" strokeLinecap="round" />
          {renderEyes(76, 106, 104)}
          {renderMouth(90, 120)}
        </svg>
      );

    case 'rocket':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Reluctant Rocket character">
          <ellipse cx="90" cy="160" rx="42" ry="8" fill="rgba(0,0,0,0.28)" />
          <polygon points="56,120 34,148 64,142" fill="#e95c8c" stroke="#631b37" strokeWidth="3" />
          <polygon points="124,120 146,148 116,142" fill="#e95c8c" stroke="#631b37" strokeWidth="3" />
          <path d="M90 22 Q126 56 122 138 L58 138 Q54 56 90 22 Z" fill="#f4f1ea" stroke="#313954" strokeWidth="4" />
          <path d="M72 44 Q90 22 108 44 Z" fill="#f2c46d" stroke="#8a5a18" strokeWidth="2.5" />
          <circle cx="90" cy="74" r="14" fill="#7bdff2" stroke="#1e3c52" strokeWidth="3" />
          {renderEyes(78, 102, 104)}
          {renderMouth(90, 120)}
        </svg>
      );

    case 'star_sprite':
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Star Sprite character">
          <ellipse cx="90" cy="158" rx="34" ry="8" fill="rgba(242,196,109,0.24)" />
          <polygon
            points="90,22 109,66 156,70 120,101 131,148 90,123 49,148 60,101 24,70 71,66"
            fill="#f6d365"
            stroke="#9a6e17"
            strokeWidth="3.5"
          />
          {renderEyes(74, 106, 90)}
          {renderMouth(90, 106)}
          <circle cx="64" cy="100" r="5" fill="#f48fb1" opacity="0.7" />
          <circle cx="116" cy="100" r="5" fill="#f48fb1" opacity="0.7" />
        </svg>
      );

    case 'choco_king':
    case 'referee':
    case 'parita':
    default:
      return (
        <svg viewBox="0 0 180 180" className={className} aria-label="Candy Kingdom Hero character">
          <ellipse cx="90" cy="158" rx="44" ry="10" fill="rgba(0,0,0,0.28)" />
          <path
            d="M44 150 Q90 106 136 150 Z"
            fill={character === 'referee' ? '#1f2937' : character === 'choco_king' ? '#6b3e26' : '#58418c'}
            stroke="#1e1430"
            strokeWidth="3.5"
          />
          <circle cx="90" cy="96" r="38" fill="#f5d4bc" stroke="#6c4532" strokeWidth="3.5" />
          <path
            d="M52 90 Q54 44 90 42 Q126 44 128 90 Q108 68 90 74 Q72 68 52 90 Z"
            fill={character === 'choco_king' ? '#4e2c1a' : '#2a2038'}
          />
          {(character === 'choco_king' || character === 'parita') && (
            <polygon points="68,48 74,26 84,40 90,22 96,40 106,26 112,48" fill="#f2c46d" stroke="#8a5a18" strokeWidth="2.5" />
          )}
          {renderEyes(74, 106, 94)}
          {renderMouth(90, 112)}
          <circle cx="62" cy="105" r="5" fill="#e98aa0" opacity="0.55" />
          <circle cx="118" cy="105" r="5" fill="#e98aa0" opacity="0.55" />
        </svg>
      );
  }
};
