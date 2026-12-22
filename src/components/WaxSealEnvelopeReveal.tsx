import React, { useEffect, useRef, useState } from 'react';
import { InvitationData, ThemeId } from '../types';
import { formatReadableDate, playWaxSealOpenSound } from '../utils/inviteTools';
import { GildedNightCanvas } from './GildedNightCanvas';

interface WaxSealEnvelopeRevealProps {
  invite: InvitationData;
  monogram: string;
  isEmbeddedPreview?: boolean;
  onOpened: () => void;
}

interface EnvelopePalette {
  backdrop: string;
  envBody: string;
  envFlap: string;
  envPocket: string;
  envLine: string;
  cardBg: string;
  cardText: string;
  cardMuted: string;
  goldMain: string;
  goldLight: string;
  goldDark: string;
  sealText: string;
  titleColor: string;
  subtitleColor: string;
}

const ENVELOPE_PALETTES: Record<ThemeId, EnvelopePalette> = {
  'gilded-night': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #121B3A 0%, #070B19 72%)',
    envBody: '#0D152E',
    envFlap: '#142044',
    envPocket: '#0A1024',
    envLine: 'rgba(229, 200, 139, 0.36)',
    cardBg: '#FAF5EA',
    cardText: '#0E152B',
    cardMuted: '#5A6178',
    goldMain: '#E5C88B',
    goldLight: '#F8E7BA',
    goldDark: '#9A7C3D',
    sealText: '#14110B',
    titleColor: '#FAF4E8',
    subtitleColor: '#BDC6DD',
  },
  evermore: {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #5B131F 0%, #26060B 72%)',
    envBody: '#4A0E17',
    envFlap: '#5E1420',
    envPocket: '#3B0A12',
    envLine: 'rgba(226, 190, 115, 0.4)',
    cardBg: '#FBF4E9',
    cardText: '#3A0B13',
    cardMuted: '#75534B',
    goldMain: '#E2BE73',
    goldLight: '#F6E0AA',
    goldDark: '#947232',
    sealText: '#2A070D',
    titleColor: '#FBF4E9',
    subtitleColor: '#DFC7BC',
  },
  'royal-heritage': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #440D1B 0%, #190409 72%)',
    envBody: '#380A16',
    envFlap: '#4C1020',
    envPocket: '#2A0710',
    envLine: 'rgba(212, 175, 55, 0.42)',
    cardBg: '#FBF2E1',
    cardText: '#2E0913',
    cardMuted: '#735743',
    goldMain: '#D4AF37',
    goldLight: '#F5D77F',
    goldDark: '#8A671A',
    sealText: '#21060E',
    titleColor: '#FBF2E1',
    subtitleColor: '#DFC8A6',
  },
  'mandapam-ivory': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #FCF8F0 0%, #E7D8BE 75%)',
    envBody: '#F4EBD8',
    envFlap: '#FAF4E8',
    envPocket: '#ECE0C9',
    envLine: 'rgba(184, 139, 54, 0.45)',
    cardBg: '#FFFDF8',
    cardText: '#2A1D12',
    cardMuted: '#705C46',
    goldMain: '#C4963D',
    goldLight: '#E8CA82',
    goldDark: '#83611F',
    sealText: '#FFFDF8',
    titleColor: '#2A1D12',
    subtitleColor: '#6A5641',
  },
  'midnight-emerald': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #0E3127 0%, #04120E 72%)',
    envBody: '#0A271F',
    envFlap: '#113A2F',
    envPocket: '#071D17',
    envLine: 'rgba(223, 196, 140, 0.36)',
    cardBg: '#F7F1E3',
    cardText: '#082019',
    cardMuted: '#4C6259',
    goldMain: '#DFC48C',
    goldLight: '#F5E4B8',
    goldDark: '#8F7540',
    sealText: '#061813',
    titleColor: '#F7F1E2',
    subtitleColor: '#B4C4BC',
  },
  'pastel-floral': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #FBF7F2 0%, #EADCD1 75%)',
    envBody: '#F3E7DD',
    envFlap: '#FAF3EC',
    envPocket: '#EADBD0',
    envLine: 'rgba(184, 148, 75, 0.4)',
    cardBg: '#FFFDFB',
    cardText: '#2B231E',
    cardMuted: '#6D5E55',
    goldMain: '#C79F56',
    goldLight: '#E7CA8C',
    goldDark: '#84652D',
    sealText: '#FFFDFB',
    titleColor: '#2B231E',
    subtitleColor: '#695B53',
  },
  'modern-minimalist': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #FAF7F0 0%, #E3DDD2 75%)',
    envBody: '#EDE7DC',
    envFlap: '#F6F2EA',
    envPocket: '#E4DDD0',
    envLine: 'rgba(140, 122, 91, 0.4)',
    cardBg: '#FFFFFF',
    cardText: '#1C1B1A',
    cardMuted: '#5C574F',
    goldMain: '#B9985A',
    goldLight: '#DFC58E',
    goldDark: '#745B2D',
    sealText: '#FAF7F0',
    titleColor: '#1C1B1A',
    subtitleColor: '#5C574F',
  },
  'temple-mandap-3d': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #6B141A 0%, #240508 72%)',
    envBody: '#550F14',
    envFlap: '#6B141A',
    envPocket: '#3E0A0E',
    envLine: 'rgba(197, 160, 89, 0.42)',
    cardBg: '#FAF3E8',
    cardText: '#3A090D',
    cardMuted: '#785745',
    goldMain: '#C5A059',
    goldLight: '#F2D58B',
    goldDark: '#826327',
    sealText: '#2A0609',
    titleColor: '#FAF3E8',
    subtitleColor: '#E3CCB0',
  },
  'origami-keepsake-3d': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #F7EFE5 0%, #E4D4BE 75%)',
    envBody: '#F1E5D5',
    envFlap: '#F8F0E5',
    envPocket: '#E8D8C4',
    envLine: 'rgba(183, 110, 121, 0.42)',
    cardBg: '#FFFDF9',
    cardText: '#3B2322',
    cardMuted: '#775B58',
    goldMain: '#B76E79',
    goldLight: '#E8B7BE',
    goldDark: '#7C404A',
    sealText: '#FFFDF9',
    titleColor: '#3B2322',
    subtitleColor: '#775B58',
  },
  'haldi-carnival': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #F5B810 0%, #9A5504 75%)',
    envBody: '#EAB308',
    envFlap: '#F5C428',
    envPocket: '#CA8A04',
    envLine: 'rgba(255, 246, 214, 0.5)',
    cardBg: '#FFFDF5',
    cardText: '#422006',
    cardMuted: '#854D0E',
    goldMain: '#DB2777',
    goldLight: '#F472B6',
    goldDark: '#9D174D',
    sealText: '#FFFDF5',
    titleColor: '#FFFDF5',
    subtitleColor: '#FEF3C7',
  },
  'sangeet-vip-pass': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #1F1F26 0%, #060608 75%)',
    envBody: '#141418',
    envFlap: '#1E1E24',
    envPocket: '#0D0D10',
    envLine: 'rgba(197, 160, 89, 0.38)',
    cardBg: '#FAF7F2',
    cardText: '#111114',
    cardMuted: '#5B6270',
    goldMain: '#C5A059',
    goldLight: '#F1D48F',
    goldDark: '#826327',
    sealText: '#0B0B0E',
    titleColor: '#F8FAFC',
    subtitleColor: '#A8B1C2',
  },
  'shubh-griha-pravesh': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #8B1E1E 0%, #3A0A0A 74%)',
    envBody: '#7A1919',
    envFlap: '#942121',
    envPocket: '#5C1111',
    envLine: 'rgba(245, 196, 81, 0.44)',
    cardBg: '#FAF5EC',
    cardText: '#4A0E0E',
    cardMuted: '#7D5C49',
    goldMain: '#F5C451',
    goldLight: '#FDE49B',
    goldDark: '#A67818',
    sealText: '#3A0A0A',
    titleColor: '#FAF5EC',
    subtitleColor: '#E7D3B5',
  },
  'nanhi-kilkari': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #FCF4F5 0%, #EAD3D7 75%)',
    envBody: '#F4DFE3',
    envFlap: '#FAEDF0',
    envPocket: '#EBD0D5',
    envLine: 'rgba(212, 140, 148, 0.45)',
    cardBg: '#FFFDFD',
    cardText: '#4A2830',
    cardMuted: '#7F5F66',
    goldMain: '#D48C94',
    goldLight: '#F2C5CB',
    goldDark: '#9A4D58',
    sealText: '#FFFDFD',
    titleColor: '#4A2830',
    subtitleColor: '#7F5F66',
  },
  'little-star-milestone': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #EBF4FB 0%, #CDE1F2 75%)',
    envBody: '#DCEBF7',
    envFlap: '#EDF5FC',
    envPocket: '#CEE2F3',
    envLine: 'rgba(230, 184, 92, 0.48)',
    cardBg: '#FFFFFF',
    cardText: '#24415A',
    cardMuted: '#5A758D',
    goldMain: '#E6B85C',
    goldLight: '#F8DF9D',
    goldDark: '#A37820',
    sealText: '#24415A',
    titleColor: '#24415A',
    subtitleColor: '#5A758D',
  },
  'velvet-soiree': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #24211E 0%, #070707 75%)',
    envBody: '#161513',
    envFlap: '#211F1C',
    envPocket: '#0E0D0C',
    envLine: 'rgba(226, 194, 120, 0.4)',
    cardBg: '#FAF6EE',
    cardText: '#141414',
    cardMuted: '#635C52',
    goldMain: '#E2C278',
    goldLight: '#F7E3AC',
    goldDark: '#8E6D2F',
    sealText: '#141414',
    titleColor: '#FAF6EE',
    subtitleColor: '#C5BCB0',
  },
  'mangalya-temple-keepsake': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #68131E 0%, #24050A 75%)',
    envBody: '#4E0C15',
    envFlap: '#61121C',
    envPocket: '#3B080F',
    envLine: 'rgba(216, 180, 103, 0.44)',
    cardBg: '#FBF5E9',
    cardText: '#2A1014',
    cardMuted: '#6D4F4B',
    goldMain: '#D8B467',
    goldLight: '#F4DDA0',
    goldDark: '#8F6A26',
    sealText: '#28060B',
    titleColor: '#FBF5E9',
    subtitleColor: '#E3CFAF',
  },
  'kanjeevaram-heritage': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #5A0606 0%, #220202 75%)',
    envBody: '#4A0404',
    envFlap: '#5C0808',
    envPocket: '#350303',
    envLine: 'rgba(212, 175, 55, 0.48)',
    cardBg: '#FFF8EB',
    cardText: '#2E0909',
    cardMuted: '#663E2E',
    goldMain: '#D4AF37',
    goldLight: '#F3D06B',
    goldDark: '#8C6413',
    sealText: '#2E0202',
    titleColor: '#FFF8EB',
    subtitleColor: '#F0D9A8',
  },
  'verdant-heirloom': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #6A7C50 0%, #374227 78%)',
    envBody: '#52623D',
    envFlap: '#63754B',
    envPocket: '#435131',
    envLine: 'rgba(197, 160, 89, 0.48)',
    cardBg: '#F8F6F0',
    cardText: '#2F3A22',
    cardMuted: '#5C6949',
    goldMain: '#C5A059',
    goldLight: '#E5CFA0',
    goldDark: '#876B32',
    sealText: '#2F3A22',
    titleColor: '#F8F6F0',
    subtitleColor: '#E4E7D9',
  },
  'sindoor-marigold': {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #FAF7F2 0%, #E9DEC9 82%)',
    envBody: '#F5EDE0',
    envFlap: '#EFE4D2',
    envPocket: '#E8DAC2',
    envLine: 'rgba(158, 27, 50, 0.25)',
    cardBg: '#FFFDF9',
    cardText: '#2D2522',
    cardMuted: '#6E5E52',
    goldMain: '#9E1B32',
    goldLight: '#C42540',
    goldDark: '#6E1020',
    sealText: '#FAF7F2',
    titleColor: '#2D2522',
    subtitleColor: '#851226',
  },
};

/**
 * Tactile Gold Wax-Sealed Envelope Reveal:
 * Textured envelope with a circular gold monogram wax seal that flips the top flap open in 3D,
 * slides the invitation card upward out of the pocket, and transitions seamlessly into the invite.
 */
export const WaxSealEnvelopeReveal: React.FC<WaxSealEnvelopeRevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [phase, setPhase] = useState<'sealed' | 'flap-open' | 'card-rise' | 'fade-out'>('sealed');
  const timersRef = useRef<number[]>([]);
  const basePal = ENVELOPE_PALETTES[invite.theme] ?? ENVELOPE_PALETTES.evermore;
  const pal = invite.customPalette
    ? {
        ...basePal,
        backdrop: `radial-gradient(ellipse at 50% 30%, ${invite.customPalette.coverStart} 0%, ${invite.customPalette.coverEnd} 74%)`,
        envBody: invite.customPalette.coverStart,
        envFlap: invite.customPalette.coverStart,
        envPocket: invite.customPalette.coverEnd,
        goldMain: invite.customPalette.accent,
        goldLight: invite.customPalette.accent,
        titleColor: invite.customPalette.isLightCover ? '#2A1D12' : '#FAF5EC',
        subtitleColor: invite.customPalette.isLightCover ? '#6A5641' : '#DED3C5',
        sealText: invite.customPalette.isLightCover ? '#FFFDF8' : '#1A1108',
      }
    : basePal;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleUnseal = () => {
    if (phase !== 'sealed') return;

    if (invite.enableSoundChime !== false) {
      playWaxSealOpenSound();
    }

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([25, 35]);
      } catch {
        // Ignore if unsupported
      }
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('fade-out');
      timersRef.current.push(window.setTimeout(() => onOpened(), 220));
      return;
    }

    setPhase('flap-open');
    timersRef.current.push(window.setTimeout(() => setPhase('card-rise'), 380));
    timersRef.current.push(window.setTimeout(() => setPhase('fade-out'), 980));
    timersRef.current.push(window.setTimeout(() => onOpened(), 1380));
  };

  const flapOpen = phase !== 'sealed';
  const cardRising = phase === 'card-rise' || phase === 'fade-out';
  const fading = phase === 'fade-out';

  return (
    <div
      className={`${
        isEmbeddedPreview ? 'absolute' : 'fixed'
      } inset-0 z-40 flex flex-col items-center justify-center px-5 overflow-hidden select-none`}
      style={{
        background: pal.backdrop,
        opacity: fading ? 0 : 1,
        transition: 'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      aria-label="Gold Wax-Sealed Envelope invitation cover"
    >
      {/* Twinkling sky lanterns behind Gilded Night envelope */}
      {invite.theme === 'gilded-night' && <GildedNightCanvas active={true} />}

      {/* Hairline Outer Architectural Frame */}
      <div
        className="pointer-events-none absolute inset-4 sm:inset-6 rounded-2xl border"
        style={{ borderColor: pal.envLine }}
      />

      <div className="relative z-20 w-full max-w-[330px] flex flex-col items-center text-center space-y-6">
        {/* Top Invocation & Couple Header */}
        <div
          className="space-y-1.5"
          style={{
            opacity: cardRising ? 0 : 1,
            transform: cardRising ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
            transition: 'opacity 360ms ease-out, transform 360ms ease-out',
          }}
        >
          {invite.invocation?.trim() && (
            <p className="font-serif text-sm font-medium tracking-wide" style={{ color: pal.goldLight }}>
              {invite.invocation.trim()}
            </p>
          )}
          <p
            className="text-[11px] uppercase tracking-[0.22em] font-medium"
            style={{ color: pal.subtitleColor }}
          >
            {invite.eventLabel || 'You Are Cordially Invited'}
          </p>
          <h1
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-tight"
            style={{ color: pal.titleColor }}
          >
            {invite.coupleNames}
          </h1>
        </div>

        {/* 3D Textured Luxury Envelope Assembly */}
        <div
          onClick={handleUnseal}
          className="relative w-full aspect-[4/2.85] cursor-pointer group"
          style={{ perspective: '1200px' }}
        >
          {/* Envelope Back Interior */}
          <div
            className="absolute inset-0 rounded-xl border shadow-2xl overflow-hidden"
            style={{
              backgroundColor: pal.envBody,
              borderColor: pal.envLine,
              boxShadow: '0 26px 50px -16px rgba(0, 0, 0, 0.58)',
            }}
          >
            {/* Subtle Woven Linen Paper Grain */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 5px)',
              }}
            />
          </div>

          {/* Sliding Inner Invitation Card */}
          <div
            className="absolute left-[7%] right-[7%] top-[10%] bottom-[8%] rounded-lg border p-4 flex flex-col items-center justify-center text-center shadow-lg will-change-transform"
            style={{
              backgroundColor: pal.cardBg,
              borderColor: pal.goldMain,
              color: pal.cardText,
              zIndex: cardRising ? 28 : 12,
              transform: cardRising
                ? 'translate3d(0, -64%, 0) scale(1.03)'
                : flapOpen
                  ? 'translate3d(0, -14%, 0)'
                  : 'translate3d(0, 2%, 0)',
              transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div
              className="w-full h-full rounded border flex flex-col items-center justify-center px-3 py-2 space-y-1"
              style={{ borderColor: pal.envLine }}
            >
              <span
                className="text-[9px] uppercase tracking-[0.22em] font-semibold"
                style={{ color: pal.goldDark }}
              >
                Invitation Card
              </span>
              <p className="font-serif text-xl font-semibold leading-tight">{invite.coupleNames}</p>
              {invite.mainDateTime && (
                <p className="text-[10px]" style={{ color: pal.cardMuted }}>
                  {formatReadableDate(invite.mainDateTime)}
                </p>
              )}
            </div>
          </div>

          {/* Envelope Front Pocket (Left, Right & Bottom Folds) */}
          <svg
            viewBox="0 0 320 228"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none rounded-xl z-20"
            aria-hidden="true"
          >
            <polygon points="0,0 154,116 0,228" fill={pal.envPocket} />
            <polygon points="320,0 166,116 320,228" fill={pal.envPocket} />
            <polygon points="0,228 160,104 320,228" fill={pal.envBody} />
            <path
              d="M0,228 L160,104 L320,228"
              fill="none"
              stroke={pal.goldMain}
              strokeOpacity="0.48"
              strokeWidth="1.2"
            />
            <rect
              x="2"
              y="2"
              width="316"
              height="224"
              rx="10"
              fill="none"
              stroke={pal.goldMain}
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />
          </svg>

          {/* 3D Hinged Upper Triangular Envelope Flap */}
          <div
            className="absolute inset-x-0 top-0 h-[56%] origin-top will-change-transform"
            style={{
              zIndex: flapOpen ? 10 : 30,
              transformStyle: 'preserve-3d',
              transform: flapOpen ? 'rotateX(-174deg)' : 'rotateX(0deg)',
              transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <svg
              viewBox="0 0 320 128"
              preserveAspectRatio="none"
              className="w-full h-full drop-shadow-lg"
              aria-hidden="true"
            >
              <polygon points="0,0 320,0 160,124" fill={pal.envFlap} />
              <path
                d="M2,1 L160,122 L318,1"
                fill="none"
                stroke={pal.goldMain}
                strokeOpacity="0.65"
                strokeWidth="1.4"
              />
            </svg>
          </div>

          {/* Embossed Circular Gold Monogram Wax Seal */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleUnseal();
            }}
            aria-label="Tap gold wax seal to open invitation"
            className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-35 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D77F] cursor-pointer"
            style={{
              opacity: flapOpen ? 0 : 1,
              transform: flapOpen ? 'translate(-50%, -50%) scale(0.72)' : 'translate(-50%, -50%) scale(1)',
              transition: 'opacity 240ms ease-out, transform 240ms ease-out',
            }}
          >
            <div className="relative w-18 h-18 sm:w-20 sm:h-20 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full drop-shadow-xl" aria-hidden="true">
                <defs>
                  <radialGradient id="wax-gold-grad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor={pal.goldLight} />
                    <stop offset="55%" stopColor={pal.goldMain} />
                    <stop offset="100%" stopColor={pal.goldDark} />
                  </radialGradient>
                </defs>
                {/* Organic hand-pressed wax seal rim */}
                <path
                  d="M50,4 C60,3 71,7 79,14 C87,22 95,33 95,46 C96,59 91,72 82,81 C73,90 61,96 48,96 C35,96 22,90 14,80 C6,70 4,57 5,45 C6,32 12,19 22,12 C31,6 40,4 50,4 Z"
                  fill="url(#wax-gold-grad)"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="34"
                  fill="none"
                  stroke={pal.goldDark}
                  strokeOpacity="0.55"
                  strokeWidth="1.5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="30"
                  fill="none"
                  stroke={pal.goldLight}
                  strokeOpacity="0.65"
                  strokeWidth="0.9"
                  strokeDasharray="2.5 2.5"
                />
              </svg>
              <span
                className="relative z-10 font-serif text-xl sm:text-2xl font-semibold tracking-wider"
                style={{ color: pal.sealText }}
              >
                {monogram}
              </span>
            </div>
          </button>
        </div>

        {/* Clean Action Prompt */}
        <button
          type="button"
          onClick={handleUnseal}
          style={{
            backgroundColor: pal.goldMain,
            color: pal.sealText,
            opacity: flapOpen ? 0 : 1,
            transition: 'opacity 240ms ease-out',
          }}
          className="min-h-[44px] px-6 py-2.5 rounded-full text-xs font-semibold tracking-[0.2em] uppercase shadow-xl hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
        >
          Tap Seal to Open
        </button>
      </div>
    </div>
  );
};
