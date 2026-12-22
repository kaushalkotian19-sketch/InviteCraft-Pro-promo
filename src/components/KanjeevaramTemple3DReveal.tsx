import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { InvitationData } from '../types';
import { formatReadableDate, playKanjeevaramBellChime } from '../utils/inviteTools';

interface KanjeevaramTemple3DRevealProps {
  invite: InvitationData;
  monogram: string;
  isEmbeddedPreview?: boolean;
  onOpened: () => void;
}

/**
 * Kanjeevaram Heritage — South Indian Temple 3D Door Entrance
 * Twin carved brass-and-teakwood 3D doors (perspective: 1600px) topped with a mango-leaf
 * and marigold toran arch, two gently swaying brass temple bells (ghantas), auspicious
 * Sanskrit header, Web Audio brass temple bell chime, and golden shimmer particle burst.
 */
export const KanjeevaramTemple3DReveal: React.FC<KanjeevaramTemple3DRevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [opening, setOpening] = useState(false);
  const [burstSparks, setBurstSparks] = useState<
    Array<{ id: number; tx: number; ty: number; size: number }>
  >([]);
  const finishTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (finishTimerRef.current !== null) {
        window.clearTimeout(finishTimerRef.current);
      }
    };
  }, []);

  const coverStart = invite.customPalette?.coverStart || '#4A0404';
  const coverEnd = invite.customPalette?.coverEnd || '#240503';
  const accent = invite.customPalette?.accent || '#D4AF37';
  const isLightCover = Boolean(invite.customPalette?.isLightCover);

  const doorSurface = isLightCover
    ? `repeating-linear-gradient(90deg, rgba(139, 98, 28, 0.05) 0px, rgba(139, 98, 28, 0.05) 2px, transparent 2px, transparent 11px), linear-gradient(180deg, ${coverStart} 0%, ${coverEnd} 100%)`
    : `repeating-linear-gradient(90deg, rgba(243, 208, 107, 0.03) 0px, rgba(243, 208, 107, 0.03) 2px, transparent 2px, transparent 11px), linear-gradient(180deg, ${coverStart} 0%, #2B0805 48%, ${coverEnd} 100%)`;

  const handleUnfold = () => {
    if (opening) return;
    setOpening(true);

    if (invite.enableSoundChime !== false) {
      playKanjeevaramBellChime();
    }

    // Spawn 24 radial golden shimmer sparks
    const sparks = Array.from({ length: 24 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 24 + (i % 2 === 0 ? 0.1 : -0.1);
      const dist = 70 + ((i * 29) % 115);
      return {
        id: i,
        tx: Math.round(Math.cos(angle) * dist),
        ty: Math.round(Math.sin(angle) * dist),
        size: 5 + (i % 4) * 1.5,
      };
    });
    setBurstSparks(sparks);

    finishTimerRef.current = window.setTimeout(() => {
      onOpened();
    }, 1550);
  };

  const formattedDate = formatReadableDate(invite.mainDateTime);
  const invocationText = invite.invocation?.trim() || '॥ श्री गणेशाय नमः ॥ • SHUBHAM';

  return (
    <div
      className={`${
        isEmbeddedPreview ? 'absolute' : 'fixed'
      } inset-0 z-40 flex items-center justify-center overflow-hidden select-none`}
      style={{
        perspective: '1600px',
        perspectiveOrigin: '50% 48%',
        background: `radial-gradient(circle at 50% 45%, ${coverStart} 0%, #1C0202 100%)`,
      }}
      role="dialog"
      aria-modal={!isEmbeddedPreview}
      aria-label="Tap to unfold Kanjeevaram temple doors"
    >
      {/* Inner Sanctuary Golden Glow Revealed Behind Doors */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: opening ? 1 : 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(243, 208, 107, 0.48) 0%, rgba(245, 158, 11, 0.18) 38%, rgba(46, 2, 2, 0.92) 78%)',
        }}
        aria-hidden="true"
      />

      {/* Top Carved Gold Arch + Mango-Leaf & Marigold Toran */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 transition-all duration-700"
        style={{
          opacity: opening ? 0 : 1,
          transform: opening ? 'translateY(-24px)' : 'translateY(0)',
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 440 112" className="w-full h-[96px] sm:h-[110px]" preserveAspectRatio="none">
          <defs>
            <linearGradient id="kjArchGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8C6212" />
              <stop offset="28%" stopColor="#F3D06B" />
              <stop offset="50%" stopColor={accent} />
              <stop offset="72%" stopColor="#F3D06B" />
              <stop offset="100%" stopColor="#8C6212" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L440,0 L440,52 Q330,20 220,34 Q110,20 0,52 Z"
            fill="#2A0303"
            stroke="url(#kjArchGold)"
            strokeWidth="2.8"
          />
          <path
            d="M0,44 Q110,14 220,28 Q330,14 440,44"
            fill="none"
            stroke="#F3D06B"
            strokeWidth="1.2"
            strokeDasharray="5 4"
            opacity="0.85"
          />
          {/* Mango Leaves */}
          <g fill="#1B6435" stroke="#3CA35B" strokeWidth="0.7">
            <path d="M26,40 Q15,64 26,80 Q37,64 26,40 Z" />
            <path d="M72,32 Q61,56 72,72 Q83,56 72,32 Z" />
            <path d="M120,27 Q109,51 120,68 Q131,51 120,27 Z" />
            <path d="M168,28 Q157,52 168,69 Q179,52 168,28 Z" />
            <path d="M220,30 Q209,56 220,74 Q231,56 220,30 Z" />
            <path d="M272,28 Q261,52 272,69 Q283,52 272,28 Z" />
            <path d="M320,27 Q309,51 320,68 Q331,51 320,27 Z" />
            <path d="M368,32 Q357,56 368,72 Q379,56 368,32 Z" />
            <path d="M414,40 Q403,64 414,80 Q425,64 414,40 Z" />
          </g>
          {/* Marigold Blooms */}
          {[
            [49, 41, '#F59E0B'],
            [96, 34, '#FB923C'],
            [144, 31, '#F59E0B'],
            [194, 33, '#FBBF24'],
            [246, 33, '#FBBF24'],
            [296, 31, '#F59E0B'],
            [344, 34, '#FB923C'],
            [391, 41, '#F59E0B'],
          ].map(([cx, cy, fill], idx) => (
            <g key={idx}>
              <circle cx={cx as number} cy={cy as number} r="10.5" fill={fill as string} stroke="#FDE68A" strokeWidth="1.2" />
              <circle cx={cx as number} cy={cy as number} r="4.8" fill="#C2410C" />
            </g>
          ))}
          <circle cx="220" cy="18" r="9.5" fill="url(#kjArchGold)" stroke="#3B0404" strokeWidth="1.4" />
          <circle cx="220" cy="18" r="3.5" fill="#3B0404" />
        </svg>
      </div>

      {/* Left & Right Swaying Brass Temple Bells (Ghantas) */}
      <div
        className="pointer-events-none absolute top-9 left-3 sm:left-4 z-25 pendant-sway transition-opacity duration-500"
        style={{
          ['--sway-delay' as string]: '0s',
          opacity: opening ? 0 : 1,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 60 110" className="w-10 h-20 sm:w-12 sm:h-24">
          <defs>
            <linearGradient id="kjBellL" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A6112" />
              <stop offset="40%" stopColor="#FFE694" />
              <stop offset="75%" stopColor={accent} />
              <stop offset="100%" stopColor="#6B480A" />
            </linearGradient>
          </defs>
          <line x1="30" y1="0" x2="30" y2="34" stroke={accent} strokeWidth="2.4" strokeDasharray="4 2" />
          <circle cx="30" cy="36" r="4.5" fill="url(#kjBellL)" />
          <path d="M30,40 C19,43 16,62 9,82 L51,82 C44,62 41,43 30,40 Z" fill="url(#kjBellL)" stroke="#FFF2B8" strokeWidth="0.9" />
          <ellipse cx="30" cy="83" rx="21" ry="4.5" fill="#B5891E" stroke="#FFE694" strokeWidth="1" />
          <circle cx="30" cy="90" r="5" fill="#FFE694" stroke="#7A520B" strokeWidth="1" />
        </svg>
      </div>
      <div
        className="pointer-events-none absolute top-9 right-3 sm:right-4 z-25 pendant-sway transition-opacity duration-500"
        style={{
          ['--sway-delay' as string]: '1.4s',
          opacity: opening ? 0 : 1,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 60 110" className="w-10 h-20 sm:w-12 sm:h-24">
          <defs>
            <linearGradient id="kjBellR" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A6112" />
              <stop offset="40%" stopColor="#FFE694" />
              <stop offset="75%" stopColor={accent} />
              <stop offset="100%" stopColor="#6B480A" />
            </linearGradient>
          </defs>
          <line x1="30" y1="0" x2="30" y2="34" stroke={accent} strokeWidth="2.4" strokeDasharray="4 2" />
          <circle cx="30" cy="36" r="4.5" fill="url(#kjBellR)" />
          <path d="M30,40 C19,43 16,62 9,82 L51,82 C44,62 41,43 30,40 Z" fill="url(#kjBellR)" stroke="#FFF2B8" strokeWidth="0.9" />
          <ellipse cx="30" cy="83" rx="21" ry="4.5" fill="#B5891E" stroke="#FFE694" strokeWidth="1" />
          <circle cx="30" cy="90" r="5" fill="#FFE694" stroke="#7A520B" strokeWidth="1" />
        </svg>
      </div>

      {/* Twin 3D Carved Brass-and-Teakwood Temple Doors */}
      <div
        className="absolute inset-0 flex"
        style={{ transformStyle: 'preserve-3d' }}
        aria-hidden="true"
      >
        {/* Left Carved Door */}
        <div
          className="relative w-1/2 h-full"
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            transform: opening ? 'rotateY(-108deg)' : 'rotateY(0deg)',
            transition: 'transform 1.55s cubic-bezier(0.22, 1, 0.36, 1)',
            backgroundImage: doorSurface,
            borderRight: `2px solid ${accent}`,
            boxShadow: 'inset 0 0 36px rgba(0, 0, 0, 0.65)',
          }}
        >
          <div
            className="absolute inset-3 mr-1.5 rounded border flex flex-col justify-between px-2.5 pt-24 pb-6"
            style={{ borderColor: `${accent}88` }}
          >
            <div className="flex justify-between px-1">
              {[0, 1, 2].map((s) => (
                <span
                  key={s}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #FFF2B8 0%, #D4AF37 58%, #6E4E0D 100%)',
                  }}
                />
              ))}
            </div>
            <div
              className="h-[31%] rounded border flex items-center justify-center"
              style={{
                borderColor: `${accent}66`,
                background: 'linear-gradient(160deg, rgba(74, 16, 10, 0.5), rgba(20, 4, 2, 0.65))',
              }}
            >
              <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-55">
                <circle cx="40" cy="40" r="30" fill="none" stroke={accent} strokeWidth="1.4" />
                <circle cx="40" cy="40" r="19" fill="none" stroke="#F3D06B" strokeWidth="1" strokeDasharray="3 3" />
                <path
                  d="M40,12 Q48,28 40,40 Q32,28 40,12 Z M40,68 Q48,52 40,40 Q32,52 40,68 Z M12,40 Q28,48 40,40 Q28,32 12,40 Z M68,40 Q52,48 40,40 Q52,32 68,40 Z"
                  fill={accent}
                  opacity="0.7"
                />
              </svg>
            </div>
            <div
              className="h-[39%] rounded border flex items-center justify-center"
              style={{
                borderColor: `${accent}66`,
                background: 'linear-gradient(160deg, rgba(74, 16, 10, 0.5), rgba(20, 4, 2, 0.65))',
              }}
            >
              <svg viewBox="0 0 80 110" className="w-14 h-20 opacity-50">
                <path d="M14,96 L14,40 Q40,10 66,40 L66,96 Z" fill="none" stroke={accent} strokeWidth="1.5" />
                <path d="M23,88 L23,46 Q40,24 57,46 L57,88 Z" fill="none" stroke="#F3D06B" strokeWidth="1" />
                <circle cx="40" cy="58" r="7.5" fill="none" stroke={accent} strokeWidth="1.2" />
              </svg>
            </div>
            <div className="flex justify-between px-1">
              {[0, 1, 2].map((s) => (
                <span
                  key={s}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #FFF2B8 0%, #D4AF37 58%, #6E4E0D 100%)',
                  }}
                />
              ))}
            </div>
          </div>
          {/* Brass Ring Knocker */}
          <span
            className="absolute top-1/2 right-4 -translate-y-1/2 w-7 h-7 rounded-full border-[3px]"
            style={{
              borderColor: accent,
              boxShadow: '0 4px 10px rgba(0,0,0,0.65), inset 0 0 6px rgba(243,208,107,0.45)',
            }}
          />
        </div>

        {/* Right Carved Door */}
        <div
          className="relative w-1/2 h-full"
          style={{
            transformOrigin: 'right center',
            transformStyle: 'preserve-3d',
            backfaceVisibility: 'hidden',
            transform: opening ? 'rotateY(108deg)' : 'rotateY(0deg)',
            transition: 'transform 1.55s cubic-bezier(0.22, 1, 0.36, 1)',
            backgroundImage: doorSurface,
            borderLeft: `2px solid ${accent}`,
            boxShadow: 'inset 0 0 36px rgba(0, 0, 0, 0.65)',
          }}
        >
          <div
            className="absolute inset-3 ml-1.5 rounded border flex flex-col justify-between px-2.5 pt-24 pb-6"
            style={{ borderColor: `${accent}88` }}
          >
            <div className="flex justify-between px-1">
              {[0, 1, 2].map((s) => (
                <span
                  key={s}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #FFF2B8 0%, #D4AF37 58%, #6E4E0D 100%)',
                  }}
                />
              ))}
            </div>
            <div
              className="h-[31%] rounded border flex items-center justify-center"
              style={{
                borderColor: `${accent}66`,
                background: 'linear-gradient(160deg, rgba(74, 16, 10, 0.5), rgba(20, 4, 2, 0.65))',
              }}
            >
              <svg viewBox="0 0 80 80" className="w-14 h-14 opacity-55">
                <circle cx="40" cy="40" r="30" fill="none" stroke={accent} strokeWidth="1.4" />
                <circle cx="40" cy="40" r="19" fill="none" stroke="#F3D06B" strokeWidth="1" strokeDasharray="3 3" />
                <path
                  d="M40,12 Q48,28 40,40 Q32,28 40,12 Z M40,68 Q48,52 40,40 Q32,52 40,68 Z M12,40 Q28,48 40,40 Q28,32 12,40 Z M68,40 Q52,48 40,40 Q52,32 68,40 Z"
                  fill={accent}
                  opacity="0.7"
                />
              </svg>
            </div>
            <div
              className="h-[39%] rounded border flex items-center justify-center"
              style={{
                borderColor: `${accent}66`,
                background: 'linear-gradient(160deg, rgba(74, 16, 10, 0.5), rgba(20, 4, 2, 0.65))',
              }}
            >
              <svg viewBox="0 0 80 110" className="w-14 h-20 opacity-50">
                <path d="M14,96 L14,40 Q40,10 66,40 L66,96 Z" fill="none" stroke={accent} strokeWidth="1.5" />
                <path d="M23,88 L23,46 Q40,24 57,46 L57,88 Z" fill="none" stroke="#F3D06B" strokeWidth="1" />
                <circle cx="40" cy="58" r="7.5" fill="none" stroke={accent} strokeWidth="1.2" />
              </svg>
            </div>
            <div className="flex justify-between px-1">
              {[0, 1, 2].map((s) => (
                <span
                  key={s}
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 35% 30%, #FFF2B8 0%, #D4AF37 58%, #6E4E0D 100%)',
                  }}
                />
              ))}
            </div>
          </div>
          {/* Brass Ring Knocker */}
          <span
            className="absolute top-1/2 left-4 -translate-y-1/2 w-7 h-7 rounded-full border-[3px]"
            style={{
              borderColor: accent,
              boxShadow: '0 4px 10px rgba(0,0,0,0.65), inset 0 0 6px rgba(243,208,107,0.45)',
            }}
          />
        </div>
      </div>

      {/* Golden Shimmer Burst Sparks on Unfold */}
      {burstSparks.length > 0 && (
        <div className="pointer-events-none absolute inset-0 z-35 overflow-hidden" aria-hidden="true">
          {burstSparks.map((s) => (
            <motion.span
              key={s.id}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{ x: s.tx, y: s.ty, scale: 0, opacity: 0 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                width: `${s.size}px`,
                height: `${s.size}px`,
                background: 'radial-gradient(circle, #FFF8D6 0%, #F3D06B 55%, #F59E0B 100%)',
                boxShadow: '0 0 10px rgba(243, 208, 107, 0.9)',
              }}
            />
          ))}
        </div>
      )}

      {/* Center Content Overlay (Invocation, Couple Names, Gold Medallion Seal) */}
      <div
        className="relative z-30 flex flex-col items-center justify-between h-full w-full px-6 pt-24 pb-8 text-center transition-all duration-500"
        style={{
          opacity: opening ? 0 : 1,
          transform: opening ? 'scale(1.08)' : 'scale(1)',
          pointerEvents: opening ? 'none' : 'auto',
        }}
      >
        <div className="space-y-1.5">
          <p
            className="font-serif text-xs sm:text-sm font-semibold tracking-[0.16em]"
            style={{
              color: isLightCover ? '#6E4C13' : '#F3D06B',
              textShadow: isLightCover ? 'none' : '0 2px 10px rgba(0,0,0,0.85)',
            }}
          >
            {invocationText}
          </p>
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.24em]"
            style={{ color: isLightCover ? '#8B621D' : '#E8CA7A' }}
          >
            KANJEEVARAM HERITAGE • PLATINUM EDITION
          </p>
          <h2
            className="font-serif text-2xl sm:text-3xl font-bold tracking-wide leading-tight pt-1"
            style={{
              color: isLightCover ? '#380909' : '#FFF8EB',
              textShadow: isLightCover ? 'none' : '0 3px 16px rgba(0,0,0,0.9)',
            }}
          >
            {invite.coupleNames}
          </h2>
        </div>

        {/* Interactive Gold Temple Medallion ("Tap to Unfold") */}
        <button
          type="button"
          onClick={handleUnfold}
          className="group relative w-32 h-32 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center gap-1 cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]"
          style={{
            border: '2.5px solid #F3D06B',
            background:
              'radial-gradient(circle at 34% 28%, #FFF3C4 0%, #D4AF37 36%, #8C6413 80%, #4E3306 100%)',
            boxShadow:
              '0 0 0 6px rgba(46, 2, 2, 0.8), 0 0 0 8px rgba(212, 175, 55, 0.68), 0 16px 38px rgba(0, 0, 0, 0.78), 0 0 34px rgba(243, 208, 107, 0.45)',
          }}
        >
          <span
            className="font-serif text-3xl sm:text-4xl font-bold tracking-wider leading-none"
            style={{ color: '#2B0404', textShadow: '0 1px 0 rgba(255,248,220,0.75)' }}
          >
            {monogram}
          </span>
          <span
            className="text-[9.5px] font-bold uppercase tracking-[0.18em] mt-1"
            style={{ color: '#380606' }}
          >
            Tap to Unfold
          </span>
        </button>

        {/* Bottom Date & Venue Hint */}
        <div className="space-y-1">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.16em]"
            style={{
              color: isLightCover ? '#5E3E10' : '#F3D06B',
              textShadow: isLightCover ? 'none' : '0 2px 8px rgba(0,0,0,0.9)',
            }}
          >
            {[formattedDate, invite.mainCity].filter(Boolean).join(' • ')}
          </p>
          <p
            className="font-serif italic text-xs sm:text-sm"
            style={{ color: isLightCover ? '#5C3A21' : '#E8D2A4' }}
          >
            Tap the temple emblem to swing open the sacred doors
          </p>
        </div>
      </div>
    </div>
  );
};
