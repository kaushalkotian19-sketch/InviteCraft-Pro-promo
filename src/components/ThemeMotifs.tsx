import React from 'react';
import { ThemeId } from '../types';
import { GildedNightCanvas } from './GildedNightCanvas';

export interface ThemePalette {
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  accentText: string;
  accentBg: string;
  accentButtonText: string;
  subtleSurface: string;
  dividerColor: string;
  envelopeBg: string;
  envelopeFlap: string;
  sealBg: string;
  sealText: string;
  isDark: boolean;
}

export const THEME_PALETTES: Record<ThemeId, ThemePalette> = {
  'gilded-night': {
    pageBg: 'bg-gradient-to-b from-[#070B19] via-[#0A1024] to-[#050814]',
    cardBg: 'bg-[#0E1630]/74 backdrop-blur-md',
    cardBorder: 'border-[#E5C88B]/28',
    textPrimary: 'text-[#FAF4E8]',
    textSecondary: 'text-[#BCC5DB]',
    accentText: 'text-[#E8CC8E]',
    accentBg: 'bg-[#E5C88B]',
    accentButtonText: 'text-[#070B19]',
    subtleSurface: 'bg-[#090F22]/82',
    dividerColor: 'rgba(229, 200, 139, 0.3)',
    envelopeBg: 'linear-gradient(160deg, #0D152E 0%, #060916 100%)',
    envelopeFlap: '#111B38',
    sealBg: '#E5C88B',
    sealText: '#070B19',
    isDark: true,
  },
  evermore: {
    pageBg: 'bg-gradient-to-b from-[#4A0E17] via-[#340A11] to-[#1D0509]',
    cardBg: 'bg-[#56131E]/72 backdrop-blur-md',
    cardBorder: 'border-[#E2BE73]/30',
    textPrimary: 'text-[#FBF4E9]',
    textSecondary: 'text-[#DFC8BC]',
    accentText: 'text-[#E8C882]',
    accentBg: 'bg-[#E2BE73]',
    accentButtonText: 'text-[#2C080E]',
    subtleSurface: 'bg-[#3A0B13]/78',
    dividerColor: 'rgba(226, 190, 115, 0.34)',
    envelopeBg: 'linear-gradient(160deg, #58121D 0%, #2C070D 100%)',
    envelopeFlap: '#450D16',
    sealBg: '#E2BE73',
    sealText: '#2A070D',
    isDark: true,
  },
  'royal-heritage': {
    pageBg: 'bg-gradient-to-b from-[#2E0913] via-[#21060E] to-[#160409]',
    cardBg: 'bg-[#3A0E1B]/70 backdrop-blur-md',
    cardBorder: 'border-[#D4AF37]/30',
    textPrimary: 'text-[#FBF2E1]',
    textSecondary: 'text-[#DFC8A6]',
    accentText: 'text-[#E3BF58]',
    accentBg: 'bg-[#D4AF37]',
    accentButtonText: 'text-[#21060E]',
    subtleSurface: 'bg-[#260710]/70',
    dividerColor: 'rgba(212, 175, 55, 0.35)',
    envelopeBg: 'linear-gradient(160deg, #3D0E1B 0%, #1F050C 100%)',
    envelopeFlap: '#2D0914',
    sealBg: '#D4AF37',
    sealText: '#23060E',
    isDark: true,
  },
  'mandapam-ivory': {
    pageBg: 'bg-gradient-to-b from-[#FAF4E8] via-[#F4EBD9] to-[#EDE0C9]',
    cardBg: 'bg-[#FFFDF8]/88 backdrop-blur-md',
    cardBorder: 'border-[#B88B36]/30',
    textPrimary: 'text-[#2A1D12]',
    textSecondary: 'text-[#6A5641]',
    accentText: 'text-[#9A6F22]',
    accentBg: 'bg-[#B38632]',
    accentButtonText: 'text-[#FFFDF8]',
    subtleSurface: 'bg-[#F5EBD7]/82',
    dividerColor: 'rgba(184, 139, 54, 0.32)',
    envelopeBg: 'linear-gradient(160deg, #FBF6EA 0%, #E9DBC2 100%)',
    envelopeFlap: '#F0E4CE',
    sealBg: '#B88B36',
    sealText: '#FFFDF8',
    isDark: false,
  },
  'pastel-floral': {
    pageBg: 'bg-gradient-to-b from-[#FBF7F2] via-[#F7EFE7] to-[#F3E9DF]',
    cardBg: 'bg-white/80 backdrop-blur-md',
    cardBorder: 'border-[#5D7261]/22',
    textPrimary: 'text-[#2B231E]',
    textSecondary: 'text-[#695B53]',
    accentText: 'text-[#4B6350]',
    accentBg: 'bg-[#4B6350]',
    accentButtonText: 'text-[#FAF6F1]',
    subtleSurface: 'bg-[#F5ECE4]/80',
    dividerColor: 'rgba(93, 114, 97, 0.28)',
    envelopeBg: 'linear-gradient(160deg, #FAF4EE 0%, #EFE2D8 100%)',
    envelopeFlap: '#E8D7CC',
    sealBg: '#B87878',
    sealText: '#FFFDFB',
    isDark: false,
  },
  'midnight-emerald': {
    pageBg: 'bg-gradient-to-b from-[#07201A] via-[#061813] to-[#030F0C]',
    cardBg: 'bg-[#0C2A22]/75 backdrop-blur-md',
    cardBorder: 'border-[#DFC48C]/26',
    textPrimary: 'text-[#F7F1E2]',
    textSecondary: 'text-[#B4C4BC]',
    accentText: 'text-[#E3C88E]',
    accentBg: 'bg-[#DFC48C]',
    accentButtonText: 'text-[#051813]',
    subtleSurface: 'bg-[#071C16]/80',
    dividerColor: 'rgba(223, 196, 140, 0.32)',
    envelopeBg: 'linear-gradient(160deg, #0D2E25 0%, #051611 100%)',
    envelopeFlap: '#08211A',
    sealBg: '#DFC48C',
    sealText: '#051813',
    isDark: true,
  },
  'modern-minimalist': {
    pageBg: 'bg-[#F5F2EB]',
    cardBg: 'bg-[#FCFBF8]',
    cardBorder: 'border-[#1C1B1A]/14',
    textPrimary: 'text-[#1C1B1A]',
    textSecondary: 'text-[#5C574F]',
    accentText: 'text-[#7A6849]',
    accentBg: 'bg-[#1C1B1A]',
    accentButtonText: 'text-[#F5F2EB]',
    subtleSurface: 'bg-[#EEE9DF]',
    dividerColor: 'rgba(28, 27, 26, 0.16)',
    envelopeBg: 'linear-gradient(160deg, #F8F5EF 0%, #E7E1D5 100%)',
    envelopeFlap: '#E1DACE',
    sealBg: '#1C1B1A',
    sealText: '#F5F2EB',
    isDark: false,
  },
  'temple-mandap-3d': {
    pageBg: 'bg-gradient-to-b from-[#550F14] via-[#3A090D] to-[#200407]',
    cardBg: 'bg-[#631319]/75 backdrop-blur-md',
    cardBorder: 'border-[#C5A059]/34',
    textPrimary: 'text-[#FAF3E8]',
    textSecondary: 'text-[#E3CCB0]',
    accentText: 'text-[#E4C278]',
    accentBg: 'bg-[#C5A059]',
    accentButtonText: 'text-[#280609]',
    subtleSurface: 'bg-[#3D0A0E]/80',
    dividerColor: 'rgba(197, 160, 89, 0.36)',
    envelopeBg: 'linear-gradient(160deg, #6B141A 0%, #2D0609 100%)',
    envelopeFlap: '#4D0E13',
    sealBg: '#C5A059',
    sealText: '#2A070A',
    isDark: true,
  },
  'origami-keepsake-3d': {
    pageBg: 'bg-gradient-to-b from-[#F7F0E6] via-[#F2E7D8] to-[#EAE0D0]',
    cardBg: 'bg-[#FFFDF9]/88 backdrop-blur-md',
    cardBorder: 'border-[#B76E79]/28',
    textPrimary: 'text-[#3B2322]',
    textSecondary: 'text-[#775B58]',
    accentText: 'text-[#9F5560]',
    accentBg: 'bg-[#B76E79]',
    accentButtonText: 'text-[#FFFDF9]',
    subtleSurface: 'bg-[#F5EADC]/85',
    dividerColor: 'rgba(183, 110, 121, 0.3)',
    envelopeBg: 'linear-gradient(160deg, #F6EEE3 0%, #E4D4BE 100%)',
    envelopeFlap: '#EDE0CE',
    sealBg: '#B76E79',
    sealText: '#FFFDF9',
    isDark: false,
  },
  'haldi-carnival': {
    pageBg: 'bg-gradient-to-b from-[#FFF9E6] via-[#FEF1C4] to-[#FCE59E]',
    cardBg: 'bg-[#FFFDF5]/88 backdrop-blur-md',
    cardBorder: 'border-[#EA580C]/28',
    textPrimary: 'text-[#422006]',
    textSecondary: 'text-[#854D0E]',
    accentText: 'text-[#C2185B]',
    accentBg: 'bg-[#DB2777]',
    accentButtonText: 'text-[#FFFDF7]',
    subtleSurface: 'bg-[#FEF3C7]/85',
    dividerColor: 'rgba(234, 88, 12, 0.32)',
    envelopeBg: 'linear-gradient(160deg, #F5B810 0%, #C47E04 100%)',
    envelopeFlap: '#EAB308',
    sealBg: '#DB2777',
    sealText: '#FFFDF7',
    isDark: false,
  },
  'sangeet-vip-pass': {
    pageBg: 'bg-gradient-to-b from-[#111114] via-[#0B0B0E] to-[#060608]',
    cardBg: 'bg-[#17171C]/82 backdrop-blur-md',
    cardBorder: 'border-[#C5A059]/30',
    textPrimary: 'text-[#F8FAFC]',
    textSecondary: 'text-[#A8B1C2]',
    accentText: 'text-[#E3C27A]',
    accentBg: 'bg-[#C5A059]',
    accentButtonText: 'text-[#0B0B0E]',
    subtleSurface: 'bg-[#121216]/86',
    dividerColor: 'rgba(197, 160, 89, 0.32)',
    envelopeBg: 'linear-gradient(160deg, #1E1E24 0%, #09090C 100%)',
    envelopeFlap: '#15151A',
    sealBg: '#C5A059',
    sealText: '#0B0B0E',
    isDark: true,
  },
  'shubh-griha-pravesh': {
    pageBg: 'bg-gradient-to-b from-[#6B1515] via-[#4A0D0D] to-[#2B0606]',
    cardBg: 'bg-[#7A1B1B]/75 backdrop-blur-md',
    cardBorder: 'border-[#F5C451]/34',
    textPrimary: 'text-[#FAF5EC]',
    textSecondary: 'text-[#E7D3B5]',
    accentText: 'text-[#F5C451]',
    accentBg: 'bg-[#D97706]',
    accentButtonText: 'text-[#FFFDF8]',
    subtleSurface: 'bg-[#541010]/82',
    dividerColor: 'rgba(245, 196, 81, 0.34)',
    envelopeBg: 'linear-gradient(160deg, #8B1E1E 0%, #4A0E0E 100%)',
    envelopeFlap: '#6E1616',
    sealBg: '#F5C451',
    sealText: '#3A0A0A',
    isDark: true,
  },
  'nanhi-kilkari': {
    pageBg: 'bg-gradient-to-b from-[#FCF5F6] via-[#F7EAEC] to-[#F2E2E5]',
    cardBg: 'bg-white/86 backdrop-blur-md',
    cardBorder: 'border-[#D48C94]/30',
    textPrimary: 'text-[#4A2830]',
    textSecondary: 'text-[#7F5F66]',
    accentText: 'text-[#B56570]',
    accentBg: 'bg-[#D48C94]',
    accentButtonText: 'text-[#FFFDFD]',
    subtleSurface: 'bg-[#F8ECEE]/85',
    dividerColor: 'rgba(212, 140, 148, 0.3)',
    envelopeBg: 'linear-gradient(160deg, #F9ECEE 0%, #EBCED2 100%)',
    envelopeFlap: '#F2DCE0',
    sealBg: '#D48C94',
    sealText: '#FFFDFD',
    isDark: false,
  },
  'little-star-milestone': {
    pageBg: 'bg-gradient-to-b from-[#F0F7FC] via-[#E5F1FA] to-[#DCEBF7]',
    cardBg: 'bg-white/88 backdrop-blur-md',
    cardBorder: 'border-[#7FA8C9]/32',
    textPrimary: 'text-[#24415A]',
    textSecondary: 'text-[#5A758D]',
    accentText: 'text-[#C8942E]',
    accentBg: 'bg-[#7FA8C9]',
    accentButtonText: 'text-[#FFFFFF]',
    subtleSurface: 'bg-[#E9F3FA]/88',
    dividerColor: 'rgba(127, 168, 201, 0.32)',
    envelopeBg: 'linear-gradient(160deg, #EBF4FB 0%, #D1E4F3 100%)',
    envelopeFlap: '#DFEDF8',
    sealBg: '#E6B85C',
    sealText: '#24415A',
    isDark: false,
  },
  'velvet-soiree': {
    pageBg: 'bg-gradient-to-b from-[#141414] via-[#0D0C0B] to-[#060606]',
    cardBg: 'bg-[#1B1A18]/84 backdrop-blur-md',
    cardBorder: 'border-[#E2C278]/32',
    textPrimary: 'text-[#FAF6EE]',
    textSecondary: 'text-[#C5BCB0]',
    accentText: 'text-[#E2C278]',
    accentBg: 'bg-[#E2C278]',
    accentButtonText: 'text-[#141414]',
    subtleSurface: 'bg-[#121110]/88',
    dividerColor: 'rgba(226, 194, 120, 0.32)',
    envelopeBg: 'linear-gradient(160deg, #1E1D1B 0%, #090909 100%)',
    envelopeFlap: '#161513',
    sealBg: '#E2C278',
    sealText: '#141414',
    isDark: true,
  },
  'mangalya-temple-keepsake': {
    pageBg: 'bg-gradient-to-b from-[#4B0B14] via-[#32060D] to-[#1A0307]',
    cardBg: 'bg-[#5A101B]/76 backdrop-blur-md',
    cardBorder: 'border-[#DFBE76]/36',
    textPrimary: 'text-[#FBF5E9]',
    textSecondary: 'text-[#E3CFAF]',
    accentText: 'text-[#E8CA82]',
    accentBg: 'bg-[#D8B467]',
    accentButtonText: 'text-[#28060B]',
    subtleSurface: 'bg-[#3A0810]/82',
    dividerColor: 'rgba(216, 180, 103, 0.36)',
    envelopeBg: 'linear-gradient(160deg, #5C0F18 0%, #2B060B 100%)',
    envelopeFlap: '#470B13',
    sealBg: '#D8B467',
    sealText: '#2A060B',
    isDark: true,
  },
  'kanjeevaram-heritage': {
    pageBg: 'bg-gradient-to-b from-[#4A0404] via-[#350303] to-[#210202]',
    cardBg: 'bg-[#570808]/78 backdrop-blur-md',
    cardBorder: 'border-[#D4AF37]/40',
    textPrimary: 'text-[#FFF8EB]',
    textSecondary: 'text-[#F0D9A8]',
    accentText: 'text-[#F3D06B]',
    accentBg: 'bg-[#D4AF37]',
    accentButtonText: 'text-[#2E0202]',
    subtleSurface: 'bg-[#360303]/84',
    dividerColor: 'rgba(212, 175, 55, 0.42)',
    envelopeBg: 'linear-gradient(160deg, #4A0404 0%, #260202 100%)',
    envelopeFlap: '#3D0303',
    sealBg: '#D4AF37',
    sealText: '#2E0202',
    isDark: true,
  },
  'verdant-heirloom': {
    pageBg: 'bg-gradient-to-b from-[#5B6B44] via-[#52623D] to-[#3A462B]',
    cardBg: 'bg-[#F8F6F0]/95 backdrop-blur-md',
    cardBorder: 'border-[#C5A059]/45',
    textPrimary: 'text-[#2F3A22]',
    textSecondary: 'text-[#5C6949]',
    accentText: 'text-[#C5A059]',
    accentBg: 'bg-[#52623D]',
    accentButtonText: 'text-[#F8F6F0]',
    subtleSurface: 'bg-[#F3F0E6]',
    dividerColor: 'rgba(197, 160, 89, 0.45)',
    envelopeBg: 'linear-gradient(160deg, #5B6B44 0%, #3A462B 100%)',
    envelopeFlap: '#63754B',
    sealBg: '#C5A059',
    sealText: '#2F3A22',
    isDark: false,
  },
  'sindoor-marigold': {
    pageBg: 'bg-gradient-to-b from-[#FAF7F2] via-[#F4EBDD] to-[#EDE1CF]',
    cardBg: 'bg-[#FFFDF9]/95 backdrop-blur-md',
    cardBorder: 'border-[#C59B43]/45',
    textPrimary: 'text-[#2D2522]',
    textSecondary: 'text-[#6E5E52]',
    accentText: 'text-[#9E1B32]',
    accentBg: 'bg-[#9E1B32]',
    accentButtonText: 'text-[#FAF7F2]',
    subtleSurface: 'bg-[#F6EFE4]',
    dividerColor: 'rgba(197, 155, 67, 0.45)',
    envelopeBg: 'linear-gradient(160deg, #9E1B32 0%, #6D0E1F 100%)',
    envelopeFlap: '#B01028',
    sealBg: '#9E1B32',
    sealText: '#FAF7F2',
    isDark: false,
  },
};

export const ThemeCrestOrnament: React.FC<{ theme: ThemeId; className?: string }> = ({
  theme,
  className = '',
}) => {
  if (theme === 'gilded-night') {
    return (
      <svg
        viewBox="0 0 220 48"
        fill="none"
        className={`w-44 h-10 mx-auto ${className}`}
        aria-hidden="true"
      >
        <path d="M12 24H82M138 24H208" stroke="#E5C88B" strokeOpacity="0.55" strokeWidth="1" />
        {/* Celestial Starburst & Lantern Medallion */}
        <path
          d="M110 4L113.5 18.5L128 24L113.5 29.5L110 44L106.5 29.5L92 24L106.5 18.5L110 4Z"
          stroke="#E5C88B"
          strokeWidth="1.15"
          fill="#E5C88B"
          fillOpacity="0.16"
        />
        <circle cx="110" cy="24" r="3.2" fill="#F5DFAA" />
        <circle cx="76" cy="24" r="1.8" fill="#E5C88B" fillOpacity="0.7" />
        <circle cx="144" cy="24" r="1.8" fill="#E5C88B" fillOpacity="0.7" />
      </svg>
    );
  }

  if (theme === 'evermore') {
    return (
      <svg
        viewBox="0 0 220 48"
        fill="none"
        className={`w-44 h-10 mx-auto ${className}`}
        aria-hidden="true"
      >
        <path d="M16 24H80M140 24H204" stroke="#E2BE73" strokeOpacity="0.58" strokeWidth="1" />
        <circle cx="110" cy="24" r="16" stroke="#E2BE73" strokeWidth="1.1" fill="#E2BE73" fillOpacity="0.08" />
        <circle cx="110" cy="24" r="11" stroke="#F4DC9F" strokeWidth="0.8" strokeDasharray="2.5 2.5" />
        <path
          d="M110 15L115 24L110 33L105 24L110 15Z"
          fill="#E2BE73"
          fillOpacity="0.85"
        />
      </svg>
    );
  }

  if (theme === 'mandapam-ivory') {
    return (
      <svg
        viewBox="0 0 240 54"
        fill="none"
        className={`w-52 h-11 mx-auto ${className}`}
        aria-hidden="true"
      >
        {/* Festive Temple Toran & Marigold-Jasmine Garland */}
        <path
          d="M14 14C46 34 80 34 120 14C160 34 194 34 226 14"
          stroke="#B88B36"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M26 18C52 38 82 38 120 20C158 38 188 38 214 18"
          stroke="#5C7A4D"
          strokeOpacity="0.55"
          strokeWidth="0.95"
          strokeDasharray="3 3"
        />
        {[48, 76, 120, 164, 192].map((cx, i) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy={i === 2 ? 22 : i === 1 || i === 3 ? 31 : 27}
              r={i === 2 ? 5.5 : 4}
              fill={i % 2 === 0 ? '#D97B38' : '#E5AE3A'}
              fillOpacity="0.82"
            />
            <circle
              cx={cx}
              cy={i === 2 ? 22 : i === 1 || i === 3 ? 31 : 27}
              r="1.6"
              fill="#FFF9EC"
            />
          </g>
        ))}
        <circle cx="120" cy="39" r="3.5" fill="#B88B36" />
        <line x1="120" y1="27" x2="120" y2="36" stroke="#B88B36" strokeWidth="1" />
      </svg>
    );
  }

  if (theme === 'royal-heritage') {
    return (
      <svg
        viewBox="0 0 220 48"
        fill="none"
        className={`w-44 h-10 mx-auto ${className}`}
        aria-hidden="true"
      >
        <path
          d="M12 24H82M138 24H208"
          stroke="#D4AF37"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        <path
          d="M110 4C116 14 126 18 134 24C126 30 116 34 110 44C104 34 94 30 86 24C94 18 104 14 110 4Z"
          stroke="#D4AF37"
          strokeWidth="1.2"
          fill="#D4AF37"
          fillOpacity="0.14"
        />
        <circle cx="110" cy="24" r="4" fill="#D4AF37" />
        <path
          d="M96 14C102 10 118 10 124 14M96 34C102 38 118 38 124 34"
          stroke="#D4AF37"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
      </svg>
    );
  }

  if (theme === 'pastel-floral') {
    return (
      <svg
        viewBox="0 0 220 48"
        fill="none"
        className={`w-44 h-10 mx-auto ${className}`}
        aria-hidden="true"
      >
        <path
          d="M28 28C56 26 78 20 110 24C142 28 164 22 192 20"
          stroke="#5D7261"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="74" cy="18" rx="9" ry="4" transform="rotate(-24 74 18)" fill="#5D7261" fillOpacity="0.35" />
        <ellipse cx="90" cy="29" rx="8" ry="3.5" transform="rotate(20 90 29)" fill="#5D7261" fillOpacity="0.28" />
        <ellipse cx="146" cy="19" rx="9" ry="4" transform="rotate(22 146 19)" fill="#5D7261" fillOpacity="0.35" />
        <ellipse cx="130" cy="30" rx="8" ry="3.5" transform="rotate(-18 130 30)" fill="#5D7261" fillOpacity="0.28" />
        <circle cx="110" cy="22" r="6" fill="#C98E8E" fillOpacity="0.65" />
        <circle cx="103" cy="25" r="3.5" fill="#D9A7A7" fillOpacity="0.6" />
        <circle cx="117" cy="25" r="3.5" fill="#D9A7A7" fillOpacity="0.6" />
      </svg>
    );
  }

  if (theme === 'midnight-emerald') {
    return (
      <svg
        viewBox="0 0 220 48"
        fill="none"
        className={`w-44 h-10 mx-auto ${className}`}
        aria-hidden="true"
      >
        <path d="M16 24H86M134 24H204" stroke="#DFC48C" strokeOpacity="0.5" strokeWidth="1" />
        <polygon
          points="110,6 128,24 110,42 92,24"
          stroke="#DFC48C"
          strokeWidth="1.1"
          fill="#DFC48C"
          fillOpacity="0.1"
        />
        <polygon
          points="110,14 120,24 110,34 100,24"
          stroke="#DFC48C"
          strokeWidth="1"
          fill="none"
        />
        <circle cx="110" cy="24" r="2.5" fill="#DFC48C" />
      </svg>
    );
  }

  if (theme === 'temple-mandap-3d') {
    return (
      <svg viewBox="0 0 220 48" fill="none" className={`w-44 h-10 mx-auto ${className}`} aria-hidden="true">
        <path d="M16 26H78M142 26H204" stroke="#C5A059" strokeOpacity="0.6" strokeWidth="1" />
        <path d="M84 34V22C84 13 96 7 110 4C124 7 136 13 136 22V34" stroke="#C5A059" strokeWidth="1.2" fill="#C5A059" fillOpacity="0.1" />
        <circle cx="110" cy="22" r="4.5" fill="#E8A938" />
        <circle cx="110" cy="22" r="1.8" fill="#FFF7E2" />
      </svg>
    );
  }

  if (theme === 'origami-keepsake-3d') {
    return (
      <svg viewBox="0 0 220 42" fill="none" className={`w-44 h-9 mx-auto ${className}`} aria-hidden="true">
        <path d="M18 21H86M134 21H202" stroke="#B76E79" strokeOpacity="0.45" strokeWidth="1" />
        <polygon points="110,4 128,21 110,38 92,21" stroke="#B76E79" strokeWidth="1.1" fill="#B76E79" fillOpacity="0.1" />
        <path d="M110 4V38M92 21H128" stroke="#C5A059" strokeOpacity="0.55" strokeWidth="0.8" />
      </svg>
    );
  }

  if (theme === 'haldi-carnival') {
    return (
      <svg viewBox="0 0 240 48" fill="none" className={`w-48 h-10 mx-auto ${className}`} aria-hidden="true">
        <path d="M16 24H82M158 24H224" stroke="#EA580C" strokeOpacity="0.45" strokeWidth="1.1" />
        {[94, 120, 146].map((cx, i) => (
          <g key={cx}>
            <circle cx={cx} cy="24" r={i === 1 ? 10 : 7} fill={i === 1 ? '#EA580C' : '#EAB308'} fillOpacity="0.85" />
            <circle cx={cx} cy="24" r={i === 1 ? 4.5 : 3} fill={i === 1 ? '#FDE047' : '#DB2777'} />
          </g>
        ))}
      </svg>
    );
  }

  if (theme === 'sangeet-vip-pass') {
    return (
      <svg viewBox="0 0 220 38" fill="none" className={`w-44 h-8 mx-auto ${className}`} aria-hidden="true">
        <path d="M18 19H84M136 19H202" stroke="#C5A059" strokeOpacity="0.5" strokeWidth="1" />
        <circle cx="110" cy="19" r="12" stroke="#C5A059" strokeWidth="1.2" fill="#C5A059" fillOpacity="0.1" />
        <circle cx="110" cy="19" r="6" stroke="#C5A059" strokeOpacity="0.55" strokeWidth="0.8" />
        <circle cx="110" cy="19" r="2.2" fill="#E5C88B" />
      </svg>
    );
  }

  if (theme === 'shubh-griha-pravesh') {
    return (
      <svg viewBox="0 0 220 52" fill="none" className={`w-44 h-11 mx-auto ${className}`} aria-hidden="true">
        <path d="M14 28H82M138 28H206" stroke="#F5C451" strokeOpacity="0.6" strokeWidth="1" />
        {/* Sacred Brass Kalash with Coconut & Mango Leaves */}
        <path d="M98 18 C92 12 96 7 104 12 M122 18 C128 12 124 7 116 12" stroke="#4ADE80" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="110" cy="14" r="5" fill="#D97706" stroke="#F5C451" strokeWidth="1" />
        <path d="M101 21 H119 L123 33 C123 40 117 44 110 44 C103 44 97 40 97 33 Z" fill="#F5C451" fillOpacity="0.2" stroke="#F5C451" strokeWidth="1.25" />
        <circle cx="110" cy="32" r="2.2" fill="#F5C451" />
      </svg>
    );
  }

  if (theme === 'nanhi-kilkari') {
    return (
      <svg viewBox="0 0 220 48" fill="none" className={`w-44 h-10 mx-auto ${className}`} aria-hidden="true">
        <path d="M16 26H82M138 26H204" stroke="#D48C94" strokeOpacity="0.55" strokeWidth="1" />
        {/* Blooming Lotus Crest */}
        <path d="M110 9 C116 18 117 27 110 35 C103 27 104 18 110 9 Z" fill="#D48C94" fillOpacity="0.72" />
        <path d="M96 18 C104 19 108 26 108 35 C99 33 94 27 96 18 Z" fill="#E8B4BA" fillOpacity="0.78" />
        <path d="M124 18 C116 19 112 26 112 35 C121 33 126 27 124 18 Z" fill="#E8B4BA" fillOpacity="0.78" />
        <circle cx="110" cy="30" r="2.2" fill="#FAF3E0" />
      </svg>
    );
  }

  if (theme === 'little-star-milestone') {
    return (
      <svg viewBox="0 0 220 44" fill="none" className={`w-44 h-9 mx-auto ${className}`} aria-hidden="true">
        <path d="M18 22H80M140 22H202" stroke="#E6B85C" strokeOpacity="0.6" strokeWidth="1" />
        <path d="M110 6 L113.5 16.5 L124 20 L113.5 23.5 L110 34 L106.5 23.5 L96 20 L106.5 16.5 Z" fill="#E6B85C" />
        <circle cx="88" cy="22" r="2.4" fill="#7FA8C9" />
        <circle cx="132" cy="22" r="2.4" fill="#7FA8C9" />
      </svg>
    );
  }

  if (theme === 'velvet-soiree') {
    return (
      <svg viewBox="0 0 220 42" fill="none" className={`w-44 h-9 mx-auto ${className}`} aria-hidden="true">
        <path d="M16 21H84M136 21H204" stroke="#E2C278" strokeOpacity="0.55" strokeWidth="1" />
        <polygon points="110,5 126,21 110,37 94,21" stroke="#E2C278" strokeWidth="1.2" fill="#E2C278" fillOpacity="0.12" />
        <circle cx="110" cy="21" r="3" fill="#F5DFAA" />
      </svg>
    );
  }

  if (theme === 'mangalya-temple-keepsake' || theme === 'kanjeevaram-heritage') {
    return (
      <svg viewBox="0 0 240 52" fill="none" className={`w-48 h-11 mx-auto ${className}`} aria-hidden="true">
        <path d="M12 30H82M158 30H228" stroke="#E8CA82" strokeOpacity="0.6" strokeWidth="1" />
        {/* South Indian Dravidian Temple Arch & Kalasha Finial */}
        <path
          d="M90 42 V28 C90 21 97 18 102 14 C105 11 107 7 110 4 C113 7 115 11 118 14 C123 18 130 21 130 28 V42"
          stroke="#E8CA82"
          strokeWidth="1.35"
          fill="#E8CA82"
          fillOpacity="0.1"
        />
        <path
          d="M97 42 V30 C97 25 103 22 110 15 C117 22 123 25 123 30 V42"
          stroke="#F4DDA0"
          strokeOpacity="0.7"
          strokeWidth="0.9"
        />
        <circle cx="110" cy="28" r="2.6" fill="#E8CA82" />
        <circle cx="80" cy="30" r="2" fill="#E8CA82" fillOpacity="0.8" />
        <circle cx="160" cy="30" r="2" fill="#E8CA82" fillOpacity="0.8" />
      </svg>
    );
  }

  // Modern Minimalist
  return (
    <svg
      viewBox="0 0 220 28"
      fill="none"
      className={`w-40 h-6 mx-auto ${className}`}
      aria-hidden="true"
    >
      <line x1="16" y1="14" x2="96" y2="14" stroke="#1C1B1A" strokeOpacity="0.25" strokeWidth="1" />
      <rect
        x="106"
        y="10"
        width="8"
        height="8"
        transform="rotate(45 110 14)"
        stroke="#7A6849"
        strokeWidth="1.2"
      />
      <line x1="124" y1="14" x2="204" y2="14" stroke="#1C1B1A" strokeOpacity="0.25" strokeWidth="1" />
    </svg>
  );
};

export const FloatingAtmosphere: React.FC<{
  theme: ThemeId;
  active: boolean;
}> = ({ theme, active }) => {
  if (!active) return null;

  // Gilded Night uses HTML5 Canvas sky lanterns & twinkling fairy lights
  if (theme === 'gilded-night') {
    return <GildedNightCanvas active={active} />;
  }

  const isPetal =
    theme === 'royal-heritage' ||
    theme === 'pastel-floral' ||
    theme === 'mandapam-ivory' ||
    theme === 'temple-mandap-3d' ||
    theme === 'haldi-carnival' ||
    theme === 'shubh-griha-pravesh' ||
    theme === 'nanhi-kilkari';
  const isGoldDust =
    theme === 'evermore' ||
    theme === 'origami-keepsake-3d' ||
    theme === 'velvet-soiree' ||
    theme === 'mangalya-temple-keepsake' ||
    theme === 'kanjeevaram-heritage';

  const getItemColor = (index: number) => {
    if (theme === 'kanjeevaram-heritage') {
      return index % 2 === 0 ? '#F3D06B' : '#F59E0B';
    }
    if (theme === 'mangalya-temple-keepsake') {
      return index % 2 === 0 ? '#F2D68F' : '#D8B467'; // Floating temple golden dust
    }
    if (theme === 'royal-heritage') {
      return index % 2 === 0 ? '#E89B3C' : '#C94E65'; // Marigold & deep rose petals
    }
    if (theme === 'temple-mandap-3d' || theme === 'shubh-griha-pravesh') {
      return index % 2 === 0 ? '#F59E0B' : '#FFF7E2'; // Marigold & jasmine petals
    }
    if (theme === 'nanhi-kilkari') {
      return index % 2 === 0 ? '#E5A4AC' : '#9DC2B9'; // Lotus rose & soft sage petals
    }
    if (theme === 'little-star-milestone') {
      return index % 2 === 0 ? '#E6B85C' : '#7FA8C9'; // Golden stars & sky sparkles
    }
    if (theme === 'velvet-soiree') {
      return '#E8CA82'; // Champagne shimmer dust
    }
    if (theme === 'haldi-carnival') {
      return index % 3 === 0 ? '#EA580C' : index % 3 === 1 ? '#EAB308' : '#DB2777'; // Marigold, turmeric & rani
    }
    if (theme === 'origami-keepsake-3d') {
      return index % 2 === 0 ? '#C5A059' : '#D99BA5';
    }
    if (theme === 'sangeet-vip-pass') {
      return index % 2 === 0 ? '#E5C88B' : '#CBD5E1';
    }
    if (theme === 'mandapam-ivory') {
      return index % 2 === 0 ? '#D97B38' : '#E3B249'; // Marigold & temple gold petals
    }
    if (theme === 'evermore') return '#F2D28B';
    if (theme === 'pastel-floral') return index % 2 === 0 ? '#C98E8E' : '#7C9480';
    if (theme === 'midnight-emerald') return '#DFC48C';
    return '#8C7A5B';
  };

  const items = [
    { left: '8%', delay: '0s', duration: '11s', drift: '26px', spin: '210deg', size: 10 },
    { left: '19%', delay: '2.4s', duration: '13s', drift: '-24px', spin: '300deg', size: 8 },
    { left: '33%', delay: '1.1s', duration: '9.5s', drift: '32px', spin: '180deg', size: 11 },
    { left: '48%', delay: '3.6s', duration: '12s', drift: '-18px', spin: '260deg', size: 9 },
    { left: '63%', delay: '0.7s', duration: '10.5s', drift: '22px', spin: '240deg', size: 10 },
    { left: '78%', delay: '4.2s', duration: '12.5s', drift: '-28px', spin: '290deg', size: 8 },
    { left: '91%', delay: '2s', duration: '11.5s', drift: '-16px', spin: '200deg', size: 9 },
  ];

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-10"
      aria-hidden="true"
    >
      {items.map((item, i) => {
        const color = getItemColor(i);
        return (
          <span
            key={i}
            className="petal-particle absolute -top-6"
            style={
              {
                left: item.left,
                ['--fall-delay' as string]: item.delay,
                ['--fall-duration' as string]: item.duration,
                ['--drift-x' as string]: item.drift,
                ['--spin-deg' as string]: item.spin,
              } as React.CSSProperties
            }
          >
            {isGoldDust ? (
              <svg width={item.size} height={item.size} viewBox="0 0 12 12" fill="none">
                <circle cx="6" cy="6" r="2.6" fill={color} fillOpacity="0.82" />
                <circle cx="6" cy="6" r="5.2" fill={color} fillOpacity="0.22" />
              </svg>
            ) : isPetal ? (
              <svg width={item.size} height={item.size * 1.3} viewBox="0 0 12 16" fill="none">
                <path
                  d="M6 0C9.5 3.5 11.5 7.5 10.5 11.5C9.5 14.5 7.5 16 6 16C4.5 16 2.5 14.5 1.5 11.5C0.5 7.5 2.5 3.5 6 0Z"
                  fill={color}
                  fillOpacity="0.72"
                />
              </svg>
            ) : (
              <svg width={item.size} height={item.size} viewBox="0 0 12 12" fill="none">
                <path
                  d="M6 0L7.2 4.8L12 6L7.2 7.2L6 12L4.8 7.2L0 6L4.8 4.8L6 0Z"
                  fill={color}
                  fillOpacity="0.76"
                />
              </svg>
            )}
          </span>
        );
      })}
    </div>
  );
};
