import React, { useState } from 'react';
import { SindoorEventKey } from '../types';
import { SINDOOR_ASSET_BASE } from '../data/sindoorDefaults';

interface SmartImgProps {
  src: string;
  alt: string;
  className?: string;
  fallback: React.ReactNode;
}

export const SmartSindoorImg: React.FC<SmartImgProps> = ({
  src,
  alt,
  className = '',
  fallback,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const WaxSealSvg: React.FC<{ initials?: string; size?: number; className?: string }> = ({
  initials,
  size = 86,
  className = '',
}) => (
  <svg
    viewBox="0 0 120 120"
    width={size}
    height={size}
    className={`drop-shadow-[0_10px_18px_rgba(105,12,28,0.38)] ${className}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="sm-wax-grad" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#C42540" />
        <stop offset="52%" stopColor="#9E1B32" />
        <stop offset="100%" stopColor="#660C1C" />
      </radialGradient>
      <radialGradient id="sm-wax-rim" cx="50%" cy="50%" r="50%">
        <stop offset="72%" stopColor="#5C0A18" stopOpacity="0" />
        <stop offset="100%" stopColor="#4A0612" stopOpacity="0.6" />
      </radialGradient>
    </defs>
    {/* Organic scalloped wax silhouette */}
    <path
      d="M60 6 C72 4, 82 12, 92 16 C103 20, 108 32, 112 44 C116 56, 114 68, 109 80 C104 92, 94 102, 82 108 C70 114, 56 116, 44 111 C31 106, 18 98, 12 85 C6 72, 6 58, 10 45 C14 32, 22 20, 34 14 C44 9, 50 7, 60 6 Z"
      fill="url(#sm-wax-grad)"
    />
    <path
      d="M60 6 C72 4, 82 12, 92 16 C103 20, 108 32, 112 44 C116 56, 114 68, 109 80 C104 92, 94 102, 82 108 C70 114, 56 116, 44 111 C31 106, 18 98, 12 85 C6 72, 6 58, 10 45 C14 32, 22 20, 34 14 C44 9, 50 7, 60 6 Z"
      fill="url(#sm-wax-rim)"
    />
    {/* Inner stamped ring */}
    <circle cx="60" cy="60" r="39" fill="none" stroke="#E0B660" strokeOpacity="0.48" strokeWidth="1.4" />
    <circle cx="60" cy="60" r="34" fill="#881327" fillOpacity="0.55" stroke="#530815" strokeWidth="1" />
    {/* Subtle sheen */}
    <path
      d="M34 38 C42 26, 62 20, 78 26"
      fill="none"
      stroke="#FFFFFF"
      strokeOpacity="0.22"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    {initials && (
      <text
        x="60"
        y="68"
        textAnchor="middle"
        fill="#F6E4B9"
        fontSize="28"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontWeight="600"
        letterSpacing="2"
      >
        {initials}
      </text>
    )}
  </svg>
);

export const SindoorWaxSeal: React.FC<{ initials?: string; size?: number; className?: string }> = ({
  initials,
  size = 86,
  className = '',
}) => (
  <div
    className={`relative inline-flex items-center justify-center ${className}`}
    style={{ width: size, height: size }}
  >
    <SmartSindoorImg
      src={`${SINDOOR_ASSET_BASE}/wax-seal.png`}
      alt="Crimson wax seal"
      className="w-full h-full object-contain drop-shadow-[0_10px_18px_rgba(105,12,28,0.34)]"
      fallback={<WaxSealSvg initials={initials} size={size} />}
    />
    {initials && (
      <span
        className="pointer-events-none absolute inset-0 flex items-center justify-center font-serif font-semibold tracking-[0.14em] text-[#F7E5BC] drop-shadow-[0_1px_2px_rgba(45,6,14,0.65)]"
        style={{ fontSize: Math.max(11, Math.round(size * 0.23)) }}
      >
        {initials}
      </span>
    )}
  </div>
);

export const MandapHeroArt: React.FC = () => (
  <SmartSindoorImg
    src={`${SINDOOR_ASSET_BASE}/mandap-hero.png`}
    alt="Watercolor wedding mandap adorned with marigolds"
    className="w-full h-auto object-contain mix-blend-multiply"
    fallback={
      <svg viewBox="0 0 420 270" className="w-full h-auto" aria-hidden="true">
        <defs>
          <linearGradient id="sm-mandap-wash" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8E7D2" stopOpacity="0.65" />
            <stop offset="65%" stopColor="#F2D7B5" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FAF7F2" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sm-drape" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9E1B32" />
            <stop offset="100%" stopColor="#6D1020" />
          </linearGradient>
        </defs>
        {/* Soft watercolor sky wash */}
        <ellipse cx="210" cy="145" rx="185" ry="110" fill="url(#sm-mandap-wash)" />
        {/* Ground shadow */}
        <ellipse cx="210" cy="240" rx="150" ry="14" fill="#D9C5A8" opacity="0.45" />
        {/* Dome roof */}
        <path
          d="M90 100 Q210 18 330 100 L318 112 L102 112 Z"
          fill="url(#sm-drape)"
          opacity="0.92"
        />
        <path
          d="M110 102 Q210 38 310 102"
          fill="none"
          stroke="#C59B43"
          strokeWidth="2.4"
          strokeDasharray="4 4"
        />
        {/* Kalash finial */}
        <path d="M210 14 L214 26 L206 26 Z" fill="#C59B43" />
        <circle cx="210" cy="30" r="6" fill="#D6A94F" />
        {/* Draped arches */}
        <path d="M108 112 Q160 154 210 118 Q260 154 312 112" fill="#9E1B32" opacity="0.82" />
        <path d="M108 112 Q160 154 210 118 Q260 154 312 112" fill="none" stroke="#E5A235" strokeWidth="6" strokeDasharray="3 7" strokeLinecap="round" />
        {/* Pillars */}
        {[110, 148, 272, 310].map((x) => (
          <g key={x}>
            <rect x={x - 7} y={110} width={14} height={126} rx="3" fill="#EFE4D2" stroke="#C59B43" strokeWidth="1.2" />
            <rect x={x - 10} y={226} width={20} height={12} rx="2" fill="#D9B98A" />
            <rect x={x - 9} y={110} width={18} height={8} rx="2" fill="#C59B43" />
          </g>
        ))}
        {/* Hanging marigold strands */}
        {[130, 168, 190, 210, 230, 252, 290].map((x, idx) => (
          <line
            key={x}
            x1={x}
            y1={118}
            x2={x}
            y2={152 + (idx % 3) * 14}
            stroke={idx % 2 === 0 ? '#E88B1E' : '#F4BC2E'}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="1 6"
          />
        ))}
        {/* Sacred fire / Havan kund */}
        <polygon points="184,234 236,234 228,216 192,216" fill="#B67638" />
        <path
          d="M210 192 C219 204, 222 212, 210 218 C198 212, 201 204, 210 192 Z"
          fill="#F2A922"
        />
        <path
          d="M210 200 C215 207, 216 212, 210 216 C204 212, 205 207, 210 200 Z"
          fill="#FFF0B8"
        />
        {/* Side floral pots */}
        {[78, 342].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={210} r="13" fill="#E99324" opacity="0.88" />
            <circle cx={cx - 8} cy={214} r="8" fill="#F4C02E" opacity="0.9" />
            <circle cx={cx + 8} cy={214} r="8" fill="#9E1B32" opacity="0.85" />
            <path d={`M${cx - 10} 222 L${cx + 10} 222 L${cx + 7} 238 L${cx - 7} 238 Z`} fill="#C59B43" />
          </g>
        ))}
      </svg>
    }
  />
);

export const MarigoldGarlandArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <SmartSindoorImg
    src={`${SINDOOR_ASSET_BASE}/marigold-garland.png`}
    alt="Draped marigold toran garland"
    className={`w-full h-auto object-contain mix-blend-multiply ${className}`}
    fallback={
      <svg viewBox="0 0 440 74" className={`w-full h-auto ${className}`} aria-hidden="true">
        {/* Soft green mango-leaf vine */}
        <path
          d="M-6 10 Q110 56 220 26 Q330 56 446 10"
          fill="none"
          stroke="#4F7040"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Secondary gentle drape */}
        <path
          d="M12 12 Q118 46 220 22 Q322 46 428 12"
          fill="none"
          stroke="#6A8E52"
          strokeWidth="1.5"
          opacity="0.7"
        />
        {/* Mango leaves */}
        {[24, 62, 100, 138, 176, 220, 264, 302, 340, 378, 416].map((x, i) => {
          const y = i <= 5 ? 16 + Math.sin((i / 5) * Math.PI) * 24 : 16 + Math.sin(((10 - i) / 5) * Math.PI) * 24;
          return (
            <ellipse
              key={`leaf-${x}`}
              cx={x}
              cy={y + 8}
              rx="5"
              ry="12"
              fill={i % 2 === 0 ? '#4D733D' : '#658D4E'}
              opacity="0.86"
              transform={`rotate(${i % 2 === 0 ? -16 : 16} ${x} ${y + 8})`}
            />
          );
        })}
        {/* Marigold blossoms */}
        {Array.from({ length: 19 }).map((_, idx) => {
          const t = idx / 18;
          const x = 6 + t * 428;
          const y =
            t < 0.5
              ? 12 + Math.sin(t * 2 * Math.PI) * 26
              : 12 + Math.sin((t - 0.5) * 2 * Math.PI) * 26;
          const color = idx % 3 === 0 ? '#E67A19' : idx % 3 === 1 ? '#F2B422' : '#D95D1E';
          return (
            <g key={`mg-${idx}`}>
              <circle cx={x} cy={y} r={idx % 2 === 0 ? 8.5 : 7} fill={color} />
              <circle cx={x} cy={y} r={idx % 2 === 0 ? 4.5 : 3.5} fill="#FCD667" opacity="0.72" />
            </g>
          );
        })}
        {/* Tiny crimson tassel drops at sides & center */}
        {[8, 220, 432].map((cx, idx) => {
          const startY = idx === 1 ? 30 : 18;
          return (
            <g key={`tassel-${cx}`}>
              <line x1={cx} y1={startY} x2={cx} y2={startY + 26} stroke="#C59B43" strokeWidth="1.5" />
              <circle cx={cx} cy={startY + 26} r="4.5" fill="#9E1B32" />
              <circle cx={cx} cy={startY + 14} r="3" fill="#F2B422" />
            </g>
          );
        })}
      </svg>
    }
  />
);

export const EventIllustrationArt: React.FC<{ eventKey: SindoorEventKey; title: string }> = ({
  eventKey,
  title,
}) => {
  const filename = `event-${eventKey}.png`;

  const fallbackByEvent: Record<SindoorEventKey, React.ReactNode> = {
    mehendi: (
      <svg viewBox="0 0 140 130" className="w-full h-full" aria-hidden="true">
        <ellipse cx="70" cy="68" rx="54" ry="48" fill="#E6EFE0" opacity="0.75" />
        {/* Delicate lotus + henna palm motif */}
        <path
          d="M70 22 C84 42, 84 68, 70 86 C56 68, 56 42, 70 22 Z"
          fill="#4A7A4C"
          opacity="0.86"
        />
        <path
          d="M44 46 C62 48, 70 64, 70 86 C50 80, 40 66, 44 46 Z"
          fill="#6C9A63"
          opacity="0.86"
        />
        <path
          d="M96 46 C78 48, 70 64, 70 86 C90 80, 100 66, 96 46 Z"
          fill="#6C9A63"
          opacity="0.86"
        />
        <path d="M56 96 L84 96 L78 112 L62 112 Z" fill="#C59B43" opacity="0.9" />
        <circle cx="70" cy="56" r="5" fill="#F2C85B" />
        <path d="M36 92 Q70 108 104 92" fill="none" stroke="#9E1B32" strokeWidth="1.5" strokeDasharray="3 4" />
      </svg>
    ),
    haldi: (
      <svg viewBox="0 0 140 130" className="w-full h-full" aria-hidden="true">
        <ellipse cx="70" cy="68" rx="54" ry="48" fill="#FBF0CE" opacity="0.85" />
        {/* Brass urli bowl with turmeric & floating marigolds */}
        <path d="M26 70 Q70 116 114 70 L108 62 L32 62 Z" fill="#C59B43" />
        <ellipse cx="70" cy="64" rx="40" ry="12" fill="#F5C032" />
        {[48, 66, 82, 92, 58].map((cx, i) => (
          <circle
            key={cx}
            cx={cx}
            cy={60 + (i % 2) * 5}
            r="8"
            fill={i % 2 === 0 ? '#E87A1E' : '#F4BE2A'}
          />
        ))}
        <path d="M32 64 Q70 50 108 64" fill="none" stroke="#8C6720" strokeWidth="1.2" opacity="0.6" />
        <circle cx="38" cy="36" r="5" fill="#F4C02E" opacity="0.7" />
        <circle cx="102" cy="38" r="6" fill="#E87A1E" opacity="0.65" />
        <circle cx="70" cy="28" r="4" fill="#9E1B32" opacity="0.6" />
      </svg>
    ),
    sangeet: (
      <svg viewBox="0 0 140 130" className="w-full h-full" aria-hidden="true">
        <ellipse cx="70" cy="68" rx="54" ry="48" fill="#EEE3E8" opacity="0.78" />
        {/* Dholak & musical notes */}
        <g transform="rotate(-14 70 72)">
          <ellipse cx="42" cy="72" rx="14" ry="26" fill="#F2E4CE" stroke="#8A4B2A" strokeWidth="2" />
          <path d="M42 46 Q70 40 98 48 L98 96 Q70 104 42 98 Z" fill="#9E1B32" />
          <ellipse cx="98" cy="72" rx="12" ry="24" fill="#F2E4CE" stroke="#8A4B2A" strokeWidth="2" />
          <path d="M44 52 L96 92 M44 72 L96 72 M44 92 L96 52" stroke="#E0B660" strokeWidth="1.6" />
        </g>
        <path d="M84 36 L84 20 L102 16 L102 32" fill="none" stroke="#C59B43" strokeWidth="2.4" />
        <circle cx="80" cy="36" r="4.5" fill="#9E1B32" />
        <circle cx="98" cy="32" r="4.5" fill="#9E1B32" />
      </svg>
    ),
    wedding: (
      <svg viewBox="0 0 140 130" className="w-full h-full" aria-hidden="true">
        <ellipse cx="70" cy="68" rx="54" ry="48" fill="#F8E7E3" opacity="0.78" />
        {/* Sacred Varmala / Mangalsutra & diya flame */}
        <path d="M36 44 Q70 106 104 44" fill="none" stroke="#9E1B32" strokeWidth="7" strokeDasharray="3 6" strokeLinecap="round" />
        <path d="M42 42 Q70 94 98 42" fill="none" stroke="#F0A526" strokeWidth="4.5" strokeDasharray="2 6" strokeLinecap="round" />
        <circle cx="70" cy="96" r="10" fill="#C59B43" />
        <path d="M70 68 C78 80, 80 86, 70 92 C60 86, 62 80, 70 68 Z" fill="#E87A1E" />
        <path d="M70 74 C74 81, 75 86, 70 89 C65 86, 66 81, 70 74 Z" fill="#FFF0B8" />
        <circle cx="38" cy="40" r="6" fill="#C59B43" />
        <circle cx="102" cy="40" r="6" fill="#C59B43" />
      </svg>
    ),
    reception: (
      <svg viewBox="0 0 140 130" className="w-full h-full" aria-hidden="true">
        <ellipse cx="70" cy="68" rx="54" ry="48" fill="#F3ECE0" opacity="0.82" />
        {/* Editorial champagne flutes & gold stars */}
        <path d="M52 38 L66 70 L46 70 Z" fill="#F2D8A0" stroke="#C59B43" strokeWidth="1.8" transform="rotate(-12 56 54)" />
        <line x1="56" y1="70" x2="52" y2="104" stroke="#C59B43" strokeWidth="2.2" />
        <line x1="42" y1="104" x2="62" y2="104" stroke="#C59B43" strokeWidth="2.4" />
        <path d="M88 38 L94 70 L74 70 Z" fill="#D4848F" opacity="0.72" stroke="#9E1B32" strokeWidth="1.8" transform="rotate(12 84 54)" />
        <line x1="84" y1="70" x2="88" y2="104" stroke="#9E1B32" strokeWidth="2.2" />
        <line x1="78" y1="104" x2="98" y2="104" stroke="#9E1B32" strokeWidth="2.4" />
        <path d="M70 18 L72 26 L80 28 L72 30 L70 38 L68 30 L60 28 L68 26 Z" fill="#C59B43" />
      </svg>
    ),
  };

  return (
    <SmartSindoorImg
      src={`${SINDOOR_ASSET_BASE}/${filename}`}
      alt={`${title} illustration`}
      className="w-full h-full object-contain mix-blend-multiply"
      fallback={fallbackByEvent[eventKey]}
    />
  );
};

export const WardrobeRackArt: React.FC<{
  eventKey: SindoorEventKey;
  palette: string[];
  title: string;
}> = ({ eventKey, palette, title }) => {
  const imgKey = eventKey === 'reception' ? 'wedding' : eventKey;
  const c1 = palette[0] || '#9E1B32';
  const c2 = palette[1] || '#C59B43';
  const c3 = palette[2] || '#F5EBDC';

  return (
    <SmartSindoorImg
      src={`${SINDOOR_ASSET_BASE}/rack-${imgKey}.png`}
      alt={`${title} wardrobe rack`}
      className="w-full h-full object-contain mix-blend-multiply"
      fallback={
        <svg viewBox="0 0 220 140" className="w-full h-full" aria-hidden="true">
          {/* Gold boutique clothing rack */}
          <line x1="28" y1="22" x2="192" y2="22" stroke="#C59B43" strokeWidth="4" strokeLinecap="round" />
          <line x1="36" y1="22" x2="36" y2="128" stroke="#B68B35" strokeWidth="3.5" />
          <line x1="184" y1="22" x2="184" y2="128" stroke="#B68B35" strokeWidth="3.5" />
          <line x1="22" y1="128" x2="50" y2="128" stroke="#9B7528" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="170" y1="128" x2="198" y2="128" stroke="#9B7528" strokeWidth="3.5" strokeLinecap="round" />
          {/* Kurta / Sherwani */}
          <path d="M68 22 L68 34" stroke="#9B7528" strokeWidth="2" />
          <path d="M54 34 L82 34 L86 98 L50 98 Z" fill={c1} opacity="0.92" />
          <line x1="68" y1="34" x2="68" y2="62" stroke={c2} strokeWidth="2" />
          {/* Saree / Lehenga */}
          <path d="M112 22 L112 34" stroke="#9B7528" strokeWidth="2" />
          <path d="M98 34 L126 34 L138 112 L86 112 Z" fill={c2} opacity="0.88" />
          <path d="M94 74 L130 74" stroke={c3} strokeWidth="2.5" strokeDasharray="3 4" />
          {/* Dupatta / Jacket */}
          <path d="M154 22 L154 34" stroke="#9B7528" strokeWidth="2" />
          <path d="M140 34 L168 34 L172 104 L136 104 Z" fill={c3} stroke={c1} strokeWidth="1.4" />
          <path d="M140 42 L168 94" stroke={c1} strokeWidth="2" opacity="0.45" />
        </svg>
      }
    />
  );
};
