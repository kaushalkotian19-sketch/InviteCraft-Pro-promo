import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarPlus, Clock, MapPin, Sparkles, X } from 'lucide-react';
import { BlessingDiya, InvitationData } from '../types';
import {
  downloadCalendarIcs,
  formatReadableDate,
  isSafeHttpUrl,
  playKanjeevaramBellChime,
} from '../utils/inviteTools';
import { submitBlessingDiya } from '../services/db';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * 1. Kanjeevaram Hero Top Toran + Flanking Flickering Brass Diyas
 */
export const KanjeevaramHeroHeader: React.FC<{ accentColor?: string }> = ({
  accentColor = '#D4AF37',
}) => {
  return (
    <div className="w-full mb-2">
      {/* Mango-Leaf & Marigold Flower Toran */}
      <svg
        viewBox="0 0 420 50"
        className="w-full h-11 sm:h-12"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,4 Q105,22 210,10 Q315,22 420,4"
          fill="none"
          stroke={accentColor}
          strokeWidth="2"
        />
        <g fill="#1B6435" stroke="#3EA362" strokeWidth="0.6">
          {[34, 92, 152, 210, 268, 328, 386].map((x, idx) => (
            <path
              key={x}
              d={`M${x},${idx % 2 === 0 ? 12 : 16} Q${x - 8},${idx % 2 === 0 ? 30 : 35} ${x},${idx % 2 === 0 ? 42 : 46} Q${x + 8},${idx % 2 === 0 ? 30 : 35} ${x},${idx % 2 === 0 ? 12 : 16} Z`}
            />
          ))}
        </g>
        {[63, 122, 181, 239, 298, 357].map((cx, idx) => (
          <g key={cx}>
            <circle
              cx={cx}
              cy={idx === 1 || idx === 4 ? 17 : 15}
              r="7"
              fill={idx % 2 === 0 ? '#F59E0B' : '#FBBF24'}
              stroke="#FDE68A"
              strokeWidth="1"
            />
            <circle cx={cx} cy={idx === 1 || idx === 4 ? 17 : 15} r="3" fill="#C2410C" />
          </g>
        ))}
      </svg>

      {/* Flanking Traditional Brass Diyas + Sacred Lotus Crest */}
      <div className="flex items-end justify-between max-w-[230px] mx-auto mt-1" aria-hidden="true">
        <svg viewBox="0 0 48 52" className="w-9 h-10 overflow-visible">
          <circle cx="24" cy="16" r="12" fill="rgba(245, 158, 11, 0.3)" />
          <path d="M24,6 C28,12 29,17 24,22 C19,17 20,12 24,6 Z" fill="#F59E0B" className="diya-flame" />
          <path d="M24,11 C26,15 26.5,18 24,21 C21.5,18 22,15 24,11 Z" fill="#FFFBEB" className="diya-flame" />
          <path d="M10,25 C12,34 36,34 38,25 Z" fill={accentColor} stroke="#FFF2B8" strokeWidth="1" />
          <rect x="21" y="33" width="6" height="8" rx="1" fill="#B5891E" />
          <ellipse cx="24" cy="43" rx="11" ry="3.2" fill={accentColor} />
        </svg>
        <svg viewBox="0 0 64 38" className="w-12 h-8">
          <path d="M32,4 Q39,17 32,30 Q25,17 32,4 Z" fill="#F3D06B" />
          <path d="M32,30 Q16,22 12,11 Q24,15 32,30 Z" fill={accentColor} opacity="0.88" />
          <path d="M32,30 Q48,22 52,11 Q40,15 32,30 Z" fill={accentColor} opacity="0.88" />
          <circle cx="32" cy="32" r="2.8" fill="#F59E0B" />
        </svg>
        <svg viewBox="0 0 48 52" className="w-9 h-10 overflow-visible">
          <circle cx="24" cy="16" r="12" fill="rgba(245, 158, 11, 0.3)" />
          <path d="M24,6 C28,12 29,17 24,22 C19,17 20,12 24,6 Z" fill="#F59E0B" className="diya-flame" />
          <path d="M24,11 C26,15 26.5,18 24,21 C21.5,18 22,15 24,11 Z" fill="#FFFBEB" className="diya-flame" />
          <path d="M10,25 C12,34 36,34 38,25 Z" fill={accentColor} stroke="#FFF2B8" strokeWidth="1" />
          <rect x="21" y="33" width="6" height="8" rx="1" fill="#B5891E" />
          <ellipse cx="24" cy="43" rx="11" ry="3.2" fill={accentColor} />
        </svg>
      </div>
    </div>
  );
};

/**
 * 2. Kanjeevaram Multi-Event Ceremony Itinerary Tabs
 * Displays interactive tabs (Nischayathartham, Haldi & Mehendi, Muhurtham highlighting Lagna timing,
 * and Grand Reception) synced live to invite.ceremonies with warm ivory (#FFF8EB) zari-bordered cards,
 * 1-tap Google Maps directions, and Add to Calendar.
 */
export const KanjeevaramCeremonyTabs: React.FC<{
  invite: InvitationData;
  fallbackMapUrl: string;
  accentColor?: string;
  deepAccent?: string;
}> = ({ invite, fallbackMapUrl, accentColor = '#9A6F1C', deepAccent = '#D4AF37' }) => {
  const { language, translateCeremony } = useLanguage();
  const ceremonies = invite.ceremonies;
  const defaultIdx = useMemo(() => {
    const muhurthamIdx = ceremonies.findIndex((c) => /muhurtham|wedding|vivah/i.test(c.title));
    return muhurthamIdx >= 0 ? muhurthamIdx : 0;
  }, [ceremonies]);

  const [activeIdx, setActiveIdx] = useState<number>(defaultIdx);
  const safeIdx = activeIdx < ceremonies.length ? activeIdx : 0;
  const activeEvent = ceremonies[safeIdx];

  if (!activeEvent) return null;

  const isMuhurtham = /muhurat|muhurtham|lagna|wedding|vivah/i.test(activeEvent.title);
  const mapHref =
    activeEvent.mapsUrl && isSafeHttpUrl(activeEvent.mapsUrl)
      ? activeEvent.mapsUrl
      : activeEvent.venueName
        ? `https://maps.google.com/?q=${encodeURIComponent(
            [activeEvent.venueName, activeEvent.venueAddress].filter(Boolean).join(', ')
          )}`
        : fallbackMapUrl;

  const getTabShortLabel = (title: string) => {
    if (language !== 'en') return translateCeremony(title);
    const base = title.split('(')[0].trim();
    return base.length > 22 ? `${base.slice(0, 21)}…` : base;
  };

  return (
    <div className="space-y-4">
      {/* Interactive Ceremony Tabs */}
      <div
        className="grid grid-cols-2 gap-2"
        role="tablist"
        aria-label="Wedding Ceremony Schedule Tabs"
      >
        {ceremonies.map((ev, idx) => {
          const isSelected = idx === safeIdx;
          return (
            <button
              key={ev.id || idx}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveIdx(idx)}
              className="min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer truncate border"
              style={
                isSelected
                  ? {
                      background: 'linear-gradient(135deg, #5A0707 0%, #380303 100%)',
                      color: '#F3D06B',
                      borderColor: deepAccent,
                      boxShadow: '0 6px 16px rgba(74, 4, 4, 0.25)',
                    }
                  : {
                      backgroundColor: '#FFFDF8',
                      color: '#5C3A21',
                      borderColor: '#DFC388',
                    }
              }
            >
              {getTabShortLabel(ev.title)}
            </button>
          );
        })}
      </div>

      {/* Active Zari-Bordered Warm Ivory Parchment Card */}
      <motion.article
        key={activeEvent.id || safeIdx}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        role="tabpanel"
        className="relative rounded-2xl border-2 p-5 sm:p-6 text-left shadow-lg"
        style={{
          background: 'linear-gradient(180deg, #FFFBF2 0%, #FFF8EB 60%, #F9EEDB 100%)',
          borderColor: deepAccent,
          boxShadow: 'inset 0 0 0 4px #FFF8EB, inset 0 0 0 5px rgba(212, 175, 55, 0.42), 0 12px 26px rgba(74, 4, 4, 0.14)',
        }}
      >
        <div className="space-y-1">
          <p
            className="text-[10px] font-bold uppercase tracking-[0.22em]"
            style={{ color: accentColor }}
          >
            Ceremony 0{safeIdx + 1} of 0{ceremonies.length}
          </p>
          <h3 className="font-serif text-2xl sm:text-[26px] font-bold text-[#4A0404] leading-snug">
            {translateCeremony(activeEvent.title)}
          </h3>
        </div>

        {/* Auspicious Lagna Highlight Band on Muhurtham Tab */}
        {isMuhurtham && (
          <div
            className="mt-4 rounded-xl px-4 py-3 text-center border"
            style={{
              background:
                'linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(245, 158, 11, 0.16) 100%)',
              borderColor: 'rgba(180, 125, 16, 0.45)',
            }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A4B08]">
              Auspicious Muhurtham Lagna Timing
            </p>
            <p className="font-serif text-lg sm:text-xl font-bold text-[#4A0404] mt-0.5 tabular-nums">
              {activeEvent.time}
            </p>
          </div>
        )}

        <div className="mt-4 pt-3.5 border-t border-[#E5CF9F] space-y-2.5 text-xs sm:text-sm text-[#2E0909]">
          <div className="flex items-start gap-2.5">
            <span className="min-w-[54px] text-[11px] font-bold uppercase tracking-wider text-[#7A5434] pt-0.5">
              Date
            </span>
            <span className="font-medium">{formatReadableDate(activeEvent.date)}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="min-w-[54px] text-[11px] font-bold uppercase tracking-wider text-[#7A5434] pt-0.5">
              Time
            </span>
            <span className="font-medium inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-3.5 h-3.5 shrink-0 text-[#9A6F1C]" />
              {activeEvent.time}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="min-w-[54px] text-[11px] font-bold uppercase tracking-wider text-[#7A5434] pt-0.5">
              Venue
            </span>
            <div>
              <p className="font-semibold text-[#2E0909]">{activeEvent.venueName}</p>
              {activeEvent.venueAddress && (
                <p className="text-xs text-[#663E2E] mt-0.5">{activeEvent.venueAddress}</p>
              )}
            </div>
          </div>
          {invite.dressCode && (
            <div className="flex items-start gap-2.5">
              <span className="min-w-[54px] text-[11px] font-bold uppercase tracking-wider text-[#7A5434] pt-0.5">
                Attire
              </span>
              <span className="text-[#5C3A21] italic font-serif text-sm">{invite.dressCode}</span>
            </div>
          )}
        </div>

        {/* 1-Tap Google Maps Directions & Add to Calendar */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 whitespace-nowrap"
            style={{
              background: 'linear-gradient(135deg, #5A0808 0%, #3A0303 100%)',
              color: '#F3D06B',
              border: `1px solid ${deepAccent}`,
            }}
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            Open Google Maps
          </a>
          <button
            type="button"
            onClick={() => downloadCalendarIcs(invite)}
            className="min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'rgba(212, 175, 55, 0.16)',
              color: '#4A0404',
              border: '1px solid rgba(158, 124, 36, 0.55)',
            }}
          >
            <CalendarPlus className="w-3.5 h-3.5 shrink-0" />
            Add to Calendar
          </button>
        </div>
      </motion.article>
    </div>
  );
};

/**
 * 3. Kanjeevaram Floating Pink Lotus & Golden Marigold Blessings Pond
 * Interactive dark-emerald & deep maroon sacred temple tank with animated ripples,
 * Pink Lotus or Golden Marigold bloom picker, Firebase persistence on live links,
 * and strict local-only state on demo/embedded previews.
 */
const KANJEEVARAM_SEED_BLOOMS: BlessingDiya[] = [
  {
    id: 'kj-seed-1',
    guestName: 'Ajja & Ajji',
    message: 'May Sri Venkateswara bless your home with eternal harmony, warmth, and abundance.',
    createdAt: Date.now() - 86400000 * 3,
    x: 20,
    y: 30,
    flower: 'lotus',
  },
  {
    id: 'kj-seed-2',
    guestName: 'Dr. Arvind & Kavitha',
    message: 'Wishing you a radiant Muhurtham and decades of joyful togetherness!',
    createdAt: Date.now() - 86400000 * 2,
    x: 74,
    y: 28,
    flower: 'marigold',
  },
  {
    id: 'kj-seed-3',
    guestName: 'Meera & Pranav',
    message: 'Counting down the days to celebrate with filter kaapi, music, and the grand feast!',
    createdAt: Date.now() - 86400000,
    x: 48,
    y: 52,
    flower: 'lotus',
  },
  {
    id: 'kj-seed-4',
    guestName: 'Shruti Kamath',
    message: 'Two graceful souls, one timeless bond. Wishing you endless laughter and silk-soft days.',
    createdAt: Date.now() - 43200000,
    x: 26,
    y: 74,
    flower: 'marigold',
  },
  {
    id: 'kj-seed-5',
    guestName: 'Rohan & Divya',
    message: 'Honored to witness your sacred vows. May your journey glow brighter every year!',
    createdAt: Date.now() - 21600000,
    x: 76,
    y: 72,
    flower: 'lotus',
  },
];

function computePondPosition(seedText: string, index: number): { x: number; y: number } {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 997;
  }
  const slots = [
    { x: 20, y: 30 },
    { x: 74, y: 28 },
    { x: 48, y: 52 },
    { x: 26, y: 74 },
    { x: 76, y: 72 },
    { x: 48, y: 26 },
    { x: 32, y: 52 },
    { x: 66, y: 52 },
  ];
  const base = slots[index % slots.length];
  const jitterX = ((hash % 9) - 4) * 1.2;
  const jitterY = (((hash >> 3) % 7) - 3) * 1.2;
  return {
    x: Math.max(15, Math.min(85, Math.round(base.x + jitterX))),
    y: Math.max(22, Math.min(78, Math.round(base.y + jitterY))),
  };
}

export const KanjeevaramBlessingsPond: React.FC<{
  invite: InvitationData;
  accentColor?: string;
  isLivePublished: boolean;
}> = ({ invite, accentColor = '#D4AF37', isLivePublished }) => {
  const [localBlooms, setLocalBlooms] = useState<BlessingDiya[]>(() =>
    isLivePublished ? [] : KANJEEVARAM_SEED_BLOOMS
  );
  const [showComposer, setShowComposer] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [message, setMessage] = useState('');
  const [selectedFlower, setSelectedFlower] = useState<'lotus' | 'marigold'>('lotus');
  const [submitting, setSubmitting] = useState(false);
  const [justFloatedId, setJustFloatedId] = useState<string | null>(null);
  const [selectedBloom, setSelectedBloom] = useState<BlessingDiya | null>(
    KANJEEVARAM_SEED_BLOOMS[0]
  );
  const [statusNote, setStatusNote] = useState('');

  const remoteBlooms = useMemo<BlessingDiya[]>(() => {
    if (!invite.blessings) return [];
    return Object.values(invite.blessings).sort((a, b) => a.createdAt - b.createdAt);
  }, [invite.blessings]);

  const blooms = useMemo<BlessingDiya[]>(() => {
    const source = isLivePublished
      ? remoteBlooms.length > 0 || localBlooms.length > 0
        ? [
            ...remoteBlooms,
            ...localBlooms.filter((lb) => !remoteBlooms.some((rb) => rb.id === lb.id)),
          ]
        : KANJEEVARAM_SEED_BLOOMS.slice(0, 3)
      : localBlooms;

    return source.map((item, idx) => {
      const flower = item.flower ?? (idx % 2 === 0 ? 'lotus' : 'marigold');
      if (typeof item.x === 'number' && typeof item.y === 'number') {
        return { ...item, flower };
      }
      const pos = computePondPosition(item.id || item.guestName, idx);
      return { ...item, x: pos.x, y: pos.y, flower };
    });
  }, [isLivePublished, remoteBlooms, localBlooms]);

  const activeSpotlight =
    selectedBloom && blooms.some((b) => b.id === selectedBloom.id)
      ? selectedBloom
      : blooms[blooms.length - 1] ?? null;

  const handleFloatBloom = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = guestName.trim();
    const cleanMsg = message.trim();
    if (!cleanName || !cleanMsg || submitting) return;

    setSubmitting(true);
    setStatusNote('');

    const id = `bloom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const pos = computePondPosition(cleanName + id, blooms.length);
    const newBloom: BlessingDiya = {
      id,
      guestName: cleanName,
      message: cleanMsg,
      createdAt: Date.now(),
      x: pos.x,
      y: pos.y,
      flower: selectedFlower,
    };

    try {
      if (isLivePublished && invite.slug) {
        await submitBlessingDiya(invite.slug, newBloom);
      }
      setLocalBlooms((prev) => [...prev, newBloom]);
      setJustFloatedId(id);
      setSelectedBloom(newBloom);
      setGuestName('');
      setMessage('');
      setShowComposer(false);
      if (invite.enableSoundChime !== false) {
        playKanjeevaramBellChime();
      }
      setStatusNote(
        isLivePublished
          ? 'Your sacred bloom is now floating on the blessings pond.'
          : 'Demo preview: your bloom floated locally (live links save wishes permanently).'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="relative rounded-3xl overflow-hidden border p-5 sm:p-6 shadow-2xl"
      style={{
        background:
          'radial-gradient(ellipse 90% 60% at 50% 25%, #0D352E 0%, #06211D 58%, #260609 100%)',
        borderColor: `${accentColor}66`,
      }}
    >
      {/* Header */}
      <div className="relative z-10 text-center mb-4">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.28em]"
          style={{ color: accentColor }}
        >
          Sacred Temple Tank · Tap a Flower
        </p>
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFF8EB] mt-1">
          Lotus &amp; Marigold Blessings Pond
        </h3>
      </div>

      {/* Shimmering Emerald-Maroon Temple Water Surface */}
      <div
        className="relative w-full h-[270px] sm:h-[290px] rounded-2xl overflow-hidden border"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(16, 78, 66, 0.92) 0%, #06211D 62%, #240507 100%)',
          borderColor: `${accentColor}44`,
          boxShadow: 'inset 0 0 42px rgba(0, 0, 0, 0.62)',
        }}
      >
        {/* Subtle Animated Concentric Water Ripples */}
        <svg
          viewBox="0 0 400 280"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-40"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <ellipse cx="110" cy="85" rx="64" ry="26" stroke="#F3D06B" strokeOpacity="0.28" strokeWidth="1" />
          <ellipse cx="290" cy="165" rx="74" ry="30" stroke="#F3D06B" strokeOpacity="0.24" strokeWidth="1" />
          <ellipse cx="185" cy="215" rx="58" ry="22" stroke="#F3D06B" strokeOpacity="0.2" strokeWidth="1" />
        </svg>

        {/* Floating Pink Lotus & Golden Marigold Blooms */}
        {blooms.slice(-12).map((bloom, index) => {
          const isNew = bloom.id === justFloatedId;
          const isSelected = activeSpotlight?.id === bloom.id;
          const isMarigold = bloom.flower === 'marigold';
          return (
            <motion.button
              key={bloom.id}
              type="button"
              onClick={() => setSelectedBloom(bloom)}
              initial={isNew ? { opacity: 0, y: 60, scale: 0.65 } : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: isNew ? 1.05 : 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none z-10"
              style={{ left: `${bloom.x ?? 50}%`, top: `${bloom.y ?? 50}%` }}
              aria-label={`Read blessing from ${bloom.guestName}`}
            >
              <div
                className="diya-float relative flex flex-col items-center"
                style={{ ['--float-delay' as string]: `${(index % 5) * 0.7}s` } as React.CSSProperties}
              >
                <span
                  className="pond-ripple pointer-events-none absolute -bottom-1 w-11 h-4 rounded-full border"
                  style={{ borderColor: `${accentColor}77` }}
                />

                {isMarigold ? (
                  <svg width="38" height="38" viewBox="0 0 44 44" className="drop-shadow-md">
                    <circle cx="22" cy="22" r="15" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.4" />
                    <circle
                      cx="22"
                      cy="22"
                      r="10.5"
                      fill="#FBBF24"
                      stroke="#D97706"
                      strokeWidth="1.2"
                      strokeDasharray="3 2"
                    />
                    <circle cx="22" cy="22" r="4.8" fill="#C2410C" />
                  </svg>
                ) : (
                  <svg width="38" height="38" viewBox="0 0 44 44" className="drop-shadow-md">
                    <ellipse cx="22" cy="30" rx="15" ry="5.5" fill="#166534" opacity="0.85" />
                    <path d="M22,30 Q7,27 4,18 Q14,19 22,30 Z" fill="#DB2777" />
                    <path d="M22,30 Q37,27 40,18 Q30,19 22,30 Z" fill="#DB2777" />
                    <path d="M22,30 Q10,21 9,10 Q18,14 22,30 Z" fill="#F472B6" />
                    <path d="M22,30 Q34,21 35,10 Q26,14 22,30 Z" fill="#F472B6" />
                    <path d="M22,7 Q28,18 22,30 Q16,18 22,7 Z" fill="#FBCFE8" />
                    <circle cx="22" cy="27" r="3.4" fill="#FDE047" />
                  </svg>
                )}

                <span
                  className="mt-0.5 max-w-[90px] truncate px-2 py-0.5 rounded-full text-[9px] font-semibold tracking-wide transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: isSelected ? accentColor : 'rgba(6, 20, 17, 0.88)',
                    color: isSelected ? '#2E0202' : '#FFF8EB',
                    border: `1px solid ${accentColor}77`,
                    boxShadow: isSelected ? `0 0 12px ${accentColor}99` : 'none',
                  }}
                >
                  {bloom.guestName}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Blessing Spotlight Banner */}
      {activeSpotlight && (
        <div
          className="mt-3 rounded-2xl border px-4 py-3 text-left"
          style={{
            backgroundColor: 'rgba(6, 20, 17, 0.78)',
            borderColor: `${accentColor}44`,
          }}
        >
          <p className="font-serif italic text-sm sm:text-base text-[#FFF8EB] leading-relaxed">
            “{activeSpotlight.message}”
          </p>
          <p className="text-[11px] font-semibold mt-1.5" style={{ color: '#F3D06B' }}>
            — {activeSpotlight.guestName} ·{' '}
            {activeSpotlight.flower === 'marigold' ? 'Golden Marigold' : 'Pink Lotus'}
          </p>
        </div>
      )}

      {/* Action Row / Inline Composer */}
      <div className="relative z-10 mt-4">
        {!showComposer ? (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #F3D06B 0%, #D4AF37 100%)',
                color: '#2E0202',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Send a Blessing 🪷
            </button>
            {statusNote && (
              <p className="text-[11px] text-[#E6D6B8] text-center">{statusNote}</p>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleFloatBloom}
            className="space-y-3 rounded-2xl border p-4 text-left"
            style={{
              backgroundColor: 'rgba(46, 2, 2, 0.85)',
              borderColor: `${accentColor}55`,
            }}
          >
            <div className="flex items-center justify-between">
              <p
                className="text-[11px] font-bold uppercase tracking-[0.18em]"
                style={{ color: '#F3D06B' }}
              >
                Float Your Sacred Blessing
              </p>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="text-[#E6D6B8] hover:text-white cursor-pointer"
                aria-label="Close blessing form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              maxLength={40}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Your name (e.g., Arjun & Sneha)"
              className="w-full min-h-[42px] rounded-xl bg-[#FFF8EB] border px-3 py-2 text-xs text-[#2E0909] placeholder:text-[#7A5434] focus:outline-none"
              style={{ borderColor: `${accentColor}66` }}
            />
            <textarea
              required
              rows={2}
              maxLength={180}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your heartfelt wedding blessing..."
              className="w-full rounded-xl bg-[#FFF8EB] border px-3 py-2 text-xs text-[#2E0909] placeholder:text-[#7A5434] focus:outline-none resize-none"
              style={{ borderColor: `${accentColor}66` }}
            />
            {/* Pink Lotus vs Golden Marigold Picker */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedFlower('lotus')}
                aria-pressed={selectedFlower === 'lotus'}
                className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
                style={
                  selectedFlower === 'lotus'
                    ? {
                        backgroundColor: 'rgba(243, 208, 107, 0.22)',
                        borderColor: '#F3D06B',
                        color: '#F3D06B',
                      }
                    : {
                        backgroundColor: 'rgba(255, 248, 235, 0.06)',
                        borderColor: 'rgba(212, 175, 55, 0.3)',
                        color: '#E6D6B8',
                      }
                }
              >
                🪷 Pink Lotus
              </button>
              <button
                type="button"
                onClick={() => setSelectedFlower('marigold')}
                aria-pressed={selectedFlower === 'marigold'}
                className="min-h-[42px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
                style={
                  selectedFlower === 'marigold'
                    ? {
                        backgroundColor: 'rgba(243, 208, 107, 0.22)',
                        borderColor: '#F3D06B',
                        color: '#F3D06B',
                      }
                    : {
                        backgroundColor: 'rgba(255, 248, 235, 0.06)',
                        borderColor: 'rgba(212, 175, 55, 0.3)',
                        color: '#E6D6B8',
                      }
                }
              >
                🌼 Golden Marigold
              </button>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] rounded-xl text-xs font-bold uppercase tracking-[0.16em] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #F3D06B 0%, #D4AF37 100%)',
                color: '#2E0202',
              }}
            >
              {submitting ? 'Floating Blessing...' : 'Float Blessing on Pond →'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
