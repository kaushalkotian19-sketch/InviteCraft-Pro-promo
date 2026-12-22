import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  Heart,
  MapPin,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Video,
} from 'lucide-react';

export type PromoTemplateId =
  | 'sindoor'
  | 'mangalya'
  | 'verdant'
  | 'gilded'
  | 'evermore';

const TOTAL_DURATION_S = 15.0;
const COUNTDOWN_FROM = 3;

const FONT_SERIF = '"Cormorant Garamond", Georgia, serif';
const FONT_SCRIPT = '"Great Vibes", "Cormorant Garamond", cursive';
const FONT_SANS = '"DM Sans", "Plus Jakarta Sans", sans-serif';

const TEMPLATE_ORDER: PromoTemplateId[] = [
  'sindoor',
  'mangalya',
  'verdant',
  'gilded',
  'evermore',
];

const TEMPLATE_META: Record<
  PromoTemplateId,
  {
    label: string;
    chipLabel: string;
    accentHex: string;
  }
> = {
  sindoor: {
    label: 'Sindoor & Marigold',
    chipLabel: 'Sindoor & Marigold',
    accentHex: '#C59B43',
  },
  mangalya: {
    label: 'Mangalya',
    chipLabel: 'Mangalya',
    accentHex: '#E4C16B',
  },
  verdant: {
    label: 'Verdant Heirloom',
    chipLabel: 'Verdant Heirloom',
    accentHex: '#D0B06A',
  },
  gilded: {
    label: 'Gilded Night',
    chipLabel: 'Gilded Night',
    accentHex: '#E5C88B',
  },
  evermore: {
    label: 'Evermore',
    chipLabel: 'Evermore',
    accentHex: '#E2BE73',
  },
};

const FEATURE_BADGES: Array<{
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { label: 'Google Maps', Icon: MapPin },
  { label: 'Background Music', Icon: Music2 },
  { label: 'WhatsApp Share', Icon: Share2 },
  { label: 'Live RSVP Tracking', Icon: Check },
];

const MARIGOLD_PETALS = [
  { left: '6%', size: 11, color: '#E8851E', dur: '11s', delay: '-2s', drift: '26px', spin: '210deg' },
  { left: '16%', size: 8, color: '#F4B835', dur: '13.5s', delay: '-7s', drift: '-20px', spin: '-190deg' },
  { left: '28%', size: 12, color: '#D9651E', dur: '10.2s', delay: '-4s', drift: '30px', spin: '260deg' },
  { left: '41%', size: 7, color: '#E6C265', dur: '14s', delay: '-1s', drift: '-18px', spin: '180deg' },
  { left: '54%', size: 10, color: '#F2A428', dur: '12s', delay: '-8.5s', drift: '22px', spin: '-220deg' },
  { left: '67%', size: 12, color: '#DC7220', dur: '10.8s', delay: '-3s', drift: '-28px', spin: '240deg' },
  { left: '78%', size: 9, color: '#F6C44D', dur: '13s', delay: '-6s', drift: '18px', spin: '-175deg' },
  { left: '89%', size: 11, color: '#E06B1F', dur: '11.6s', delay: '-5s', drift: '-24px', spin: '230deg' },
  { left: '22%', size: 6, color: '#E5C675', dur: '15s', delay: '-10s', drift: '16px', spin: '150deg' },
  { left: '73%', size: 6, color: '#F3D27A', dur: '14.5s', delay: '-9s', drift: '-16px', spin: '-160deg' },
];

const GOLD_DUST = [
  { left: '14%', top: '18%', size: 3, delay: '0s', dur: '4.2s' },
  { left: '84%', top: '24%', size: 2.5, delay: '1.1s', dur: '3.6s' },
  { left: '24%', top: '52%', size: 2, delay: '0.6s', dur: '4.8s' },
  { left: '79%', top: '62%', size: 3, delay: '2s', dur: '4s' },
  { left: '11%', top: '76%', size: 2.5, delay: '1.4s', dur: '3.9s' },
  { left: '88%', top: '82%', size: 2, delay: '0.3s', dur: '4.5s' },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function progressBetween(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

function easeOutCubic(x: number): number {
  const c = clamp01(x);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(x: number): number {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

const SafeImg: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}> = ({ src, alt, className = '', fallbackClassName = '' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#F4E7D4] to-[#E3C8AE] ${fallbackClassName || className}`}
        aria-label={alt}
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      decoding="async"
      className={className}
    />
  );
};

const TempleLotusMedallion: React.FC<{ color?: string; size?: number }> = ({
  color = '#E4C16B',
  size = 52,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="none" stroke={color} strokeWidth="2.5" strokeOpacity="0.9" />
    <circle cx="50" cy="50" r="36" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.5" strokeDasharray="3 4" />
    {Array.from({ length: 12 }).map((_, i) => (
      <path
        key={i}
        d="M50 38 Q58 22 50 10 Q42 22 50 38 Z"
        fill={color}
        fillOpacity="0.82"
        transform={`rotate(${i * 30} 50 50)`}
      />
    ))}
    <circle cx="50" cy="50" r="10" fill={color} />
    <circle cx="50" cy="50" r="5" fill="#4B0B13" />
  </svg>
);

const BrassBellSvg: React.FC<{ delay?: string }> = ({ delay = '0s' }) => (
  <div
    className="pendant-sway flex flex-col items-center"
    style={{ ['--sway-delay' as string]: delay, ['--sway-dur' as string]: '3.8s' }}
  >
    <div className="w-[1.5px] h-5 bg-gradient-to-b from-[#9E782B] to-[#E6C56F]" />
    <svg width="20" height="24" viewBox="0 0 24 28" aria-hidden="true">
      <circle cx="12" cy="4" r="2.2" fill="#E6C56F" />
      <path d="M12 6 C7 6 6 13 5 18 L3 21 L21 21 L19 18 C18 13 17 6 12 6 Z" fill="#C89B3B" />
      <rect x="2" y="20" width="20" height="2.5" rx="1.2" fill="#A67C2B" />
      <circle cx="12" cy="24" r="2.5" fill="#F2D27C" />
    </svg>
  </div>
);

const LiveCountdownTiles: React.FC<{
  elapsedSec: number;
  surface: 'sindoor' | 'mangalya' | 'verdant' | 'gilded' | 'evermore';
}> = ({ elapsedSec, surface }) => {
  const secTick = Math.max(0, 58 - Math.floor(elapsedSec));
  const tiles = [
    { val: '42', label: 'Days' },
    { val: '09', label: 'Hrs' },
    { val: '24', label: 'Mins' },
    { val: String(secTick).padStart(2, '0'), label: 'Secs' },
  ];

  const styleMap = {
    sindoor: {
      box: 'bg-white/95 border border-[#C59B43]/55 text-[#6D1020]',
      lbl: 'text-[#8C6A36]',
    },
    mangalya: {
      box: 'bg-[#3D0810]/90 border border-[#E4C16B]/55 text-[#FDF3DF]',
      lbl: 'text-[#E7C97E]',
    },
    verdant: {
      box: 'bg-[#465534]/95 border border-[#C5A059]/45 text-[#FAF7F0]',
      lbl: 'text-[#E4D19E]',
    },
    gilded: {
      box: 'bg-[#121D3F]/90 border border-[#E5C88B]/50 text-[#FAF2E0]',
      lbl: 'text-[#E5C88B]',
    },
    evermore: {
      box: 'bg-[#3B0B13]/92 border border-[#E2BE73]/50 text-[#FBF4E9]',
      lbl: 'text-[#E2BE73]',
    },
  }[surface];

  return (
    <div className="grid grid-cols-4 gap-1.5 w-full">
      {tiles.map((t) => (
        <div key={t.label} className={`rounded-lg py-1.5 px-1 text-center shadow-sm ${styleMap.box}`}>
          <div className="text-[16px] leading-none font-semibold tabular-nums" style={{ fontFamily: FONT_SERIF }}>
            {t.val}
          </div>
          <div className={`text-[7.5px] uppercase tracking-[0.12em] mt-0.5 font-medium ${styleMap.lbl}`} style={{ fontFamily: FONT_SANS }}>
            {t.label}
          </div>
        </div>
      ))}
    </div>
  );
};

/* 1. Sindoor & Marigold */
const SindoorPhoneScreen: React.FC<{ elapsed: number }> = ({ elapsed }) => {
  const sealLift = easeOutCubic(progressBetween(elapsed, 2.75, 3.65));
  const envOpen = easeInOutCubic(progressBetween(elapsed, 2.95, 4.1));
  const envFade = easeOutCubic(progressBetween(elapsed, 3.75, 4.35));
  const proofScroll = easeInOutCubic(progressBetween(elapsed, 5.95, 6.75));
  const peel = easeInOutCubic(progressBetween(elapsed, 6.65, 8.35));
  const featuresEnter = easeInOutCubic(progressBetween(elapsed, 9.35, 9.85));
  const featureIdx = elapsed < 10.5 ? 0 : elapsed < 11.5 ? 1 : 2;

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        backgroundColor: '#FAF7F2',
        backgroundImage: 'url("/art/sindoor/paper-texture.png")',
        backgroundSize: '260px auto',
      }}
    >
      {/* Hero */}
      <div
        className="absolute inset-0 flex flex-col items-center px-3 pt-4 pb-3"
        style={{
          opacity: 1 - proofScroll * 0.92,
          transform: `translate3d(0, ${-proofScroll * 75}px, 0) scale(${0.96 + envOpen * 0.04})`,
        }}
      >
        <div className="w-full -mt-1 pointer-events-none">
          <SafeImg src="/art/sindoor/marigold-garland.png" alt="Marigold garland" className="w-full h-11 object-cover mix-blend-multiply" />
        </div>
        <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#9E1B32] mt-1 font-semibold" style={{ fontFamily: FONT_SANS }}>
          ॥ श्री गणेशाय नमः ॥
        </p>
        <h3 className="text-[28px] leading-[1.08] text-[#7A1024] text-center mt-0.5" style={{ fontFamily: FONT_SCRIPT }}>
          Rohan &amp; Meera
        </h3>
        <p className="text-[7.5px] uppercase tracking-[0.2em] text-[#8E6D3B] -mt-0.5" style={{ fontFamily: FONT_SANS }}>
          Together With Their Families
        </p>
        <div className="relative w-full flex-1 flex items-center justify-center my-1 min-h-[120px]">
          <SafeImg src="/art/sindoor/mandap-hero.png" alt="Watercolor wedding mandap" className="w-[95%] max-h-[168px] object-contain mix-blend-multiply drop-shadow-sm" />
        </div>
        <div className="w-full border-t border-b border-[#C59B43]/40 py-1.5 text-center mb-1">
          <div className="text-[11px] font-semibold tracking-[0.16em] text-[#7A1024]" style={{ fontFamily: FONT_SERIF }}>
            14 FEB 2027 · JAIPUR
          </div>
        </div>
      </div>

      {/* Interactive Proof: Peel-to-Reveal + Live Countdown */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-3.5 py-5"
        style={{
          opacity: proofScroll * (1 - featuresEnter),
          transform: `translate3d(0, ${(1 - proofScroll) * 65 - featuresEnter * 55}px, 0)`,
        }}
      >
        <div className="w-full -mt-3 mb-2">
          <SafeImg src="/art/sindoor/marigold-garland.png" alt="Marigold garland" className="w-full h-8 object-cover mix-blend-multiply opacity-85" />
        </div>
        <p className="text-[8px] uppercase tracking-[0.24em] text-[#8C6834] font-medium" style={{ fontFamily: FONT_SANS }}>
          Peel the ribbon to reveal
        </p>
        <h4 className="text-[20px] font-semibold text-[#7A1024] tracking-[0.06em] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>
          Save The Date
        </h4>
        <div className="relative w-full h-[54px] rounded-xl overflow-hidden shadow-[0_10px_22px_-12px_rgba(110,16,32,0.5)] border border-[#C59B43]/60 bg-[#FFFDF9]">
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[18px] font-bold tracking-[0.1em] text-[#8A1429]" style={{ fontFamily: FONT_SERIF }}>
              14 • 02 • 2027
            </span>
            <span className="text-[7px] uppercase tracking-[0.22em] text-[#9A7537] font-semibold" style={{ fontFamily: FONT_SANS }}>
              Lotus Mandapam Courtyard
            </span>
          </div>
          <div
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-[#7F1226] via-[#9E1B32] to-[#740F21]"
            style={{
              transform: `translate3d(${peel * 102}%, 0, 0)`,
              opacity: peel > 0.96 ? 0 : 1,
            }}
          >
            <div className="flex items-center gap-1.5 text-[#F6E3B4]">
              <span className="text-[11px] font-semibold tracking-[0.24em]" style={{ fontFamily: FONT_SERIF }}>
                SAVE THE DATE
              </span>
              <span className="text-[10px]">→</span>
            </div>
            <div className="absolute inset-[3px] rounded-[9px] border border-[#E6C574]/45" />
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              transform: `translate3d(${peel * 100}%, 0, 0)`,
              opacity: peel > 0.02 && peel < 0.95 ? 1 : 0,
            }}
          >
            <div className="w-3.5 h-full -ml-1.5 bg-gradient-to-r from-[#F9EED7] via-[#D8B264] to-[#6E0D1F] shadow-[4px_0_12px_rgba(40,6,14,0.45)]" />
          </div>
        </div>
        <div className="w-full mt-4">
          <div className="text-[7.5px] uppercase tracking-[0.2em] text-[#8E6A36] text-center mb-1.5 font-semibold" style={{ fontFamily: FONT_SANS }}>
            Counting Down To The Muhurat
          </div>
          <LiveCountdownTiles elapsedSec={elapsed} surface="sindoor" />
        </div>
        <div className="w-full mt-3.5 rounded-lg bg-[#F5ECDE]/85 border border-[#C59B43]/35 px-2.5 py-2 flex items-center justify-between text-[#5F1020]">
          <div>
            <div className="text-[9.5px] font-semibold" style={{ fontFamily: FONT_SERIF }}>Wedding Ceremony</div>
            <div className="text-[7px] text-[#7D6149]" style={{ fontFamily: FONT_SANS }}>11:15 AM · Heritage Estate</div>
          </div>
          <span className="inline-flex items-center gap-0.5 text-[7px] font-semibold text-[#9E1B32]">
            <MapPin className="w-2.5 h-2.5" />
            Maps
          </span>
        </div>
      </div>

      {/* Feature Tour */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-3 py-4"
        style={{ opacity: featuresEnter, transform: `translate3d(0, ${(1 - featuresEnter) * 48}px, 0)` }}
      >
        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-3 transition-all duration-300"
          style={{
            opacity: featureIdx === 0 ? 1 : 0,
            transform: `translate3d(${featureIdx === 0 ? 0 : -24}px, 0, 0) scale(${featureIdx === 0 ? 1 : 0.94})`,
          }}
        >
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#9E1B32] font-semibold">Dress Code Carousel</p>
          <h4 className="text-[19px] font-semibold text-[#6F1022] mt-0.5" style={{ fontFamily: FONT_SERIF }}>Wedding Wardrobe</h4>
          <div className="w-full h-[138px] my-2 flex items-center justify-center">
            <SafeImg src="/art/sindoor/rack-wedding.png" alt="Wedding wardrobe rack" className="w-full h-full object-contain mix-blend-multiply" />
          </div>
          <div className="flex items-center gap-2 mb-2">
            {['#9E1B32', '#C59B43', '#F5EBDC', '#6C1524'].map((hex) => (
              <span key={hex} className="w-4 h-4 rounded-full border border-[#8A6D43]/40" style={{ backgroundColor: hex }} />
            ))}
          </div>
          <p className="text-[8.5px] text-[#6B4E3D] text-center leading-snug max-w-[180px]">
            Kanjeevaram &amp; Banarasi silks · Ivory sherwanis
          </p>
        </div>

        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-3 transition-all duration-300"
          style={{
            opacity: featureIdx === 1 ? 1 : 0,
            transform: `translate3d(${featureIdx === 1 ? 0 : featureIdx < 1 ? 24 : -24}px, 0, 0) scale(${featureIdx === 1 ? 1 : 0.94})`,
          }}
        >
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#9E1B32] font-semibold">Instant Confirmation</p>
          <h4 className="text-[19px] font-semibold text-[#6F1022] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Live RSVP Envelope</h4>
          <div className="relative w-full h-[142px] flex items-end justify-center">
            <div className="absolute top-0 w-[86%] rounded-lg bg-[#FFFDF8] border border-[#C59B43]/55 shadow-md px-3 py-2.5 text-center z-10">
              <div className="flex items-center justify-center gap-1 text-[#2E6B3E] mb-0.5">
                <span className="w-3.5 h-3.5 rounded-full bg-[#2E6B3E] text-white flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" />
                </span>
                <span className="text-[8px] font-semibold uppercase tracking-[0.14em]">Attending · 2 Guests</span>
              </div>
              <div className="text-[13px] font-semibold text-[#6E1022]" style={{ fontFamily: FONT_SERIF }}>Aarav Sharma &amp; Family</div>
              <div className="text-[7.5px] text-[#7D6450] italic mt-0.5">“Can’t wait to celebrate with you both!”</div>
            </div>
            <div className="relative z-20 w-full h-[68px] rounded-b-xl bg-gradient-to-b from-[#96182F] to-[#650D1E] border-t-2 border-[#D9B15E]/70 shadow-lg flex items-center justify-center overflow-hidden">
              <div className="text-[9px] uppercase tracking-[0.26em] text-[#F5DE9E] font-medium" style={{ fontFamily: FONT_SERIF }}>R · S · V · P</div>
              <div className="w-9 h-9 rounded-full overflow-hidden absolute -top-4 shadow-md">
                <SafeImg src="/art/sindoor/wax-seal.png" alt="Wax seal" className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
          <p className="text-[8px] text-[#6B4E3D] text-center mt-2.5">Guest count &amp; blessings sync live</p>
        </div>

        <div
          className="absolute inset-0 flex flex-col items-center justify-center px-3 transition-all duration-300"
          style={{
            opacity: featureIdx === 2 ? 1 : 0,
            transform: `translate3d(${featureIdx === 2 ? 0 : 24}px, 0, 0) scale(${featureIdx === 2 ? 1 : 0.94})`,
          }}
        >
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#9E1B32] font-semibold">Our Love Story</p>
          <h4 className="text-[19px] font-semibold text-[#6F1022] mt-0.5 mb-2.5" style={{ fontFamily: FONT_SERIF }}>Polaroid Memories</h4>
          <div className="relative w-[178px] h-[182px]">
            <div className="absolute inset-2 bg-white p-1.5 pb-5 shadow-md border border-[#E6DAC8] -rotate-8 rounded-[2px]">
              <SafeImg src="/src/assets/images/floral_garden_mandap_1796549989785.jpg" alt="Garden mandap memory" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-2 bg-white p-1.5 pb-5 shadow-md border border-[#E6DAC8] rotate-6 rounded-[2px]">
              <SafeImg src="/src/assets/images/minimalist_rings_editorial_1796549993612.jpg" alt="Rings memory" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-2 bg-white p-1.5 pb-6 shadow-xl border border-[#DFD1BC] -rotate-2 rounded-[2px]">
              <SafeImg src="/src/assets/images/royal_wedding_couple_1796549886589.jpg" alt="Couple portrait" className="w-full h-full object-cover" />
              <div className="text-center text-[11px] text-[#7A1024] mt-0.5 leading-none" style={{ fontFamily: FONT_SCRIPT }}>
                Forever begins in Jaipur
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Closed / Opening Wax-Seal Envelope */}
      {envFade < 0.99 && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-[#7E1226] via-[#660D1E] to-[#4A0815]"
          style={{ opacity: 1 - envFade }}
        >
          <div className="absolute inset-2.5 rounded-xl border border-[#E4BE67]/45" />
          <div className="absolute inset-4 rounded-lg border border-[#E4BE67]/20" />
          <div
            className="absolute top-0 left-0 right-0 h-[46%] bg-gradient-to-b from-[#961930] to-[#741022] shadow-lg origin-top"
            style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)', transform: `perspective(500px) rotateX(${envOpen * 125}deg)` }}
          />
          <div
            className="relative z-10 flex flex-col items-center"
            style={{ transform: `translate3d(0, ${-sealLift * 46}px, 0) scale(${1 + sealLift * 0.14})`, opacity: 1 - sealLift * 0.85 }}
          >
            <div className="relative w-20 h-20 flex items-center justify-center">
              <SafeImg src="/art/sindoor/wax-seal.png" alt="Crimson wax seal" className="w-full h-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)]" />
              <span className="absolute inset-0 flex items-center justify-center text-[17px] font-semibold tracking-[0.12em] text-[#F9E7BA]" style={{ fontFamily: FONT_SERIF }}>
                RM
              </span>
            </div>
            <p className="mt-3 text-[8.5px] uppercase tracking-[0.26em] text-[#F0D388] font-medium">Tap Seal To Open</p>
          </div>
          <div className="absolute bottom-7 text-center">
            <div className="text-[20px] text-[#FDF2DA]" style={{ fontFamily: FONT_SCRIPT }}>Rohan &amp; Meera</div>
            <div className="text-[7px] uppercase tracking-[0.24em] text-[#E4BE67]/85 mt-0.5">Royal Wedding Invitation</div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 2. Mangalya */
const MangalyaPhoneScreen: React.FC<{ elapsed: number }> = ({ elapsed }) => {
  const doorOpen = easeInOutCubic(progressBetween(elapsed, 2.8, 4.5));
  const doorFade = easeOutCubic(progressBetween(elapsed, 4.1, 4.75));
  const proofScroll = easeInOutCubic(progressBetween(elapsed, 5.95, 6.75));
  const featuresEnter = easeInOutCubic(progressBetween(elapsed, 9.35, 9.85));
  const featureIdx = elapsed < 10.5 ? 0 : elapsed < 11.5 ? 1 : 2;
  const activeTab = Math.min(3, Math.floor(progressBetween(elapsed, 6.6, 9.2) * 4));

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#4F0C16] via-[#34070D] to-[#1D0408] text-[#FAF0DC]">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 85% 50% at 50% 30%, rgba(228,193,107,0.22), transparent 72%)' }} />
      {/* Hero */}
      <div className="absolute inset-0 flex flex-col items-center px-3 pt-0 pb-4 text-center" style={{ opacity: 1 - proofScroll * 0.92, transform: `translate3d(0, ${-proofScroll * 70}px, 0)` }}>
        <div className="w-full flex justify-between px-4 pointer-events-none">
          <BrassBellSvg delay="0s" />
          <BrassBellSvg delay="-1.2s" />
        </div>
        <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E6C571] mt-1">॥ श्री गणेशाय नमः ॥</p>
        <h3 className="text-[28px] leading-[1.08] text-[#FDF2DA] mt-1" style={{ fontFamily: FONT_SCRIPT }}>Raghav &amp; Vaidehi</h3>
        <div className="mt-2 w-[118px] h-[142px] rounded-t-full overflow-hidden border-2 border-[#E4C16B]/75 shadow-[0_0_24px_rgba(228,193,107,0.28)]">
          <SafeImg src="/src/assets/images/royal_wedding_couple_1796549886589.jpg" alt="Raghav and Vaidehi" className="w-full h-full object-cover" />
        </div>
        <div className="mt-3 text-[10px] font-semibold tracking-[0.16em] text-[#E6C571]" style={{ fontFamily: FONT_SERIF }}>24 DECEMBER 2026</div>
        <div className="text-[7.5px] tracking-[0.14em] text-[#E5D3B5]">TMA Pai Hall, Mangaluru</div>
      </div>
      {/* Interactive Proof */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5 py-5" style={{ opacity: proofScroll * (1 - featuresEnter), transform: `translate3d(0, ${(1 - proofScroll) * 60 - featuresEnter * 50}px, 0)` }}>
        <p className="text-[7.5px] uppercase tracking-[0.24em] text-[#E5C572]">Mangalya Muhurtham</p>
        <h4 className="text-[21px] font-semibold text-[#FDF3DF] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Sacred Countdown</h4>
        <LiveCountdownTiles elapsedSec={elapsed} surface="mangalya" />
        <div className="grid grid-cols-2 gap-1.5 w-full mt-4">
          {['Nischayathartham', 'Kaashi Yatra', 'Muhurtham', 'Reception'].map((tab, idx) => (
            <div key={tab} className={`rounded-lg py-1.5 px-2 text-center border text-[8px] font-medium ${idx === activeTab ? 'bg-[#E4C16B] text-[#2B060C] border-[#F4D98E]' : 'bg-white/5 text-[#E8D7BC] border-[#E4C16B]/25'}`}>
              {tab}
            </div>
          ))}
        </div>
        <div className="w-full mt-3 rounded-lg bg-[#2B060B]/90 border border-[#E4C16B]/40 p-2.5 text-center">
          <div className="text-[11px] font-semibold text-[#F6E2AE]" style={{ fontFamily: FONT_SERIF }}>24 Dec · 09:45 AM Dhanur Lagna</div>
          <div className="text-[7.5px] text-[#DECBA8] mt-0.5 flex items-center justify-center gap-1">
            <MapPin className="w-2.5 h-2.5 text-[#E4C16B]" /> TMA Pai Hall, Mangaluru
          </div>
        </div>
      </div>
      {/* Feature Tour */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 py-4" style={{ opacity: featuresEnter, transform: `translate3d(0, ${(1 - featuresEnter) * 44}px, 0)` }}>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 0 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E4C16B]">Temple Attire</p>
          <h4 className="text-[20px] font-semibold text-[#FDF3DF] mt-0.5 mb-2" style={{ fontFamily: FONT_SERIF }}>Kanjeevaram &amp; Kasavu</h4>
          <div className="w-[144px] h-[144px] rounded-2xl overflow-hidden border border-[#E4C16B]/55 shadow-lg">
            <SafeImg src="/src/assets/images/floral_garden_mandap_1796549989785.jpg" alt="Temple mandap" className="w-full h-full object-cover" />
          </div>
          <div className="flex gap-2 mt-3">
            {['#5C0F18', '#E4C16B', '#0B3B32', '#EFE5D5'].map((c) => (
              <span key={c} className="w-4 h-4 rounded-full border border-[#F5DA8D]/60" style={{ backgroundColor: c }} />
            ))}
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 1 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E4C16B]">Interactive Blessings</p>
          <h4 className="text-[19px] font-semibold text-[#FDF3DF] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Lotus Diya Pond</h4>
          <div className="relative w-full h-[142px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#0C332D] via-[#092824] to-[#061C19] border border-[#E4C16B]/45 flex items-center justify-center">
            {[{ x: '26%', y: '34%', delay: '0s' }, { x: '66%', y: '48%', delay: '-1.1s' }, { x: '42%', y: '68%', delay: '-2s' }].map((pos, i) => (
              <div key={i} className="absolute diya-float flex flex-col items-center" style={{ left: pos.x, top: pos.y, ['--float-delay' as string]: pos.delay }}>
                <div className="w-3 h-4 rounded-full bg-gradient-to-t from-[#F59E0B] via-[#FDE68A] to-white diya-flame shadow-[0_0_14px_rgba(251,191,36,0.9)]" />
                <div className="w-7 h-2 rounded-full bg-[#C9822D] -mt-0.5" />
                <div className="w-10 h-1 rounded-full bg-[#F472B6]/45 -mt-0.5 blur-[1px]" />
              </div>
            ))}
            <span className="absolute bottom-2 text-[7.5px] tracking-[0.16em] text-[#EED591] uppercase">Float a blessing live</span>
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 2 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E4C16B]">Reception Evening</p>
          <h4 className="text-[19px] font-semibold text-[#FDF3DF] mt-0.5 mb-2" style={{ fontFamily: FONT_SERIF }}>Candlelight Gallery</h4>
          <div className="relative w-[166px] h-[170px]">
            <div className="absolute inset-2 bg-[#FAF4E8] p-1.5 pb-4 rotate-5 rounded-[2px] shadow-md">
              <SafeImg src="/src/assets/images/emerald_candlelight_reception_1796549991047.jpg" alt="Candlelight reception" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-2 bg-[#FAF4E8] p-1.5 pb-5 -rotate-3 rounded-[2px] shadow-xl">
              <SafeImg src="/src/assets/images/royal_wedding_couple_1796549886589.jpg" alt="Royal couple" className="w-full h-full object-cover" />
              <div className="text-[10.5px] text-[#5C0F18] mt-0.5" style={{ fontFamily: FONT_SCRIPT }}>Mangaluru · 2026</div>
            </div>
          </div>
        </div>
      </div>
      {/* 3D Temple Doors */}
      {doorFade < 0.99 && (
        <div className="absolute inset-0 z-30 flex overflow-hidden" style={{ perspective: '780px', opacity: 1 - doorFade }}>
          <div className="w-1/2 h-full bg-gradient-to-br from-[#5C0F18] via-[#400810] to-[#260409] border-r-2 border-[#E4C16B]/85 flex flex-col items-center justify-around py-6 px-1.5 shadow-2xl origin-left" style={{ transform: `rotateY(${-doorOpen * 108}deg)` }}>
            <div className="w-full h-[42%] border border-[#E4C16B]/60 rounded-sm flex items-center justify-center"><TempleLotusMedallion size={50} /></div>
            <div className="w-full h-[42%] border border-[#E4C16B]/60 rounded-sm flex items-center justify-center"><TempleLotusMedallion size={50} /></div>
          </div>
          <div className="w-1/2 h-full bg-gradient-to-bl from-[#5C0F18] via-[#400810] to-[#260409] border-l-2 border-[#E4C16B]/85 flex flex-col items-center justify-around py-6 px-1.5 shadow-2xl origin-right" style={{ transform: `rotateY(${doorOpen * 108}deg)` }}>
            <div className="w-full h-[42%] border border-[#E4C16B]/60 rounded-sm flex items-center justify-center"><TempleLotusMedallion size={50} /></div>
            <div className="w-full h-[42%] border border-[#E4C16B]/60 rounded-sm flex items-center justify-center"><TempleLotusMedallion size={50} /></div>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ opacity: 1 - doorOpen * 1.6 }}>
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#F2D178] to-[#9C7222] shadow-[0_0_25px_rgba(228,193,107,0.65)] flex items-center justify-center border-2 border-[#FFF3C8]">
              <span className="text-[17px] font-bold text-[#3D0810]" style={{ fontFamily: FONT_SERIF }}>RV</span>
            </div>
            <span className="mt-2.5 text-[7.5px] uppercase tracking-[0.26em] text-[#F5DE98] font-medium bg-[#2A050A]/80 px-2.5 py-0.5 rounded-full border border-[#E4C16B]/40">
              Open Temple Doors
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/* 3. Verdant Heirloom */
const VerdantPhoneScreen: React.FC<{ elapsed: number }> = ({ elapsed }) => {
  const sealLift = easeOutCubic(progressBetween(elapsed, 2.75, 3.65));
  const envFade = easeOutCubic(progressBetween(elapsed, 3.65, 4.35));
  const proofScroll = easeInOutCubic(progressBetween(elapsed, 5.95, 6.75));
  const featuresEnter = easeInOutCubic(progressBetween(elapsed, 9.35, 9.85));
  const featureIdx = elapsed < 10.5 ? 0 : elapsed < 11.5 ? 1 : 2;

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      style={{
        backgroundColor: '#F8F6F0',
        backgroundImage: 'url("/art/verdant/botanical-bg.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-[#F8F6F0]/72" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center" style={{ opacity: 1 - proofScroll * 0.92, transform: `translate3d(0, ${-proofScroll * 70}px, 0)` }}>
        <SafeImg src="/art/verdant/olive-leaf.png" alt="Olive botanical sprig" className="w-20 h-16 object-contain mix-blend-multiply opacity-90" />
        <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#52623D] mt-1 font-semibold">With the blessing of God &amp; our parents</p>
        <h3 className="text-[30px] leading-[1.08] text-[#3B492C] mt-1" style={{ fontFamily: FONT_SCRIPT }}>Claire &amp; Aaron</h3>
        <div className="w-16 h-[1px] bg-[#C5A059] my-2.5" />
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#465534]" style={{ fontFamily: FONT_SERIF }}>28 NOVEMBER 2026</p>
        <p className="text-[8px] text-[#5B684A] mt-0.5">St. Joseph’s Cathedral · Bengaluru</p>
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5" style={{ opacity: proofScroll * (1 - featuresEnter), transform: `translate3d(0, ${(1 - proofScroll) * 60 - featuresEnter * 50}px, 0)` }}>
        <p className="text-[7.5px] uppercase tracking-[0.24em] text-[#52623D] font-semibold">Save The Date</p>
        <h4 className="text-[22px] font-semibold text-[#334025] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>November 2026</h4>
        <div className="w-full rounded-xl bg-white/90 border border-[#52623D]/25 p-2.5 shadow-sm mb-3.5">
          <div className="grid grid-cols-7 gap-1 text-center text-[7px] font-semibold text-[#52623D]/75 mb-1">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[8px] text-[#3B492C] tabular-nums">
            {['23', '24', '25', '26', '27', '28', '29'].map((n) => (
              <span key={n} className={`py-1 rounded-full ${n === '28' ? 'bg-[#52623D] text-[#FAF7F0] font-bold shadow-sm flex items-center justify-center' : ''}`}>
                {n === '28' ? <Heart className="w-2.5 h-2.5 fill-current" /> : n}
              </span>
            ))}
          </div>
        </div>
        <LiveCountdownTiles elapsedSec={elapsed} surface="verdant" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3" style={{ opacity: featuresEnter, transform: `translate3d(0, ${(1 - featuresEnter) * 44}px, 0)` }}>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 0 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#52623D] font-semibold">Dress Code</p>
          <h4 className="text-[20px] font-semibold text-[#334025] mt-0.5 mb-2" style={{ fontFamily: FONT_SERIF }}>Formal Botanical</h4>
          <SafeImg src="/art/verdant/dress-code.png" alt="Formal dress code" className="w-[150px] h-[140px] object-contain mix-blend-multiply" />
          <p className="text-[8px] text-[#4E5C3E] mt-2">Suits for Gentlemen · Evening Gowns for Ladies</p>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5 text-center transition-all duration-300" style={{ opacity: featureIdx === 1 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#52623D] font-semibold">Order of Events</p>
          <h4 className="text-[20px] font-semibold text-[#334025] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Wedding Timeline</h4>
          <div className="w-full space-y-2 text-left">
            {[{ t: '04:00 PM', name: 'Holy Matrimony' }, { t: '05:30 PM', name: 'Cocktail Hour' }, { t: '07:15 PM', name: 'Garden Dinner' }, { t: '08:30 PM', name: 'First Dance' }].map((item) => (
              <div key={item.name} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/88 border border-[#52623D]/20">
                <span className="text-[9.5px] font-semibold text-[#334025]" style={{ fontFamily: FONT_SERIF }}>{item.name}</span>
                <span className="text-[7.5px] text-[#52623D] tabular-nums font-medium">{item.t}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 2 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#52623D] font-semibold">Gallery</p>
          <h4 className="text-[20px] font-semibold text-[#334025] mt-0.5 mb-2" style={{ fontFamily: FONT_SERIF }}>Heirloom Moments</h4>
          <div className="relative w-[170px] h-[176px]">
            <div className="absolute inset-2 bg-white p-1.5 pb-4 rotate-6 rounded-[2px] shadow-md">
              <SafeImg src="/src/assets/images/emerald_candlelight_reception_1796549991047.jpg" alt="Reception table" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-2 bg-white p-1.5 pb-5 -rotate-3 rounded-[2px] shadow-xl">
              <SafeImg src="/src/assets/images/minimalist_rings_editorial_1796549993612.jpg" alt="Wedding rings" className="w-full h-full object-cover" />
              <div className="text-[10.5px] text-[#465534] mt-0.5" style={{ fontFamily: FONT_SCRIPT }}>Claire &amp; Aaron</div>
            </div>
          </div>
        </div>
      </div>
      {envFade < 0.99 && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#52623D]" style={{ opacity: 1 - envFade }}>
          <SafeImg src="/art/verdant/envelope-art.jpg" alt="Olive botanical envelope" className="absolute inset-0 w-full h-full object-cover opacity-85" />
          <div className="absolute inset-0 bg-[#3B482A]/35" />
          <div className="relative z-10 flex flex-col items-center" style={{ transform: `translate3d(0, ${-sealLift * 42}px, 0) scale(${1 + sealLift * 0.14})`, opacity: 1 - sealLift * 0.85 }}>
            <div className="w-20 h-20 rounded-full overflow-hidden drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)] flex items-center justify-center">
              <SafeImg src="/art/verdant/wax-seal.png" alt="Antique gold wax seal" className="w-full h-full object-contain" />
            </div>
            <span className="mt-2.5 text-[8px] uppercase tracking-[0.26em] text-[#FAF5E7] font-medium">Break Wax Seal</span>
          </div>
          <div className="absolute bottom-7 z-10 text-center">
            <div className="text-[22px] text-[#FAF6EE]" style={{ fontFamily: FONT_SCRIPT }}>Claire &amp; Aaron</div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 4. Gilded Night */
const GildedNightPhoneScreen: React.FC<{ elapsed: number }> = ({ elapsed }) => {
  const sealLift = easeOutCubic(progressBetween(elapsed, 2.75, 3.65));
  const envFade = easeOutCubic(progressBetween(elapsed, 3.7, 4.35));
  const proofScroll = easeInOutCubic(progressBetween(elapsed, 5.95, 6.75));
  const featuresEnter = easeInOutCubic(progressBetween(elapsed, 9.35, 9.85));
  const featureIdx = elapsed < 10.5 ? 0 : elapsed < 11.5 ? 1 : 2;

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#070B19] via-[#101A36] to-[#080E20] text-[#FAF2E0]">
      {/* Glowing rising sky lanterns */}
      {[
        { left: '16%', top: '18%', size: 12, delay: '0s' },
        { left: '78%', top: '22%', size: 14, delay: '-1.4s' },
        { left: '62%', top: '62%', size: 10, delay: '-0.8s' },
        { left: '22%', top: '70%', size: 11, delay: '-2.1s' },
      ].map((l, i) => (
        <div
          key={i}
          className="absolute diya-float rounded-t-md rounded-b-sm bg-gradient-to-t from-[#E59E3A] via-[#F7D782] to-[#FFF4CE] opacity-65 shadow-[0_0_16px_rgba(245,197,94,0.75)] pointer-events-none"
          style={{ left: l.left, top: l.top, width: l.size, height: l.size * 1.3, ['--float-delay' as string]: l.delay }}
        />
      ))}

      {/* Hero */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center" style={{ opacity: 1 - proofScroll * 0.92, transform: `translate3d(0, ${-proofScroll * 70}px, 0)` }}>
        <p className="text-[7.5px] uppercase tracking-[0.24em] text-[#E5C88B]">॥ शुभ विवाह ॥</p>
        <h3 className="text-[31px] leading-[1.08] text-[#FDF4E2] mt-1" style={{ fontFamily: FONT_SCRIPT }}>Kabir &amp; Diya</h3>
        <p className="text-[7.5px] uppercase tracking-[0.2em] text-[#D8C18B] mb-3">An Evening Under the Lanterns</p>
        <div className="w-[126px] h-[148px] rounded-t-full overflow-hidden border border-[#E5C88B]/65 shadow-[0_0_26px_rgba(229,200,139,0.28)]">
          <SafeImg src="/src/assets/images/emerald_candlelight_reception_1796549991047.jpg" alt="Candlelight reception" className="w-full h-full object-cover" />
        </div>
        <p className="mt-3 text-[10px] font-semibold tracking-[0.18em] text-[#E5C88B]" style={{ fontFamily: FONT_SERIF }}>
          28 NOV 2026 · UDAIPUR
        </p>
      </div>

      {/* Interactive Proof */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5" style={{ opacity: proofScroll * (1 - featuresEnter), transform: `translate3d(0, ${(1 - proofScroll) * 60 - featuresEnter * 50}px, 0)` }}>
        <p className="text-[7.5px] uppercase tracking-[0.24em] text-[#E5C88B]">Starlight Reception</p>
        <h4 className="text-[21px] font-semibold text-[#FDF3DF] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Save The Evening</h4>
        <div className="w-full rounded-xl bg-[#121D3F]/85 border border-[#E5C88B]/40 p-3 text-center mb-3.5">
          <div className="text-[14px] font-semibold text-[#F6DFAA]" style={{ fontFamily: FONT_SERIF }}>28 November · 7:30 PM</div>
          <div className="text-[7.5px] text-[#D9CAA8] mt-1 flex items-center justify-center gap-1">
            <MapPin className="w-2.5 h-2.5 text-[#E5C88B]" /> Taj Fateh Prakash, Udaipur
          </div>
        </div>
        <LiveCountdownTiles elapsedSec={elapsed} surface="gilded" />
      </div>

      {/* Feature Tour */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3" style={{ opacity: featuresEnter, transform: `translate3d(0, ${(1 - featuresEnter) * 44}px, 0)` }}>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 0 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E5C88B]">Dress Code</p>
          <h4 className="text-[20px] font-semibold text-[#FDF4E2] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Midnight &amp; Gold</h4>
          <div className="flex gap-2.5 mb-3">
            {['#0B132B', '#E5C88B', '#1B2D5C', '#F5F0E6'].map((hex) => (
              <span key={hex} className="w-6 h-6 rounded-full border border-[#E5C88B]/55" style={{ backgroundColor: hex }} />
            ))}
          </div>
          <p className="text-[8.5px] text-[#E3D4B5] max-w-[165px]">Tuxedos, velvet bandhgalas &amp; champagne evening wear</p>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5 text-center transition-all duration-300" style={{ opacity: featureIdx === 1 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E5C88B]">Celebrations</p>
          <h4 className="text-[20px] font-semibold text-[#FDF4E2] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Event Timeline</h4>
          <div className="w-full space-y-2 text-left">
            {[{ t: '07:00 PM', name: 'Lakeside Sangeet' }, { t: '08:30 PM', name: 'Lantern Release' }, { t: '09:30 PM', name: 'Grand Banquet' }].map((item) => (
              <div key={item.name} className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#142044]/90 border border-[#E5C88B]/30">
                <span className="text-[10px] font-semibold text-[#FDF4E2]" style={{ fontFamily: FONT_SERIF }}>{item.name}</span>
                <span className="text-[7.5px] text-[#E5C88B] tabular-nums">{item.t}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 2 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E5C88B]">Memories</p>
          <h4 className="text-[20px] font-semibold text-[#FDF4E2] mt-0.5 mb-2" style={{ fontFamily: FONT_SERIF }}>Starlit Gallery</h4>
          <div className="relative w-[166px] h-[170px]">
            <div className="absolute inset-2 bg-[#FAF4E8] p-1.5 pb-4 rotate-5 rounded-[2px] shadow-md">
              <SafeImg src="/src/assets/images/royal_wedding_couple_1796549886589.jpg" alt="Royal couple" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-2 bg-[#FAF4E8] p-1.5 pb-5 -rotate-3 rounded-[2px] shadow-xl">
              <SafeImg src="/src/assets/images/emerald_candlelight_reception_1796549991047.jpg" alt="Lantern dinner" className="w-full h-full object-cover" />
              <div className="text-[10.5px] text-[#101A36] mt-0.5" style={{ fontFamily: FONT_SCRIPT }}>Udaipur · 2026</div>
            </div>
          </div>
        </div>
      </div>

      {/* Closed Envelope */}
      {envFade < 0.99 && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-[#121D3F] via-[#0B132B] to-[#060A18]" style={{ opacity: 1 - envFade }}>
          <div className="absolute inset-2.5 rounded-xl border border-[#E5C88B]/40" />
          <div className="relative z-10 flex flex-col items-center" style={{ transform: `translate3d(0, ${-sealLift * 44}px, 0) scale(${1 + sealLift * 0.14})`, opacity: 1 - sealLift * 0.85 }}>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F4DB95] via-[#C99F47] to-[#8C6720] shadow-[0_0_26px_rgba(229,200,139,0.55)] flex items-center justify-center border-2 border-[#FFF1C7]">
              <span className="text-[18px] font-bold text-[#101A36]" style={{ fontFamily: FONT_SERIF }}>KD</span>
            </div>
            <span className="mt-3 text-[8px] uppercase tracking-[0.26em] text-[#EED591]">Tap Gold Seal</span>
          </div>
          <div className="absolute bottom-7 text-center">
            <div className="text-[22px] text-[#FDF2DA]" style={{ fontFamily: FONT_SCRIPT }}>Kabir &amp; Diya</div>
          </div>
        </div>
      )}
    </div>
  );
};

/* 5. Evermore */
const EvermorePhoneScreen: React.FC<{ elapsed: number }> = ({ elapsed }) => {
  const sealLift = easeOutCubic(progressBetween(elapsed, 2.75, 3.65));
  const envFade = easeOutCubic(progressBetween(elapsed, 3.7, 4.35));
  const proofScroll = easeInOutCubic(progressBetween(elapsed, 5.95, 6.75));
  const featuresEnter = easeInOutCubic(progressBetween(elapsed, 9.35, 9.85));
  const featureIdx = elapsed < 10.5 ? 0 : elapsed < 11.5 ? 1 : 2;

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-[#4A0E17] via-[#340910] to-[#1F0409] text-[#FBF4E9]">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 80% 45% at 50% 28%, rgba(226,190,115,0.18), transparent 70%)' }} />
      {/* Hero */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center" style={{ opacity: 1 - proofScroll * 0.92, transform: `translate3d(0, ${-proofScroll * 70}px, 0)` }}>
        <p className="text-[7.5px] uppercase tracking-[0.24em] text-[#E2BE73]">॥ श्री गणेशाय नमः ॥</p>
        <h3 className="text-[31px] leading-[1.08] text-[#FBF4E9] mt-1" style={{ fontFamily: FONT_SCRIPT }}>Aarav &amp; Kiara</h3>
        <p className="text-[7.5px] uppercase tracking-[0.2em] text-[#E0C796] mb-3">A Timeless Union in Gold</p>
        <div className="w-[126px] h-[148px] rounded-t-full overflow-hidden border border-[#E2BE73]/65 shadow-[0_0_24px_rgba(226,190,115,0.22)]">
          <SafeImg src="/src/assets/images/royal_wedding_couple_1796549886589.jpg" alt="Aarav and Kiara" className="w-full h-full object-cover" />
        </div>
        <p className="mt-3 text-[10px] font-semibold tracking-[0.18em] text-[#E2BE73]" style={{ fontFamily: FONT_SERIF }}>
          14 DEC 2026 · MUMBAI
        </p>
      </div>
      {/* Interactive Proof */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5" style={{ opacity: proofScroll * (1 - featuresEnter), transform: `translate3d(0, ${(1 - proofScroll) * 60 - featuresEnter * 50}px, 0)` }}>
        <p className="text-[7.5px] uppercase tracking-[0.24em] text-[#E2BE73]">Save The Date</p>
        <h4 className="text-[21px] font-semibold text-[#FBF4E9] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>The Taj Mahal Palace</h4>
        <div className="w-full rounded-xl bg-[#2A060C]/90 border border-[#E2BE73]/40 p-2.5 text-center mb-3.5">
          <div className="text-[13px] font-semibold text-[#F6DFAA]" style={{ fontFamily: FONT_SERIF }}>14 Dec · 10:30 AM Vivah</div>
          <div className="text-[7.5px] text-[#DFCEAE] mt-0.5 flex items-center justify-center gap-1">
            <MapPin className="w-2.5 h-2.5 text-[#E2BE73]" /> Colaba, Mumbai
          </div>
        </div>
        <LiveCountdownTiles elapsedSec={elapsed} surface="evermore" />
      </div>
      {/* Feature Tour */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3" style={{ opacity: featuresEnter, transform: `translate3d(0, ${(1 - featuresEnter) * 44}px, 0)` }}>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 0 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E2BE73]">Dress Palette</p>
          <h4 className="text-[20px] font-semibold text-[#FBF4E9] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Wine &amp; Ivory Silk</h4>
          <div className="flex gap-2.5 mb-3">
            {['#4A0E17', '#E2BE73', '#FBF4E9', '#D4A3A9'].map((hex) => (
              <span key={hex} className="w-6 h-6 rounded-full border border-[#E2BE73]/55" style={{ backgroundColor: hex }} />
            ))}
          </div>
          <p className="text-[8.5px] text-[#E3D3B8] max-w-[165px]">Deep burgundy, warm ivory &amp; heritage antique gold</p>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5 text-center transition-all duration-300" style={{ opacity: featureIdx === 1 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E2BE73]">Live RSVP</p>
          <h4 className="text-[20px] font-semibold text-[#FBF4E9] mt-0.5 mb-3" style={{ fontFamily: FONT_SERIF }}>Guest Blessings</h4>
          <div className="w-full rounded-xl bg-[#FBF4E9] text-[#4A0E17] p-3 text-center shadow-lg">
            <div className="inline-flex items-center gap-1 text-[8px] font-semibold text-[#2E6B3E] mb-1">
              <Check className="w-3 h-3" /> CONFIRMED · 3 GUESTS
            </div>
            <div className="text-[13px] font-semibold" style={{ fontFamily: FONT_SERIF }}>Deshmukh Family</div>
            <div className="text-[7.5px] text-[#6E494E] italic mt-0.5">“Counting the days till Colaba!”</div>
          </div>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center transition-all duration-300" style={{ opacity: featureIdx === 2 ? 1 : 0 }}>
          <p className="text-[7.5px] uppercase tracking-[0.22em] text-[#E2BE73]">Editorial Stack</p>
          <h4 className="text-[20px] font-semibold text-[#FBF4E9] mt-0.5 mb-2" style={{ fontFamily: FONT_SERIF }}>Timeless Moments</h4>
          <div className="relative w-[166px] h-[170px]">
            <div className="absolute inset-2 bg-[#FBF4E9] p-1.5 pb-4 rotate-6 rounded-[2px] shadow-md">
              <SafeImg src="/src/assets/images/minimalist_rings_editorial_1796549993612.jpg" alt="Rings editorial" className="w-full h-full object-cover" />
            </div>
            <div className="absolute inset-2 bg-[#FBF4E9] p-1.5 pb-5 -rotate-3 rounded-[2px] shadow-xl">
              <SafeImg src="/src/assets/images/royal_wedding_couple_1796549886589.jpg" alt="Couple portrait" className="w-full h-full object-cover" />
              <div className="text-[10.5px] text-[#4A0E17] mt-0.5" style={{ fontFamily: FONT_SCRIPT }}>Mumbai · 2026</div>
            </div>
          </div>
        </div>
      </div>
      {/* Closed Envelope */}
      {envFade < 0.99 && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-[#5E1420] via-[#430A13] to-[#26050A]" style={{ opacity: 1 - envFade }}>
          <div className="absolute inset-2.5 rounded-xl border border-[#E2BE73]/40" />
          <div className="relative z-10 flex flex-col items-center" style={{ transform: `translate3d(0, ${-sealLift * 44}px, 0) scale(${1 + sealLift * 0.14})`, opacity: 1 - sealLift * 0.85 }}>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#F2D58C] via-[#C5983E] to-[#87621B] shadow-[0_0_24px_rgba(226,190,115,0.5)] flex items-center justify-center border-2 border-[#FFF1C8]">
              <span className="text-[18px] font-bold text-[#3F0912]" style={{ fontFamily: FONT_SERIF }}>AK</span>
            </div>
            <span className="mt-3 text-[8px] uppercase tracking-[0.26em] text-[#EED69A]">Unseal Envelope</span>
          </div>
          <div className="absolute bottom-7 text-center">
            <div className="text-[22px] text-[#FBF4E9]" style={{ fontFamily: FONT_SCRIPT }}>Aarav &amp; Kiara</div>
          </div>
        </div>
      )}
    </div>
  );
};

const PhoneMockupFrame: React.FC<{ template: PromoTemplateId; elapsed: number }> = ({ template, elapsed }) => (
  <div className="relative w-[228px] h-[442px] rounded-[34px] p-[8px] bg-gradient-to-b from-[#3A2B24] via-[#1B1310] to-[#0D0907] shadow-[0_32px_70px_-14px_rgba(0,0,0,0.85),0_0_52px_-12px_rgba(212,175,55,0.42)] border border-[#D9B45B]/55">
    <div className="pointer-events-none absolute inset-[2px] rounded-[32px] border border-white/12" />
    <div className="pointer-events-none absolute top-[15px] left-1/2 -translate-x-1/2 w-[58px] h-[14px] rounded-full bg-black/90 z-40 border border-white/8" />
    <div className="relative w-full h-full rounded-[26px] overflow-hidden bg-[#180408]">
      {template === 'sindoor' ? (
        <SindoorPhoneScreen elapsed={elapsed} />
      ) : template === 'mangalya' ? (
        <MangalyaPhoneScreen elapsed={elapsed} />
      ) : template === 'verdant' ? (
        <VerdantPhoneScreen elapsed={elapsed} />
      ) : template === 'gilded' ? (
        <GildedNightPhoneScreen elapsed={elapsed} />
      ) : (
        <EvermorePhoneScreen elapsed={elapsed} />
      )}
      <div
        className="pointer-events-none absolute inset-0 z-40"
        style={{ background: 'linear-gradient(125deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 32%, transparent 52%)' }}
      />
    </div>
    <div className="pointer-events-none absolute bottom-[14px] left-1/2 -translate-x-1/2 w-[66px] h-[3.5px] rounded-full bg-white/35 z-40" />
  </div>
);

export const PromoReelPage: React.FC = () => {
  const [template, setTemplate] = useState<PromoTemplateId>('sindoor');
  const [elapsed, setElapsed] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const endHoldTimerRef = useRef<number | null>(null);

  const meta = TEMPLATE_META[template];

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (countdownTimerRef.current !== null) clearInterval(countdownTimerRef.current);
      if (endHoldTimerRef.current !== null) clearTimeout(endHoldTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying || countdown !== null) {
      lastTsRef.current = null;
      return;
    }

    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      setElapsed((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_S) {
          setIsPlaying(false);
          if (isRecording) {
            if (endHoldTimerRef.current !== null) clearTimeout(endHoldTimerRef.current);
            endHoldTimerRef.current = window.setTimeout(() => setIsRecording(false), 900);
          }
          return TOTAL_DURATION_S;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, countdown, isRecording]);

  useEffect(() => {
    if (!isRecording) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (countdownTimerRef.current !== null) clearInterval(countdownTimerRef.current);
        if (endHoldTimerRef.current !== null) clearTimeout(endHoldTimerRef.current);
        setCountdown(null);
        setIsRecording(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isRecording]);

  const handleReplay = useCallback(() => {
    if (countdownTimerRef.current !== null) clearInterval(countdownTimerRef.current);
    if (endHoldTimerRef.current !== null) clearTimeout(endHoldTimerRef.current);
    setCountdown(null);
    setElapsed(0);
    lastTsRef.current = null;
    setIsPlaying(true);
  }, []);

  const handleSelectTemplate = useCallback((id: PromoTemplateId) => {
    setTemplate(id);
    setElapsed(0);
    lastTsRef.current = null;
    setIsPlaying(true);
  }, []);

  const handleStartCountdownRecord = useCallback(() => {
    if (countdownTimerRef.current !== null) clearInterval(countdownTimerRef.current);
    if (endHoldTimerRef.current !== null) clearTimeout(endHoldTimerRef.current);

    setElapsed(0);
    setIsPlaying(false);
    setIsRecording(true);
    setCountdown(COUNTDOWN_FROM);

    let remaining = COUNTDOWN_FROM;
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownTimerRef.current !== null) {
          clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdown(null);
        lastTsRef.current = null;
        setElapsed(0);
        setIsPlaying(true);
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  }, []);

  const hookFadeIn = easeOutCubic(progressBetween(elapsed, 0.08, 0.65));
  const hookFadeOut = easeInOutCubic(progressBetween(elapsed, 2.2, 2.65));
  const hookOpacity = hookFadeIn * (1 - hookFadeOut);

  const labelFadeIn = easeOutCubic(progressBetween(elapsed, 2.55, 3.05));
  const labelFadeOut = easeInOutCubic(progressBetween(elapsed, 12.15, 12.55));
  const topLabelOpacity = labelFadeIn * (1 - labelFadeOut);

  const phoneFadeOut = easeInOutCubic(progressBetween(elapsed, 12.25, 12.8));
  const phoneScale = useMemo(() => {
    const enterZoom = easeInOutCubic(progressBetween(elapsed, 2.25, 3.15));
    const exitShrink = easeInOutCubic(progressBetween(elapsed, 12.25, 12.85));
    return 0.86 + enterZoom * 0.14 - exitShrink * 0.1;
  }, [elapsed]);

  const phoneTranslateY = useMemo(() => {
    const moveUp = easeInOutCubic(progressBetween(elapsed, 2.2, 3.1));
    const moveForBadges = easeInOutCubic(progressBetween(elapsed, 5.9, 6.5));
    return 54 - moveUp * 56 - moveForBadges * 12;
  }, [elapsed]);

  const proofPillOpacity =
    easeOutCubic(progressBetween(elapsed, 6.15, 6.65)) *
    (1 - easeInOutCubic(progressBetween(elapsed, 9.2, 9.55)));

  const featuresBarOpacity =
    easeOutCubic(progressBetween(elapsed, 9.45, 9.85)) *
    (1 - easeInOutCubic(progressBetween(elapsed, 12.25, 12.6)));

  const endCardProgress = easeOutCubic(progressBetween(elapsed, 12.55, 13.15));

  const stageNode = (
    <div
      onDoubleClick={() => {
        if (isRecording) {
          if (countdownTimerRef.current !== null) clearInterval(countdownTimerRef.current);
          if (endHoldTimerRef.current !== null) clearTimeout(endHoldTimerRef.current);
          setCountdown(null);
          setIsRecording(false);
        }
      }}
      className={`relative w-full max-w-[430px] aspect-[9/16] mx-auto overflow-hidden select-none ${
        isRecording
          ? 'max-h-[100dvh] rounded-none shadow-none'
          : 'rounded-2xl shadow-[0_30px_90px_-15px_rgba(0,0,0,0.85)] border border-[#D4AF37]/30'
      }`}
      style={{ background: 'linear-gradient(168deg, #3A0B14 0%, #2A070E 52%, #1E050A 100%)' }}
    >
      {/* Ambient gold radial halo */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 48% at 50% 44%, rgba(212,175,55,0.2), transparent 72%), radial-gradient(ellipse 70% 35% at 50% 10%, rgba(168,38,62,0.28), transparent 70%)',
        }}
      />
      <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#E4C16B]/18 z-10" />

      {/* Antique gold shimmer sweep */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        <div
          className="foil-shimmer-sweep w-[45%] h-[160%] -top-[30%] relative"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(242,211,132,0.08), rgba(255,238,185,0.14), rgba(242,211,132,0.06), transparent)',
          }}
        />
      </div>

      {/* Floating marigold petals & gold dust */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10" aria-hidden="true">
        {MARIGOLD_PETALS.map((p, idx) => (
          <span
            key={idx}
            className="petal-particle absolute -top-5 block"
            style={{
              left: p.left,
              width: p.size,
              height: p.size * 0.72,
              backgroundColor: p.color,
              borderRadius: '65% 35% 60% 40% / 55% 45% 55% 45%',
              boxShadow: '0 0 8px rgba(240,165,45,0.35)',
              ['--fall-duration' as string]: p.dur,
              ['--fall-delay' as string]: p.delay,
              ['--drift-x' as string]: p.drift,
              ['--spin-deg' as string]: p.spin,
            }}
          />
        ))}
        {GOLD_DUST.map((d, idx) => (
          <span
            key={`dust-${idx}`}
            className="absolute rounded-full bg-[#F5D882] diya-flame"
            style={{
              left: d.left,
              top: d.top,
              width: d.size,
              height: d.size,
              opacity: 0.55,
              boxShadow: '0 0 6px rgba(245,216,130,0.7)',
              animationDuration: d.dur,
              animationDelay: d.delay,
            }}
          />
        ))}
      </div>

      {/* Scene 1: Hook (0.0s – 2.5s) */}
      <div
        className="absolute inset-x-0 top-[7%] z-30 flex flex-col items-center px-6 text-center pointer-events-none"
        style={{
          opacity: hookOpacity,
          transform: `translate3d(0, ${(1 - hookFadeIn) * 18 - hookFadeOut * 16}px, 0)`,
        }}
      >
        <h1
          className="text-[36px] sm:text-[39px] leading-[1.06] font-semibold text-[#FFF8EC] tracking-[0.01em] drop-shadow-[0_6px_22px_rgba(0,0,0,0.6)]"
          style={{ fontFamily: FONT_SERIF, textWrap: 'balance' }}
        >
          3D Wedding Invitation Websites
        </h1>
        <div
          className="mt-3.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#C89D3D] via-[#ECCD79] to-[#C89D3D] text-[#28080D] text-[12px] font-bold tracking-[0.04em] shadow-[0_10px_28px_-8px_rgba(212,175,55,0.65)]"
          style={{ fontFamily: FONT_SANS }}
        >
          From ₹799 • Live RSVP &amp; Maps
        </div>
      </div>

      {/* Active Template Top Pill (2.5s – 12.5s) */}
      <div
        className="absolute inset-x-0 top-[6.2%] z-30 flex justify-center pointer-events-none"
        style={{ opacity: topLabelOpacity, transform: `translate3d(0, ${(1 - labelFadeIn) * 10}px, 0)` }}
      >
        <div
          className="px-4 py-1 rounded-full bg-[#1C0409]/76 backdrop-blur-md border border-[#E4C16B]/45 text-[#F6E2AD] text-[12px] font-medium tracking-[0.14em] uppercase"
          style={{ fontFamily: FONT_SANS }}
        >
          {meta.label}
        </div>
      </div>

      {/* Center Phone Mockup (0.0s – 12.8s) */}
      <div
        className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
        style={{ opacity: 1 - phoneFadeOut, transform: `translate3d(0, ${phoneTranslateY}px, 0) scale(${phoneScale})` }}
      >
        <div
          className="absolute w-[250px] h-[390px] rounded-full blur-[54px] pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(228,193,107,0.38) 0%, rgba(158,27,50,0.28) 55%, transparent 78%)' }}
        />
        <div className="scale-[0.86] min-[400px]:scale-[0.94] sm:scale-100 origin-center">
          <PhoneMockupFrame template={template} elapsed={elapsed} />
        </div>
      </div>

      {/* Scene 3 Labels (6.0s – 9.5s) */}
      <div
        className="absolute inset-x-0 bottom-[6.8%] z-30 flex items-center justify-center gap-2 px-4 pointer-events-none"
        style={{ opacity: proofPillOpacity, transform: `translate3d(0, ${(1 - proofPillOpacity) * 14}px, 0)` }}
      >
        <span
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A0509]/82 backdrop-blur-md border border-[#E4C16B]/50 text-[#FAF2E1] text-[11px] font-medium shadow-lg whitespace-nowrap"
          style={{ fontFamily: FONT_SANS }}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#E8C872]" />
          Interactive Reveal
        </span>
        <span
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A0509]/82 backdrop-blur-md border border-[#E4C16B]/50 text-[#FAF2E1] text-[11px] font-medium shadow-lg whitespace-nowrap"
          style={{ fontFamily: FONT_SANS }}
        >
          <CalendarDays className="w-3.5 h-3.5 text-[#E8C872]" />
          Live Countdown
        </span>
      </div>

      {/* Scene 4 Feature Badges (9.5s – 12.5s) */}
      <div
        className="absolute inset-x-0 bottom-[5.8%] z-30 flex flex-wrap items-center justify-center gap-2 px-5 pointer-events-none"
        style={{ opacity: featuresBarOpacity }}
      >
        {FEATURE_BADGES.map((badge, idx) => {
          const p = easeOutCubic(progressBetween(elapsed, 9.5 + idx * 0.34, 9.92 + idx * 0.34));
          const Icon = badge.Icon;
          return (
            <span
              key={badge.label}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1C050A]/86 backdrop-blur-md border border-[#E4C16B]/55 text-[#FDF3DC] text-[11px] font-medium shadow-md whitespace-nowrap"
              style={{
                fontFamily: FONT_SANS,
                opacity: p,
                transform: `translate3d(0, ${(1 - p) * 12}px, 0) scale(${0.92 + p * 0.08})`,
              }}
            >
              <Icon className="w-3 h-3 text-[#ECCB72]" />
              {badge.label}
            </span>
          );
        })}
      </div>

      {/* Scene 5 End Card (12.5s – 15.0s) */}
      <div
        className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        style={{ opacity: endCardProgress, transform: `translate3d(0, ${(1 - endCardProgress) * 24}px, 0) scale(${0.95 + endCardProgress * 0.05})` }}
      >
        <div className="text-[11px] uppercase tracking-[0.28em] text-[#E6C571] font-medium mb-2" style={{ fontFamily: FONT_SANS }}>
          Digital Wedding Atelier
        </div>
        <h2
          className="text-[46px] leading-[1.02] font-semibold text-[#FFF8EB] tracking-[0.01em] drop-shadow-[0_6px_26px_rgba(0,0,0,0.65)]"
          style={{ fontFamily: FONT_SERIF }}
        >
          InviteCraft Pro
        </h2>
        <div className="w-20 h-[1.5px] bg-gradient-to-r from-transparent via-[#E4C16B] to-transparent my-5" />
        <div className="space-y-2.5 text-[#FAF1E0]" style={{ fontFamily: FONT_SANS }}>
          <p className="text-[14px] font-medium tracking-[0.02em] tabular-nums">
            <span>Express Card </span>
            <strong className="text-[#F4D582] font-bold">₹99</strong>
            <span className="mx-2 text-[#D4AF37]/75">•</span>
            <span>3D Video </span>
            <strong className="text-[#F4D582] font-bold">₹399</strong>
          </p>
          <p className="text-[15px] font-medium tracking-[0.02em] tabular-nums">
            <span>3D Websites from </span>
            <strong className="text-[#F4D582] font-bold">₹799</strong>
            <span className="mx-2 text-[#D4AF37]/75">•</span>
            <span>Combo </span>
            <strong className="text-[#F4D582] font-bold">₹1,199</strong>
          </p>
        </div>
        <div
          className="mt-7 px-6 py-3 rounded-full bg-gradient-to-r from-[#C59835] via-[#F0D382] to-[#C59835] text-[#28070C] text-[13.5px] font-bold tracking-[0.015em] shadow-[0_14px_34px_-10px_rgba(228,193,107,0.7)]"
          style={{ fontFamily: FONT_SANS }}
        >
          custom-digital-wedding.vercel.app
        </div>
        <p className="mt-4 text-[12px] text-[#E6D4B7] tracking-[0.02em]" style={{ fontFamily: FONT_SANS }}>
          Preview live designs — link in bio
        </p>
      </div>

      {/* 3-Second Recording Countdown Overlay */}
      {countdown !== null && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#180408]/88 backdrop-blur-sm">
          <div className="w-28 h-28 rounded-full border-2 border-[#E4C16B] bg-[#360A13]/80 shadow-[0_0_50px_rgba(228,193,107,0.45)] flex items-center justify-center">
            <span className="text-[64px] font-semibold leading-none text-[#FDF1D6] tabular-nums" style={{ fontFamily: FONT_SERIF }}>
              {countdown}
            </span>
          </div>
          <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-[#E8C872]" style={{ fontFamily: FONT_SANS }}>
            Start Screen Recording
          </p>
        </div>
      )}
    </div>
  );

  if (isRecording) {
    return (
      <div className="fixed inset-0 z-50 bg-[#120306] flex items-center justify-center overflow-hidden">
        {stageNode}
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#110407] text-[#FAF3E6] flex flex-col items-center justify-center px-3 py-4 sm:py-6">
      <div className="w-full max-w-[430px] flex items-center justify-between mb-2.5 px-0.5" style={{ fontFamily: FONT_SANS }}>
        <span className="text-xs font-semibold tracking-[0.04em] text-[#F2D586]">InviteCraft Pro</span>
        <span className="text-[11px] text-[#C8B28E] tabular-nums">9:16 Promo Reel · 15s</span>
      </div>

      {stageNode}

      {/* Compact Control Strip Outside Stage */}
      <div className="w-full max-w-[430px] mt-3.5 space-y-2.5" style={{ fontFamily: FONT_SANS }}>
        <div className="flex items-center gap-3 px-0.5">
          <div className="relative flex-1 h-4 flex items-center">
            <div className="w-full h-1.5 rounded-full bg-white/12 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C89D3D] to-[#F4D582]"
                style={{ width: `${(elapsed / TOTAL_DURATION_S) * 100}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={TOTAL_DURATION_S}
              step={0.05}
              value={elapsed}
              aria-label="Scrub reel timeline"
              onChange={(e) => {
                setIsPlaying(false);
                setElapsed(parseFloat(e.target.value));
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
          <span className="text-[11px] text-[#E4CFA8] tabular-nums w-[72px] text-right">
            {elapsed.toFixed(1)}s / 15.0s
          </span>
        </div>

        {/* 5-Template Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-xl bg-[#1D080C] border border-[#D4AF37]/25">
          {TEMPLATE_ORDER.map((id) => {
            const active = template === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTemplate(id)}
                className={`py-1.5 px-2.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#C59835] to-[#E6C571] text-[#26060B] font-semibold shadow-sm'
                    : 'text-[#DECBB0] hover:text-white hover:bg-white/6'
                }`}
              >
                {TEMPLATE_META[id].chipLabel}
              </button>
            );
          })}
        </div>

        {/* Playback & Countdown Record Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleStartCountdownRecord}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#C59835] via-[#EBD082] to-[#C59835] text-[#26060B] text-[12.5px] font-bold shadow-[0_10px_24px_-10px_rgba(212,175,55,0.6)] hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
          >
            <Video className="w-4 h-4" />
            Start (3s Countdown)
          </button>

          <button
            type="button"
            onClick={() => {
              if (elapsed >= TOTAL_DURATION_S) handleReplay();
              else setIsPlaying((p) => !p);
            }}
            aria-label={isPlaying ? 'Pause Reel' : 'Play Reel'}
            className="inline-flex items-center justify-center w-11 h-10 rounded-xl bg-[#240A0F] border border-[#D4AF37]/35 text-[#F4D582] hover:bg-[#320E15] transition-colors cursor-pointer shrink-0"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay Reel"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl bg-[#240A0F] border border-[#D4AF37]/35 text-[#F4D582] text-xs font-medium hover:bg-[#320E15] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
        </div>

        <p className="text-center text-[11px] text-[#B8A181]">
          Silent stage for Instagram audio · Double-tap or press Esc to exit recording mode
        </p>
      </div>
    </div>
  );
};
