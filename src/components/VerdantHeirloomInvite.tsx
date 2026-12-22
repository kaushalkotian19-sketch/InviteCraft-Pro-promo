import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowDown,
  Camera,
  Car,
  Check,
  Church,
  Copy,
  Flame,
  Flower2,
  Gift,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Mic2,
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Sun,
  Utensils,
  Wine,
  X,
} from 'lucide-react';
import { InvitationData, VerdantItineraryIconId, VerdantItineraryItem } from '../types';
import { SOUNDTRACKS } from '../data/videoInvites';
import { getVerdantDefaults } from '../data/verdantDefaults';
import { submitGuestRsvp } from '../services/db';
import { useLanguage } from '../i18n/LanguageContext';

const ES_MONTHS = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

const ES_WEEKDAYS_LONG = [
  'DOMINGO',
  'LUNES',
  'MARTES',
  'MIÉRCOLES',
  'JUEVES',
  'VIERNES',
  'SÁBADO',
];

const ES_WEEKDAYS_MON_FIRST = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];

const ES_ITINERARY_MAP: Record<string, string> = {
  'holy matrimony (church)': 'Ceremonia Religiosa',
  'holy matrimony': 'Ceremonia Religiosa',
  'cocktail hour': 'Cóctel',
  'welcome drinks': 'Cóctel de Bienvenida',
  toast: 'Brindis',
  dinner: 'Cena',
  'wedding feast': 'Banquete',
  'first dance & reception': 'Baile y Recepción',
  'reception & sangeet': 'Recepción',
  reception: 'Recepción',
  'send-off': 'Despedida',
  vidaai: 'Despedida',
  'muhurat & varmala': 'Ceremonia y Varmala',
  'pheras / rituals': 'Rituales',
};

interface VerdantHeirloomInviteProps {
  invite: InvitationData;
  isEmbeddedPreview?: boolean;
}

const FONT_SERIF = '"Cormorant Garamond", Georgia, serif';
const FONT_SCRIPT = '"Great Vibes", "Cormorant Garamond", cursive';
const FONT_SANS = '"DM Sans", "Plus Jakarta Sans", sans-serif';

const ITINERARY_ICONS: Record<VerdantItineraryIconId, React.ComponentType<{ className?: string }>> = {
  church: Church,
  flame: Flame,
  wine: Wine,
  mic: Mic2,
  utensils: Utensils,
  music: Music,
  sparkles: Sparkles,
  heart: Heart,
  camera: Camera,
  car: Car,
  flower: Flower2,
  sun: Sun,
};

function splitCoupleNames(names: string): [string, string] | null {
  const parts = names
    .split(/\s*(?:&|\+|and|weds)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 2) return [parts[0], parts[1]];
  return null;
}

function getCountdown(targetIso: string) {
  const parsed = new Date(targetIso).getTime();
  const target = Number.isNaN(parsed) ? Date.now() + 30 * 86400000 : parsed;
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    isPast: diff <= 0,
  };
}

function getCoupleInitials(names: string): string {
  const split = splitCoupleNames(names);
  if (split) {
    return `${split[0].charAt(0).toUpperCase()} & ${split[1].charAt(0).toUpperCase()}`;
  }
  return names.trim().slice(0, 2).toUpperCase();
}

function formatReadableTime(targetIso: string): string {
  const d = new Date(targetIso);
  if (Number.isNaN(d.getTime())) return '4:00\u00A0PM';
  return d
    .toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
    .replace(/\s+/g, '\u00A0')
    .toUpperCase();
}

function formatCeremonyTimeLabel(raw?: string): string {
  if (!raw) return '';
  const match = raw.match(/(\d{1,2}(?::\d{2})?)\s*(am|pm)/i);
  if (match) {
    const timePart = match[1].includes(':') ? match[1] : `${match[1]}:00`;
    return `${timePart}\u00A0${match[2].toUpperCase()}`;
  }
  return raw.trim().replace(/\s+/g, '\u00A0');
}

/** Split an optional inline time suffix (e.g. "St. Joseph's Cathedral · 04:00 PM") so time never duplicates */
function stripTrailingTime(raw?: string): { label: string; extractedTime: string } {
  if (!raw) return { label: '', extractedTime: '' };
  const cleaned = raw.trim();
  const match = cleaned.match(/^(.*?)(?:\s*[·|•–—-]\s*)(\d{1,2}(?::\d{2})?\s*(?:am|pm))$/i);
  if (match) {
    return {
      label: match[1].trim(),
      extractedTime: formatCeremonyTimeLabel(match[2]),
    };
  }
  return { label: cleaned, extractedTime: '' };
}

/** Subtle curved inner olive hairline tracing the scalloped arch contour */
const EnvelopeArchHairline: React.FC = () => (
  <svg
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-[5px] bottom-[30%] z-[2] w-[calc(100%-10px)] h-[calc(70%-5px)]"
    aria-hidden="true"
  >
    <path
      d="M0,100 L0,36 L12,36 L14,28 L19,21 L26,18 L29,11 L36,5 L44,1 L50,0 L56,1 L64,5 L71,11 L74,18 L81,21 L86,28 L88,36 L100,36 L100,100"
      fill="none"
      stroke="#3B4528"
      strokeWidth="0.9"
      strokeOpacity="0.65"
    />
  </svg>
);

/** Hidden inline SVG filter producing organic 4-sided hand-ripped deckle paper edges */
const VerdantDeckleFilterDef: React.FC = () => (
  <svg
    width="0"
    height="0"
    className="absolute pointer-events-none"
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    aria-hidden="true"
  >
    <defs>
      <filter id="verdant-deckle" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.045"
          numOctaves="4"
          seed="7"
          result="noise"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="noise"
          scale="11"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  </svg>
);

/** Authentic 4-sided torn deckle paper card — filter applies ONLY to paper backdrop so text stays razor-sharp */
const DecklePaperCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  paperColor?: string;
  variant?: 'a' | 'b';
}> = ({
  children,
  className = '',
  contentClassName = '',
  paperColor = '#F7F5EE',
  variant = 'a',
}) => (
  <div className={`relative drop-shadow-[0_7px_15px_rgba(32,38,22,0.16)] ${className}`}>
    <div
      className="pointer-events-none absolute -inset-[2px] z-0"
      style={{
        backgroundColor: paperColor,
        backgroundImage:
          variant === 'a'
            ? 'radial-gradient(circle at 20% 18%, rgba(255,255,255,0.68), transparent 56%), radial-gradient(circle at 82% 86%, rgba(226,219,199,0.34), transparent 52%)'
            : 'radial-gradient(circle at 82% 16%, rgba(255,255,255,0.68), transparent 56%), radial-gradient(circle at 18% 84%, rgba(226,219,199,0.34), transparent 52%)',
        filter: 'url(#verdant-deckle)',
      }}
      aria-hidden="true"
    />
    <div className={`relative z-10 ${contentClassName}`}>{children}</div>
  </div>
);

/** Painted olive-green veined heart/botanical leaf (loads /art/verdant/olive-leaf.png with detailed SVG fallback) */
const OliveLeafAccent: React.FC<{ className?: string; flip?: boolean }> = ({
  className = '',
  flip = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      {!imgFailed ? (
        <img
          src="/art/verdant/olive-leaf.png"
          alt=""
          onError={() => setImgFailed(true)}
          className="w-full h-auto object-contain drop-shadow-[0_5px_9px_rgba(24,32,16,0.3)]"
        />
      ) : (
        <svg
          viewBox="0 0 96 108"
          className="w-full h-auto drop-shadow-[0_5px_8px_rgba(24,32,16,0.32)]"
          fill="none"
        >
          <defs>
            <radialGradient id="verdant-leaf-grad" cx="42%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#7C8D50" />
              <stop offset="48%" stopColor="#566637" />
              <stop offset="100%" stopColor="#354020" />
            </radialGradient>
          </defs>
          {/* Delicate stem */}
          <path
            d="M47 96 C47 100 45 104 42 106"
            stroke="#4A5233"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Heart-shaped botanical leaf silhouette */}
          <path
            d="M47 93 C28 84 12 66 13 44 C14 25 28 16 40 24 C45 27 47 32 47 35 C48 31 52 24 59 19 C71 10 86 22 83 45 C80 68 65 85 47 93 Z"
            fill="url(#verdant-leaf-grad)"
            stroke="#2F381E"
            strokeWidth="1.2"
          />
          {/* Subtle inner sunlit edge highlight */}
          <path
            d="M46 36 C38 25 21 26 19 45 C18 61 29 76 44 86"
            stroke="#A5B37D"
            strokeWidth="1.4"
            strokeOpacity="0.4"
            strokeLinecap="round"
          />
          {/* Central midrib vein */}
          <path
            d="M47 92 C47 73 48 54 53 33 C55 27 59 22 62 19"
            stroke="#C9CFA4"
            strokeWidth="1.7"
            strokeOpacity="0.82"
            strokeLinecap="round"
          />
          {/* Branching lateral veins */}
          <path
            d="M47 76 C36 70 28 63 22 54 M47 64 C37 57 29 48 25 38 M48 51 C39 45 34 37 32 29"
            stroke="#C9CFA4"
            strokeWidth="1.05"
            strokeOpacity="0.68"
            strokeLinecap="round"
          />
          <path
            d="M48 74 C59 69 68 61 74 51 M49 62 C60 55 68 46 73 36 M51 49 C60 44 67 37 71 29"
            stroke="#C9CFA4"
            strokeWidth="1.05"
            strokeOpacity="0.68"
            strokeLinecap="round"
          />
          {/* Dewy tip vein highlights */}
          <path
            d="M47 84 C41 80 35 76 31 72 M48 82 C54 78 60 74 64 69"
            stroke="#D6DCBA"
            strokeWidth="0.8"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};

/** Scattered antique bronze/gold round wax seal accent */
const WaxSealMedallion: React.FC<{ className?: string; failed?: boolean }> = ({
  className = '',
  failed = false,
}) => (
  <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
    {!failed ? (
      <img
        src="/art/verdant/wax-seal.png"
        alt=""
        className="w-full h-full object-contain drop-shadow-[0_5px_9px_rgba(24,28,12,0.38)]"
      />
    ) : (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_5px_8px_rgba(24,28,12,0.4)]">
        <defs>
          <radialGradient id="verdant-seal-gold" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#DEC07A" />
            <stop offset="55%" stopColor="#B89046" />
            <stop offset="100%" stopColor="#7C5E28" />
          </radialGradient>
        </defs>
        <path
          d="M32 3 C40 3 47 6 52 11 C58 16 62 24 61 32 C60 40 57 48 51 53 C45 59 38 62 31 61 C22 60 15 57 10 51 C5 45 2 38 3 30 C4 22 8 14 14 9 C19 5 25 3 32 3 Z"
          fill="url(#verdant-seal-gold)"
        />
        <circle cx="32" cy="32" r="20" fill="none" stroke="#F4DEAC" strokeWidth="1.2" strokeOpacity="0.65" />
        <circle cx="32" cy="32" r="16" fill="none" stroke="#6E5220" strokeWidth="1" strokeOpacity="0.55" />
      </svg>
    )}
  </div>
);

/** Scalloped olive badge tag with tiny hanging antique gold tassel */
const ScallopedTagBadge: React.FC<{
  label: string;
  className?: string;
  color?: string;
}> = ({ label, className = '', color = '#5E6B46' }) => (
  <div
    className={`pointer-events-none select-none flex flex-col items-center ${className}`}
    aria-hidden="true"
  >
    <div className="relative w-[78px] h-[78px] flex items-center justify-center drop-shadow-[0_6px_12px_rgba(24,32,16,0.3)]">
      <svg viewBox="0 0 88 88" className="absolute inset-0 w-full h-full">
        <path
          d="M44 4 C49 4 51 8 56 9 C61 10 65 7 69 11 C73 15 71 19 74 24 C77 28 82 29 83 34 C84 39 80 42 80 47 C80 52 84 55 82 60 C80 65 75 65 72 69 C69 73 70 78 65 81 C60 84 57 80 52 81 C47 82 45 86 40 85 C35 84 33 80 28 79 C23 78 19 81 15 77 C11 73 13 69 10 64 C7 60 2 59 1 54 C0 49 4 46 4 41 C4 36 0 33 2 28 C4 23 9 23 12 19 C15 15 14 10 19 7 C24 4 27 8 32 7 C37 6 39 4 44 4 Z"
          fill={color}
          stroke="#465134"
          strokeWidth="0.9"
        />
        <circle
          cx="44"
          cy="44"
          r="30"
          fill="none"
          stroke="#E9E2CE"
          strokeWidth="0.8"
          strokeOpacity="0.45"
          strokeDasharray="2 2"
        />
      </svg>
      <span
        className="relative z-10 text-[9.5px] leading-[1.2] tracking-[0.14em] uppercase text-center font-medium text-[#F6F3EA] px-2"
        style={{ fontFamily: FONT_SERIF }}
      >
        {label}
      </span>
    </div>
    {/* Hanging antique gold cord & tassel */}
    <svg viewBox="0 0 28 42" className="w-6 h-9 -mt-2 drop-shadow-[0_3px_4px_rgba(24,32,16,0.3)]" fill="none">
      <line x1="14" y1="0" x2="14" y2="11" stroke="#C5A059" strokeWidth="1.3" />
      <circle cx="14" cy="12" r="2.6" fill="#C5A059" stroke="#8C6D32" strokeWidth="0.7" />
      <path d="M12 14 L16 14 L21 38 L7 38 Z" fill="#C5A059" />
      <path d="M14 14 L14 38 M11 16 L9 38 M17 16 L19 38" stroke="#9B7A39" strokeWidth="0.8" />
    </svg>
  </div>
);

/** Subtle rotated vintage parchment letter sheet tucked behind cards for authentic collage layering */
const VintageScriptBacking: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`pointer-events-none select-none rounded-[2px] border border-[#D4CCB5]/70 bg-[#F4EFE1] shadow-[0_6px_16px_rgba(32,38,22,0.16)] overflow-hidden p-2.5 ${className}`}
    aria-hidden="true"
  >
    <div className="space-y-1.5 opacity-45">
      {Array.from({ length: 14 }).map((_, i) => (
        <div
          key={i}
          className="h-[2.5px] rounded-full bg-[#626A51]"
          style={{
            width: `${62 + ((i * 19) % 34)}%`,
            transform: i % 3 === 0 ? 'rotate(-0.4deg)' : 'rotate(0.3deg)',
          }}
        />
      ))}
    </div>
  </div>
);

/** Minimalist inline-SVG Faith Emblem (Christian Cross & Laurel OR Hindu Lotus) */
const FaithEmblem: React.FC<{ tradition: 'christian' | 'hindu'; color?: string }> = ({
  tradition,
  color = '#55613E',
}) => {
  if (tradition === 'hindu') {
    return (
      <svg viewBox="0 0 88 52" className="w-12 h-8 mx-auto" fill="none" aria-label="Sacred lotus emblem">
        <path d="M18 38 C28 45 60 45 70 38" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M44 8 C38 18 38 28 44 35 C50 28 50 18 44 8 Z" stroke={color} strokeWidth="1.3" fill={`${color}18`} />
        <path d="M44 35 C36 30 28 25 24 16 C32 18 39 25 44 35 Z" stroke={color} strokeWidth="1.2" fill={`${color}10`} />
        <path d="M44 35 C52 30 60 25 64 16 C56 18 49 25 44 35 Z" stroke={color} strokeWidth="1.2" fill={`${color}10`} />
        <circle cx="44" cy="22" r="2" fill={color} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 88 52" className="w-12 h-8 mx-auto" fill="none" aria-label="Cross and laurel emblem">
      <line x1="44" y1="6" x2="44" y2="38" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="34" y1="16" x2="54" y2="16" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M35 41 C25 38 20 30 20 19" stroke={color} strokeWidth="1.15" strokeLinecap="round" />
      <path d="M27 35 L23 31 M23 29 L19 25 M21 24 L24 19" stroke={color} strokeWidth="1" strokeLinecap="round" />
      <path d="M53 41 C63 38 68 30 68 19" stroke={color} strokeWidth="1.15" strokeLinecap="round" />
      <path d="M61 35 L65 31 M65 29 L69 25 M67 24 L64 19" stroke={color} strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
};

/** Clean minimalist traditional attire SVG pair for Hindu mode */
const TraditionalAttireSvgPair: React.FC<{ color?: string }> = ({ color = '#E9E2CE' }) => (
  <div className="flex items-end justify-center gap-3 py-2" aria-hidden="true">
    <svg viewBox="0 0 60 110" className="w-12 h-24" fill="none">
      <circle cx="30" cy="14" r="7.5" stroke={color} strokeWidth="1.4" fill={`${color}14`} />
      <path
        d="M21 26 L30 32 L39 26 L46 31 L50 58 L44 60 L41 39 L39 98 L21 98 L19 39 L16 60 L10 58 L14 31 Z"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill={`${color}18`}
      />
      <line x1="30" y1="32" x2="30" y2="62" stroke={color} strokeWidth="1.2" />
      <circle cx="30" cy="39" r="1.2" fill={color} />
      <circle cx="30" cy="46" r="1.2" fill={color} />
      <circle cx="30" cy="53" r="1.2" fill={color} />
    </svg>
    <svg viewBox="0 0 60 110" className="w-12 h-24" fill="none">
      <circle cx="30" cy="14" r="7.5" stroke={color} strokeWidth="1.4" fill={`${color}14`} />
      <path
        d="M22 27 L38 27 L41 42 L19 42 Z"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill={`${color}18`}
      />
      <path
        d="M20 44 L40 44 L51 100 L9 100 Z"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill={`${color}16`}
      />
      <path d="M23 27 C29 42 36 60 44 82" stroke={color} strokeWidth="1.3" strokeDasharray="2.5 2.5" />
    </svg>
  </div>
);

/** Clean scalloped/arched window clipPath SVG for the olive envelopes */
const ENVELOPE_ARCH_CLIP_PATH =
  'polygon(0% 100%, 0% 34%, 13% 34%, 15% 27%, 20% 21%, 26% 18%, 29% 11%, 36% 5%, 44% 1%, 50% 0%, 56% 1%, 64% 5%, 71% 11%, 74% 18%, 80% 21%, 85% 27%, 87% 34%, 100% 34%, 100% 100%)';

const ROMANTIC_BOTANICAL_TRACK = {
  id: 'romantic-botanical',
  name: 'Romantic Botanical Instrumental',
  src: '',
  isSynth: true as const,
};

const ROMANTIC_CHORD_PROGRESSION = [
  [261.63, 329.63, 392.0, 493.88, 659.25], // Cmaj7
  [220.0, 261.63, 329.63, 392.0, 523.25],  // Am7
  [174.61, 220.0, 261.63, 329.63, 440.0],  // Fmaj7
  [196.0, 246.94, 293.66, 392.0, 493.88],  // Gmaj7 (warm G6/G)
];

function triggerHarpNote(ctx: AudioContext, freq: number, volume = 0.032, duration = 2.4) {
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.08);
    overtone.stop(now + duration + 0.08);
  } catch {
    // Ignore synth node scheduling errors
  }
}

/** Soft Web Audio chime played on envelope open if MP3 fails or user taps */
function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.045, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}

export const VerdantHeirloomInvite: React.FC<VerdantHeirloomInviteProps> = ({
  invite,
  isEmbeddedPreview = false,
}) => {
  const { language } = useLanguage();
  const effectiveLang = isEmbeddedPreview ? language : invite.lang ?? language;
  const isEs = effectiveLang === 'es';

  const tradition = invite.tradition === 'hindu' ? 'hindu' : 'christian';
  const defaults = useMemo(() => getVerdantDefaults(tradition), [tradition]);

  // Classic olive-botanical vintage palette (swatch-aware)
  const oliveCard = invite.customPalette?.deepBg || '#55613E';
  const outerBackdrop = invite.customPalette?.coverStart || '#52623D';
  const antiqueGold = invite.customPalette?.accent || '#C5A059';
  const creamCard = '#F8F6F0';
  const darkOliveInk = '#2E3820';

  const coupleNames = invite.coupleNames || defaults.coupleNames;
  const splitNames = useMemo(() => splitCoupleNames(coupleNames), [coupleNames]);

  const rawQuote = (invite.openingQuote ?? invite.tagline ?? defaults.openingQuote).trim();
  const isDefaultQuote =
    !rawQuote ||
    rawQuote === getVerdantDefaults('christian').openingQuote ||
    rawQuote === getVerdantDefaults('hindu').openingQuote;
  const openingQuote = isEs && isDefaultQuote
    ? tradition === 'christian'
      ? 'Andábamos sin buscarnos, pero sabiendo que andábamos para encontrarnos.'
      : 'Dos almas, un camino sagrado unido por el amor y la tradición.'
    : rawQuote;

  const rawBlessing = (invite.blessingLine ?? invite.eventLabel ?? defaults.blessingLine).trim();
  const isDefaultBlessing =
    !rawBlessing ||
    rawBlessing === 'With the blessing of God and our parents' ||
    rawBlessing === 'Together with their families, joyfully invite you to celebrate' ||
    rawBlessing === 'With the Blessings of Our Families' ||
    rawBlessing === getVerdantDefaults('hindu').blessingLine;
  const blessingLine = isEs
    ? isDefaultBlessing
      ? tradition === 'christian'
        ? 'Con la bendición de Dios y nuestros padres'
        : 'Con la bendición del Señor Ganesha y nuestras familias'
      : rawBlessing
    : rawBlessing || defaults.blessingLine;

  const showFaithEmblem = invite.showFaithEmblem !== false;
  const churchCeremonyLine =
    invite.churchCeremonyLine !== undefined
      ? invite.churchCeremonyLine
      : defaults.churchCeremonyLine;
  const receptionVenueLine =
    invite.receptionVenueLine !== undefined
      ? invite.receptionVenueLine
      : defaults.receptionVenueLine;
  const rawDressHeading = (invite.dressCodeHeading || defaults.dressCodeHeading).trim();
  const dressCodeHeading = isEs
    ? rawDressHeading.toUpperCase() === 'TRADITIONAL' || tradition === 'hindu'
      ? rawDressHeading.toUpperCase() === 'FORMAL'
        ? 'FORMAL'
        : 'TRADICIONAL'
      : rawDressHeading.toUpperCase() === 'FORMAL'
        ? 'FORMAL'
        : rawDressHeading
    : rawDressHeading;
  const dressCodeNotes = invite.dressCodeNotes || defaults.dressCodeNotes;
  const showGiftCard = invite.showGiftCard !== false;
  const rawGiftHeading = (invite.giftHeading || defaults.giftHeading).trim();
  const isDefaultGiftHeading =
    !rawGiftHeading ||
    rawGiftHeading === 'GIFT & UPI DETAILS' ||
    rawGiftHeading === 'SHAGUN & UPI DETAILS';
  const giftHeading = isEs && isDefaultGiftHeading ? 'TRANSFERENCIA' : rawGiftHeading;
  const giftUpiId = invite.giftUpiId || defaults.giftUpiId;
  const giftBankDetails = invite.giftBankDetails || defaults.giftBankDetails;

  const itineraryItems: VerdantItineraryItem[] = (
    invite.itineraryItems && invite.itineraryItems.length > 0
      ? invite.itineraryItems
      : defaults.itineraryItems
  ).map((item) => {
    if (!isEs) return item;
    const mapped = ES_ITINERARY_MAP[item.title.trim().toLowerCase()];
    return mapped ? { ...item, title: mapped } : item;
  });

  const primaryCeremony = invite.ceremonies[0];
  const secondaryCeremony = invite.ceremonies[1];

  const venueRows = useMemo(() => {
    const parsedChurch = stripTrailingTime(churchCeremonyLine);
    const parsedReception = stripTrailingTime(receptionVenueLine);

    const row1Time =
      formatCeremonyTimeLabel(primaryCeremony?.time) ||
      parsedChurch.extractedTime ||
      formatReadableTime(invite.mainDateTime);
    const row1Venue =
      parsedChurch.label || primaryCeremony?.venueName || invite.mainCity;

    const row2Time =
      formatCeremonyTimeLabel(secondaryCeremony?.time) ||
      parsedReception.extractedTime ||
      '';
    const row2Venue =
      parsedReception.label || secondaryCeremony?.venueName || '';

    const hasTwoDistinctRows = Boolean(
      row1Venue &&
        row2Venue &&
        row1Venue.toLowerCase() !== row2Venue.toLowerCase()
    );

    if (hasTwoDistinctRows) {
      return [
        {
          role: isEs ? 'Ceremonia' : tradition === 'christian' ? 'Ceremony' : 'Muhurat',
          time: row1Time,
          venue: row1Venue,
          address: '',
        },
        {
          role: isEs ? 'Recepción' : 'Reception',
          time: row2Time || row1Time,
          venue: row2Venue,
          address: secondaryCeremony?.venueAddress || primaryCeremony?.venueAddress || invite.mainCity,
        },
      ];
    }

    return [
      {
        role: isEs
          ? 'Ceremonia y Recepción'
          : tradition === 'christian'
            ? 'Ceremony & Reception'
            : 'Muhurat & Reception',
        time: row1Time,
        venue: row2Venue || row1Venue || invite.mainCity,
        address: primaryCeremony?.venueAddress || invite.mainCity,
      },
    ];
  }, [
    churchCeremonyLine,
    invite.mainCity,
    invite.mainDateTime,
    isEs,
    primaryCeremony?.time,
    primaryCeremony?.venueAddress,
    primaryCeremony?.venueName,
    receptionVenueLine,
    secondaryCeremony?.time,
    secondaryCeremony?.venueAddress,
    secondaryCeremony?.venueName,
    tradition,
  ]);

  const parsedBankRows = useMemo(() => {
    const parts = (giftBankDetails || '')
      .split(/\s*[·|•\n]+\s*/)
      .map((p) => p.trim())
      .filter(Boolean);
    return parts.map((part) => {
      const colonIdx = part.indexOf(':');
      if (colonIdx > 0 && colonIdx < 22) {
        return {
          label: part.slice(0, colonIdx).trim(),
          value: part.slice(colonIdx + 1).trim(),
        };
      }
      return { label: '', value: part };
    });
  }, [giftBankDetails]);

  const mapsUrl =
    invite.ceremonies.find((c) => c.mapsUrl)?.mapsUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(invite.mainCity || receptionVenueLine)}`;

  // Image graceful fallbacks
  const [envImgFailed, setEnvImgFailed] = useState(false);
  const [sealImgFailed, setSealImgFailed] = useState(false);
  const [dressImgFailed, setDressImgFailed] = useState(false);

  // Envelope opener state
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [envelopeAnimating, setEnvelopeAnimating] = useState(false);
  const [cardElevated, setCardElevated] = useState(false);
  const envelopeTimersRef = useRef<number[]>([]);
  const musicSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return () => {
      envelopeTimersRef.current.forEach((id) => window.clearTimeout(id));
      envelopeTimersRef.current = [];
    };
  }, []);

  // Countdown state
  const [countdown, setCountdown] = useState(() => getCountdown(invite.mainDateTime));
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdown(invite.mainDateTime));
    }, 1000);
    return () => window.clearInterval(id);
  }, [invite.mainDateTime]);

  // Dynamic calendar calculation (Monday-first in Spanish, Sunday-first in English)
  const calendarMeta = useMemo(() => {
    const parsed = new Date(invite.mainDateTime);
    const valid = Number.isNaN(parsed.getTime()) ? new Date(Date.now() + 42 * 86400000) : parsed;
    const year = valid.getFullYear();
    const month = valid.getMonth();
    const weddingDay = valid.getDate();
    const monthName = isEs
      ? ES_MONTHS[month]
      : valid.toLocaleDateString('en-US', { month: 'long' });
    const weekdayName = isEs
      ? ES_WEEKDAYS_LONG[valid.getDay()]
      : valid.toLocaleDateString('en-US', { weekday: 'long' });
    const jsFirstWeekday = new Date(year, month, 1).getDay();
    const firstWeekday = isEs ? (jsFirstWeekday + 6) % 7 : jsFirstWeekday;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return { year, monthName, weekdayName, weddingDay, cells };
  }, [invite.mainDateTime, isEs]);

  // Music Player state wired to Romantic Botanical Instrumental + SOUNDTRACKS
  const playlist = useMemo(() => {
    const mp3Tracks = SOUNDTRACKS.map((t) => ({
      id: t.id,
      name: t.name,
      src: t.src,
      isSynth: false,
    }));
    if (tradition === 'christian') {
      return [ROMANTIC_BOTANICAL_TRACK, ...mp3Tracks];
    }
    return [...mp3Tracks, ROMANTIC_BOTANICAL_TRACK];
  }, [tradition]);

  const initialTrackIdx = useMemo(() => {
    if (invite.backgroundMusicId) {
      const idx = playlist.findIndex((t) => t.id === invite.backgroundMusicId);
      if (idx >= 0) return idx;
    }
    if (tradition === 'christian') {
      const synthIdx = playlist.findIndex((t) => t.id === ROMANTIC_BOTANICAL_TRACK.id);
      return synthIdx >= 0 ? synthIdx : 0;
    }
    return 0;
  }, [invite.backgroundMusicId, playlist, tradition]);

  const [trackIndex, setTrackIndex] = useState(initialTrackIdx);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(true);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioErrorNote, setAudioErrorNote] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthCtxRef = useRef<AudioContext | null>(null);
  const synthIntervalRef = useRef<number | null>(null);
  const synthStepRef = useRef(0);

  const activeTrack = playlist[trackIndex] ?? playlist[0];

  const stopSynth = () => {
    if (synthIntervalRef.current !== null) {
      window.clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
  };

  const startSynth = async (): Promise<boolean> => {
    stopSynth();
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      if (!synthCtxRef.current || synthCtxRef.current.state === 'closed') {
        synthCtxRef.current = new AudioCtx();
      }
      const ctx = synthCtxRef.current;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const pattern = [0, 1, 2, 3, 4, 2, 3, 1];
      const totalSteps = ROMANTIC_CHORD_PROGRESSION.length * pattern.length;

      const playNextStep = () => {
        if (!synthCtxRef.current || synthCtxRef.current.state !== 'running') return;
        const step = synthStepRef.current;
        const chordIdx = Math.floor(step / pattern.length) % ROMANTIC_CHORD_PROGRESSION.length;
        const notePos = step % pattern.length;
        const chord = ROMANTIC_CHORD_PROGRESSION[chordIdx];
        const freq = chord[pattern[notePos]];

        if (notePos === 0) {
          triggerHarpNote(synthCtxRef.current, chord[0] / 2, 0.022, 3.8);
        }
        triggerHarpNote(synthCtxRef.current, freq, notePos === 4 ? 0.028 : 0.02, 2.3);

        setAudioProgress(((step % totalSteps) / totalSteps) * 100);
        synthStepRef.current = (step + 1) % totalSteps;
      };

      playNextStep();
      synthIntervalRef.current = window.setInterval(playNextStep, 760);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    return () => {
      stopSynth();
      if (synthCtxRef.current && synthCtxRef.current.state !== 'closed') {
        void synthCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  useEffect(() => {
    setTrackIndex(initialTrackIdx);
  }, [initialTrackIdx]);

  useEffect(() => {
    stopSynth();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    synthStepRef.current = 0;
    setAudioProgress(0);
    setAudioErrorNote(null);

    if (!isPlaying) return;

    if (activeTrack?.isSynth) {
      void startSynth().then((ok) => {
        if (!ok) {
          setIsPlaying(false);
          setAudioErrorNote('Tap play to listen');
        }
      });
      return;
    }

    if (audio) {
      audio.play().catch(() => {
        setIsPlaying(false);
        setAudioErrorNote('Tap play to listen');
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIndex, activeTrack?.isSynth]);

  const startMusic = async () => {
    setAudioErrorNote(null);
    if (activeTrack?.isSynth) {
      const audio = audioRef.current;
      if (audio) audio.pause();
      const ok = await startSynth();
      if (ok) {
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
        setAudioErrorNote('Tap play to listen');
      }
      return;
    }

    stopSynth();
    const audio = audioRef.current;
    if (!audio) return;
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      playSoftChime();
      setIsPlaying(false);
    }
  };

  const togglePlay = async () => {
    if (isPlaying) {
      stopSynth();
      const audio = audioRef.current;
      if (audio) audio.pause();
      setIsPlaying(false);
    } else {
      await startMusic();
    }
  };

  const handleNextTrack = () => {
    if (isShuffle && playlist.length > 1) {
      let next = trackIndex;
      while (next === trackIndex) {
        next = Math.floor(Math.random() * playlist.length);
      }
      setTrackIndex(next);
      return;
    }
    setTrackIndex((i) => (i + 1) % playlist.length);
  };

  const handlePrevTrack = () => {
    setTrackIndex((i) => (i - 1 + playlist.length) % playlist.length);
  };

  const clearEnvelopeTimers = () => {
    envelopeTimersRef.current.forEach((id) => window.clearTimeout(id));
    envelopeTimersRef.current = [];
  };

  const handleOpenEnvelope = () => {
    if (envelopeAnimating || envelopeOpened) return;
    clearEnvelopeTimers();
    setEnvelopeAnimating(true);
    setEnvelopeOpened(true);
    setCardElevated(false);
    if (invite.enableSoundChime !== false) {
      playSoftChime();
      void startMusic();
    }
    const t1 = window.setTimeout(() => {
      setCardElevated(true);
    }, 320);
    const t2 = window.setTimeout(() => {
      setEnvelopeAnimating(false);
    }, 980);
    envelopeTimersRef.current.push(t1, t2);
  };

  const handleReplayEnvelope = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearEnvelopeTimers();
    setCardElevated(false);
    setEnvelopeAnimating(true);
    const t1 = window.setTimeout(() => {
      setEnvelopeOpened(false);
    }, 240);
    const t2 = window.setTimeout(() => {
      setEnvelopeAnimating(false);
    }, 820);
    envelopeTimersRef.current.push(t1, t2);
  };

  const handleScrollToMusic = (e: React.MouseEvent) => {
    e.stopPropagation();
    musicSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Gift copy button
  const [copiedField, setCopiedField] = useState<'upi' | 'bank' | null>(null);
  const handleCopy = async (text: string, field: 'upi' | 'bank') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Bottom Wax-Seal RSVP modal
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'unable'>('attending');
  const [rsvpGuests, setRsvpGuests] = useState(2);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    setRsvpSuccess(null);

    const name = rsvpName.trim();
    if (name.length < 2) {
      setRsvpError(isEs ? 'Por favor ingresa tu nombre.' : 'Please enter your name.');
      return;
    }

    if (!invite.isUnlocked) {
      setRsvpSuccess(
        isEs
          ? 'Modo vista previa: la confirmación en vivo se activa al publicar.'
          : 'Preview mode: Live RSVP saving unlocks once you publish.'
      );
      return;
    }

    setRsvpSubmitting(true);
    try {
      await submitGuestRsvp(invite.slug, {
        guestName: name,
        status: rsvpStatus,
        guestCount: rsvpStatus === 'attending' ? rsvpGuests : 0,
        message:
          rsvpMessage.trim() ||
          (rsvpStatus === 'attending'
            ? isEs
              ? '¡Ahí estaremos con mucha alegría!'
              : 'Joyfully attending! Looking forward to celebrating with you.'
            : isEs
              ? 'Les enviamos nuestros mejores deseos y bendiciones.'
              : 'Sending our warmest blessings from afar.'),
      });
      setRsvpSuccess(
        isEs
          ? '¡Gracias! Tu confirmación ha sido registrada.'
          : 'Thank you! Your RSVP has been recorded.'
      );
      setRsvpName('');
      setRsvpMessage('');
      setRsvpGuests(2);
    } catch {
      setRsvpError(
        isEs
          ? 'No pudimos guardar tu confirmación ahora. Intenta de nuevo.'
          : 'Could not save your RSVP right now. Please try again.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const whatsappConfirmUrl = useMemo(() => {
    const statusText = isEs
      ? rsvpStatus === 'attending'
        ? `Sí, asistiré (${rsvpGuests} invitado${rsvpGuests > 1 ? 's' : ''})`
        : 'No podré asistir'
      : rsvpStatus === 'attending'
        ? `Joyfully Attending (${rsvpGuests} guest${rsvpGuests > 1 ? 's' : ''})`
        : 'Unable to Attend';
    const text = isEs
      ? `¡Hola! Confirmación para la boda de ${coupleNames}:\nNombre: ${rsvpName || 'Invitado'}\nEstado: ${statusText}${
          rsvpMessage.trim() ? `\nNota: ${rsvpMessage.trim()}` : ''
        }`
      : `Hi! RSVP for ${coupleNames}'s wedding:\nName: ${rsvpName || 'Guest'}\nStatus: ${statusText}${
          rsvpMessage.trim() ? `\nNote: ${rsvpMessage.trim()}` : ''
        }`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [coupleNames, isEs, rsvpGuests, rsvpMessage, rsvpName, rsvpStatus]);

  // Crisp short bullets for 3-column Dress Code card
  const dressBullets = useMemo(() => {
    if (isEs) {
      if (tradition === 'hindu') {
        return {
          men: ['Sherwani o kurta', 'Churidar o dhoti', 'Zapatos tradicionales'],
          women: ['Saree de seda', 'Lehenga o anarkali', 'Joyería tradicional'],
        };
      }
      return {
        men: ['Traje formal', 'Camisa de vestir', 'Zapatos formales'],
        women: ['Vestido largo o de gala', 'Vestido de cóctel', 'Tacones o flats'],
      };
    }
    if (tradition === 'hindu') {
      return {
        men: ['Sherwani or kurta', 'Churidar or dhoti', 'Mojaris / dress shoes'],
        women: ['Silk saree', 'Lehenga or anarkali', 'Traditional jewellery'],
      };
    }
    return {
      men: ['Tailored suit', 'Dress shirt', 'Formal shoes'],
      women: ['Evening gown', 'Cocktail dress', 'Heels or flats'],
    };
  }, [isEs, tradition]);

  const showCustomDressNote = useMemo(() => {
    const trimmed = (dressCodeNotes || '').trim();
    if (!trimmed) return false;
    return trimmed !== defaults.dressCodeNotes;
  }, [defaults.dressCodeNotes, dressCodeNotes]);

  return (
    /* OUTER BACKDROP: Solid deep olive #52623D (NO botanical-bg.jpg here!) */
    <div
      className="relative w-full"
      style={{
        backgroundColor: outerBackdrop,
        fontFamily: FONT_SANS,
        color: darkOliveInk,
      }}
    >
      {/* Hidden audio element wired to MP3 SOUNDTRACKS (skipped for synth track) */}
      <audio
        ref={audioRef}
        src={activeTrack?.isSynth ? undefined : activeTrack?.src}
        preload="none"
        loop={isRepeat}
        onTimeUpdate={(e) => {
          if (activeTrack?.isSynth) return;
          const el = e.currentTarget;
          if (el.duration && Number.isFinite(el.duration)) {
            setAudioProgress((el.currentTime / el.duration) * 100);
          }
        }}
        onEnded={() => {
          if (isRepeat) return;
          handleNextTrack();
        }}
        onError={() => {
          if (activeTrack?.isSynth) return;
          setIsPlaying(false);
          setAudioErrorNote('Preview audio unavailable');
        }}
      />

      {/* Hidden inline SVG filter for authentic 4-sided deckle paper edges */}
      <VerdantDeckleFilterDef />

      {/* INNER SCROLLING INVITE COLUMN: Softened pale vintage toile botanical-bg.jpg tiled vertically */}
      <div
        className={`relative w-full max-w-[440px] mx-auto overflow-x-hidden ${
          isEmbeddedPreview ? '' : 'shadow-[0_0_60px_rgba(20,26,12,0.45)]'
        }`}
        style={{
          backgroundColor: '#ECEEE8',
          backgroundImage: 'url("/art/verdant/botanical-bg.jpg")',
          backgroundRepeat: 'repeat-y',
          backgroundSize: '100% auto',
          backgroundPosition: 'top center',
        }}
      >
        {/* Translucent pale cream-sage veil so wallpaper reads as soft vintage toile */}
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{ backgroundColor: 'rgba(236, 238, 232, 0.62)' }}
          aria-hidden="true"
        />

        <div
          className={`relative z-10 px-4 sm:px-5 ${
            isEmbeddedPreview ? 'pt-11 sm:pt-12' : 'pt-8'
          } pb-10 flex flex-col gap-6 sm:gap-7`}
        >
          {/* ============================================================
              SECTION 1: COUPLE NAMES ABOVE + OPEN OLIVE ENVELOPE WITH FULL CARD SLIDE-OUT
             ============================================================ */}
          <section aria-label="Wedding invitation envelope opener" className="space-y-2.5">
            {/* Couple Names cleanly ABOVE the envelope on light botanical wallpaper */}
            <header className="text-center px-1">
              <h1
                className="inline-block px-3.5 py-1.5 rounded-xl text-[28px] sm:text-[32px] font-medium tracking-[0.14em] uppercase leading-tight"
                style={{
                  fontFamily: FONT_SERIF,
                  color: darkOliveInk,
                  background:
                    'radial-gradient(ellipse at center, rgba(248,246,240,0.9) 0%, rgba(248,246,240,0.55) 56%, transparent 82%)',
                }}
              >
                {splitNames ? (
                  <>
                    <span>{splitNames[0]}</span>
                    <span
                      className="mx-2 text-[34px] sm:text-[38px] font-normal normal-case align-middle"
                      style={{ fontFamily: FONT_SCRIPT }}
                    >
                      &amp;
                    </span>
                    <span>{splitNames[1]}</span>
                  </>
                ) : (
                  coupleNames
                )}
              </h1>
            </header>

            {/* Interactive Envelope Opener Stage (expands smoothly so extracted card never clips) */}
            <div
              className={`relative w-full max-w-[346px] mx-auto transition-[padding-top] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                envelopeOpened ? 'pt-[196px] sm:pt-[206px]' : 'pt-1'
              }`}
            >
              {/* Arched / Scalloped Envelope Container (NO overflow-hidden clipping card upward path) */}
              <div
                onClick={handleOpenEnvelope}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                aria-label={
                  envelopeOpened
                    ? 'Invitation envelope opened'
                    : 'Tap wax seal to open envelope and play music'
                }
                className={`relative w-full aspect-[1/0.96] focus-visible:outline-none select-none ${
                  envelopeOpened ? 'cursor-default' : 'cursor-pointer'
                }`}
                style={{ perspective: '1000px' }}
              >
                {/* Sculpted olive arch frame + inner painting */}
                <div
                  className="absolute inset-0 z-0 shadow-[0_18px_36px_-18px_rgba(32,40,22,0.48)]"
                  style={{
                    backgroundColor: oliveCard,
                    clipPath: ENVELOPE_ARCH_CLIP_PATH,
                  }}
                >
                  {/* Inner recessed artwork shifted lower (50% 65%) at 1.22 scale with crisp inner hairline */}
                  <div
                    className="absolute inset-[5px] bottom-[30%] overflow-hidden"
                    style={{
                      backgroundColor: '#566045',
                      clipPath:
                        'polygon(0% 100%, 0% 36%, 12% 36%, 14% 28%, 19% 21%, 26% 18%, 29% 11%, 36% 5%, 44% 1%, 50% 0%, 56% 1%, 64% 5%, 71% 11%, 74% 18%, 81% 21%, 86% 28%, 88% 36%, 100% 36%, 100% 100%)',
                    }}
                  >
                    {!envImgFailed ? (
                      <motion.img
                        src="/art/verdant/envelope-art.jpg"
                        alt="Vintage botanical landscape"
                        onError={() => setEnvImgFailed(true)}
                        animate={
                          envelopeOpened ? { scale: 1.28, y: -3 } : { scale: 1.22, y: 0 }
                        }
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full h-full object-cover object-[50%_65%]"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-b from-[#98A086] to-[#55613E]" />
                    )}
                  </div>
                  <EnvelopeArchHairline />
                </div>

                {/* Flipping Upper V-Flap — overlaps pocket seam by 2px so zero dark tree pixels bleed through */}
                <motion.div
                  initial={false}
                  animate={{
                    rotateX: envelopeOpened ? 160 : 0,
                    opacity: envelopeOpened ? 0.34 : 1,
                  }}
                  transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                    zIndex: envelopeOpened ? 4 : 25,
                    filter: envelopeOpened ? undefined : 'drop-shadow(0 3px 4px rgba(26,34,14,0.34))',
                  }}
                  className="pointer-events-none absolute inset-x-[-1px] top-[34%] h-[36%]"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 360 120" preserveAspectRatio="none" className="w-full h-full block">
                    <polygon points="-2,-2 180,115 362,-2" fill="#5D6944" />
                    <line x1="-2" y1="-1" x2="180" y2="115" stroke="#424B2F" strokeWidth="1.2" strokeOpacity="0.55" />
                    <line x1="362" y1="-1" x2="180" y2="115" stroke="#424B2F" strokeWidth="1.2" strokeOpacity="0.55" />
                  </svg>
                </motion.div>

                {/* Full Extracted Ivory Invitation Card (slides ALL THE WAY UP & clears pocket!) */}
                <motion.div
                  initial={false}
                  animate={
                    envelopeOpened
                      ? cardElevated
                        ? { y: '-68%', scale: 1, opacity: 1 }
                        : { y: '-42%', scale: 0.96, opacity: 1 }
                      : { y: '8%', scale: 0.9, opacity: 0 }
                  }
                  transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    backgroundColor: '#FBF9F3',
                    zIndex: cardElevated ? 35 : 12,
                  }}
                  className={`absolute left-[7%] right-[7%] bottom-[16%] rounded-[4px] border border-[#DDD5C1] px-4 py-5 text-center shadow-[0_18px_36px_-14px_rgba(24,32,16,0.4)] ${
                    envelopeOpened ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  {/* Subtle Replay button in top-right corner */}
                  {envelopeOpened && (
                    <button
                      type="button"
                      onClick={handleReplayEnvelope}
                      aria-label="Replay envelope animation"
                      className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full border border-[#D8D1BD] bg-[#F3F0E7] px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-[#4C583A] hover:bg-[#E7E3D4] cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      {isEs ? 'Repetir' : 'Replay'}
                    </button>
                  )}

                  <div className="space-y-2 pt-1">
                    {showFaithEmblem ? (
                      <FaithEmblem tradition={tradition} color={oliveCard} />
                    ) : (
                      <p
                        className="text-sm tracking-[0.26em] uppercase font-medium"
                        style={{ fontFamily: FONT_SERIF, color: oliveCard }}
                      >
                        {getCoupleInitials(coupleNames)}
                      </p>
                    )}

                    <p
                      className="text-[10px] uppercase tracking-[0.24em] font-semibold"
                      style={{ color: '#616E4C' }}
                    >
                      {isEs
                        ? 'ESTÁS INVITADO'
                        : tradition === 'christian'
                          ? 'You Are Invited'
                          : 'Shubh Vivah'}
                    </p>

                    <p
                      className="text-[31px] sm:text-[34px] leading-[1.06] font-normal px-1"
                      style={{ fontFamily: FONT_SCRIPT, color: darkOliveInk }}
                    >
                      {coupleNames}
                    </p>

                    <div className="w-12 h-px mx-auto bg-[#C5A059]/65" aria-hidden="true" />

                    <p
                      className="text-[14px] italic leading-snug text-[#465234]"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {isEs
                        ? `${calendarMeta.weddingDay} de ${calendarMeta.monthName.charAt(0)}${calendarMeta.monthName.slice(1).toLowerCase()}, ${calendarMeta.year}`
                        : `${calendarMeta.monthName} ${calendarMeta.weddingDay}, ${calendarMeta.year}`}
                    </p>

                    <div className="pt-1.5">
                      <button
                        type="button"
                        onClick={handleScrollToMusic}
                        className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] cursor-pointer transition-colors hover:bg-[#ECEFE4]"
                        style={{
                          borderColor: oliveCard,
                          color: darkOliveInk,
                          backgroundColor: '#F6F4EC',
                        }}
                      >
                        {isEs ? 'Bajar' : 'Scroll down'}
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>

                {/* Olive Envelope Pocket Front (meets V-flap crease cleanly with zero gap) */}
                <svg
                  viewBox="0 0 360 220"
                  preserveAspectRatio="none"
                  className="absolute inset-x-0 bottom-0 w-full h-[66%] z-20 pointer-events-none"
                  aria-hidden="true"
                >
                  {/* Solid base backing behind diagonal seams so trees never bleed through */}
                  <polygon points="0,0 180,118 360,0 360,220 0,220" fill="#525D3B" />
                  {/* Left fold */}
                  <polygon points="0,0 180,118 0,220" fill="#5A6642" />
                  {/* Right fold */}
                  <polygon points="360,0 180,118 360,220" fill="#4E5938" />
                  {/* Bottom fold */}
                  <polygon points="0,220 180,98 360,220" fill="#55613E" />
                  {/* Subtle seam highlights */}
                  <line x1="0" y1="0" x2="180" y2="112" stroke="#3E472C" strokeWidth="1" strokeOpacity="0.45" />
                  <line x1="360" y1="0" x2="180" y2="112" stroke="#3E472C" strokeWidth="1" strokeOpacity="0.45" />
                  <line x1="0" y1="220" x2="180" y2="98" stroke="#6E7B54" strokeWidth="1" strokeOpacity="0.45" />
                  <line x1="360" y1="220" x2="180" y2="98" stroke="#6E7B54" strokeWidth="1" strokeOpacity="0.45" />
                </svg>

                {/* REAL Embossed Gold Wax Seal — pops & fades out smoothly on open */}
                <motion.div
                  initial={false}
                  animate={
                    envelopeOpened
                      ? { opacity: 0, scale: 0.75, y: 12 }
                      : envelopeAnimating
                        ? { opacity: 0.85, scale: 1.06, rotate: -6 }
                        : { opacity: 1, scale: 1, y: 0, rotate: 0 }
                  }
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[20%] z-30 flex flex-col items-center"
                >
                  {!sealImgFailed ? (
                    <img
                      src="/art/verdant/wax-seal.png"
                      alt="Wax seal"
                      onError={() => setSealImgFailed(true)}
                      className="w-[70px] h-[70px] sm:w-[76px] sm:h-[76px] object-contain drop-shadow-[0_6px_12px_rgba(22,26,12,0.45)]"
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-full shadow-lg border"
                      style={{ backgroundColor: antiqueGold, borderColor: '#F2E0B2' }}
                    />
                  )}
                </motion.div>
              </div>

              {!envelopeOpened && (
                <div className="text-center mt-2">
                  <span className="inline-block bg-[#F8F6F0]/88 text-[#2F3A22] px-3 py-1 rounded-full shadow-sm backdrop-blur-[2px] border border-[#2F3A22]/10 text-[10px] uppercase tracking-[0.2em] font-semibold">
                    {isEs
                      ? 'Toca el sello para abrir y reproducir música'
                      : 'Tap Wax Seal to Open & Play Music'}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* ============================================================
              SECTION 2: HORIZONTAL 4-SIDED TORN-PAPER MUSIC PLAYER STRIP
             ============================================================ */}
          <motion.section
            ref={musicSectionRef}
            id="verdant-music-player"
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            aria-label="Wedding soundtrack player"
          >
            <DecklePaperCard
              className="w-[90%] mx-auto"
              contentClassName="px-4 py-5 text-center space-y-2.5"
              paperColor="#F7F5EE"
              variant="a"
            >
              <p
                className="text-[19px] sm:text-[21px] italic leading-snug"
                style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
              >
                {isEs ? 'Dale play para escuchar nuestra canción' : 'Press play to listen to our song'}
              </p>

              {/* Controls: Shuffle / Prev / Circular Olive Play / Next / Repeat */}
              <div className="flex items-center justify-center gap-4 sm:gap-5 pt-0.5">
                <button
                  type="button"
                  aria-label="Toggle shuffle"
                  onClick={() => setIsShuffle((s) => !s)}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    isShuffle ? 'text-[#55613E] bg-[#E8ECDF]' : 'text-[#5C664C] hover:text-[#2E3820]'
                  }`}
                >
                  <Shuffle className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  aria-label="Previous soundtrack"
                  onClick={handlePrevTrack}
                  className="p-1.5 text-[#414C2F] hover:text-[#2E3820] cursor-pointer"
                >
                  <SkipBack className="w-4 h-4 fill-current" />
                </button>

                <button
                  type="button"
                  aria-label={isPlaying ? 'Pause music' : 'Play music'}
                  onClick={() => void togglePlay()}
                  className="w-11 h-11 rounded-full flex items-center justify-center shadow-sm cursor-pointer transition-transform active:scale-95"
                  style={{ backgroundColor: oliveCard, color: '#F8F6F0' }}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Next soundtrack"
                  onClick={handleNextTrack}
                  className="p-1.5 text-[#414C2F] hover:text-[#2E3820] cursor-pointer"
                >
                  <SkipForward className="w-4 h-4 fill-current" />
                </button>

                <button
                  type="button"
                  aria-label="Toggle repeat"
                  onClick={() => setIsRepeat((r) => !r)}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    isRepeat ? 'text-[#55613E] bg-[#E8ECDF]' : 'text-[#5C664C] hover:text-[#2E3820]'
                  }`}
                >
                  <Repeat className="w-4 h-4" />
                </button>
              </div>

              {/* Subtle progress line + active song label */}
              <div className="max-w-[250px] mx-auto space-y-1">
                <div className="w-full h-[2.5px] rounded-full bg-[#E1DDD0] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(0, audioProgress))}%`,
                      backgroundColor: oliveCard,
                    }}
                  />
                </div>
                <p className="text-[10px] tracking-[0.08em] text-[#6B7658] truncate">
                  {audioErrorNote || activeTrack?.name}
                </p>
              </div>
            </DecklePaperCard>
          </motion.section>

          {/* ============================================================
              SECTION 3: QUOTE, BLESSING, EMBLEM & COUPLE NAMES (4-Sided Deckle + Botanical Leaf)
             ============================================================ */}
          <motion.section
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="relative py-2"
          >
            {/* Subtle rotated vintage parchment script layer tucked behind the right edge */}
            <VintageScriptBacking className="absolute right-0 top-8 bottom-8 w-24 rotate-[4deg] z-0" />

            {/* Painted olive-green veined botanical leaf overlapping top-right corner */}
            <OliveLeafAccent className="absolute right-1 -top-5 w-16 rotate-[20deg] z-20" />

            <DecklePaperCard
              className="relative z-10 w-[86%] mx-auto"
              contentClassName="px-5 py-7 text-center space-y-4"
              paperColor="#F7F5EE"
              variant="b"
            >
              {showFaithEmblem && <FaithEmblem tradition={tradition} color={oliveCard} />}

              {openingQuote && (
                <blockquote
                  className="text-[15.5px] sm:text-[16.5px] italic leading-[1.45] text-[#3F4B2F] max-w-[270px] mx-auto"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  “{openingQuote}”
                </blockquote>
              )}

              <p className="text-[9.5px] uppercase tracking-[0.18em] leading-relaxed font-semibold text-[#5C6849] max-w-[260px] mx-auto">
                {blessingLine}
              </p>

              {isEs && (
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#6B7658] max-w-[250px] mx-auto -mt-1.5">
                  Tenemos el honor de invitarte a nuestra boda
                </p>
              )}

              <div className="py-1">
                {splitNames ? (
                  <h2
                    className="text-[40px] sm:text-[44px] leading-[1.02] font-normal flex flex-col items-center"
                    style={{ fontFamily: FONT_SCRIPT, color: darkOliveInk }}
                  >
                    <span>{splitNames[0]}</span>
                    <span
                      className="text-[20px] leading-[1.1] my-0.5 italic"
                      style={{ fontFamily: FONT_SERIF, color: oliveCard }}
                    >
                      &amp;
                    </span>
                    <span>{splitNames[1]}</span>
                  </h2>
                ) : (
                  <h2
                    className="text-[38px] sm:text-[42px] leading-[1.06] font-normal"
                    style={{ fontFamily: FONT_SCRIPT, color: darkOliveInk }}
                  >
                    {coupleNames}
                  </h2>
                )}
              </div>

              {invite.parentsNames && (
                <p className="text-[10.5px] leading-relaxed text-[#626E50] max-w-[260px] mx-auto">
                  {invite.parentsNames}
                </p>
              )}
            </DecklePaperCard>
          </motion.section>

          {/* ============================================================
              SECTION 4: MONTHLY SAVE-THE-DATE CALENDAR (4-Sided Deckle + Leaf Accent)
             ============================================================ */}
          <motion.section
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="relative"
          >
            {/* Painted olive leaf overlapping top-right edge */}
            <OliveLeafAccent className="absolute right-1 -top-4 w-14 -rotate-[16deg] z-20" flip />

            <DecklePaperCard
              className="w-[86%] mx-auto"
              contentClassName="px-4 sm:px-5 py-7 text-center space-y-4"
              paperColor="#F7F5EE"
              variant="a"
            >
              <p
                className="text-[12.5px] italic text-[#586346] max-w-[240px] mx-auto leading-snug"
                style={{ fontFamily: FONT_SERIF }}
              >
                {isEs
                  ? 'El amor escribió nuestra historia y queremos compartir este hermoso capítulo contigo.'
                  : 'Love wrote our story, and we would be honoured to share this beautiful chapter with you.'}
              </p>

              {/* Classic Ruled Date Callout Strip */}
              <div className="space-y-1">
                <p className="text-[10px] uppercase tracking-[0.22em] font-semibold text-[#4B563A]">
                  {calendarMeta.monthName}
                </p>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-y border-[#B9B7A6] py-1.5 max-w-[250px] mx-auto">
                  <span className="text-[9.5px] uppercase tracking-[0.16em] text-[#586346] text-right">
                    {isEs ? calendarMeta.weekdayName : calendarMeta.weekdayName.slice(0, 3)}
                  </span>
                  <span
                    className="text-[32px] leading-none font-medium px-2 tabular-nums"
                    style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
                  >
                    {calendarMeta.weddingDay}
                  </span>
                  <span className="text-[11px] tracking-[0.12em] text-[#586346] text-left tabular-nums">
                    {calendarMeta.year}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[20px] italic text-[#414C30]" style={{ fontFamily: FONT_SERIF }}>
                  {isEs ? 'El gran día' : 'The Big Day'}
                </p>
                <p className="text-[12px] uppercase tracking-[0.2em] text-[#5E6A4C]">
                  {calendarMeta.monthName} {calendarMeta.year}
                </p>
              </div>

              {/* 7-column Vintage Serif Month Grid with animated gold ring */}
              <div className="grid grid-cols-7 gap-y-1.5 text-center pt-1 max-w-[280px] mx-auto">
                {(isEs ? ES_WEEKDAYS_MON_FIRST : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map(
                  (wd, idx) => (
                    <span
                      key={`${wd}-${idx}`}
                      className="text-[8.5px] sm:text-[9.5px] font-semibold tracking-[0.06em] sm:tracking-[0.12em] text-[#6B7658]"
                    >
                      {wd}
                    </span>
                  )
                )}
                {calendarMeta.cells.map((day, idx) => {
                  const isWeddingDay = day === calendarMeta.weddingDay;
                  return (
                    <div
                      key={idx}
                      className="relative h-7 flex items-center justify-center text-[12.5px] tabular-nums"
                      style={{
                        fontFamily: FONT_SERIF,
                        color: isWeddingDay ? darkOliveInk : '#495538',
                        fontWeight: isWeddingDay ? 700 : 500,
                      }}
                    >
                      {isWeddingDay && (
                        <svg
                          viewBox="0 0 36 36"
                          className="absolute inset-0 w-7 h-7 mx-auto my-auto pointer-events-none"
                          aria-hidden="true"
                        >
                          <motion.circle
                            cx="18"
                            cy="18"
                            r="14"
                            fill={`${antiqueGold}20`}
                            stroke={antiqueGold}
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            initial={{ pathLength: 1, rotate: -90 }}
                            whileInView={{ pathLength: [0.35, 1], rotate: -90 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                            style={{ transformOrigin: '18px 18px' }}
                          />
                        </svg>
                      )}
                      <span className="relative z-10">{day ?? ''}</span>
                    </div>
                  );
                })}
              </div>
            </DecklePaperCard>
          </motion.section>

          {/* ============================================================
              SECTION 5: CEREMONY & RECEPTION VENUE + MAP (Mini Tilted Olive Envelope + Seal)
             ============================================================ */}
          <motion.section
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="relative pt-8"
          >
            {/* Antique wax seal medallion left of the venue envelope */}
            <WaxSealMedallion
              className="absolute left-2 top-0 w-10 h-10 -rotate-[12deg] z-20"
              failed={sealImgFailed}
            />

            {/* Mini tilted closed olive envelope peeking behind top-right */}
            <div
              className="pointer-events-none absolute right-2 top-0 w-28 h-20 rounded-[2px] shadow-[0_8px_16px_rgba(32,38,22,0.28)] overflow-hidden z-0 rotate-[7deg]"
              style={{ backgroundColor: oliveCard }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 112 80" className="w-full h-full">
                <polygon points="0,0 112,0 56,44" fill="#63714B" stroke="#3F482D" strokeWidth="0.8" />
                <line x1="0" y1="80" x2="56" y2="38" stroke="#3F482D" strokeWidth="0.8" strokeOpacity="0.45" />
                <line x1="112" y1="80" x2="56" y2="38" stroke="#3F482D" strokeWidth="0.8" strokeOpacity="0.45" />
              </svg>
              {!sealImgFailed && (
                <img
                  src="/art/verdant/wax-seal.png"
                  alt=""
                  className="absolute left-1/2 -translate-x-1/2 top-[34%] w-7 h-7 object-contain drop-shadow"
                />
              )}
            </div>

            <DecklePaperCard
              className="relative z-10 w-[86%] mx-auto"
              contentClassName="px-4 sm:px-5 py-6 text-center space-y-4"
              paperColor="#F7F5EE"
              variant="b"
            >
              <p
                className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#475336]"
                style={{ fontFamily: FONT_SERIF }}
              >
                {isEs
                  ? 'CEREMONIA Y RECEPCIÓN'
                  : tradition === 'christian'
                    ? 'Ceremony & Reception'
                    : 'Muhurat & Reception'}
              </p>

              {/* Clean two-row Ceremony & Reception schedule with zero duplicate times */}
              <div className="space-y-3 max-w-[308px] mx-auto text-left">
                {venueRows.map((row) => (
                  <div
                    key={row.role}
                    className="grid grid-cols-[74px_1px_1fr] items-start gap-3"
                  >
                    <span
                      className="pt-0.5 text-[14px] font-semibold tabular-nums whitespace-nowrap text-right leading-tight"
                      style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
                    >
                      {row.time}
                    </span>
                    <div className="h-full min-h-[26px] bg-[#B9B7A6]" aria-hidden="true" />
                    <div className="min-w-0 leading-snug">
                      <p
                        className="text-[14.5px] sm:text-[15px] leading-snug"
                        style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
                      >
                        <strong className="font-semibold">{row.role}:</strong>{' '}
                        <span className="italic">{row.venue}</span>
                      </p>
                      {row.address && (
                        <p className="text-[10.5px] text-[#606C4E] leading-snug mt-0.5">
                          {row.address}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-5 rounded-full border text-[11px] font-medium tracking-[0.06em] transition-colors hover:bg-[#ECEEE5]"
                style={{ borderColor: '#55613E', color: darkOliveInk }}
              >
                <MapPin className="w-3.5 h-3.5 text-[#55613E]" />
                {isEs ? 'Ver ubicación' : 'View Location'}
              </a>
            </DecklePaperCard>
          </motion.section>

          {/* ============================================================
              SECTION 6: INSET OLIVE ITINERARY CARD WITH LAYERED PARCHMENT
             ============================================================ */}
          <motion.section
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="relative py-2"
          >
            {/* Subtle rotated vintage parchment script sheet tucked behind left edge */}
            <VintageScriptBacking className="absolute left-0 bottom-0 top-16 w-28 -rotate-[3deg] z-0" />

            {/* Slightly narrower inset olive rectangle floating over botanical wallpaper */}
            <div
              className="relative z-10 w-[86%] ml-auto mr-1 px-4 py-6 shadow-[0_14px_28px_-14px_rgba(24,32,16,0.48)]"
              style={{
                backgroundColor: oliveCard,
                color: '#F6F3EA',
              }}
            >
              <h3
                className="text-center text-[22px] sm:text-[24px] tracking-[0.16em] uppercase font-normal mb-5"
                style={{ fontFamily: FONT_SERIF }}
              >
                {isEs ? 'ITINERARIO' : 'Itinerary'}
              </h3>

              <div className="relative py-1">
                {/* Vertical cream hairline down the center */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-[#F6F3EA]/65"
                  aria-hidden="true"
                />

                <div className="space-y-4">
                  {itineraryItems.map((item, idx) => {
                    const Icon = ITINERARY_ICONS[item.icon] ?? Sparkles;
                    const isTextRight = idx % 2 === 0;
                    return (
                      <div
                        key={item.id || `${item.title}-${idx}`}
                        className="relative grid grid-cols-[1fr_14px_1fr] items-center gap-2"
                      >
                        {/* Left column: icon OR text */}
                        <div className={`flex items-center ${isTextRight ? 'justify-end pr-1' : 'justify-end text-right pr-1'}`}>
                          {isTextRight ? (
                            <Icon className="w-5 h-5 text-[#F6F3EA]/90 stroke-[1.35]" />
                          ) : (
                            <div className="min-w-0">
                              <p className="text-[9.5px] font-mono tabular-nums tracking-[0.08em] text-[#E6DFCA]">
                                {item.time}
                              </p>
                              <p
                                className="text-[12.5px] leading-tight uppercase tracking-[0.06em] text-[#F8F6F0]"
                                style={{ fontFamily: FONT_SERIF }}
                              >
                                {item.title}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Center dot on hairline */}
                        <div className="relative z-10 flex items-center justify-center">
                          <span className="w-2 h-2 rounded-full bg-[#F6F3EA] ring-2 ring-[#55613E]" />
                        </div>

                        {/* Right column: text OR icon */}
                        <div className={`flex items-center ${isTextRight ? 'justify-start text-left pl-1' : 'justify-start pl-1'}`}>
                          {isTextRight ? (
                            <div className="min-w-0">
                              <p className="text-[9.5px] font-mono tabular-nums tracking-[0.08em] text-[#E6DFCA]">
                                {item.time}
                              </p>
                              <p
                                className="text-[12.5px] leading-tight uppercase tracking-[0.06em] text-[#F8F6F0]"
                                style={{ fontFamily: FONT_SERIF }}
                              >
                                {item.title}
                              </p>
                            </div>
                          ) : (
                            <Icon className="w-5 h-5 text-[#F6F3EA]/90 stroke-[1.35]" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Antique wax seal accent scattered bottom-right below Itinerary card */}
            <WaxSealMedallion
              className="absolute right-2 -bottom-4 w-11 h-11 rotate-[14deg] z-20"
              failed={sealImgFailed}
            />
          </motion.section>

          {/* ============================================================
              SECTION 7: FRAMELESS COUNTDOWN WITH SOFT WIDE RADIAL CREAM GLOW
             ============================================================ */}
          <motion.section
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="relative py-6 px-3 text-center space-y-2.5"
            aria-label="Countdown to wedding day"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(247,245,238,0.88) 0%, rgba(247,245,238,0.52) 52%, transparent 80%)',
            }}
          >
            <p
              className="text-[20px] sm:text-[22px] tracking-[0.22em] uppercase font-normal"
              style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
            >
              {countdown.isPast
                ? isEs
                  ? 'Celebrando hoy'
                  : 'Celebrating Today'
                : isEs
                  ? 'FALTAN'
                  : 'Counting Down'}
            </p>

            <div className="flex items-start justify-center gap-1.5 sm:gap-2">
              {[
                { label: isEs ? 'DÍAS' : 'Days', value: String(countdown.days) },
                { label: isEs ? 'HORAS' : 'Hours', value: String(countdown.hours).padStart(2, '0') },
                { label: isEs ? 'MINUTOS' : 'Minutes', value: String(countdown.minutes).padStart(2, '0') },
                { label: isEs ? 'SEGUNDOS' : 'Seconds', value: String(countdown.seconds).padStart(2, '0') },
              ].map((unit, idx) => (
                <React.Fragment key={unit.label}>
                  <div className="flex flex-col items-center min-w-[48px] sm:min-w-[54px]">
                    <span
                      className="text-[36px] sm:text-[42px] font-medium leading-none tabular-nums"
                      style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
                    >
                      {unit.value}
                    </span>
                    <span className="text-[8.5px] uppercase tracking-[0.16em] font-semibold text-[#4B563A] mt-1.5">
                      {unit.label}
                    </span>
                  </div>
                  {idx < 3 && (
                    <span
                      className="text-[30px] sm:text-[36px] leading-[0.95] font-medium text-[#3C472B]"
                      style={{ fontFamily: FONT_SERIF }}
                      aria-hidden="true"
                    >
                      :
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </motion.section>

          {/* ============================================================
              SECTION 8: 3-COLUMN "FORMAL" DRESS CODE CARD + LEAF & TASSEL TAG
             ============================================================ */}
          <motion.section
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="relative pb-6"
          >
            <div
              className="relative z-10 w-[92%] mx-auto px-3.5 sm:px-4 py-6 shadow-[0_14px_28px_-14px_rgba(24,32,16,0.48)] space-y-3"
              style={{
                backgroundColor: oliveCard,
                color: '#F6F3EA',
              }}
            >
              <h3
                className="text-center text-[22px] tracking-[0.2em] uppercase font-normal"
                style={{ fontFamily: FONT_SERIF }}
              >
                {dressCodeHeading}
              </h3>

            {/* 3-Column Grid: Men | Large Crisp Artwork | Women */}
            <div className="grid grid-cols-[1fr_1.15fr_1fr] items-center gap-2">
              {/* Left Column: Men */}
              <div className="text-left space-y-1.5 min-w-0">
                <p
                  className="text-[19px] italic leading-none text-[#F8F6F0]"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  {isEs ? 'Hombres' : 'Men'}
                </p>
                <ul className="space-y-1 text-[9.5px] sm:text-[10.5px] leading-snug text-[#E6E3D6]">
                  {dressBullets.men.map((item) => (
                    <li key={item} className="flex items-start gap-1">
                      <span className="mt-[4px] w-1 h-1 rounded-full bg-[#D9C79E] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Center Column: Large Crisp /art/verdant/dress-code.png */}
              <div className="flex items-center justify-center min-w-0">
                {tradition === 'christian' ? (
                  !dressImgFailed ? (
                    <img
                      src="/art/verdant/dress-code.png"
                      alt="Formal attire illustration for men and women"
                      onError={() => setDressImgFailed(true)}
                      className="w-full max-h-[190px] object-contain drop-shadow-[0_6px_14px_rgba(16,22,10,0.28)]"
                    />
                  ) : (
                    <TraditionalAttireSvgPair color="#E9E2CE" />
                  )
                ) : (
                  <TraditionalAttireSvgPair color="#E9E2CE" />
                )}
              </div>

              {/* Right Column: Women */}
              <div className="text-left space-y-1.5 min-w-0">
                <p
                  className="text-[19px] italic leading-none text-[#F8F6F0]"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  {isEs ? 'Mujeres' : 'Women'}
                </p>
                <ul className="space-y-1 text-[9.5px] sm:text-[10.5px] leading-snug text-[#E6E3D6]">
                  {dressBullets.women.map((item) => (
                    <li key={item} className="flex items-start gap-1">
                      <span className="mt-[4px] w-1 h-1 rounded-full bg-[#D9C79E] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {showCustomDressNote && (
              <p className="text-center text-[10.5px] text-[#E6E3D6]/90 pt-1 border-t border-[#F6F3EA]/20">
                {dressCodeNotes}
              </p>
            )}
            </div>

            {/* Painted olive botanical leaf overlapping bottom-left corner of Formal card */}
            <OliveLeafAccent className="absolute left-0 bottom-0 w-16 -rotate-[24deg] z-20" />

            {/* Scalloped olive badge tag with hanging gold tassel floating on right below Formal */}
            <ScallopedTagBadge
              label={
                isEs
                  ? 'CÓDIGO DE VESTIMENTA'
                  : tradition === 'christian'
                    ? 'Dress Code'
                    : 'Traditional'
              }
              className="absolute right-2 -bottom-9 z-20 rotate-[4deg]"
              color={oliveCard}
            />
          </motion.section>

          {/* ============================================================
              SECTION 9: GIFT BLESSING & BANK / UPI TRANSFER CARDS (ON by default)
             ============================================================ */}
          {showGiftCard && (
            <motion.section
              initial={{ opacity: 1, y: 0 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              className="space-y-8 pt-6"
            >
              {/* (a) Deep olive Gift Blessing card */}
              <div
                className="w-[86%] mx-auto px-5 py-6 text-center space-y-2.5 shadow-[0_12px_24px_-14px_rgba(24,32,16,0.44)]"
                style={{ backgroundColor: oliveCard, color: '#F6F3EA' }}
              >
                <Gift className="w-6 h-6 mx-auto text-white stroke-[1.5]" />
                <p
                  className="text-[14px] italic leading-relaxed text-[#F6F3EA]"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  {isEs
                    ? '¿Quieres ser parte de nuestra historia de amor? Tu presencia es nuestro mejor regalo; si deseas tener un detalle para nuestra nueva etapa, aquí tienes los datos.'
                    : tradition === 'christian'
                      ? 'Your presence is our greatest gift. If you wish to honor us with a blessing toward our new chapter, you may use the details below.'
                      : 'Your blessings are our greatest gift. If you wish to offer Shagun for our new journey, details are shared below.'}
                </p>
              </div>

              {/* (b) Cream 4-sided torn-paper Bank / UPI Transfer card */}
              <div className="relative pt-5 pb-3">
                {/* Small antique bronze wax seal overlapping top-center edge */}
                <WaxSealMedallion
                  className="absolute left-1/2 -translate-x-1/2 -top-1 w-10 h-10 z-20"
                  failed={sealImgFailed}
                />

                {/* Scalloped olive badge with hanging gold tassel on left edge */}
                <ScallopedTagBadge
                  label={
                    isEs
                      ? 'SUGERENCIA DE REGALOS'
                      : tradition === 'christian'
                        ? 'Gift Guide'
                        : 'Shagun'
                  }
                  className="absolute left-0 -top-6 z-20 -rotate-[6deg]"
                  color={oliveCard}
                />

                {/* Rotated olive botanical leaf tucked on bottom-right corner */}
                <OliveLeafAccent className="absolute right-0 -bottom-2 w-16 rotate-[18deg] z-20" flip />

                <DecklePaperCard
                  className="w-[86%] mx-auto"
                  contentClassName="px-5 py-7 text-center space-y-3.5"
                  paperColor="#F7F5EE"
                  variant="a"
                >
                  <h3
                    className="text-[18px] sm:text-[19px] uppercase tracking-[0.16em] font-medium pt-2"
                    style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
                  >
                    {giftHeading}
                  </h3>

                  {giftUpiId && (
                    <div
                      className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 bg-[#F3F0E6]"
                      style={{ borderColor: '#DDD6C3' }}
                    >
                      <div className="text-left min-w-0">
                        <p className="text-[9px] uppercase tracking-[0.16em] font-semibold text-[#687355]">
                          UPI ID
                        </p>
                        <p className="text-xs font-mono font-semibold text-[#2E3820] truncate">
                          {giftUpiId}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopy(giftUpiId, 'upi')}
                        className="h-7 px-3 rounded-full text-[10.5px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        style={{ backgroundColor: oliveCard, color: '#F8F6F0' }}
                      >
                        {copiedField === 'upi' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedField === 'upi'
                          ? isEs
                            ? '¡Copiado!'
                            : 'Copied'
                          : isEs
                            ? 'Copiar'
                            : 'Copy'}
                      </button>
                    </div>
                  )}

                  {giftBankDetails && (
                    <div
                      className="rounded-lg border px-3 py-2.5 bg-[#F3F0E6] text-left space-y-2"
                      style={{ borderColor: '#DDD6C3' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[9px] uppercase tracking-[0.16em] font-semibold text-[#687355]">
                          {isEs ? 'Transferencia bancaria' : 'Bank Transfer'}
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleCopy(giftBankDetails, 'bank')}
                          className="h-6 px-2.5 rounded-full border text-[10px] font-medium inline-flex items-center gap-1 shrink-0 cursor-pointer bg-white"
                          style={{ borderColor: '#C9C2AE', color: darkOliveInk }}
                        >
                          {copiedField === 'bank' ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                          {copiedField === 'bank'
                            ? isEs
                              ? '¡Copiado!'
                              : 'Copied'
                            : isEs
                              ? 'Copiar'
                              : 'Copy'}
                        </button>
                      </div>
                      <div className="space-y-1 text-[10.5px] leading-snug text-[#2E3820]">
                        {parsedBankRows.map((row, idx) => (
                          <div
                            key={`${row.label}-${idx}`}
                            className="flex items-baseline justify-between gap-2"
                          >
                            {row.label ? (
                              <>
                                <span className="text-[#626E50] shrink-0">{row.label}</span>
                                <span className="font-medium text-right break-all">{row.value}</span>
                              </>
                            ) : (
                              <span className="break-words">{row.value}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </DecklePaperCard>
              </div>
            </motion.section>
          )}

          {/* ============================================================
              SECTION 10: BOTTOM RSVP ENVELOPE (CLEAN SIDE FLAPS & UNOBSTRUCTED BUTTON)
             ============================================================ */}
          <motion.section
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            className="pt-4 pb-4"
            aria-label="RSVP confirmation envelope"
          >
            <div className="relative w-full max-w-[356px] mx-auto aspect-[1/1.1] shadow-[0_18px_36px_-18px_rgba(32,40,22,0.45)]">
              {/* Sculpted arched olive envelope outer frame with real envelope-art.jpg */}
              <div
                className="absolute inset-0 z-0"
                style={{
                  backgroundColor: oliveCard,
                  clipPath: ENVELOPE_ARCH_CLIP_PATH,
                }}
              >
                <div
                  className="absolute inset-[5px] bottom-[30%] overflow-hidden"
                  style={{
                    backgroundColor: '#566045',
                    clipPath:
                      'polygon(0% 100%, 0% 36%, 12% 36%, 14% 28%, 19% 21%, 26% 18%, 29% 11%, 36% 5%, 44% 1%, 50% 0%, 56% 1%, 64% 5%, 71% 11%, 74% 18%, 81% 21%, 86% 28%, 88% 36%, 100% 36%, 100% 100%)',
                  }}
                >
                  {!envImgFailed ? (
                    <img
                      src="/art/verdant/envelope-art.jpg"
                      alt="Vintage botanical landscape"
                      onError={() => setEnvImgFailed(true)}
                      className="w-full h-full object-cover object-[50%_65%] scale-[1.22]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-b from-[#98A086] to-[#55613E]" />
                  )}
                </div>
                <EnvelopeArchHairline />
              </div>

              {/* Solid olive pocket side-wings starting straight at top-[34%] so ZERO dark tree strips peek beside the card */}
              <div
                className="pointer-events-none absolute inset-x-0 top-[34%] bottom-0 z-[8]"
                style={{ backgroundColor: '#515C3A' }}
                aria-hidden="true"
              />

              {/* Crisp White/Cream RSVP Card pulled up cleanly so button sits ABOVE V-flap & wax seal */}
              <div
                className="absolute left-[9%] right-[9%] top-[23%] bottom-[26%] z-10 px-4 pt-5 pb-14 text-center flex flex-col items-center justify-start gap-2 shadow-md border border-[#E2DAC7]"
                style={{ backgroundColor: '#FDFCF8' }}
              >
                <h3
                  className="text-[19px] sm:text-[21px] tracking-[0.14em] uppercase font-medium leading-tight"
                  style={{ fontFamily: FONT_SERIF, color: darkOliveInk }}
                >
                  {isEs ? 'CONFIRMAR ASISTENCIA' : 'RSVP'}
                </h3>
                <p
                  className="text-[11.5px] leading-snug text-[#586346] max-w-[225px]"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  {isEs
                    ? 'Agradecemos que confirmes tu asistencia para preparar tu lugar con cariño.'
                    : 'Kindly confirm your attendance so we can prepare a seat with love.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRsvpError(null);
                    setRsvpSuccess(null);
                    setRsvpOpen(true);
                  }}
                  className="relative z-30 mt-1 min-h-[32px] px-5 rounded-full border text-[11px] font-medium tracking-[0.06em] cursor-pointer transition-colors hover:bg-[#ECEEE5] whitespace-nowrap"
                  style={{ borderColor: oliveCard, color: darkOliveInk, backgroundColor: '#FDFCF8' }}
                >
                  {isEs ? 'Confirmar aquí' : 'Confirm Here'}
                </button>
              </div>

              {/* Lower Olive Envelope Pocket V-Flap seated cleanly BELOW the Confirm Here button */}
              <svg
                viewBox="0 0 360 190"
                preserveAspectRatio="none"
                className="absolute inset-x-0 bottom-0 w-full h-[46%] z-20 pointer-events-none"
                aria-hidden="true"
              >
                <polygon points="0,0 180,104 0,190" fill="#5A6642" />
                <polygon points="360,0 180,104 360,190" fill="#4E5938" />
                <polygon points="0,190 180,84 360,190" fill="#55613E" />
                <line x1="0" y1="0" x2="180" y2="96" stroke="#3E472C" strokeWidth="1" strokeOpacity="0.45" />
                <line x1="360" y1="0" x2="180" y2="96" stroke="#3E472C" strokeWidth="1" strokeOpacity="0.45" />
                <line x1="0" y1="190" x2="180" y2="84" stroke="#6E7B54" strokeWidth="1" strokeOpacity="0.45" />
                <line x1="360" y1="190" x2="180" y2="84" stroke="#6E7B54" strokeWidth="1" strokeOpacity="0.45" />
              </svg>

              {/* REAL Wax Seal positioned cleanly below the Confirm Here button on the V-flap peak */}
              <button
                type="button"
                aria-label="Open RSVP form"
                onClick={() => {
                  setRsvpError(null);
                  setRsvpSuccess(null);
                  setRsvpOpen(true);
                }}
                className="absolute left-1/2 -translate-x-1/2 bottom-[8%] z-30 cursor-pointer transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none"
              >
                {!sealImgFailed ? (
                  <img
                    src="/art/verdant/wax-seal.png"
                    alt="Wax seal"
                    onError={() => setSealImgFailed(true)}
                    className="w-[58px] h-[58px] sm:w-[64px] sm:h-[64px] object-contain drop-shadow-[0_6px_12px_rgba(22,26,12,0.45)]"
                  />
                ) : (
                  <div
                    className="w-14 h-14 rounded-full shadow-lg border"
                    style={{ backgroundColor: antiqueGold, borderColor: '#F2E0B2' }}
                  />
                )}
              </button>
            </div>

            <div className="mt-5 text-center">
              <span className="inline-block bg-[#F8F6F0]/86 backdrop-blur-[2px] border border-[#2F3A22]/10 shadow-sm px-3.5 py-1 rounded-full text-[10px] uppercase tracking-[0.2em] text-[#354124]">
                {coupleNames} · Verdant Heirloom
              </span>
            </div>
          </motion.section>
        </div>
      </div>

      {/* RSVP Modal */}
      <AnimatePresence>
        {rsvpOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
            onClick={() => setRsvpOpen(false)}
          >
            <motion.div
              initial={{ y: 36, opacity: 0, scale: 0.97 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] rounded-2xl p-5 sm:p-6 shadow-2xl border max-h-[90vh] overflow-y-auto"
              style={{
                backgroundColor: creamCard,
                borderColor: `${antiqueGold}66`,
                color: darkOliveInk,
              }}
            >
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] font-semibold" style={{ color: antiqueGold }}>
                    {isEs ? 'CONFIRMAR ASISTENCIA' : 'RSVP'}
                  </p>
                  <h4 className="text-2xl font-medium" style={{ fontFamily: FONT_SERIF }}>
                    {isEs ? '¿Nos acompañas?' : 'Will You Join Us?'}
                  </h4>
                </div>
                <button
                  type="button"
                  aria-label="Close RSVP modal"
                  onClick={() => setRsvpOpen(false)}
                  className="w-8 h-8 rounded-full border flex items-center justify-center text-[#5F6D4D] hover:bg-[#ECE8DB] cursor-pointer"
                  style={{ borderColor: '#D6D0BE' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={(e) => void handleRsvpSubmit(e)} className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-medium text-[#526040] mb-1">
                    {isEs ? 'Tu nombre completo' : 'Your Full Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder={isEs ? 'Escribe tu nombre' : 'Enter your name'}
                    className="w-full min-h-[42px] rounded-xl bg-white border border-[#D8D2C0] px-3 text-sm text-[#2F3A22] outline-none focus:border-[#55613E]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'attending', label: isEs ? 'Sí, asistiré' : 'Joyfully Accept' },
                      { id: 'unable', label: isEs ? 'No podré asistir' : 'Regretfully Decline' },
                    ] as const
                  ).map((opt) => {
                    const active = rsvpStatus === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRsvpStatus(opt.id)}
                        className="min-h-[40px] rounded-xl border text-xs font-medium cursor-pointer transition-colors"
                        style={
                          active
                            ? { backgroundColor: oliveCard, borderColor: oliveCard, color: '#F8F6F0' }
                            : { backgroundColor: '#FFFFFF', borderColor: '#D8D2C0', color: darkOliveInk }
                        }
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {rsvpStatus === 'attending' && (
                  <div>
                    <label className="block text-[11px] font-medium text-[#526040] mb-1">
                      {isEs ? 'Número de invitados' : 'Number of Guests'}
                    </label>
                    <select
                      value={rsvpGuests}
                      onChange={(e) => setRsvpGuests(Number(e.target.value))}
                      className="w-full min-h-[42px] rounded-xl bg-white border border-[#D8D2C0] px-3 text-sm text-[#2F3A22] outline-none focus:border-[#55613E]"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {isEs
                            ? `${n} invitado${n > 1 ? 's' : ''}`
                            : `${n} Guest${n > 1 ? 's' : ''}`}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-medium text-[#526040] mb-1">
                    {isEs ? 'Nota o bendición (opcional)' : 'Warm Note / Blessing (Optional)'}
                  </label>
                  <textarea
                    rows={2}
                    value={rsvpMessage}
                    onChange={(e) => setRsvpMessage(e.target.value)}
                    placeholder={
                      isEs
                        ? 'Comparte un mensaje para los novios...'
                        : 'Share a note for the couple...'
                    }
                    className="w-full rounded-xl bg-white border border-[#D8D2C0] px-3 py-2 text-sm text-[#2F3A22] outline-none focus:border-[#55613E] resize-none"
                  />
                </div>

                {rsvpError && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {rsvpError}
                  </p>
                )}

                {rsvpSuccess && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    {rsvpSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={rsvpSubmitting}
                  className="w-full min-h-[44px] rounded-full text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: oliveCard, color: '#F8F6F0' }}
                >
                  {rsvpSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {rsvpSubmitting
                    ? isEs
                      ? 'Enviando...'
                      : 'Sending RSVP...'
                    : isEs
                      ? 'Enviar confirmación'
                      : 'Submit RSVP'}
                </button>

                <a
                  href={whatsappConfirmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[42px] rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F3F0E6] transition-colors"
                  style={{ borderColor: '#C9C2AE', color: darkOliveInk }}
                >
                  <MessageCircle className="w-4 h-4 text-emerald-700" />
                  {isEs ? 'Confirmar por WhatsApp' : 'Confirm via WhatsApp'}
                </a>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
