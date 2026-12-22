import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  ExternalLink,
  Hand,
  Heart,
  Lock,
  MapPin,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EventTypeId, GuestRsvp, InvitationData, ThemeId } from '../types';
import { FloatingAtmosphere, ThemeCrestOrnament } from './ThemeMotifs';
import { JharokhaDoorsReveal } from './JharokhaDoorsReveal';
import { WaxSealEnvelopeReveal } from './WaxSealEnvelopeReveal';
import { FloralSilkVeilReveal } from './FloralSilkVeilReveal';
import {
  LotusRibbon3DReveal,
  MirrorworkDoors3DReveal,
  OrigamiFold3DReveal,
  StorybookArch3DReveal,
  TempleParallax3DReveal,
  ToranDoors3DReveal,
  VelvetFoil3DReveal,
  VipPass3DReveal,
} from './Premium3DReveals';
import {
  FourChaptersJharokhaTimeline,
  GrihaPraveshToranHeader,
  JharokhaBellCountdown,
  MarigoldConfettiBurst,
  NanhiKilkariFloralSwing,
  OrigamiFlipSaveTheDateCard,
  SacredWishingPond,
  TempleMandapTopGarlands,
  VinylEqualizerDeck,
} from './PostOpenEffects';
import {
  buildWhatsAppShareUrl,
  downloadCalendarIcs,
  formatReadableDate,
  formatTimeFromDateTime,
  isSafeHttpUrl,
  playKanjeevaramBellChime,
  playNadaswaramVeenaPhrase,
  playSilkVeilOpenSound,
  resolveRevealStyle,
} from '../utils/inviteTools';
import { submitGuestRsvp } from '../services/db';
import { KanjeevaramTemple3DReveal } from './KanjeevaramTemple3DReveal';
import {
  KanjeevaramBlessingsPond,
  KanjeevaramCeremonyTabs,
  KanjeevaramHeroHeader,
} from './KanjeevaramPostOpen';
import { TRANSLATIONS, useLanguage } from '../i18n/LanguageContext';
import { VerdantHeirloomInvite } from './VerdantHeirloomInvite';
import { SindoorMarigoldInvite } from './SindoorMarigoldInvite';

const MangalyaTemple3DReveal = React.lazy(() => import('./MangalyaTemple3DReveal'));

interface InvitationRendererProps {
  invite: InvitationData;
  isEmbeddedPreview?: boolean;
  revealKey?: number;
  showTapToOpenCue?: boolean;
  onCoverOpened?: () => void;
  onRequestUnlock?: () => void;
  onNavigateStudio?: () => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

interface AlternatingSectionPalette {
  deepBg: string;
  deepSurface: string;
  deepBorder: string;
  deepText: string;
  deepMuted: string;
  deepAccent: string;
  creamBg: string;
  creamSurface: string;
  creamBorder: string;
  creamText: string;
  creamMuted: string;
  creamAccent: string;
  ctaBg: string;
  ctaText: string;
}

const SECTION_THEMES: Record<ThemeId, AlternatingSectionPalette> = {
  'gilded-night': {
    deepBg: '#0B132B',
    deepSurface: 'rgba(18, 29, 61, 0.72)',
    deepBorder: 'rgba(229, 200, 139, 0.28)',
    deepText: '#FAF7F2',
    deepMuted: '#B8C2DA',
    deepAccent: '#E5C88B',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E6DDD0',
    creamText: '#1A1F33',
    creamMuted: '#635C54',
    creamAccent: '#9A7835',
    ctaBg: '#0B132B',
    ctaText: '#FAF7F2',
  },
  evermore: {
    deepBg: '#4A0E17',
    deepSurface: 'rgba(92, 20, 31, 0.65)',
    deepBorder: 'rgba(226, 190, 115, 0.3)',
    deepText: '#FBF6EE',
    deepMuted: '#E0C7BC',
    deepAccent: '#E2BE73',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E7DDD3',
    creamText: '#2C1810',
    creamMuted: '#6C5951',
    creamAccent: '#7C202E',
    ctaBg: '#4A0E17',
    ctaText: '#FAF7F2',
  },
  'royal-heritage': {
    deepBg: '#320A14',
    deepSurface: 'rgba(66, 15, 29, 0.7)',
    deepBorder: 'rgba(212, 175, 55, 0.32)',
    deepText: '#FBF3E5',
    deepMuted: '#DEC8A8',
    deepAccent: '#E3BF58',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E6DBC9',
    creamText: '#2C1810',
    creamMuted: '#6D5B4E',
    creamAccent: '#8C6419',
    ctaBg: '#320A14',
    ctaText: '#FBF3E5',
  },
  'mandapam-ivory': {
    deepBg: '#3A2616',
    deepSurface: 'rgba(78, 53, 32, 0.68)',
    deepBorder: 'rgba(223, 188, 116, 0.34)',
    deepText: '#FAF5EB',
    deepMuted: '#DFCEB7',
    deepAccent: '#E5C072',
    creamBg: '#FAF6EE',
    creamSurface: '#FFFDF8',
    creamBorder: '#E5D8C1',
    creamText: '#2A1D12',
    creamMuted: '#6B5844',
    creamAccent: '#9A6F22',
    ctaBg: '#9A6F22',
    ctaText: '#FFFDF8',
  },
  'midnight-emerald': {
    deepBg: '#082019',
    deepSurface: 'rgba(13, 46, 36, 0.72)',
    deepBorder: 'rgba(223, 196, 140, 0.3)',
    deepText: '#F7F2E6',
    deepMuted: '#B3C5BC',
    deepAccent: '#DFC48C',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E2DDD3',
    creamText: '#142620',
    creamMuted: '#5A6761',
    creamAccent: '#1B5744',
    ctaBg: '#082019',
    ctaText: '#F7F2E6',
  },
  'pastel-floral': {
    deepBg: '#3D5041',
    deepSurface: 'rgba(74, 96, 79, 0.68)',
    deepBorder: 'rgba(232, 214, 198, 0.34)',
    deepText: '#FAF7F2',
    deepMuted: '#D6DFD4',
    deepAccent: '#E8C5B8',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E6DDD6',
    creamText: '#2B231E',
    creamMuted: '#6B5D54',
    creamAccent: '#4B6350',
    ctaBg: '#4B6350',
    ctaText: '#FAF7F2',
  },
  'modern-minimalist': {
    deepBg: '#1F1D1A',
    deepSurface: 'rgba(42, 39, 35, 0.72)',
    deepBorder: 'rgba(201, 164, 92, 0.28)',
    deepText: '#FAF7F2',
    deepMuted: '#BEB6AA',
    deepAccent: '#D6B87A',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E5DFD5',
    creamText: '#1C1B1A',
    creamMuted: '#615B53',
    creamAccent: '#7A6849',
    ctaBg: '#1C1B1A',
    ctaText: '#FAF7F2',
  },
  'temple-mandap-3d': {
    deepBg: '#4C0D12',
    deepSurface: 'rgba(107, 20, 26, 0.7)',
    deepBorder: 'rgba(197, 160, 89, 0.34)',
    deepText: '#FAF3E8',
    deepMuted: '#E3CCB0',
    deepAccent: '#C5A059',
    creamBg: '#FAF5EC',
    creamSurface: '#FFFDF8',
    creamBorder: '#E8DAC4',
    creamText: '#3A0E12',
    creamMuted: '#725548',
    creamAccent: '#8C1D24',
    ctaBg: '#6B141A',
    ctaText: '#FAF3E8',
  },
  'origami-keepsake-3d': {
    deepBg: '#3B2322',
    deepSurface: 'rgba(78, 46, 44, 0.72)',
    deepBorder: 'rgba(232, 183, 190, 0.32)',
    deepText: '#FAF6F0',
    deepMuted: '#DEC9C4',
    deepAccent: '#E8B7BE',
    creamBg: '#F9F3EB',
    creamSurface: '#FFFDF9',
    creamBorder: '#E8DBD0',
    creamText: '#3B2322',
    creamMuted: '#775B58',
    creamAccent: '#B76E79',
    ctaBg: '#B76E79',
    ctaText: '#FFFDF9',
  },
  'haldi-carnival': {
    deepBg: '#8A4B06',
    deepSurface: 'rgba(166, 92, 8, 0.72)',
    deepBorder: 'rgba(253, 224, 71, 0.42)',
    deepText: '#FFFDF5',
    deepMuted: '#FEF3C7',
    deepAccent: '#FDE047',
    creamBg: '#FFFBEB',
    creamSurface: '#FFFFFF',
    creamBorder: '#FDE68A',
    creamText: '#422006',
    creamMuted: '#854D0E',
    creamAccent: '#DB2777',
    ctaBg: '#DB2777',
    ctaText: '#FFFDF5',
  },
  'sangeet-vip-pass': {
    deepBg: '#111114',
    deepSurface: 'rgba(28, 28, 34, 0.78)',
    deepBorder: 'rgba(197, 160, 89, 0.32)',
    deepText: '#F8FAFC',
    deepMuted: '#A8B1C2',
    deepAccent: '#C5A059',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E5DFD5',
    creamText: '#141418',
    creamMuted: '#5B6270',
    creamAccent: '#8E6D2F',
    ctaBg: '#111114',
    ctaText: '#F8FAFC',
  },
  'shubh-griha-pravesh': {
    deepBg: '#5C1111',
    deepSurface: 'rgba(139, 30, 30, 0.7)',
    deepBorder: 'rgba(242, 193, 78, 0.36)',
    deepText: '#FFF8EB',
    deepMuted: '#EAD2B2',
    deepAccent: '#F2C14E',
    creamBg: '#FAF5EC',
    creamSurface: '#FFFDF8',
    creamBorder: '#E7D8C2',
    creamText: '#3A150E',
    creamMuted: '#725140',
    creamAccent: '#8B1E1E',
    ctaBg: '#8B1E1E',
    ctaText: '#FFF8EB',
  },
  'nanhi-kilkari': {
    deepBg: '#7E464E',
    deepSurface: 'rgba(148, 86, 95, 0.65)',
    deepBorder: 'rgba(243, 204, 209, 0.38)',
    deepText: '#FFF9FA',
    deepMuted: '#F2D8DC',
    deepAccent: '#F3CCD1',
    creamBg: '#FDF8F7',
    creamSurface: '#FFFFFF',
    creamBorder: '#EFE0E2',
    creamText: '#3A2327',
    creamMuted: '#7D6066',
    creamAccent: '#B5636E',
    ctaBg: '#7E464E',
    ctaText: '#FFF9FA',
  },
  'little-star-milestone': {
    deepBg: '#2F5675',
    deepSurface: 'rgba(65, 108, 143, 0.68)',
    deepBorder: 'rgba(230, 184, 92, 0.42)',
    deepText: '#FAF8F4',
    deepMuted: '#D1E2F0',
    deepAccent: '#E6B85C',
    creamBg: '#FAF8F3',
    creamSurface: '#FFFFFF',
    creamBorder: '#E6E2D8',
    creamText: '#1F364A',
    creamMuted: '#5D6E7D',
    creamAccent: '#48769C',
    ctaBg: '#2F5675',
    ctaText: '#FAF8F4',
  },
  'velvet-soiree': {
    deepBg: '#141414',
    deepSurface: 'rgba(34, 31, 28, 0.78)',
    deepBorder: 'rgba(226, 194, 133, 0.34)',
    deepText: '#FAF6EE',
    deepMuted: '#C7BBA8',
    deepAccent: '#E2C285',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFFFF',
    creamBorder: '#E5DDD0',
    creamText: '#1C1917',
    creamMuted: '#635A50',
    creamAccent: '#9A7835',
    ctaBg: '#141414',
    ctaText: '#FAF6EE',
  },
  'mangalya-temple-keepsake': {
    deepBg: '#4A0B14',
    deepSurface: 'rgba(92, 15, 24, 0.72)',
    deepBorder: 'rgba(216, 180, 103, 0.36)',
    deepText: '#FBF5E9',
    deepMuted: '#E3CFAF',
    deepAccent: '#D8B467',
    creamBg: '#FAF5EC',
    creamSurface: '#FFFDF8',
    creamBorder: '#E7DAC3',
    creamText: '#2C1810',
    creamMuted: '#6D5446',
    creamAccent: '#8F6A26',
    ctaBg: '#5C0F18',
    ctaText: '#FBF5E9',
  },
  'kanjeevaram-heritage': {
    deepBg: '#4A0404',
    deepSurface: 'rgba(74, 4, 4, 0.78)',
    deepBorder: 'rgba(212, 175, 55, 0.45)',
    deepText: '#FFF8EB',
    deepMuted: '#F0D9A8',
    deepAccent: '#D4AF37',
    creamBg: '#FFF8EB',
    creamSurface: '#FFFDF8',
    creamBorder: '#DFC388',
    creamText: '#2E0909',
    creamMuted: '#663E2E',
    creamAccent: '#9A6F1C',
    ctaBg: '#4A0404',
    ctaText: '#F3D06B',
  },
  'verdant-heirloom': {
    deepBg: '#52623D',
    deepSurface: 'rgba(82, 98, 61, 0.85)',
    deepBorder: 'rgba(197, 160, 89, 0.45)',
    deepText: '#F8F6F0',
    deepMuted: '#E2E6D7',
    deepAccent: '#C5A059',
    creamBg: '#F8F6F0',
    creamSurface: '#FFFFFF',
    creamBorder: '#E1DBC8',
    creamText: '#2F3A22',
    creamMuted: '#5F6C4C',
    creamAccent: '#52623D',
    ctaBg: '#52623D',
    ctaText: '#F8F6F0',
  },
  'sindoor-marigold': {
    deepBg: '#851226',
    deepSurface: 'rgba(133, 18, 38, 0.88)',
    deepBorder: 'rgba(197, 155, 67, 0.45)',
    deepText: '#FAF7F2',
    deepMuted: '#F1E2CA',
    deepAccent: '#C59B43',
    creamBg: '#FAF7F2',
    creamSurface: '#FFFDF9',
    creamBorder: '#E5D7C2',
    creamText: '#2D2522',
    creamMuted: '#6E5E52',
    creamAccent: '#9E1B32',
    ctaBg: '#9E1B32',
    ctaText: '#FAF7F2',
  },
};

function getEventCopy(eventType: EventTypeId) {
  if (eventType === 'housewarming') {
    return {
      scheduleKicker: 'Puja Muhurat & Bhoj',
      scheduleHeading: 'Vastu Puja & Bhoj Schedule',
      familyKicker: 'Warmly Invited By',
      familyHeading: 'Host Family',
      splitWeddingFamilies: false,
      venueKicker: 'Our New Home',
      venueHeading: 'New Home Address',
      venueCta: 'Open New Home Pin in Google Maps',
      guestbookKicker: 'New Home Wishes',
      guestbookHeading: 'Blessings for Our New Home',
      guestbookPrompt: (name: string) => `Share your auspicious wishes for ${name}'s new home.`,
      guestbookPlaceholder: 'Write your Griha Pravesh blessings and wishes...',
      pastMessage: (name: string) => `Wishing ${name} endless peace & prosperity in their new home`,
    };
  }
  if (eventType === 'baby-shower') {
    return {
      scheduleKicker: 'Godh Bharai · Seemant Sanskar',
      scheduleHeading: 'Ceremony & Blessings Schedule',
      familyKicker: 'Celebrating Our Parents-to-Be',
      familyHeading: 'Hosted With Love',
      splitWeddingFamilies: false,
      venueKicker: 'Celebration Venue',
      venueHeading: 'Finding Your Way',
      venueCta: 'Get Directions',
      guestbookKicker: 'Parents-to-Be Wall',
      guestbookHeading: 'Blessings for Mom-to-Be',
      guestbookPrompt: (name: string) => `Leave a warm blessing for ${name} and their little one.`,
      guestbookPlaceholder: 'Write your blessings for the Mom-to-Be & Parents-to-Be...',
      pastMessage: (name: string) => `Sending boundless love & blessings to ${name}`,
    };
  }
  if (eventType === 'birthday') {
    return {
      scheduleKicker: 'Party & Cake Cutting',
      scheduleHeading: 'Celebration & Cake Schedule',
      familyKicker: 'Hosted With Joy By',
      familyHeading: 'Celebration Hosts',
      splitWeddingFamilies: false,
      venueKicker: 'Party Venue',
      venueHeading: 'Finding the Party',
      venueCta: 'Get Directions',
      guestbookKicker: 'Birthday Guestbook',
      guestbookHeading: 'Birthday Wishes & Notes',
      guestbookPrompt: (name: string) => `Leave a cheerful birthday wish for ${name}.`,
      guestbookPlaceholder: 'Write your birthday wishes and love...',
      pastMessage: (name: string) => `Wishing ${name} the happiest year ahead`,
    };
  }
  return {
    scheduleKicker: 'Order of Celebrations',
    scheduleHeading: 'Event & Reception Schedule',
    familyKicker: 'With the Blessings of Our Families',
    familyHeading: 'Our Beloved Parents',
    splitWeddingFamilies: true,
    venueKicker: 'The Venue',
    venueHeading: 'Finding Your Way',
    venueCta: 'Get Directions',
    guestbookKicker: 'Guestbook',
    guestbookHeading: 'Wishes for the Couple',
    guestbookPrompt: (name: string) => `Leave a heartfelt blessing for ${name}.`,
    guestbookPlaceholder: 'Write your blessings and warmest wishes...',
    pastMessage: (name: string) => `Wishing ${name} a lifetime of joy`,
  };
}

function computeCountdown(targetIso: string): CountdownParts {
  const target = new Date(targetIso).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/&|weds|and|turns/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (cleaned.length >= 2) {
    return `${cleaned[0][0]}${cleaned[1][0]}`.toUpperCase();
  }
  return (cleaned[0]?.slice(0, 2) || 'IC').toUpperCase();
}

function splitParentsIntoFamilies(parentsNames: string): [string, string] | null {
  if (!parentsNames) return null;
  const parts = parentsNames
    .split(/·|\n|\|/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return [parts[0], parts.slice(1).join(' · ')];
  }
  return null;
}

function buildVenueEmbedUrl(venueName: string, venueAddress?: string, city?: string): string {
  const query = [venueName, venueAddress, city].filter(Boolean).join(', ');
  return `https://maps.google.com/maps?q=${encodeURIComponent(query || 'India')}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
}

/** Delicate Botanical & Ribbon Save-the-Date Line-Art Crest */
const SaveTheDateCrest: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 240 44" fill="none" className="w-48 h-10 mx-auto" aria-hidden="true">
    <path
      d="M16 24C48 24 72 16 98 22M142 22C168 16 192 24 224 24"
      stroke={color}
      strokeOpacity="0.6"
      strokeWidth="1"
    />
    <path
      d="M96 22C102 12 112 8 120 8C128 8 138 12 144 22C138 32 128 36 120 36C112 36 102 32 96 22Z"
      stroke={color}
      strokeWidth="1.1"
      fill={color}
      fillOpacity="0.06"
    />
    <path
      d="M108 22L120 14L132 22L120 30L108 22Z"
      stroke={color}
      strokeWidth="0.9"
      fill="none"
    />
    <circle cx="120" cy="22" r="2.2" fill={color} />
    <ellipse cx="64" cy="18" rx="6" ry="2.5" transform="rotate(-20 64 18)" fill={color} fillOpacity="0.28" />
    <ellipse cx="176" cy="18" rx="6" ry="2.5" transform="rotate(20 176 18)" fill={color} fillOpacity="0.28" />
  </svg>
);

/** Delicate Floral Garland Header for Kindly Reply (RSVP) */
const FloralGarlandHeader: React.FC<{ color: string; accent: string }> = ({ color, accent }) => (
  <svg viewBox="0 0 260 46" fill="none" className="w-56 h-10 mx-auto" aria-hidden="true">
    <path
      d="M14 28C54 8 92 34 130 16C168 34 206 8 246 28"
      stroke={color}
      strokeOpacity="0.55"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    {[48, 86, 130, 174, 212].map((cx, i) => {
      const cy = i === 2 ? 16 : i === 1 || i === 3 ? 25 : 19;
      return (
        <g key={cx}>
          <circle cx={cx} cy={cy} r={i === 2 ? 5 : 3.5} fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="0.9" />
          <circle cx={cx} cy={cy} r="1.4" fill={accent} />
        </g>
      );
    })}
    <ellipse cx="110" cy="20" rx="6" ry="2.4" transform="rotate(-24 110 20)" fill={color} fillOpacity="0.3" />
    <ellipse cx="150" cy="20" rx="6" ry="2.4" transform="rotate(24 150 20)" fill={color} fillOpacity="0.3" />
  </svg>
);

/** Fine-line Ceremony Divider Icon */
const CeremonyLineIcon: React.FC<{ index: number; color: string }> = ({ index, color }) => {
  const variant = index % 3;
  if (variant === 0) {
    // Twin interlocking rings
    return (
      <svg viewBox="0 0 40 24" fill="none" className="w-9 h-5 mx-auto" aria-hidden="true">
        <circle cx="15" cy="12" r="7" stroke={color} strokeWidth="1.1" />
        <circle cx="25" cy="12" r="7" stroke={color} strokeWidth="1.1" />
      </svg>
    );
  }
  if (variant === 1) {
    // Festive ceremonial lamp / flame
    return (
      <svg viewBox="0 0 40 24" fill="none" className="w-9 h-5 mx-auto" aria-hidden="true">
        <path d="M20 3C22 7 23 9 20 12C17 9 18 7 20 3Z" stroke={color} strokeWidth="1.1" />
        <path d="M10 14C12 19 28 19 30 14H10Z" stroke={color} strokeWidth="1.1" />
        <line x1="15" y1="21" x2="25" y2="21" stroke={color} strokeWidth="1.1" />
      </svg>
    );
  }
  // Starlight sparkle emblem
  return (
    <svg viewBox="0 0 40 24" fill="none" className="w-9 h-5 mx-auto" aria-hidden="true">
      <path d="M20 2L22 10L30 12L22 14L20 22L18 14L10 12L18 10L20 2Z" stroke={color} strokeWidth="1.1" />
    </svg>
  );
};

export const InvitationRenderer: React.FC<InvitationRendererProps> = ({
  invite,
  isEmbeddedPreview = false,
  revealKey = 0,
  showTapToOpenCue = false,
  onCoverOpened,
  onRequestUnlock,
  onNavigateStudio,
}) => {
  const baseTheme = SECTION_THEMES[invite.theme] ?? SECTION_THEMES['gilded-night'];
  const theme = invite.customPalette
    ? {
        ...baseTheme,
        deepBg: invite.customPalette.deepBg,
        deepAccent: invite.customPalette.accent,
        creamAccent: invite.customPalette.creamAccent,
        ctaBg: invite.customPalette.deepBg,
      }
    : baseTheme;
  const revealStyle = resolveRevealStyle(invite);

  const [isOpened, setIsOpened] = useState<boolean>(revealStyle === 'none');
  const [particlesOn, setParticlesOn] = useState<boolean>(invite.enableParticles);
  const [audioMuted, setAudioMuted] = useState<boolean>(invite.enableSoundChime === false);
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(invite.mainDateTime)
  );
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const audioPulseRef = useRef<number | null>(null);

  // Kindly Reply (RSVP) state
  const [rsvpName, setRsvpName] = useState('');
  const [attendingStatus, setAttendingStatus] = useState<'attending' | 'unable'>('attending');
  const [guestCount, setGuestCount] = useState<number>(2);
  const [rsvpNote, setRsvpNote] = useState('');
  const [submittingRsvp, setSubmittingRsvp] = useState(false);
  const [rsvpFeedback, setRsvpFeedback] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  // Wishes for the Couple (Guestbook) state
  const [wishName, setWishName] = useState('');
  const [wishMessage, setWishMessage] = useState('');
  const [submittingWish, setSubmittingWish] = useState(false);
  const [wishFeedback, setWishFeedback] = useState<string | null>(null);
  const [wishError, setWishError] = useState<string | null>(null);

  useEffect(() => {
    setIsOpened(revealStyle === 'none');
  }, [revealKey, revealStyle]);

  useEffect(() => {
    setParticlesOn(invite.enableParticles);
  }, [invite.enableParticles]);

  useEffect(() => {
    setAudioMuted(invite.enableSoundChime === false);
  }, [invite.enableSoundChime]);

  useEffect(() => {
    setCountdown(computeCountdown(invite.mainDateTime));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(invite.mainDateTime));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [invite.mainDateTime]);

  useEffect(() => {
    return () => {
      if (audioPulseRef.current !== null) {
        window.clearInterval(audioPulseRef.current);
      }
    };
  }, []);

  const handleToggleAudio = () => {
    setAudioMuted((prev) => {
      const nextMuted = !prev;
      if (!nextMuted) {
        if (invite.theme === 'kanjeevaram-heritage') {
          playKanjeevaramBellChime();
        } else if (invite.theme === 'mangalya-temple-keepsake') {
          playNadaswaramVeenaPhrase();
        } else {
          playSilkVeilOpenSound();
        }
      }
      return nextMuted;
    });
  };

  const handleCoverComplete = () => {
    setIsOpened(true);
    onCoverOpened?.();
  };

  const rsvpList = useMemo<GuestRsvp[]>(() => {
    if (!invite.rsvps) return [];
    return Object.values(invite.rsvps).sort((a, b) => b.createdAt - a.createdAt);
  }, [invite.rsvps]);

  const totalAttendingGuests = useMemo(
    () =>
      rsvpList
        .filter((r) => r.status === 'attending')
        .reduce((sum, r) => sum + (r.guestCount || 1), 0),
    [rsvpList]
  );

  const includeRsvp = Boolean(invite.includeAttendanceRsvp);
  const familyPair = useMemo(
    () => splitParentsIntoFamilies(invite.parentsNames),
    [invite.parentsNames]
  );

  const primaryVenue = invite.ceremonies[0];
  const primaryMapsUrl =
    primaryVenue?.mapsUrl && isSafeHttpUrl(primaryVenue.mapsUrl)
      ? primaryVenue.mapsUrl
      : `https://maps.google.com/?q=${encodeURIComponent(
          [primaryVenue?.venueName, primaryVenue?.venueAddress, invite.mainCity]
            .filter(Boolean)
            .join(', ') || 'India'
        )}`;

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    setRsvpFeedback(null);

    const supportsConfetti =
      invite.theme === 'haldi-carnival' || invite.theme === 'little-star-milestone';
    if (supportsConfetti && attendingStatus === 'attending') {
      setConfettiBurstKey((k) => k + 1);
    }

    if (!invite.isUnlocked) {
      setRsvpError(
        supportsConfetti && attendingStatus === 'attending'
          ? 'Confetti preview triggered! Live RSVP saving unlocks when you publish.'
          : 'Live RSVP submissions unlock once the host publishes this invitation.'
      );
      return;
    }

    const trimmedName = rsvpName.trim();
    if (trimmedName.length < 2) {
      setRsvpError('Please enter your name so we can note your response.');
      return;
    }

    setSubmittingRsvp(true);
    try {
      await submitGuestRsvp(invite.slug, {
        guestName: trimmedName,
        status: attendingStatus,
        guestCount: attendingStatus === 'attending' ? guestCount : 0,
        message:
          rsvpNote.trim() ||
          (attendingStatus === 'attending'
            ? 'Joyfully accepting! Looking forward to celebrating with you.'
            : 'Sending our warmest wishes from afar.'),
      });
      setRsvpName('');
      setRsvpNote('');
      setGuestCount(2);
      setRsvpFeedback('Thank you! Your RSVP has been recorded.');
    } catch {
      setRsvpError('Could not save your RSVP right now. Please try again.');
    } finally {
      setSubmittingRsvp(false);
    }
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWishError(null);
    setWishFeedback(null);

    if (!invite.isUnlocked) {
      setWishError('Guestbook wishes unlock once the host publishes this invitation.');
      return;
    }

    const trimmedName = wishName.trim();
    const trimmedMsg = wishMessage.trim();
    if (trimmedName.length < 2) {
      setWishError('Please enter your name before posting your wish.');
      return;
    }
    if (trimmedMsg.length < 2) {
      setWishError('Please write a short blessing or note for the couple.');
      return;
    }

    setSubmittingWish(true);
    try {
      await submitGuestRsvp(invite.slug, {
        guestName: trimmedName,
        status: 'blessing',
        guestCount: 0,
        message: trimmedMsg,
      });
      setWishName('');
      setWishMessage('');
      setWishFeedback('Thank you! Your blessing has been added to the guestbook.');
    } catch {
      setWishError('Could not post your wish right now. Please try again.');
    } finally {
      setSubmittingWish(false);
    }
  };

  const effectiveInvite = useMemo<InvitationData>(
    () => ({ ...invite, enableSoundChime: !audioMuted }),
    [invite, audioMuted]
  );

  const {
    language: ctxLanguage,
    t: ctxT,
    translateCeremony,
    translatePreviewLabel,
  } = useLanguage();
  const language =
    !isEmbeddedPreview && invite.lang && TRANSLATIONS[invite.lang]
      ? invite.lang
      : ctxLanguage;
  const t = language === ctxLanguage ? ctxT : TRANSLATIONS[language];
  const whatsappUrl = buildWhatsAppShareUrl(invite);
  const monogram = getInitials(invite.coupleNames);
  const portraitSrc = invite.couplePhoto || invite.photos[0];
  const secondaryPhotos = invite.couplePhoto ? invite.photos : invite.photos.slice(1);
  const eventCopy = getEventCopy(invite.eventType);

  if (invite.theme === 'verdant-heirloom' || invite.templateId === 'verdant-heirloom') {
    return (
      <VerdantHeirloomInvite
        key={revealKey}
        invite={invite}
        isEmbeddedPreview={isEmbeddedPreview}
      />
    );
  }

  if (invite.theme === 'sindoor-marigold' || invite.templateId === 'sindoor-marigold') {
    return (
      <SindoorMarigoldInvite
        key={revealKey}
        invite={invite}
        isEmbeddedPreview={isEmbeddedPreview}
      />
    );
  }

  return (
    <div
      className={`relative w-full ${
        isEmbeddedPreview && !isOpened ? 'h-full overflow-hidden' : 'min-h-full overflow-x-hidden'
      }`}
      style={{ backgroundColor: theme.creamBg, color: theme.creamText }}
    >
      {/* Opening Reveal Overlays */}
      {!isOpened && revealStyle === 'jharokha' && (
        <JharokhaDoorsReveal
          key={`jharokha-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'wax-seal' && (
        <WaxSealEnvelopeReveal
          key={`wax-seal-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'silk-veil' && (
        <FloralSilkVeilReveal
          key={`silk-veil-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'temple-parallax-3d' && (
        <TempleParallax3DReveal
          key={`temple-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'origami-fold-3d' && (
        <OrigamiFold3DReveal
          key={`origami-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'mirrorwork-doors-3d' && (
        <MirrorworkDoors3DReveal
          key={`mirrorwork-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'vip-pass-3d' && (
        <VipPass3DReveal
          key={`vip-pass-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'toran-doors-3d' && (
        <ToranDoors3DReveal
          key={`toran-doors-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'lotus-ribbon-3d' && (
        <LotusRibbon3DReveal
          key={`lotus-ribbon-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'storybook-arch-3d' && (
        <StorybookArch3DReveal
          key={`storybook-arch-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'velvet-foil-3d' && (
        <VelvetFoil3DReveal
          key={`velvet-foil-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {!isOpened && revealStyle === 'mangalya-temple-3d' && (
        <React.Suspense
          fallback={
            <div
              className={`${isEmbeddedPreview ? 'absolute' : 'fixed'} inset-0 z-40 flex items-center justify-center`}
              style={{ backgroundColor: theme.deepBg, color: theme.deepAccent }}
            >
              <span className="font-serif text-sm tracking-[0.22em] uppercase">
                MANGALYA • PLATINUM EDITION
              </span>
            </div>
          }
        >
          <MangalyaTemple3DReveal
            key={`mangalya-temple-3d-${revealKey}`}
            invite={effectiveInvite}
            monogram={monogram}
            isEmbeddedPreview={isEmbeddedPreview}
            onOpened={handleCoverComplete}
          />
        </React.Suspense>
      )}

      {!isOpened && revealStyle === 'kanjeevaram-doors-3d' && (
        <KanjeevaramTemple3DReveal
          key={`kanjeevaram-doors-3d-${revealKey}`}
          invite={effectiveInvite}
          monogram={monogram}
          isEmbeddedPreview={isEmbeddedPreview}
          onOpened={handleCoverComplete}
        />
      )}

      {/* On-Demand Celebratory Confetti Burst for Haldi Carnival & Little Star Birthday RSVP */}
      <MarigoldConfettiBurst
        burstKey={confettiBurstKey}
        variant={invite.theme === 'little-star-milestone' ? 'birthday' : 'haldi'}
      />

      {/* Optional Pulsing Hand "TAP TO OPEN" Cue for Boutique Preview Modal */}
      {!isOpened &&
        showTapToOpenCue &&
        revealStyle !== 'none' &&
        revealStyle !== 'mangalya-temple-3d' &&
        revealStyle !== 'kanjeevaram-doors-3d' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-8 z-50 flex flex-col items-center gap-2">
          <div className="relative flex items-center justify-center">
            <span
              className="tap-pulse-ring absolute w-12 h-12 rounded-full border-2"
              style={{ borderColor: theme.deepAccent }}
            />
            <span
              className="relative w-11 h-11 rounded-full flex items-center justify-center shadow-lg border"
              style={{
                backgroundColor: 'rgba(11, 19, 43, 0.86)',
                borderColor: theme.deepAccent,
                color: theme.deepAccent,
              }}
            >
              <Hand className="w-5 h-5" />
            </span>
          </div>
          <span
            className="px-3.5 py-1 rounded-full text-[10px] font-semibold tracking-[0.22em] uppercase shadow-md border"
            style={{
              backgroundColor: 'rgba(11, 19, 43, 0.88)',
              borderColor: theme.deepBorder,
              color: '#FAF7F2',
            }}
          >
            {t.inviteUi.tapToOpen}
          </span>
        </div>
      )}

      {/* Compact Freemium Preview Ribbon (only when not yet unlocked) */}
      {!invite.isUnlocked && isOpened && (
        <div className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DDD0] px-3 py-2 text-[#2C1810]">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
            <p className="text-[11px] text-[#6B5B50] truncate">
              Free Live Preview · Publish to remove watermark &amp; activate RSVP
            </p>
            {onRequestUnlock && (
              <button
                type="button"
                onClick={onRequestUnlock}
                className="shrink-0 px-3 py-1 rounded-full bg-[#4A0E17] text-[#FAF7F2] text-[11px] font-medium hover:bg-[#5E1420] transition-colors whitespace-nowrap cursor-pointer"
              >
                Publish
              </button>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION 1: HERO COVER REVEAL (DEEP THEME BAND — #0B132B ON GILDED NIGHT)
         ===================================================================== */}
      <section
        className="relative overflow-hidden px-6 pt-14 pb-16 sm:pt-18 sm:pb-20 text-center"
        style={{ backgroundColor: theme.deepBg, color: theme.deepText }}
      >
        {/* Subtle Floating Ambience (Canvas Sky Lanterns for Gilded Night, Petals/Dust for others) */}
        <FloatingAtmosphere theme={invite.theme} active={particlesOn && isOpened} />

        {/* Illustrated Starry / Heritage Ornamental Header Frame */}
        <div
          className="pointer-events-none absolute inset-4 sm:inset-6 rounded-2xl border"
          style={{ borderColor: theme.deepBorder }}
        />

        <div className="relative z-20 max-w-md mx-auto space-y-5">
          {/* 3D Temple Mandap Swaying Jasmine & Marigold Garlands + Flickering Diyas */}
          {invite.theme === 'temple-mandap-3d' && (
            <TempleMandapTopGarlands accentColor={theme.deepAccent} />
          )}

          {/* Shubh Griha Pravesh Mango-Leaf & Marigold Toran + Flickering Brass Diyas */}
          {invite.theme === 'shubh-griha-pravesh' && (
            <GrihaPraveshToranHeader accentColor={theme.deepAccent} />
          )}

          {/* Nanhi Kilkari Delicate Swaying Floral Swing */}
          {invite.theme === 'nanhi-kilkari' && (
            <NanhiKilkariFloralSwing accentColor={theme.deepAccent} />
          )}

          {/* Kanjeevaram Heritage Mango-Leaf & Marigold Toran + Flanking Flickering Brass Diyas */}
          {invite.theme === 'kanjeevaram-heritage' && (
            <KanjeevaramHeroHeader accentColor={theme.deepAccent} />
          )}

          {/* Mangalya Platinum Edition Title Crest */}
          {invite.theme === 'mangalya-temple-keepsake' && (
            <div className="flex justify-center">
              <span
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.22em] border"
                style={{
                  borderColor: theme.deepAccent,
                  backgroundColor: theme.deepSurface,
                  color: theme.deepAccent,
                }}
              >
                MANGALYA • PLATINUM EDITION
              </span>
            </div>
          )}

          {invite.invocation?.trim() && (
            <p
              className="font-serif text-base sm:text-lg tracking-wide font-medium"
              style={{ color: theme.deepAccent }}
            >
              {language === 'en' ? invite.invocation.trim() : t.inviteUi.shubhInvocation}
            </p>
          )}

          {/* Monogram Seal Emblem */}
          <div className="flex justify-center">
            <div
              className="relative w-16 h-16 rounded-full border flex items-center justify-center overflow-hidden"
              style={{
                borderColor: theme.deepAccent,
                backgroundColor: theme.deepSurface,
              }}
            >
              {invite.theme === 'velvet-soiree' && (
                <span
                  className="foil-shimmer-sweep pointer-events-none absolute inset-y-0 w-10"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(255,248,225,0.45) 50%, transparent 100%)',
                  }}
                />
              )}
              <span
                className="font-serif text-2xl font-semibold tracking-wider relative z-10"
                style={{ color: theme.deepAccent }}
              >
                {monogram}
              </span>
            </div>
          </div>

          <ThemeCrestOrnament theme={invite.theme} />

          <div className="space-y-2.5">
            <p
              className="text-[11px] tracking-[0.26em] uppercase font-medium"
              style={{ color: theme.deepAccent }}
            >
              {language === 'en'
                ? invite.eventLabel || 'Together With Their Families'
                : translatePreviewLabel(invite.eventLabel || 'Shubh Vivah')}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              {invite.coupleNames}
            </h1>
            {invite.parentsNames && (
              <p
                className="font-serif italic text-xs sm:text-sm leading-relaxed max-w-sm mx-auto pt-1"
                style={{ color: theme.deepMuted }}
              >
                With the blessings of {invite.parentsNames}
              </p>
            )}
            {invite.mainCity && (
              <p
                className="text-xs tracking-[0.18em] uppercase pt-1"
                style={{ color: theme.deepMuted }}
              >
                {invite.mainCity}
              </p>
            )}
            {invite.theme === 'mangalya-temple-keepsake' && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-medium tracking-[0.14em] uppercase border transition-opacity hover:opacity-90 cursor-pointer"
                  style={{
                    borderColor: theme.deepBorder,
                    backgroundColor: theme.deepSurface,
                    color: theme.deepAccent,
                  }}
                >
                  {audioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {invite.backgroundMusic || 'Nadaswaram & Veena Instrumental'}
                </button>
              </div>
            )}
            {invite.theme === 'little-star-milestone' && invite.dressCode && (
              <div className="pt-2">
                <span
                  className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.18em] border"
                  style={{
                    borderColor: theme.deepBorder,
                    backgroundColor: theme.deepSurface,
                    color: theme.deepAccent,
                  }}
                >
                  <Sparkles className="w-3 h-3" />
                  Dress Code: {invite.dressCode}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: FRAMED COUPLE PORTRAIT & QUOTE (WARM CREAM #FAF7F2 BAND)
         ===================================================================== */}
      <section
        className="relative px-6 py-14 sm:py-16 text-center"
        style={{ backgroundColor: theme.creamBg, color: theme.creamText }}
      >
        <div className="max-w-md mx-auto space-y-7">
          {portraitSrc && (
            <div className="flex justify-center">
              {invite.theme === 'mangalya-temple-keepsake' ? (
                <div
                  className="relative w-full max-w-[340px] rounded-t-[130px] rounded-b-3xl border-2 px-5 pt-7 pb-6 shadow-xl overflow-hidden"
                  style={{
                    backgroundColor: theme.creamSurface,
                    borderColor: theme.creamAccent,
                    boxShadow: '0 16px 36px -14px rgba(74, 14, 23, 0.24)',
                  }}
                >
                  {/* Scalloped Gold Temple Plaque Inner Arch */}
                  <div
                    className="pointer-events-none absolute inset-2 rounded-t-[122px] rounded-b-2xl border border-dashed"
                    style={{ borderColor: `${theme.creamAccent}99` }}
                  />
                  <div className="relative z-10 flex flex-col items-center space-y-4">
                    <p
                      className="text-[9.5px] font-semibold uppercase tracking-[0.26em]"
                      style={{ color: theme.creamAccent }}
                    >
                      MANGALYA • PLATINUM EDITION
                    </p>

                    <div className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
                      {/* Circular Gold Filigree Halo */}
                      <svg
                        viewBox="0 0 220 220"
                        className="pointer-events-none absolute inset-0 w-full h-full"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          cx="110"
                          cy="110"
                          r="105"
                          stroke={theme.creamAccent}
                          strokeWidth="1.5"
                          strokeOpacity="0.78"
                        />
                        <circle
                          cx="110"
                          cy="110"
                          r="98"
                          stroke={theme.creamAccent}
                          strokeWidth="1"
                          strokeDasharray="3 4"
                          strokeOpacity="0.9"
                        />
                        {Array.from({ length: 20 }).map((_, idx) => {
                          const angle = (idx * 18 * Math.PI) / 180;
                          const cx = 110 + Math.cos(angle) * 105;
                          const cy = 110 + Math.sin(angle) * 105;
                          return (
                            <circle
                              key={idx}
                              cx={cx}
                              cy={cy}
                              r="2.6"
                              fill={theme.creamAccent}
                              fillOpacity="0.9"
                            />
                          );
                        })}
                      </svg>
                      <div
                        className="w-40 h-40 sm:w-44 sm:h-44 rounded-full overflow-hidden border-2 shadow-xl"
                        style={{
                          borderColor: theme.creamAccent,
                          backgroundColor: theme.creamSurface,
                        }}
                      >
                        {!failedImages[0] ? (
                          <img
                            src={portraitSrc}
                            alt={`${invite.coupleNames} couple portrait`}
                            referrerPolicy="no-referrer"
                            onError={() => setFailedImages((prev) => ({ ...prev, 0: true }))}
                            onClick={() => setLightboxPhoto(portraitSrc)}
                            className="w-full h-full object-cover cursor-pointer transition-transform duration-300 hover:scale-[1.04]"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex flex-col items-center justify-center gap-2"
                            style={{ backgroundColor: theme.creamBg }}
                          >
                            <Heart className="w-7 h-7" style={{ color: theme.creamAccent }} />
                            <span className="font-serif text-base">{invite.coupleNames}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 text-center">
                      <h2 className="font-serif text-2xl sm:text-[28px] font-semibold leading-tight">
                        {invite.coupleNames}
                      </h2>
                      <p
                        className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                        style={{ color: theme.creamAccent }}
                      >
                        {invite.eventLabel || 'MUHURTHAM & RECEPTION'}
                      </p>
                      <p className="text-xs tracking-wide" style={{ color: theme.creamMuted }}>
                        {formatReadableDate(invite.mainDateTime)}
                        {primaryVenue?.venueName ? ` • ${primaryVenue.venueName}` : ''}
                        {invite.mainCity ? `, ${invite.mainCity}` : ''}
                      </p>
                    </div>

                    {/* 1-Tap Google Maps Directions CTA */}
                    <a
                      href={primaryMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[42px] px-4 rounded-full text-xs font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 shadow-sm"
                      style={{
                        backgroundColor: theme.ctaBg,
                        color: theme.ctaText,
                      }}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      1-Tap Google Maps Directions
                    </a>
                  </div>
                </div>
              ) : (
                <div
                  className="relative p-2.5 rounded-t-[140px] rounded-b-2xl border shadow-xl max-w-[270px] w-full"
                  style={{
                    backgroundColor: theme.creamSurface,
                    borderColor: theme.creamAccent,
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-1.5 rounded-t-[132px] rounded-b-xl border"
                    style={{ borderColor: theme.creamBorder }}
                  />
                  <div className="overflow-hidden rounded-t-[126px] rounded-b-lg">
                    {!failedImages[0] ? (
                      <img
                        src={portraitSrc}
                        alt={`${invite.coupleNames} couple portrait`}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, 0: true }))}
                        onClick={() => setLightboxPhoto(portraitSrc)}
                        className="w-full aspect-[4/5] object-cover cursor-pointer transition-transform duration-300 hover:scale-[1.03]"
                      />
                    ) : (
                      <div
                        className="w-full aspect-[4/5] flex flex-col items-center justify-center gap-2"
                        style={{ backgroundColor: theme.creamBg }}
                      >
                        <Heart className="w-7 h-7" style={{ color: theme.creamAccent }} />
                        <span className="font-serif text-lg">{invite.coupleNames}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {invite.tagline && (
            <p className="font-serif italic text-2xl sm:text-[26px] leading-snug max-w-sm mx-auto">
              “{invite.tagline}”
            </p>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3A: SAVE THE DATE (WARM CREAM CREST)
         ===================================================================== */}
      <section
        className="px-6 pt-4 pb-12 text-center border-t"
        style={{
          backgroundColor: theme.creamBg,
          color: theme.creamText,
          borderColor: theme.creamBorder,
        }}
      >
        <div className="max-w-md mx-auto pt-8 space-y-3.5">
          <SaveTheDateCrest color={theme.creamAccent} />
          <p
            className="text-[11px] uppercase tracking-[0.26em] font-medium"
            style={{ color: theme.creamAccent }}
          >
            {t.inviteUi.saveTheDate}
          </p>
          <p className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight">
            {formatReadableDate(invite.mainDateTime)}
          </p>
          <p className="text-xs tracking-[0.16em] uppercase" style={{ color: theme.creamMuted }}>
            {[formatTimeFromDateTime(invite.mainDateTime), invite.mainCity]
              .filter(Boolean)
              .join('  ·  ')}
          </p>

          {/* Origami Keepsake Interactive 3D Flip-Card (Save the Date Crest <-> Venue & Timing) */}
          {invite.theme === 'origami-keepsake-3d' && (
            <OrigamiFlipSaveTheDateCard
              invite={invite}
              monogram={monogram}
              accentColor={theme.creamAccent}
            />
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 3B: COUNTING DOWN BAR (DEEP NAVY #0B132B BAND)
         ===================================================================== */}
      <section
        className="relative overflow-hidden px-6 py-12 text-center"
        style={{ backgroundColor: theme.deepBg, color: theme.deepText }}
      >
        <div className="relative z-10 max-w-md mx-auto space-y-6">
          <p
            className="text-[11px] uppercase tracking-[0.26em] font-medium"
            style={{ color: theme.deepAccent }}
          >
            {countdown.isPast ? t.inviteUi.celebrationIsHere : t.inviteUi.countingDown}
          </p>

          {countdown.isPast ? (
            <p className="font-serif text-2xl">{eventCopy.pastMessage(invite.coupleNames)}</p>
          ) : invite.theme === 'mangalya-temple-keepsake' || invite.theme === 'kanjeevaram-heritage' ? (
            <JharokhaBellCountdown
              countdown={countdown}
              accentColor={theme.deepAccent}
              isLightSurface={false}
            />
          ) : (
            <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {[
                { label: t.inviteUi.days, value: countdown.days },
                { label: t.inviteUi.hours, value: countdown.hours },
                { label: t.inviteUi.mins, value: countdown.minutes },
                { label: t.inviteUi.secs, value: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl py-3.5 px-2 border"
                  style={{
                    backgroundColor: theme.deepSurface,
                    borderColor: theme.deepBorder,
                  }}
                >
                  <div className="font-serif tabular-nums text-3xl sm:text-4xl font-semibold leading-none">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div
                    className="text-[10px] uppercase tracking-[0.16em] mt-1.5"
                    style={{ color: theme.deepMuted }}
                  >
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {invite.theme === 'sangeet-vip-pass' && (
            <VinylEqualizerDeck
              monogram={monogram}
              accentColor={theme.deepAccent}
              isPlaying={!audioMuted}
              onTogglePlay={handleToggleAudio}
            />
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => downloadCalendarIcs(invite)}
              className="min-h-[42px] px-5 rounded-full text-xs font-semibold tracking-wide inline-flex items-center gap-2 transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: theme.deepAccent,
                color: theme.deepBg,
              }}
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              {t.inviteUi.saveToCalendar}
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border transition-opacity hover:opacity-85 whitespace-nowrap"
              style={{
                borderColor: theme.deepBorder,
                color: theme.deepText,
              }}
            >
              <Share2 className="w-3.5 h-3.5" />
              {t.inviteUi.shareInvite}
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: EVENT & RECEPTION SCHEDULE (WARM CREAM #FAF7F2 BAND)
         ===================================================================== */}
      {invite.ceremonies.length > 0 && (
        <section
          className="px-6 py-14 sm:py-16 text-center"
          style={{ backgroundColor: theme.creamBg, color: theme.creamText }}
        >
          <div className="max-w-md mx-auto space-y-8">
            <div className="space-y-1.5">
              <p
                className="text-[11px] uppercase tracking-[0.24em] font-medium"
                style={{ color: theme.creamAccent }}
              >
                {language === 'en'
                  ? invite.theme === 'mangalya-temple-keepsake'
                    ? 'Our Celebrations'
                    : eventCopy.scheduleKicker
                  : t.inviteUi.ourCelebrations}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
                {language === 'en'
                  ? invite.theme === 'mangalya-temple-keepsake'
                    ? invite.ceremonies.length === 4
                      ? 'Four Auspicious Chapters'
                      : 'Auspicious Celebrations'
                    : eventCopy.scheduleHeading
                  : invite.theme === 'mangalya-temple-keepsake' && invite.ceremonies.length === 4
                    ? t.inviteUi.fourChapters
                    : t.inviteUi.weddingItinerary}
              </h2>
            </div>

            {invite.theme === 'mangalya-temple-keepsake' ? (
              <FourChaptersJharokhaTimeline
                ceremonies={invite.ceremonies}
                fallbackMapUrl={primaryMapsUrl}
                accentColor={theme.creamAccent}
                isLightSurface={true}
              />
            ) : invite.theme === 'kanjeevaram-heritage' ? (
              <KanjeevaramCeremonyTabs
                invite={invite}
                fallbackMapUrl={primaryMapsUrl}
                accentColor={theme.creamAccent}
                deepAccent={theme.deepAccent}
              />
            ) : (
              <div className="space-y-6">
                {invite.ceremonies.map((event, idx) => {
                  const eventMapHref =
                    event.mapsUrl && isSafeHttpUrl(event.mapsUrl)
                      ? event.mapsUrl
                      : `https://maps.google.com/?q=${encodeURIComponent(
                          [event.venueName, event.venueAddress, invite.mainCity]
                            .filter(Boolean)
                            .join(', ') || 'India'
                        )}`;
                  return (
                    <motion.article
                      key={event.id || idx}
                      initial={invite.theme === 'temple-mandap-3d' ? { opacity: 0, y: 26 } : false}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, delay: idx * 0.08 }}
                      className="rounded-2xl border px-6 py-6 space-y-3"
                      style={{
                        backgroundColor: theme.creamSurface,
                        borderColor: theme.creamBorder,
                      }}
                    >
                      <CeremonyLineIcon index={idx} color={theme.creamAccent} />
                      <h3 className="font-serif text-2xl font-semibold leading-tight">
                        {translateCeremony(event.title)}
                      </h3>
                      <div
                        className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium"
                        style={{ color: theme.creamAccent }}
                      >
                        <span>{formatReadableDate(event.date)}</span>
                        {event.time && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="w-3.5 h-3.5" />
                              {event.time}
                            </span>
                          </>
                        )}
                      </div>
                      <div
                        className="pt-3 border-t space-y-1"
                        style={{ borderColor: theme.creamBorder }}
                      >
                        <p className="text-sm font-medium">{event.venueName}</p>
                        {event.venueAddress && (
                          <p className="text-xs" style={{ color: theme.creamMuted }}>
                            {event.venueAddress}
                          </p>
                        )}
                      </div>
                      <div className="pt-1">
                        <a
                          href={eventMapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 rounded-full text-xs font-semibold transition-opacity hover:opacity-90"
                          style={{
                            backgroundColor: theme.ctaBg,
                            color: theme.ctaText,
                          }}
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          Open Google Maps
                        </a>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}

            {invite.dressCode && (
              <div className="pt-2 space-y-1">
                <p
                  className="text-[10px] uppercase tracking-[0.24em] font-semibold"
                  style={{ color: theme.creamAccent }}
                >
                  {t.inviteUi.attireLabel}
                </p>
                <p className="font-serif italic text-lg" style={{ color: theme.creamMuted }}>
                  {invite.dressCode}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 5: KINDLY REPLY — RSVP (FLORAL-GARLAND CREAM BAND)
         ===================================================================== */}
      {includeRsvp && (
        <section
          className="px-6 py-14 sm:py-16 border-t"
          style={{
            backgroundColor: '#F5EFE6',
            color: theme.creamText,
            borderColor: theme.creamBorder,
          }}
        >
          <div className="max-w-md mx-auto space-y-6">
            <div className="text-center space-y-2">
              <FloralGarlandHeader color={theme.creamMuted} accent={theme.creamAccent} />
              <p
                className="text-[11px] uppercase tracking-[0.24em] font-medium"
                style={{ color: theme.creamAccent }}
              >
                {t.inviteUi.rsvpKicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold">{t.inviteUi.kindlyReply}</h2>
              {totalAttendingGuests > 0 && (
                <p className="text-xs tabular-nums" style={{ color: theme.creamMuted }}>
                  {totalAttendingGuests} guests joyfully attending
                </p>
              )}
            </div>

            <div
              className="rounded-2xl border p-5 sm:p-6 space-y-4"
              style={{
                backgroundColor: theme.creamSurface,
                borderColor: theme.creamBorder,
              }}
            >
              {!invite.isUnlocked && (
                <div
                  className="rounded-xl p-3 border text-xs flex items-start gap-2.5"
                  style={{ backgroundColor: theme.creamBg, borderColor: theme.creamBorder }}
                >
                  <Lock className="w-4 h-4 shrink-0 mt-0.5" style={{ color: theme.creamAccent }} />
                  <p style={{ color: theme.creamMuted }}>
                    Live RSVP submissions activate automatically when you publish your link.
                  </p>
                </div>
              )}

              <form onSubmit={handleRsvpSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: theme.creamMuted }}>
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="e.g. Rohan & Priya Deshmukh"
                    className="w-full min-h-[44px] rounded-xl px-3.5 text-sm border outline-none bg-[#FAF7F2]/60 focus:border-[#9A7835]"
                    style={{ borderColor: theme.creamBorder, color: theme.creamText }}
                  />
                </div>

                {/* Joyfully Accept / Regretfully Decline Interactive Toggle */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAttendingStatus('attending')}
                    className="min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer"
                    style={
                      attendingStatus === 'attending'
                        ? {
                            backgroundColor: theme.ctaBg,
                            color: theme.ctaText,
                            borderColor: theme.ctaBg,
                          }
                        : {
                            backgroundColor: theme.creamBg,
                            color: theme.creamText,
                            borderColor: theme.creamBorder,
                          }
                    }
                  >
                    Joyfully Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttendingStatus('unable')}
                    className="min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer"
                    style={
                      attendingStatus === 'unable'
                        ? {
                            backgroundColor: theme.ctaBg,
                            color: theme.ctaText,
                            borderColor: theme.ctaBg,
                          }
                        : {
                            backgroundColor: theme.creamBg,
                            color: theme.creamText,
                            borderColor: theme.creamBorder,
                          }
                    }
                  >
                    Regretfully Decline
                  </button>
                </div>

                {attendingStatus === 'attending' && (
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: theme.creamMuted }}>
                      Number of Guests
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setGuestCount(count)}
                          className="min-h-[40px] rounded-lg border text-xs font-mono font-semibold cursor-pointer transition-colors"
                          style={
                            guestCount === count
                              ? {
                                  backgroundColor: theme.ctaBg,
                                  color: theme.ctaText,
                                  borderColor: theme.ctaBg,
                                }
                              : {
                                  backgroundColor: theme.creamBg,
                                  color: theme.creamText,
                                  borderColor: theme.creamBorder,
                                }
                          }
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: theme.creamMuted }}>
                    Optional Note for the Hosts
                  </label>
                  <input
                    type="text"
                    value={rsvpNote}
                    onChange={(e) => setRsvpNote(e.target.value)}
                    placeholder="Dietary note or brief message"
                    className="w-full min-h-[44px] rounded-xl px-3.5 text-sm border outline-none bg-[#FAF7F2]/60 focus:border-[#9A7835]"
                    style={{ borderColor: theme.creamBorder, color: theme.creamText }}
                  />
                </div>

                {rsvpError && <p className="text-xs text-rose-700 font-medium">{rsvpError}</p>}
                {rsvpFeedback && (
                  <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                    <Check className="w-4 h-4 shrink-0" />
                    {rsvpFeedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingRsvp}
                  className="w-full min-h-[46px] rounded-xl text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
                >
                  <Send className="w-3.5 h-3.5" />
                  {submittingRsvp
                    ? 'Sending Reply...'
                    : invite.theme === 'mangalya-temple-keepsake'
                      ? 'RSVP & ATTEND'
                      : 'Send RSVP Reply'}
                </button>
              </form>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 5B: MANGALYA & KANJEEVARAM — FLOATING BLESSINGS POND
         ===================================================================== */}
      {invite.theme === 'mangalya-temple-keepsake' && (
        <section
          className="px-5 py-12 sm:py-14 border-t"
          style={{
            backgroundColor: '#F5EFE6',
            borderColor: theme.creamBorder,
          }}
        >
          <div className="max-w-md mx-auto">
            <SacredWishingPond
              invite={invite}
              accentColor={theme.deepAccent}
              isLivePublished={Boolean(invite.isUnlocked && !isEmbeddedPreview)}
            />
          </div>
        </section>
      )}

      {invite.theme === 'kanjeevaram-heritage' && (
        <section
          className="px-5 py-12 sm:py-14 border-t"
          style={{
            backgroundColor: '#FFF8EB',
            borderColor: theme.creamBorder,
          }}
        >
          <div className="max-w-md mx-auto">
            <KanjeevaramBlessingsPond
              invite={invite}
              accentColor={theme.deepAccent}
              isLivePublished={Boolean(invite.isUnlocked && !isEmbeddedPreview)}
            />
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 6: WITH THE BLESSINGS OF OUR FAMILIES (DEEP BAND)
         ===================================================================== */}
      {invite.parentsNames && (
        <section
          className="relative overflow-hidden px-6 py-14 sm:py-16 text-center"
          style={{ backgroundColor: theme.deepBg, color: theme.deepText }}
        >
          <div className="relative z-10 max-w-md mx-auto space-y-6">
            <ThemeCrestOrnament theme={invite.theme} />
            <div className="space-y-1.5">
              <p
                className="text-[11px] uppercase tracking-[0.24em] font-medium"
                style={{ color: theme.deepAccent }}
              >
                {eventCopy.familyKicker}
              </p>
              <h2 className="font-serif text-3xl font-semibold">{eventCopy.familyHeading}</h2>
            </div>

            {familyPair && eventCopy.splitWeddingFamilies ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div
                  className="rounded-2xl border p-5 space-y-1.5"
                  style={{
                    backgroundColor: theme.deepSurface,
                    borderColor: theme.deepBorder,
                  }}
                >
                  <p
                    className="text-[10px] uppercase tracking-[0.2em]"
                    style={{ color: theme.deepAccent }}
                  >
                    Groom’s Family
                  </p>
                  <p className="font-serif text-lg leading-snug">{familyPair[0]}</p>
                </div>
                <div
                  className="rounded-2xl border p-5 space-y-1.5"
                  style={{
                    backgroundColor: theme.deepSurface,
                    borderColor: theme.deepBorder,
                  }}
                >
                  <p
                    className="text-[10px] uppercase tracking-[0.2em]"
                    style={{ color: theme.deepAccent }}
                  >
                    Bride’s Family
                  </p>
                  <p className="font-serif text-lg leading-snug">{familyPair[1]}</p>
                </div>
              </div>
            ) : (
              <p className="font-serif text-xl leading-relaxed" style={{ color: theme.deepMuted }}>
                {invite.parentsNames}
              </p>
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 7: FINDING YOUR WAY — THE VENUE (WARM CREAM #FAF7F2 BAND)
         ===================================================================== */}
      {primaryVenue && (
        <section
          className="px-6 py-14 sm:py-16"
          style={{ backgroundColor: theme.creamBg, color: theme.creamText }}
        >
          <div className="max-w-md mx-auto space-y-6 text-center">
            <div className="space-y-1.5">
              <p
                className="text-[11px] uppercase tracking-[0.24em] font-medium"
                style={{ color: theme.creamAccent }}
              >
                {eventCopy.venueKicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
                {eventCopy.venueHeading}
              </h2>
            </div>

            <div
              className="rounded-2xl border overflow-hidden text-left shadow-sm"
              style={{
                backgroundColor: theme.creamSurface,
                borderColor: theme.creamBorder,
              }}
            >
              {/* Styled Interactive Google Maps Embed */}
              <div className="relative w-full h-48 bg-[#EAE3D7] border-b" style={{ borderColor: theme.creamBorder }}>
                <iframe
                  title={`Map location for ${primaryVenue.venueName}`}
                  src={buildVenueEmbedUrl(
                    primaryVenue.venueName,
                    primaryVenue.venueAddress,
                    invite.mainCity
                  )}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0"
                />
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="space-y-1">
                  <p className="font-serif text-2xl font-semibold flex items-start gap-2">
                    <MapPin className="w-5 h-5 shrink-0 mt-1" style={{ color: theme.creamAccent }} />
                    <span>{primaryVenue.venueName}</span>
                  </p>
                  {(primaryVenue.venueAddress || invite.mainCity) && (
                    <p className="text-xs pl-7" style={{ color: theme.creamMuted }}>
                      {[primaryVenue.venueAddress, invite.mainCity].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>

                <a
                  href={primaryMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-5 rounded-xl text-xs font-semibold uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
                >
                  {invite.eventType === 'housewarming' && <MapPin className="w-3.5 h-3.5 shrink-0" />}
                  {eventCopy.venueCta}
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>

            {/* Optional Extra Gallery Moments if host added > 1 photo */}
            {secondaryPhotos.length > 0 && (
              <div className="pt-4 space-y-3">
                <p
                  className="text-[11px] uppercase tracking-[0.22em] font-medium"
                  style={{ color: theme.creamAccent }}
                >
                  Captured Moments
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {secondaryPhotos.slice(0, 4).map((photo, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLightboxPhoto(photo)}
                      className="overflow-hidden rounded-xl border aspect-[4/3] cursor-pointer"
                      style={{ borderColor: theme.creamBorder }}
                    >
                      <img
                        src={photo}
                        alt={`${invite.coupleNames} gallery moment ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* =====================================================================
          SECTION 8A: WISHES FOR THE COUPLE — GUESTBOOK (WARM CREAM BAND)
         ===================================================================== */}
      <section
        className="px-6 py-14 sm:py-16 border-t"
        style={{
          backgroundColor: '#F5EFE6',
          color: theme.creamText,
          borderColor: theme.creamBorder,
        }}
      >
        <div className="max-w-md mx-auto space-y-6">
          <div className="text-center space-y-1.5">
            <p
              className="text-[11px] uppercase tracking-[0.24em] font-medium"
              style={{ color: theme.creamAccent }}
            >
              {eventCopy.guestbookKicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              {eventCopy.guestbookHeading}
            </h2>
            <p className="text-xs" style={{ color: theme.creamMuted }}>
              {eventCopy.guestbookPrompt(invite.coupleNames)}
            </p>
          </div>

          <form
            onSubmit={handleWishSubmit}
            className="rounded-2xl border p-5 space-y-3.5"
            style={{
              backgroundColor: theme.creamSurface,
              borderColor: theme.creamBorder,
            }}
          >
            <input
              type="text"
              value={wishName}
              onChange={(e) => setWishName(e.target.value)}
              placeholder="Your Name"
              className="w-full min-h-[44px] rounded-xl px-3.5 text-sm border outline-none bg-[#FAF7F2]/60 focus:border-[#9A7835]"
              style={{ borderColor: theme.creamBorder, color: theme.creamText }}
            />
            <textarea
              rows={3}
              value={wishMessage}
              onChange={(e) => setWishMessage(e.target.value)}
              placeholder={eventCopy.guestbookPlaceholder}
              className="w-full rounded-xl px-3.5 py-2.5 text-sm border outline-none resize-none bg-[#FAF7F2]/60 focus:border-[#9A7835]"
              style={{ borderColor: theme.creamBorder, color: theme.creamText }}
            />

            {wishError && <p className="text-xs text-rose-700 font-medium">{wishError}</p>}
            {wishFeedback && (
              <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                <Check className="w-4 h-4 shrink-0" />
                {wishFeedback}
              </p>
            )}

            <button
              type="submit"
              disabled={!invite.isUnlocked || submittingWish}
              className="w-full min-h-[44px] rounded-xl text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
            >
              <Heart className="w-3.5 h-3.5" />
              {submittingWish ? 'Posting...' : 'Post Blessing & Wish'}
            </button>
          </form>

          {/* Live Guestbook Wall */}
          <div className="space-y-3">
            {rsvpList.length === 0 ? (
              <div
                className="rounded-2xl border p-5 text-center text-xs"
                style={{
                  backgroundColor: theme.creamSurface,
                  borderColor: theme.creamBorder,
                  color: theme.creamMuted,
                }}
              >
                Be the first to pen a blessing for {invite.coupleNames}.
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto thin-scrollbar space-y-2.5 pr-1">
                {rsvpList.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border p-4 space-y-1.5"
                    style={{
                      backgroundColor: theme.creamSurface,
                      borderColor: theme.creamBorder,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{item.guestName}</p>
                      {includeRsvp && item.status !== 'blessing' && (
                        <span
                          className="text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
                          style={{ color: theme.creamAccent }}
                        >
                          {item.status === 'attending' ? (
                            <>
                              <Users className="w-3.5 h-3.5" />
                              Attending · {item.guestCount}
                            </>
                          ) : (
                            'Sending Wishes'
                          )}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: theme.creamMuted }}>
                      “{item.message}”
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 8B: CLOSING MONOGRAM SIGNATURE FOOTER (DEEP BAND)
         ===================================================================== */}
      <footer
        className="px-6 pt-12 pb-20 text-center space-y-4"
        style={{ backgroundColor: theme.deepBg, color: theme.deepText }}
      >
        <div
          className="w-14 h-14 mx-auto rounded-full border flex items-center justify-center"
          style={{ borderColor: theme.deepAccent }}
        >
          <span
            className="font-serif text-xl font-semibold tracking-wider"
            style={{ color: theme.deepAccent }}
          >
            {monogram}
          </span>
        </div>
        <p className="font-serif text-2xl font-semibold">{invite.coupleNames}</p>
        <p className="text-xs tracking-[0.16em] uppercase" style={{ color: theme.deepMuted }}>
          {formatReadableDate(invite.mainDateTime)}
        </p>

        {!invite.isUnlocked && (
          <p className="text-[11px] pt-2 opacity-75" style={{ color: theme.deepMuted }}>
            Free Preview Watermark · InviteCraft Pro by NovaForge Studios
          </p>
        )}

        {onNavigateStudio && !isEmbeddedPreview && (
          <button
            type="button"
            onClick={onNavigateStudio}
            className="text-xs underline underline-offset-4 opacity-80 hover:opacity-100 transition-opacity cursor-pointer inline-flex items-center gap-1"
            style={{ color: theme.deepAccent }}
          >
            Craft your own invitation in InviteCraft Pro
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </footer>

      {/* Floating Bottom-Right Controls: Mute/Unmute Audio + Effects + Hidden-Number WhatsApp Share */}
      {isOpened && (
        <div
          className={`${
            isEmbeddedPreview ? 'sticky bottom-3 float-right mr-3 -mt-14' : 'fixed bottom-5 right-5'
          } z-30 flex items-center gap-2`}
        >
          {!isEmbeddedPreview && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Share invitation on WhatsApp"
              aria-label="Share invitation on WhatsApp"
              className="min-h-[42px] min-w-[42px] px-3.5 rounded-full border border-emerald-400/35 bg-[#128C7E] hover:bg-[#0F766A] text-white shadow-lg flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Share WhatsApp</span>
            </a>
          )}

          <button
            type="button"
            onClick={() => setParticlesOn((prev) => !prev)}
            title={particlesOn ? 'Pause floating ambience' : 'Show floating ambience'}
            aria-label={particlesOn ? 'Pause floating ambience' : 'Show floating ambience'}
            className="min-h-[42px] min-w-[42px] rounded-full border shadow-lg flex items-center justify-center transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'rgba(11, 19, 43, 0.86)',
              borderColor: theme.deepBorder,
              color: particlesOn ? theme.deepAccent : '#9CA3AF',
            }}
          >
            <Sparkles className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleAudio}
            title={audioMuted ? 'Unmute celebration chime' : 'Mute celebration chime'}
            aria-label={audioMuted ? 'Unmute audio' : 'Mute audio'}
            className="min-h-[42px] min-w-[42px] rounded-full border shadow-lg flex items-center justify-center transition-opacity hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'rgba(11, 19, 43, 0.86)',
              borderColor: theme.deepBorder,
              color: audioMuted ? '#9CA3AF' : theme.deepAccent,
            }}
          >
            {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photo view"
              className="absolute top-4 right-4 min-h-[44px] min-w-[44px] rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto}
              alt={`${invite.coupleNames} photo`}
              referrerPolicy="no-referrer"
              className="max-h-[85vh] max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
