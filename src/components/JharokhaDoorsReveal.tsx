import React, { useEffect, useId, useRef, useState } from 'react';
import { InvitationData, ThemeId } from '../types';
import { formatReadableDate, playJharokhaOpenSound } from '../utils/inviteTools';

interface JharokhaDoorsRevealProps {
  invite: InvitationData;
  monogram: string;
  isEmbeddedPreview?: boolean;
  onOpened: () => void;
}

interface DoorThemeColors {
  doorBgStart: string;
  doorBgEnd: string;
  jaaliStroke: string;
  goldPrimary: string;
  goldHighlight: string;
  goldShadow: string;
  crestBg: string;
  crestText: string;
  textPrimary: string;
  textMuted: string;
  seamGlow: string;
}

const DOOR_THEMES: Record<ThemeId, DoorThemeColors> = {
  'gilded-night': {
    doorBgStart: '#101A3B',
    doorBgEnd: '#060A18',
    jaaliStroke: '#E5C88B',
    goldPrimary: '#E5C88B',
    goldHighlight: '#F7E5B8',
    goldShadow: '#8B7039',
    crestBg: '#090F24',
    crestText: '#F7E5B8',
    textPrimary: '#FAF4E8',
    textMuted: '#BDC6DD',
    seamGlow: 'rgba(247, 229, 184, 0.92)',
  },
  evermore: {
    doorBgStart: '#5A111D',
    doorBgEnd: '#26060B',
    jaaliStroke: '#E2BE73',
    goldPrimary: '#E2BE73',
    goldHighlight: '#F7DFAA',
    goldShadow: '#8C6C2D',
    crestBg: '#360911',
    crestText: '#F7DFAA',
    textPrimary: '#FBF4E9',
    textMuted: '#DFC7BC',
    seamGlow: 'rgba(247, 223, 170, 0.92)',
  },
  'royal-heritage': {
    doorBgStart: '#430D1C',
    doorBgEnd: '#1E040B',
    jaaliStroke: '#D4AF37',
    goldPrimary: '#D4AF37',
    goldHighlight: '#F5D77F',
    goldShadow: '#8B6817',
    crestBg: '#2A0712',
    crestText: '#F5D77F',
    textPrimary: '#FBF2E1',
    textMuted: '#DFC8A6',
    seamGlow: 'rgba(245, 215, 127, 0.92)',
  },
  'mandapam-ivory': {
    doorBgStart: '#FBF6EA',
    doorBgEnd: '#E9DBC2',
    jaaliStroke: '#B88B36',
    goldPrimary: '#B88B36',
    goldHighlight: '#DFBE74',
    goldShadow: '#7A5B1F',
    crestBg: '#FFFDF8',
    crestText: '#7A581B',
    textPrimary: '#2A1D12',
    textMuted: '#6A5641',
    seamGlow: 'rgba(223, 190, 116, 0.92)',
  },
  'pastel-floral': {
    doorBgStart: '#FAF4EC',
    doorBgEnd: '#E9DFD2',
    jaaliStroke: '#5D7261',
    goldPrimary: '#B8944B',
    goldHighlight: '#DFC178',
    goldShadow: '#7D622A',
    crestBg: '#FBF7F2',
    crestText: '#4B6350',
    textPrimary: '#2B231E',
    textMuted: '#695B53',
    seamGlow: 'rgba(223, 193, 120, 0.92)',
  },
  'midnight-emerald': {
    doorBgStart: '#0D2F26',
    doorBgEnd: '#04120E',
    jaaliStroke: '#DFC48C',
    goldPrimary: '#DFC48C',
    goldHighlight: '#F4E1B2',
    goldShadow: '#8E7340',
    crestBg: '#071D17',
    crestText: '#F4E1B2',
    textPrimary: '#F7F1E2',
    textMuted: '#B6C5BE',
    seamGlow: 'rgba(244, 225, 178, 0.92)',
  },
  'modern-minimalist': {
    doorBgStart: '#23211E',
    doorBgEnd: '#121110',
    jaaliStroke: '#C9A45C',
    goldPrimary: '#C9A45C',
    goldHighlight: '#E7CE97',
    goldShadow: '#7B6130',
    crestBg: '#171614',
    crestText: '#E7CE97',
    textPrimary: '#F5F2EB',
    textMuted: '#BDB5A7',
    seamGlow: 'rgba(231, 206, 151, 0.9)',
  },
  'temple-mandap-3d': {
    doorBgStart: '#6B141A',
    doorBgEnd: '#280508',
    jaaliStroke: '#C5A059',
    goldPrimary: '#C5A059',
    goldHighlight: '#F0D28A',
    goldShadow: '#7D5E22',
    crestBg: '#3D0A0E',
    crestText: '#F0D28A',
    textPrimary: '#FAF3E8',
    textMuted: '#E3CCB0',
    seamGlow: 'rgba(240, 210, 138, 0.92)',
  },
  'origami-keepsake-3d': {
    doorBgStart: '#F6EEE3',
    doorBgEnd: '#E5D5C0',
    jaaliStroke: '#B76E79',
    goldPrimary: '#B76E79',
    goldHighlight: '#E3AAB2',
    goldShadow: '#7D414A',
    crestBg: '#FFFDF9',
    crestText: '#8C4E58',
    textPrimary: '#3B2322',
    textMuted: '#775B58',
    seamGlow: 'rgba(227, 170, 178, 0.9)',
  },
  'haldi-carnival': {
    doorBgStart: '#EAB308',
    doorBgEnd: '#B45309',
    jaaliStroke: '#FFF6D6',
    goldPrimary: '#FFF6D6',
    goldHighlight: '#FFFFFF',
    goldShadow: '#92400E',
    crestBg: '#DB2777',
    crestText: '#FFFDF5',
    textPrimary: '#FFFDF5',
    textMuted: '#FEF3C7',
    seamGlow: 'rgba(255, 246, 214, 0.95)',
  },
  'sangeet-vip-pass': {
    doorBgStart: '#1C1C22',
    doorBgEnd: '#08080A',
    jaaliStroke: '#C5A059',
    goldPrimary: '#C5A059',
    goldHighlight: '#F2D58C',
    goldShadow: '#7C5E22',
    crestBg: '#101014',
    crestText: '#F2D58C',
    textPrimary: '#F8FAFC',
    textMuted: '#A8B1C2',
    seamGlow: 'rgba(242, 213, 140, 0.9)',
  },
  'shubh-griha-pravesh': {
    doorBgStart: '#8B1E1E',
    doorBgEnd: '#420B0B',
    jaaliStroke: '#F5C451',
    goldPrimary: '#F5C451',
    goldHighlight: '#FDE49B',
    goldShadow: '#9A6C14',
    crestBg: '#5C1111',
    crestText: '#FDE49B',
    textPrimary: '#FAF5EC',
    textMuted: '#E7D3B5',
    seamGlow: 'rgba(253, 228, 155, 0.92)',
  },
  'nanhi-kilkari': {
    doorBgStart: '#F9ECEE',
    doorBgEnd: '#EBCED2',
    jaaliStroke: '#D48C94',
    goldPrimary: '#C97B84',
    goldHighlight: '#F0BCC3',
    goldShadow: '#8A4852',
    crestBg: '#FFFDFD',
    crestText: '#9A4D58',
    textPrimary: '#4A2830',
    textMuted: '#7F5F66',
    seamGlow: 'rgba(240, 188, 195, 0.9)',
  },
  'little-star-milestone': {
    doorBgStart: '#EBF4FB',
    doorBgEnd: '#CDE1F2',
    jaaliStroke: '#7FA8C9',
    goldPrimary: '#E6B85C',
    goldHighlight: '#F8DF9D',
    goldShadow: '#9A701E',
    crestBg: '#FFFFFF',
    crestText: '#2B5375',
    textPrimary: '#24415A',
    textMuted: '#5A758D',
    seamGlow: 'rgba(248, 223, 157, 0.92)',
  },
  'velvet-soiree': {
    doorBgStart: '#1D1C1A',
    doorBgEnd: '#080808',
    jaaliStroke: '#E2C278',
    goldPrimary: '#E2C278',
    goldHighlight: '#F7E3AC',
    goldShadow: '#8A6B29',
    crestBg: '#121110',
    crestText: '#F7E3AC',
    textPrimary: '#FAF6EE',
    textMuted: '#C5BCB0',
    seamGlow: 'rgba(247, 227, 172, 0.92)',
  },
  'mangalya-temple-keepsake': {
    doorBgStart: '#5C0F18',
    doorBgEnd: '#28050A',
    jaaliStroke: '#D8B467',
    goldPrimary: '#D8B467',
    goldHighlight: '#F4DDA0',
    goldShadow: '#8B6520',
    crestBg: '#3A0810',
    crestText: '#F4DDA0',
    textPrimary: '#FBF5E9',
    textMuted: '#E3CFAF',
    seamGlow: 'rgba(244, 221, 160, 0.92)',
  },
  'kanjeevaram-heritage': {
    doorBgStart: '#4A0404',
    doorBgEnd: '#220202',
    jaaliStroke: '#D4AF37',
    goldPrimary: '#D4AF37',
    goldHighlight: '#F3D06B',
    goldShadow: '#8C6413',
    crestBg: '#360303',
    crestText: '#F3D06B',
    textPrimary: '#FFF8EB',
    textMuted: '#F0D9A8',
    seamGlow: 'rgba(243, 208, 107, 0.92)',
  },
  'verdant-heirloom': {
    doorBgStart: '#5B6B44',
    doorBgEnd: '#354026',
    jaaliStroke: '#C5A059',
    goldPrimary: '#C5A059',
    goldHighlight: '#E6CFA0',
    goldShadow: '#7E642E',
    crestBg: '#354026',
    crestText: '#F8F6F0',
    textPrimary: '#F8F6F0',
    textMuted: '#E2E6D7',
    seamGlow: 'rgba(230, 207, 160, 0.88)',
  },
  'sindoor-marigold': {
    doorBgStart: '#9E1B32',
    doorBgEnd: '#5E0E1C',
    jaaliStroke: '#C59B43',
    goldPrimary: '#C59B43',
    goldHighlight: '#F0D593',
    goldShadow: '#7E5D20',
    crestBg: '#5E0E1C',
    crestText: '#FAF7F2',
    textPrimary: '#FAF7F2',
    textMuted: '#F3DFBF',
    seamGlow: 'rgba(240, 213, 147, 0.9)',
  },
};

export const JharokhaDoorsReveal: React.FC<JharokhaDoorsRevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [phase, setPhase] = useState<'closed' | 'glowing' | 'opening'>('closed');
  const glowTimerRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const uid = useId().replace(/:/g, '');
  const baseColors = DOOR_THEMES[invite.theme] ?? DOOR_THEMES['royal-heritage'];
  const colors = invite.customPalette
    ? {
        ...baseColors,
        doorBgStart: invite.customPalette.coverStart,
        doorBgEnd: invite.customPalette.coverEnd,
        jaaliStroke: invite.customPalette.accent,
        goldPrimary: invite.customPalette.accent,
        goldHighlight: invite.customPalette.accent,
        crestBg: invite.customPalette.isLightCover ? '#FFFDF8' : invite.customPalette.coverEnd,
        crestText: invite.customPalette.isLightCover
          ? invite.customPalette.creamAccent
          : invite.customPalette.accent,
        textPrimary: invite.customPalette.isLightCover ? '#2A1D12' : '#FAF5EC',
        textMuted: invite.customPalette.isLightCover ? '#6A5641' : '#DED3C5',
      }
    : baseColors;

  useEffect(() => {
    return () => {
      if (glowTimerRef.current !== null) {
        window.clearTimeout(glowTimerRef.current);
      }
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const handleOpenDoors = () => {
    if (phase !== 'closed') return;

    // 1. Trigger Web Audio API royal temple-bell chime & filtered whoosh inside user gesture
    if (invite.enableSoundChime !== false) {
      playJharokhaOpenSound();
    }

    // 2. Subtle haptic feedback on supported mobile devices
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([30, 40, 60]);
      } catch {
        // Ignore if unsupported
      }
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('opening');
      openTimerRef.current = window.setTimeout(() => {
        onOpened();
      }, 220);
      return;
    }

    // 3. Peak warm golden glow along the center seam, then glide doors outward over 1.3s
    setPhase('glowing');
    glowTimerRef.current = window.setTimeout(() => {
      setPhase('opening');
    }, 110);

    openTimerRef.current = window.setTimeout(() => {
      onOpened();
    }, 1460);
  };

  const renderDoorLeafSvg = (side: 'left' | 'right') => {
    const patternId = `jaali-${side}-${uid}`;
    const gradId = `door-bg-${side}-${uid}`;
    const goldGradId = `door-gold-${side}-${uid}`;
    const isLeft = side === 'left';

    return (
      <svg
        viewBox="0 0 240 600"
        preserveAspectRatio="none"
        className="w-full h-full block select-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1={isLeft ? '0%' : '100%'}
            y1="0%"
            x2={isLeft ? '100%' : '0%'}
            y2="100%"
          >
            <stop offset="0%" stopColor={colors.doorBgEnd} />
            <stop offset="55%" stopColor={colors.doorBgStart} />
            <stop offset="100%" stopColor={colors.doorBgEnd} />
          </linearGradient>

          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.goldHighlight} />
            <stop offset="50%" stopColor={colors.goldPrimary} />
            <stop offset="100%" stopColor={colors.goldShadow} />
          </linearGradient>

          {/* Traditional Rajasthani Jaali Latticework Pattern */}
          <pattern id={patternId} width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M16 0 L32 16 L16 32 L0 16 Z"
              fill="none"
              stroke={colors.jaaliStroke}
              strokeWidth="0.7"
              strokeOpacity="0.22"
            />
            <circle
              cx="16"
              cy="16"
              r="4.2"
              fill="none"
              stroke={colors.jaaliStroke}
              strokeWidth="0.65"
              strokeOpacity="0.24"
            />
            <circle cx="16" cy="16" r="1.1" fill={colors.jaaliStroke} fillOpacity="0.28" />
          </pattern>
        </defs>

        <g transform={isLeft ? undefined : 'translate(240 0) scale(-1 1)'}>
          {/* Door Panel Base */}
          <rect x="0" y="0" width="240" height="600" fill={`url(#${gradId})`} />

          {/* Subtle Traditional Jaali Latticework Fill */}
          <rect x="18" y="22" width="212" height="556" fill={`url(#${patternId})`} />

          {/* Outer Double Gold Filigree Door Border */}
          <rect
            x="12"
            y="14"
            width="224"
            height="572"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.2"
            opacity="0.88"
          />
          <rect
            x="20"
            y="22"
            width="208"
            height="556"
            fill="none"
            stroke={colors.goldHighlight}
            strokeWidth="0.9"
            opacity="0.55"
          />

          {/* Ornate Half-Jharokha Scalloped Cusped Arch (meets mirrored twin down center) */}
          <path
            d="M 240,56 C 216,56 202,68 188,82 C 176,74 156,82 146,98 C 130,94 110,108 104,128 C 86,130 70,148 68,172 C 52,180 42,202 42,232 L 42,542 L 230,542"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.4"
            opacity="0.92"
          />
          <path
            d="M 240,68 C 220,68 208,78 194,92 C 182,85 164,92 154,108 C 140,104 122,116 116,136 C 98,138 82,154 80,178 C 66,186 54,206 54,234 L 54,530 L 230,530"
            fill="none"
            stroke={colors.goldHighlight}
            strokeWidth="1"
            opacity="0.55"
          />

          {/* Upper Corner Lotus Filigree Spandrel */}
          <path
            d="M 20,22 C 56,22 76,40 76,76 C 40,76 20,56 20,22 Z"
            fill={colors.goldPrimary}
            fillOpacity="0.12"
            stroke={colors.goldHighlight}
            strokeWidth="1"
            opacity="0.7"
          />
          <circle cx="38" cy="40" r="3" fill={colors.goldHighlight} opacity="0.8" />

          {/* Lower Corner Decorative Panel & Filigree */}
          <rect
            x="54"
            y="418"
            width="166"
            height="100"
            rx="4"
            fill="none"
            stroke={colors.goldPrimary}
            strokeWidth="1.1"
            opacity="0.52"
          />
          <path
            d="M 66,468 L 137,432 L 208,468 L 137,504 Z"
            fill={colors.goldPrimary}
            fillOpacity="0.08"
            stroke={colors.goldHighlight}
            strokeWidth="0.9"
            opacity="0.5"
          />
          <circle cx="137" cy="468" r="4" fill={colors.goldHighlight} opacity="0.7" />

          {/* Vertical Center Gilded Door Meeting Stile & Brass Studs */}
          <line
            x1="238.5"
            y1="0"
            x2="238.5"
            y2="600"
            stroke={`url(#${goldGradId})`}
            strokeWidth="3"
          />
          {[96, 160, 440, 504].map((cy) => (
            <circle key={cy} cx="226" cy={cy} r="3.4" fill={colors.goldHighlight} opacity="0.85" />
          ))}

          {/* Traditional Brass Door Pull Ring Plate near Center */}
          <circle
            cx="210"
            cy="300"
            r="10"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="1.6"
            opacity="0.8"
          />
          <circle cx="210" cy="300" r="3.2" fill={colors.goldHighlight} opacity="0.9" />
        </g>
      </svg>
    );
  };

  const isGlowing = phase === 'glowing';
  const isOpening = phase === 'opening';
  const isTriggered = phase !== 'closed';

  return (
    <div
      className={`${
        isEmbeddedPreview ? 'absolute' : 'fixed'
      } inset-0 z-40 overflow-hidden select-none`}
      aria-label="Royal Palace Doors invitation cover"
    >
      {/* Warm Golden Light Seam Glow along the Center Meeting Edge (compositor-only) */}
      <div
        className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-8 will-change-transform"
        style={{
          transform: isGlowing
            ? 'translate3d(-50%, 0, 0) scaleX(1.35)'
            : isOpening
              ? 'translate3d(-50%, 0, 0) scaleX(2.6)'
              : 'translate3d(-50%, 0, 0) scaleX(0.12)',
          opacity: isGlowing ? 1 : isOpening ? 0 : 0.42,
          background: `radial-gradient(ellipse at center, ${colors.seamGlow} 0%, transparent 72%)`,
          transition: isGlowing
            ? 'opacity 110ms ease-out, transform 110ms ease-out'
            : 'opacity 720ms cubic-bezier(0.22, 1, 0.36, 1), transform 720ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        aria-hidden="true"
      />

      {/* Left Palace Door Leaf */}
      <div
        onClick={handleOpenDoors}
        className="absolute inset-y-0 left-0 w-1/2 cursor-pointer will-change-transform"
        style={{
          transform: isOpening ? 'translate3d(-100%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: 'transform 1300ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {renderDoorLeafSvg('left')}
      </div>

      {/* Right Palace Door Leaf */}
      <div
        onClick={handleOpenDoors}
        className="absolute inset-y-0 right-0 w-1/2 cursor-pointer will-change-transform"
        style={{
          transform: isOpening ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 0, 0)',
          transition: 'transform 1300ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {renderDoorLeafSvg('right')}
      </div>

      {/* Centered Royal Heading, Golden Crest Lock & Open Invitation Prompt */}
      <div
        className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        style={{
          opacity: isTriggered ? 0 : 1,
          transform: isTriggered ? 'scale(0.92)' : 'scale(1)',
          transition: 'opacity 280ms ease-out, transform 280ms ease-out',
        }}
      >
        {/* Top Auspicious Invocation & Host Names Framed Inside the Jharokha Arch */}
        <div className="mb-6 space-y-1.5 max-w-xs">
          {invite.invocation?.trim() && (
            <p
              className="font-serif text-sm sm:text-base font-medium tracking-wide"
              style={{ color: colors.goldHighlight }}
            >
              {invite.invocation.trim()}
            </p>
          )}
          <p
            className="text-[11px] uppercase tracking-[0.22em] font-medium"
            style={{ color: colors.textMuted }}
          >
            {invite.eventLabel || 'You Are Cordially Invited'}
          </p>
          <h1
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-tight"
            style={{ color: colors.textPrimary }}
          >
            {invite.coupleNames}
          </h1>
          {invite.mainDateTime && (
            <p className="text-xs" style={{ color: colors.textMuted }}>
              {formatReadableDate(invite.mainDateTime)}
              {invite.mainCity ? ` · ${invite.mainCity}` : ''}
            </p>
          )}
        </div>

        {/* Interactive Circular Golden Crest Lock */}
        <button
          type="button"
          onClick={handleOpenDoors}
          className="pointer-events-auto group flex flex-col items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D77F] rounded-3xl p-2 cursor-pointer"
        >
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
            {/* Ornate Golden Crest Ring SVG */}
            <svg
              viewBox="0 0 120 120"
              className="absolute inset-0 w-full h-full drop-shadow-2xl"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="55"
                fill={colors.crestBg}
                stroke={colors.goldPrimary}
                strokeWidth="2.4"
              />
              <circle
                cx="60"
                cy="60"
                r="47"
                fill="none"
                stroke={colors.goldHighlight}
                strokeWidth="1.1"
                strokeDasharray="3 3.5"
                opacity="0.85"
              />
              {/* 8 Subtle Cardinal Filigree Points */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <circle
                  key={deg}
                  cx="60"
                  cy="9"
                  r="2.2"
                  fill={colors.goldHighlight}
                  transform={`rotate(${deg} 60 60)`}
                />
              ))}
            </svg>
            <span
              className="relative z-10 font-serif text-3xl sm:text-4xl font-semibold tracking-wider"
              style={{ color: colors.crestText }}
            >
              {monogram}
            </span>
          </div>

          <span
            className="min-h-[44px] px-6 py-2.5 rounded-full text-xs font-semibold tracking-[0.2em] uppercase inline-flex items-center justify-center shadow-xl border transition-opacity group-hover:opacity-95 whitespace-nowrap"
            style={{
              backgroundColor: colors.goldPrimary,
              color: '#19060B',
              borderColor: colors.goldHighlight,
            }}
          >
            Open Invitation
          </span>
        </button>
      </div>
    </div>
  );
};
