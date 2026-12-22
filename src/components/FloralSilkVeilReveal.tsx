import React, { useEffect, useId, useRef, useState } from 'react';
import { InvitationData, ThemeId } from '../types';
import { formatReadableDate, playSilkVeilOpenSound } from '../utils/inviteTools';

interface FloralSilkVeilRevealProps {
  invite: InvitationData;
  monogram: string;
  isEmbeddedPreview?: boolean;
  onOpened: () => void;
}

interface VeilPalette {
  veilFrom: string;
  veilTo: string;
  pleatColor: string;
  botanicalStroke: string;
  blossomFill: string;
  goldAccent: string;
  medallionBg: string;
  medallionText: string;
  textPrimary: string;
  textMuted: string;
  buttonBg: string;
  buttonText: string;
}

const VEIL_PALETTES: Record<ThemeId, VeilPalette> = {
  'pastel-floral': {
    veilFrom: 'rgba(252, 247, 241, 0.96)',
    veilTo: 'rgba(241, 229, 219, 0.93)',
    pleatColor: 'rgba(196, 152, 146, 0.14)',
    botanicalStroke: '#5D7261',
    blossomFill: '#D49A9A',
    goldAccent: '#C39C52',
    medallionBg: '#FFFDF9',
    medallionText: '#4B6350',
    textPrimary: '#2B231E',
    textMuted: '#695B53',
    buttonBg: '#4B6350',
    buttonText: '#FAF6F1',
  },
  'mandapam-ivory': {
    veilFrom: 'rgba(252, 247, 236, 0.96)',
    veilTo: 'rgba(239, 226, 200, 0.93)',
    pleatColor: 'rgba(184, 139, 54, 0.14)',
    botanicalStroke: '#9A6F22',
    blossomFill: '#DF8B46',
    goldAccent: '#B88B36',
    medallionBg: '#FFFDF8',
    medallionText: '#8A611C',
    textPrimary: '#2A1D12',
    textMuted: '#6A5641',
    buttonBg: '#B38632',
    buttonText: '#FFFDF8',
  },
  'gilded-night': {
    veilFrom: 'rgba(12, 20, 46, 0.95)',
    veilTo: 'rgba(7, 11, 25, 0.94)',
    pleatColor: 'rgba(229, 200, 139, 0.1)',
    botanicalStroke: '#E5C88B',
    blossomFill: '#F4DFB0',
    goldAccent: '#E5C88B',
    medallionBg: '#0B1228',
    medallionText: '#F5E1B0',
    textPrimary: '#FAF4E8',
    textMuted: '#BCC5DB',
    buttonBg: '#E5C88B',
    buttonText: '#070B19',
  },
  evermore: {
    veilFrom: 'rgba(84, 18, 28, 0.95)',
    veilTo: 'rgba(42, 8, 13, 0.94)',
    pleatColor: 'rgba(226, 190, 115, 0.1)',
    botanicalStroke: '#E2BE73',
    blossomFill: '#E6A79C',
    goldAccent: '#E2BE73',
    medallionBg: '#3A0B13',
    medallionText: '#F7DFAA',
    textPrimary: '#FBF4E9',
    textMuted: '#DFC7BC',
    buttonBg: '#E2BE73',
    buttonText: '#2A070D',
  },
  'royal-heritage': {
    veilFrom: 'rgba(62, 13, 27, 0.95)',
    veilTo: 'rgba(30, 5, 12, 0.94)',
    pleatColor: 'rgba(212, 175, 55, 0.1)',
    botanicalStroke: '#D4AF37',
    blossomFill: '#E69F4E',
    goldAccent: '#D4AF37',
    medallionBg: '#2B0712',
    medallionText: '#F5D77F',
    textPrimary: '#FBF2E1',
    textMuted: '#DFC8A6',
    buttonBg: '#D4AF37',
    buttonText: '#21060E',
  },
  'midnight-emerald': {
    veilFrom: 'rgba(13, 44, 35, 0.95)',
    veilTo: 'rgba(5, 19, 15, 0.94)',
    pleatColor: 'rgba(223, 196, 140, 0.1)',
    botanicalStroke: '#DFC48C',
    blossomFill: '#D4B680',
    goldAccent: '#DFC48C',
    medallionBg: '#071E18',
    medallionText: '#F5E4B8',
    textPrimary: '#F7F1E2',
    textMuted: '#B4C4BC',
    buttonBg: '#DFC48C',
    buttonText: '#051813',
  },
  'modern-minimalist': {
    veilFrom: 'rgba(248, 245, 238, 0.96)',
    veilTo: 'rgba(234, 228, 217, 0.94)',
    pleatColor: 'rgba(140, 122, 91, 0.1)',
    botanicalStroke: '#7A6849',
    blossomFill: '#B69D75',
    goldAccent: '#8C7A5B',
    medallionBg: '#FFFFFF',
    medallionText: '#1C1B1A',
    textPrimary: '#1C1B1A',
    textMuted: '#5C574F',
    buttonBg: '#1C1B1A',
    buttonText: '#F5F2EB',
  },
  'temple-mandap-3d': {
    veilFrom: 'rgba(107, 20, 26, 0.95)',
    veilTo: 'rgba(42, 6, 9, 0.94)',
    pleatColor: 'rgba(197, 160, 89, 0.12)',
    botanicalStroke: '#C5A059',
    blossomFill: '#F59E0B',
    goldAccent: '#C5A059',
    medallionBg: '#3D0A0E',
    medallionText: '#F2D58B',
    textPrimary: '#FAF3E8',
    textMuted: '#E3CCB0',
    buttonBg: '#C5A059',
    buttonText: '#2A0609',
  },
  'origami-keepsake-3d': {
    veilFrom: 'rgba(247, 239, 229, 0.96)',
    veilTo: 'rgba(232, 217, 198, 0.94)',
    pleatColor: 'rgba(183, 110, 121, 0.12)',
    botanicalStroke: '#B76E79',
    blossomFill: '#D49BA4',
    goldAccent: '#C5A059',
    medallionBg: '#FFFDF9',
    medallionText: '#8C4E58',
    textPrimary: '#3B2322',
    textMuted: '#775B58',
    buttonBg: '#B76E79',
    buttonText: '#FFFDF9',
  },
  'haldi-carnival': {
    veilFrom: 'rgba(255, 248, 225, 0.96)',
    veilTo: 'rgba(253, 230, 138, 0.94)',
    pleatColor: 'rgba(234, 88, 12, 0.12)',
    botanicalStroke: '#EA580C',
    blossomFill: '#DB2777',
    goldAccent: '#EAB308',
    medallionBg: '#FFFDF5',
    medallionText: '#C2185B',
    textPrimary: '#422006',
    textMuted: '#854D0E',
    buttonBg: '#DB2777',
    buttonText: '#FFFDF5',
  },
  'sangeet-vip-pass': {
    veilFrom: 'rgba(18, 18, 22, 0.96)',
    veilTo: 'rgba(7, 7, 10, 0.95)',
    pleatColor: 'rgba(197, 160, 89, 0.1)',
    botanicalStroke: '#C5A059',
    blossomFill: '#E5C88B',
    goldAccent: '#C5A059',
    medallionBg: '#101014',
    medallionText: '#F2D58C',
    textPrimary: '#F8FAFC',
    textMuted: '#A8B1C2',
    buttonBg: '#C5A059',
    buttonText: '#0B0B0E',
  },
  'shubh-griha-pravesh': {
    veilFrom: 'rgba(139, 30, 30, 0.95)',
    veilTo: 'rgba(66, 11, 11, 0.94)',
    pleatColor: 'rgba(245, 196, 81, 0.12)',
    botanicalStroke: '#F5C451',
    blossomFill: '#D97706',
    goldAccent: '#F5C451',
    medallionBg: '#5C1111',
    medallionText: '#FDE49B',
    textPrimary: '#FAF5EC',
    textMuted: '#E7D3B5',
    buttonBg: '#F5C451',
    buttonText: '#3A0A0A',
  },
  'nanhi-kilkari': {
    veilFrom: 'rgba(252, 244, 245, 0.96)',
    veilTo: 'rgba(235, 206, 210, 0.94)',
    pleatColor: 'rgba(212, 140, 148, 0.14)',
    botanicalStroke: '#D48C94',
    blossomFill: '#84A59D',
    goldAccent: '#C97B84',
    medallionBg: '#FFFDFD',
    medallionText: '#9A4D58',
    textPrimary: '#4A2830',
    textMuted: '#7F5F66',
    buttonBg: '#D48C94',
    buttonText: '#FFFDFD',
  },
  'little-star-milestone': {
    veilFrom: 'rgba(235, 244, 251, 0.96)',
    veilTo: 'rgba(205, 225, 242, 0.94)',
    pleatColor: 'rgba(127, 168, 201, 0.14)',
    botanicalStroke: '#7FA8C9',
    blossomFill: '#E6B85C',
    goldAccent: '#E6B85C',
    medallionBg: '#FFFFFF',
    medallionText: '#2B5375',
    textPrimary: '#24415A',
    textMuted: '#5A758D',
    buttonBg: '#2B5375',
    buttonText: '#FFFFFF',
  },
  'velvet-soiree': {
    veilFrom: 'rgba(26, 24, 22, 0.96)',
    veilTo: 'rgba(9, 9, 9, 0.95)',
    pleatColor: 'rgba(226, 194, 120, 0.1)',
    botanicalStroke: '#E2C278',
    blossomFill: '#E2C278',
    goldAccent: '#E2C278',
    medallionBg: '#141414',
    medallionText: '#F7E3AC',
    textPrimary: '#FAF6EE',
    textMuted: '#C5BCB0',
    buttonBg: '#E2C278',
    buttonText: '#141414',
  },
  'mangalya-temple-keepsake': {
    veilFrom: 'rgba(92, 15, 24, 0.96)',
    veilTo: 'rgba(40, 5, 10, 0.95)',
    pleatColor: 'rgba(216, 180, 103, 0.12)',
    botanicalStroke: '#D8B467',
    blossomFill: '#D8B467',
    goldAccent: '#D8B467',
    medallionBg: '#3A0810',
    medallionText: '#F4DDA0',
    textPrimary: '#FBF5E9',
    textMuted: '#E3CFAF',
    buttonBg: '#D8B467',
    buttonText: '#28060B',
  },
  'kanjeevaram-heritage': {
    veilFrom: 'rgba(74, 4, 4, 0.96)',
    veilTo: 'rgba(34, 2, 2, 0.95)',
    pleatColor: 'rgba(212, 175, 55, 0.14)',
    botanicalStroke: '#D4AF37',
    blossomFill: '#F59E0B',
    goldAccent: '#D4AF37',
    medallionBg: '#360303',
    medallionText: '#F3D06B',
    textPrimary: '#FFF8EB',
    textMuted: '#F0D9A8',
    buttonBg: '#D4AF37',
    buttonText: '#2E0202',
  },
  'verdant-heirloom': {
    veilFrom: 'rgba(82, 98, 61, 0.96)',
    veilTo: 'rgba(47, 58, 34, 0.95)',
    pleatColor: 'rgba(197, 160, 89, 0.14)',
    botanicalStroke: '#C5A059',
    blossomFill: '#DFC99B',
    goldAccent: '#C5A059',
    medallionBg: '#3D4B2D',
    medallionText: '#F8F6F0',
    textPrimary: '#F8F6F0',
    textMuted: '#E1E5D5',
    buttonBg: '#C5A059',
    buttonText: '#2F3A22',
  },
  'sindoor-marigold': {
    veilFrom: 'rgba(158, 27, 50, 0.96)',
    veilTo: 'rgba(101, 16, 31, 0.95)',
    pleatColor: 'rgba(197, 155, 67, 0.14)',
    botanicalStroke: '#C59B43',
    blossomFill: '#F2B422',
    goldAccent: '#C59B43',
    medallionBg: '#661020',
    medallionText: '#FAF7F2',
    textPrimary: '#FAF7F2',
    textMuted: '#F1E1CA',
    buttonBg: '#C59B43',
    buttonText: '#2D1418',
  },
};

/**
 * Floral Silk Veil Reveal:
 * Soft translucent botanical organza drapes parting smoothly to left & right with embroidered vine hems.
 */
export const FloralSilkVeilReveal: React.FC<FloralSilkVeilRevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [parting, setParting] = useState(false);
  const timerRef = useRef<number | null>(null);
  const uid = useId().replace(/:/g, '');
  const basePal = VEIL_PALETTES[invite.theme] ?? VEIL_PALETTES['pastel-floral'];
  const pal = invite.customPalette
    ? {
        ...basePal,
        veilFrom: invite.customPalette.coverStart,
        veilTo: invite.customPalette.coverEnd,
        botanicalStroke: invite.customPalette.accent,
        goldAccent: invite.customPalette.accent,
        medallionBg: invite.customPalette.isLightCover ? '#FFFDF9' : invite.customPalette.deepBg,
        medallionText: invite.customPalette.isLightCover
          ? invite.customPalette.creamAccent
          : invite.customPalette.accent,
        textPrimary: invite.customPalette.isLightCover ? '#2B231E' : '#FAF5EC',
        textMuted: invite.customPalette.isLightCover ? '#695B53' : '#DED3C5',
        buttonBg: invite.customPalette.creamAccent,
        buttonText: '#FAF7F2',
      }
    : basePal;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handlePartVeil = () => {
    if (parting) return;

    if (invite.enableSoundChime !== false) {
      playSilkVeilOpenSound();
    }

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([20, 30]);
      } catch {
        // Ignore
      }
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    setParting(true);
    timerRef.current = window.setTimeout(
      () => onOpened(),
      prefersReduced ? 220 : 1250
    );
  };

  const renderDrapeLeaf = (side: 'left' | 'right') => {
    const isLeft = side === 'left';
    const gradId = `silk-${side}-${uid}`;

    return (
      <div
        onClick={handlePartVeil}
        className={`absolute inset-y-0 ${isLeft ? 'left-0' : 'right-0'} w-[52%] cursor-pointer backdrop-blur-[4px] will-change-transform`}
        style={{
          transform: parting
            ? isLeft
              ? 'translate3d(-108%, 0, 0) scaleX(0.92)'
              : 'translate3d(108%, 0, 0) scaleX(0.92)'
            : 'translate3d(0, 0, 0) scaleX(1)',
          opacity: parting ? 0.35 : 1,
          transition:
            'transform 1220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1100ms ease-out',
        }}
      >
        <svg
          viewBox="0 0 240 600"
          preserveAspectRatio="none"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradId}
              x1={isLeft ? '0%' : '100%'}
              y1="0%"
              x2={isLeft ? '100%' : '0%'}
              y2="0%"
            >
              <stop offset="0%" stopColor={pal.veilFrom} />
              <stop offset="68%" stopColor={pal.veilTo} />
              <stop offset="100%" stopColor={pal.veilFrom} />
            </linearGradient>
          </defs>

          <g transform={isLeft ? undefined : 'translate(240 0) scale(-1 1)'}>
            {/* Soft Translucent Silk Base */}
            <rect x="0" y="0" width="240" height="600" fill={`url(#${gradId})`} />

            {/* Subtle Vertical Silk Drape Pleats */}
            {[36, 86, 138, 188].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y="0"
                width={idx % 2 === 0 ? 18 : 12}
                height="600"
                fill={pal.pleatColor}
              />
            ))}

            {/* Delicate Botanical Vine & Blossom Embroidery Along Inner Silk Hem */}
            <path
              d="M222,0 C206,68 232,126 214,196 C198,262 228,334 212,402 C198,468 228,534 216,600"
              fill="none"
              stroke={pal.botanicalStroke}
              strokeOpacity="0.45"
              strokeWidth="1.3"
            />
            {[74, 158, 250, 344, 438, 524].map((cy, idx) => (
              <g key={cy}>
                <ellipse
                  cx={idx % 2 === 0 ? 204 : 210}
                  cy={cy}
                  rx="11"
                  ry="4.5"
                  transform={`rotate(${idx % 2 === 0 ? -30 : 28} ${idx % 2 === 0 ? 204 : 210} ${cy})`}
                  fill={pal.botanicalStroke}
                  fillOpacity="0.28"
                />
                <circle
                  cx={idx % 2 === 0 ? 221 : 217}
                  cy={cy + 14}
                  r="4.2"
                  fill={pal.blossomFill}
                  fillOpacity="0.65"
                />
                <circle
                  cx={idx % 2 === 0 ? 221 : 217}
                  cy={cy + 14}
                  r="1.4"
                  fill={pal.goldAccent}
                />
              </g>
            ))}

            {/* Gilded Silk Edge Piping */}
            <line
              x1="238"
              y1="0"
              x2="238"
              y2="600"
              stroke={pal.goldAccent}
              strokeOpacity="0.6"
              strokeWidth="2"
            />
          </g>
        </svg>
      </div>
    );
  };

  return (
    <div
      className={`${
        isEmbeddedPreview ? 'absolute' : 'fixed'
      } inset-0 z-40 overflow-hidden select-none`}
      aria-label="Floral Silk Veil invitation cover"
    >
      {renderDrapeLeaf('left')}
      {renderDrapeLeaf('right')}

      {/* Center Botanical Medallion & Prompt */}
      <div
        className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        style={{
          opacity: parting ? 0 : 1,
          transform: parting ? 'scale(0.92)' : 'scale(1)',
          transition: 'opacity 320ms ease-out, transform 320ms ease-out',
        }}
      >
        <div className="mb-6 space-y-1.5 max-w-xs">
          {invite.invocation?.trim() && (
            <p className="font-serif text-sm sm:text-base font-medium" style={{ color: pal.goldAccent }}>
              {invite.invocation.trim()}
            </p>
          )}
          <p
            className="text-[11px] uppercase tracking-[0.22em] font-medium"
            style={{ color: pal.textMuted }}
          >
            {invite.eventLabel || 'You Are Cordially Invited'}
          </p>
          <h1
            className="font-serif text-3xl sm:text-4xl font-semibold leading-tight"
            style={{ color: pal.textPrimary }}
          >
            {invite.coupleNames}
          </h1>
          {invite.mainDateTime && (
            <p className="text-xs" style={{ color: pal.textMuted }}>
              {formatReadableDate(invite.mainDateTime)}
              {invite.mainCity ? ` · ${invite.mainCity}` : ''}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handlePartVeil}
          className="pointer-events-auto group flex flex-col items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-3xl p-2 cursor-pointer"
        >
          <div
            className="w-24 h-24 rounded-full border-2 flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
            style={{
              backgroundColor: pal.medallionBg,
              borderColor: pal.goldAccent,
            }}
          >
            <div
              className="w-20 h-20 rounded-full border border-dashed flex items-center justify-center"
              style={{ borderColor: pal.goldAccent }}
            >
              <span
                className="font-serif text-3xl font-semibold tracking-wider"
                style={{ color: pal.medallionText }}
              >
                {monogram}
              </span>
            </div>
          </div>

          <span
            className="min-h-[44px] px-6 py-2.5 rounded-full text-xs font-semibold tracking-[0.18em] uppercase inline-flex items-center justify-center shadow-lg whitespace-nowrap"
            style={{
              backgroundColor: pal.buttonBg,
              color: pal.buttonText,
            }}
          >
            Part the Silk Veil
          </span>
        </button>
      </div>
    </div>
  );
};
