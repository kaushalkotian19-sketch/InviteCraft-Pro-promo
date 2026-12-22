import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Flame, MapPin, Sparkles, X } from 'lucide-react';
import { BlessingDiya, InvitationData } from '../types';
import { submitBlessingDiya } from '../services/db';
import { formatReadableDate, formatTimeFromDateTime, isSafeHttpUrl } from '../utils/inviteTools';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * 1. Temple Mandap Post-Open Top Garlands & Flickering Brass Diyas
 */
export const TempleMandapTopGarlands: React.FC<{ accentColor?: string }> = ({
  accentColor = '#C5A059',
}) => {
  return (
    <div className="relative w-full overflow-hidden pointer-events-none select-none -mt-4 mb-2" aria-hidden="true">
      {/* Gently Swaying Jasmine & Marigold Toran */}
      <svg
        viewBox="0 0 480 86"
        className="garland-sway w-full h-16 sm:h-20 mx-auto"
        fill="none"
      >
        <path
          d="M8 6 Q120 64 240 16 Q360 64 472 6"
          stroke={accentColor}
          strokeWidth="1.8"
          strokeOpacity="0.85"
        />
        <path
          d="M20 8 Q126 70 240 22 Q354 70 460 8"
          stroke="#FFF7E2"
          strokeWidth="1.2"
          strokeDasharray="3 4"
          strokeOpacity="0.7"
        />
        {[46, 86, 126, 166, 206, 240, 274, 314, 354, 394, 434].map((cx, i) => {
          const isCenter = i === 5;
          const cy = isCenter ? 22 : 24 + Math.sin(((i % 5) / 4) * Math.PI) * 22;
          return (
            <g key={cx}>
              <circle
                cx={cx}
                cy={cy}
                r={isCenter ? 7.5 : i % 2 === 0 ? 6 : 4.6}
                fill={i % 2 === 0 ? '#F59E0B' : '#FFFDF5'}
              />
              <circle
                cx={cx}
                cy={cy}
                r={isCenter ? 3 : 2}
                fill={i % 2 === 0 ? '#EA580C' : accentColor}
              />
            </g>
          );
        })}
      </svg>

      {/* Twin Softly Flickering Temple Brass Diyas */}
      <div className="flex items-center justify-between max-w-xs mx-auto px-4 -mt-3">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center">
            <svg viewBox="0 0 44 48" className="w-8 h-9" fill="none">
              <ellipse cx="22" cy="18" rx="11" ry="12" fill="#FBBF24" fillOpacity="0.24" />
              <path
                className="diya-flame"
                d="M22 6 C26 13 28 17 22 24 C16 17 18 13 22 6 Z"
                fill="#F59E0B"
              />
              <path
                className="diya-flame"
                d="M22 11 C24 15 25 18 22 22 C19 18 20 15 22 11 Z"
                fill="#FFFBEB"
              />
              <path
                d="M8 26 Q22 38 36 26 L32 35 Q22 40 12 35 Z"
                fill={accentColor}
                stroke="#FFF4CC"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
              <ellipse cx="22" cy="38" rx="8" ry="2.2" fill="#78350F" fillOpacity="0.55" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 2. Origami Keepsake Post-Open Interactive 3D Flip-Card
 * Tapping flips smoothly (rotateY(180deg)) between Save the Date Crest (front) and Venue & Timing Details (back).
 */
export const OrigamiFlipSaveTheDateCard: React.FC<{
  invite: InvitationData;
  monogram: string;
  accentColor: string;
}> = ({ invite, monogram, accentColor }) => {
  const [flipped, setFlipped] = useState(false);
  const primaryCeremony = invite.ceremonies[0];

  return (
    <div className="my-8 max-w-sm mx-auto" style={{ perspective: '1100px' }}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        aria-label={flipped ? 'Flip back to Save the Date Crest' : 'Flip card to view Venue and Timing Details'}
        className="relative w-full min-h-[250px] cursor-pointer select-none"
        style={{
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transition: 'transform 720ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Front Face: Save the Date Crest */}
        <div
          className="absolute inset-0 rounded-[24px] p-6 flex flex-col items-center justify-center text-center overflow-hidden shadow-lg"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            background: 'linear-gradient(155deg, #FFFDF9 0%, #F4E9DA 100%)',
            border: `1.5px solid ${accentColor}77`,
          }}
        >
          <span
            className="foil-shimmer-sweep pointer-events-none absolute inset-y-0 w-16"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
            }}
          />
          <p
            className="text-[10px] uppercase tracking-[0.28em] font-semibold mb-3"
            style={{ color: accentColor }}
          >
            Save The Date Crest
          </p>
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl font-semibold mb-3 shadow-inner"
            style={{
              border: `1.5px solid ${accentColor}`,
              color: '#3B2322',
              background: '#FFFDF9',
            }}
          >
            {monogram}
          </div>
          <h3 className="font-serif text-2xl font-semibold text-[#3B2322]">
            {invite.coupleNames}
          </h3>
          <p className="text-xs text-[#775B58] mt-1">
            {formatReadableDate(invite.mainDateTime)}
          </p>
          <span
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.18em] text-white"
            style={{ backgroundColor: accentColor }}
          >
            Tap to Flip for Venue & Timing ↻
          </span>
        </div>

        {/* Back Face: Venue & Timing Details */}
        <div
          className="absolute inset-0 rounded-[24px] p-6 flex flex-col items-center justify-center text-center shadow-lg"
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            background: 'linear-gradient(155deg, #3B2322 0%, #241312 100%)',
            border: `1.5px solid ${accentColor}`,
          }}
        >
          <p
            className="text-[10px] uppercase tracking-[0.26em] font-semibold mb-2"
            style={{ color: '#E8B7BE' }}
          >
            Venue & Timing Details
          </p>
          <h4 className="font-serif text-xl font-semibold text-[#FAF6EE]">
            {primaryCeremony?.venueName || invite.mainCity}
          </h4>
          {primaryCeremony?.venueAddress && (
            <p className="text-xs text-[#DFCEC8] mt-1">{primaryCeremony.venueAddress}</p>
          )}
          <div className="mt-3.5 px-4 py-2 rounded-xl bg-white/8 border border-white/15 text-xs text-[#FAF6EE]">
            {formatReadableDate(invite.mainDateTime)} · {primaryCeremony?.time || formatTimeFromDateTime(invite.mainDateTime)}
          </div>
          {invite.dressCode && (
            <p className="text-[11px] text-[#E8B7BE] mt-2.5">
              Attire: {invite.dressCode}
            </p>
          )}
          <span className="mt-4 text-[10px] uppercase tracking-[0.2em] text-[#DFCEC8]/80">
            Tap to Flip Back ↺
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * 3. On-Demand Celebratory Confetti Burst (Haldi Marigold or Birthday Star/Pastel on RSVP Accept)
 */
export const MarigoldConfettiBurst: React.FC<{
  burstKey: number;
  variant?: 'haldi' | 'birthday';
}> = ({ burstKey, variant = 'haldi' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors =
      variant === 'birthday'
        ? ['#7FA8C9', '#E6B85C', '#7BC4A6', '#E8998D', '#FDE047', '#FFFDF5']
        : ['#EAB308', '#EA580C', '#DB2777', '#FDE047', '#15803D', '#FFF7D6'];
    const particles = Array.from({ length: 84 }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.55;
      const speed = 7 + Math.random() * 11;
      return {
        x: w * 0.5 + (Math.random() - 0.5) * 80,
        y: h * 0.65,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        alpha: 1,
      };
    });

    let rafId = 0;
    let frame = 0;
    const step = () => {
      frame += 1;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.vx *= 0.99;
        p.rot += p.vrot;
        if (frame > 55) p.alpha = Math.max(0, p.alpha - 0.024);
        if (p.alpha > 0.02 && p.y < h + 40) {
          alive += 1;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });
      if (alive > 0 && frame < 150) {
        rafId = window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [burstKey, variant]);

  if (burstKey === 0) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 w-full h-full z-[90]"
      aria-hidden="true"
    />
  );
};

/**
 * 5. Sangeet & Cocktail VIP Pass Post-Open Vinyl Record & Equalizer Sound-Wave Deck
 * Spins vinyl disc and pulses equalizer bars live when audio is unmuted.
 */
export const VinylEqualizerDeck: React.FC<{
  monogram: string;
  accentColor: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
}> = ({ monogram, accentColor, isPlaying, onTogglePlay }) => {
  const eqBars = [
    { dur: '0.62s', delay: '0s', h: 18 },
    { dur: '0.84s', delay: '0.12s', h: 28 },
    { dur: '0.58s', delay: '0.05s', h: 22 },
    { dur: '0.78s', delay: '0.2s', h: 32 },
    { dur: '0.65s', delay: '0.15s', h: 20 },
    { dur: '0.9s', delay: '0.08s', h: 30 },
    { dur: '0.55s', delay: '0.25s', h: 24 },
    { dur: '0.72s', delay: '0.1s', h: 28 },
    { dur: '0.82s', delay: '0.18s', h: 19 },
    { dur: '0.66s', delay: '0.04s', h: 26 },
  ];

  return (
    <div
      className="my-7 max-w-sm mx-auto rounded-[22px] p-4 sm:p-5 flex items-center gap-4 border"
      style={{
        background: 'linear-gradient(145deg, rgba(24,24,29,0.92) 0%, rgba(10,10,14,0.96) 100%)',
        borderColor: `${accentColor}44`,
        boxShadow: `0 18px 40px -18px ${accentColor}40`,
      }}
    >
      {/* Spinning Vinyl Disc */}
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={isPlaying ? 'Pause Sangeet soundtrack' : 'Play Sangeet soundtrack'}
        className="relative w-16 h-16 shrink-0 rounded-full flex items-center justify-center focus:outline-none"
      >
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center ${
            isPlaying ? 'vinyl-spin' : ''
          }`}
          style={{
            background:
              'repeating-radial-gradient(circle at center, #18181B 0px, #18181B 3px, #27272A 4px, #09090B 6px)',
            border: `1.5px solid ${accentColor}88`,
            boxShadow: '0 6px 16px rgba(0,0,0,0.65)',
          }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center font-serif text-[11px] font-semibold"
            style={{ backgroundColor: accentColor, color: '#09090B' }}
          >
            {monogram}
          </div>
        </div>
      </button>

      {/* Equalizer Sound-Wave Bars & Track Info */}
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div>
            <p
              className="text-[9px] font-mono uppercase tracking-[0.22em]"
              style={{ color: accentColor }}
            >
              VIP Lounge Deck
            </p>
            <p className="text-xs font-medium text-white truncate">
              {isPlaying ? 'Now Spinning · Live Beats' : 'Deck Paused · Tap to Spin'}
            </p>
          </div>
          <button
            type="button"
            onClick={onTogglePlay}
            className="px-2.5 py-1 rounded-full text-[9px] font-semibold uppercase tracking-[0.16em] shrink-0 transition"
            style={{
              backgroundColor: isPlaying ? accentColor : 'rgba(255,255,255,0.1)',
              color: isPlaying ? '#09090B' : '#FAF7F2',
            }}
          >
            {isPlaying ? 'Sound On' : 'Unmute'}
          </button>
        </div>

        {/* Equalizer Wave Visualizer */}
        <div className="h-8 flex items-end gap-1.5" aria-hidden="true">
          {eqBars.map((bar, idx) => (
            <span
              key={idx}
              className={isPlaying ? 'eq-bar flex-1 rounded-t-sm' : 'flex-1 rounded-t-sm opacity-35'}
              style={
                {
                  height: `${isPlaying ? bar.h : 7}px`,
                  background: `linear-gradient(180deg, #FFF3CE 0%, ${accentColor} 100%)`,
                  ['--eq-dur' as string]: bar.dur,
                  ['--eq-delay' as string]: bar.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 6. Shubh Griha Pravesh Post-Open Mango-Leaf & Marigold Toran + Twin Flickering Brass Diyas
 */
export const GrihaPraveshToranHeader: React.FC<{ accentColor?: string }> = ({
  accentColor = '#F2C14E',
}) => {
  return (
    <div className="relative w-full overflow-hidden pointer-events-none select-none -mt-4 mb-2" aria-hidden="true">
      {/* Swaying Fresh Mango-Leaf & Marigold Toran */}
      <svg
        viewBox="0 0 480 96"
        className="garland-sway w-full h-18 sm:h-20 mx-auto"
        fill="none"
      >
        <path
          d="M8 10 Q120 66 240 20 Q360 66 472 10"
          stroke={accentColor}
          strokeWidth="2"
          strokeOpacity="0.9"
        />
        {[46, 86, 126, 166, 206, 240, 274, 314, 354, 394, 434].map((cx, i) => {
          const isCenter = i === 5;
          const cy = isCenter ? 22 : 28 + Math.sin(((i % 5) / 4) * Math.PI) * 20;
          return (
            <g key={cx}>
              <path
                d={`M${cx} ${cy} C${cx - 6} ${cy + 9} ${cx - 5} ${cy + 20} ${cx} ${cy + 26} C${cx + 5} ${cy + 20} ${cx + 6} ${cy + 9} ${cx} ${cy} Z`}
                fill="#236B3B"
                stroke="#A7E0B0"
                strokeWidth="0.6"
              />
              <circle
                cx={cx}
                cy={cy}
                r={isCenter ? 7.5 : i % 2 === 0 ? 6 : 5}
                fill={i % 2 === 0 ? '#F59E0B' : '#EA580C'}
              />
              <circle cx={cx} cy={cy} r="2.2" fill="#FEF3C7" />
            </g>
          );
        })}
      </svg>

      {/* Twin Flickering Brass Diyas */}
      <div className="flex items-center justify-between max-w-xs mx-auto px-4 -mt-3">
        {[0, 1].map((idx) => (
          <svg key={idx} viewBox="0 0 44 48" className="w-8 h-9" fill="none">
            <ellipse cx="22" cy="18" rx="11" ry="12" fill="#FBBF24" fillOpacity="0.26" />
            <path
              className="diya-flame"
              d="M22 6 C26 13 28 17 22 24 C16 17 18 13 22 6 Z"
              fill="#F59E0B"
            />
            <path
              className="diya-flame"
              d="M22 11 C24 15 25 18 22 22 C19 18 20 15 22 11 Z"
              fill="#FFFBEB"
            />
            <path
              d="M8 26 Q22 38 36 26 L32 35 Q22 40 12 35 Z"
              fill={accentColor}
              stroke="#FFF4CC"
              strokeOpacity="0.5"
              strokeWidth="0.9"
            />
          </svg>
        ))}
      </div>
    </div>
  );
};

/**
 * 7. Nanhi Kilkari Post-Open Delicate Swaying Floral Swing & Blooming Lotus Arch
 */
export const NanhiKilkariFloralSwing: React.FC<{ accentColor?: string }> = ({
  accentColor = '#F3CCD1',
}) => {
  return (
    <div className="relative w-full overflow-hidden pointer-events-none select-none -mt-3 mb-2" aria-hidden="true">
      <svg
        viewBox="0 0 360 74"
        className="garland-sway w-full max-w-xs h-16 mx-auto"
        fill="none"
      >
        {/* Delicate Floral Swing Ropes */}
        <line x1="78" y1="0" x2="94" y2="54" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.7" />
        <line x1="282" y1="0" x2="266" y2="54" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.7" />
        {/* Floral Vine Arc */}
        <path
          d="M78 16 Q180 68 282 16"
          stroke={accentColor}
          strokeWidth="1.6"
          strokeOpacity="0.82"
        />
        {/* Delicate Pastel Blossoms & Leaves */}
        {[104, 142, 180, 218, 256].map((cx, idx) => {
          const cy = idx === 2 ? 42 : idx === 1 || idx === 3 ? 36 : 26;
          return (
            <g key={cx}>
              <ellipse
                cx={cx - 8}
                cy={cy + 3}
                rx="5"
                ry="2.2"
                transform={`rotate(-22 ${cx - 8} ${cy + 3})`}
                fill="#A7C4B5"
                fillOpacity="0.7"
              />
              <ellipse
                cx={cx + 8}
                cy={cy + 3}
                rx="5"
                ry="2.2"
                transform={`rotate(22 ${cx + 8} ${cy + 3})`}
                fill="#A7C4B5"
                fillOpacity="0.7"
              />
              <circle cx={cx} cy={cy} r={idx === 2 ? 6.5 : 4.8} fill="#FFFDF9" fillOpacity="0.9" />
              <circle cx={cx} cy={cy} r={idx === 2 ? 3.2 : 2.2} fill={accentColor} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/**
 * 8. Mangalya — Bell-Flanked Live Temple Countdown (4 Hanging Arch Pendants + Flanking Brass Bells)
 */
export const JharokhaBellCountdown: React.FC<{
  countdown: { days: number; hours: number; minutes: number; seconds: number; isPast: boolean };
  accentColor?: string;
  isLightSurface?: boolean;
}> = ({ countdown, accentColor = '#D8B467', isLightSurface = false }) => {
  const { t } = useLanguage();
  const units = [
    { label: t.inviteUi.days, value: countdown.days, delay: '0s', chainH: 22 },
    { label: t.inviteUi.hours, value: countdown.hours, delay: '0.6s', chainH: 30 },
    { label: t.inviteUi.mins, value: countdown.minutes, delay: '1.1s', chainH: 26 },
    { label: t.inviteUi.secs, value: countdown.seconds, delay: '1.6s', chainH: 20 },
  ];

  const cardBg = isLightSurface ? 'rgba(255, 252, 245, 0.92)' : 'rgba(42, 7, 13, 0.72)';
  const valueColor = isLightSurface ? '#2C1810' : '#FBF5E9';
  const labelColor = isLightSurface ? '#7C5D3B' : '#E3CFAF';

  return (
    <div className="relative pt-2 pb-1">
      {/* Flanking South Indian Brass Temple Bells (Left & Right) */}
      <div className="pointer-events-none absolute -top-1 left-0 sm:-left-1 z-20 pendant-sway" style={{ ['--sway-delay' as string]: '0.2s' } as React.CSSProperties} aria-hidden="true">
        <svg viewBox="0 0 28 48" className="w-6 h-10 sm:w-7 sm:h-12" fill="none">
          <line x1="14" y1="0" x2="14" y2="14" stroke={accentColor} strokeWidth="1.6" />
          <circle cx="14" cy="14" r="2.2" fill={accentColor} />
          <path d="M14 16 C9 17 7 25 4.5 34 L23.5 34 C21 25 19 17 14 16 Z" fill={accentColor} fillOpacity="0.88" stroke="#FFF4D1" strokeWidth="0.7" />
          <ellipse cx="14" cy="34.5" rx="9.5" ry="2.2" fill={accentColor} />
          <circle cx="14" cy="37.5" r="2.2" fill="#FFF4D1" />
        </svg>
      </div>
      <div className="pointer-events-none absolute -top-1 right-0 sm:-right-1 z-20 pendant-sway" style={{ ['--sway-delay' as string]: '1.2s' } as React.CSSProperties} aria-hidden="true">
        <svg viewBox="0 0 28 48" className="w-6 h-10 sm:w-7 sm:h-12" fill="none">
          <line x1="14" y1="0" x2="14" y2="14" stroke={accentColor} strokeWidth="1.6" />
          <circle cx="14" cy="14" r="2.2" fill={accentColor} />
          <path d="M14 16 C9 17 7 25 4.5 34 L23.5 34 C21 25 19 17 14 16 Z" fill={accentColor} fillOpacity="0.88" stroke="#FFF4D1" strokeWidth="0.7" />
          <ellipse cx="14" cy="34.5" rx="9.5" ry="2.2" fill={accentColor} />
          <circle cx="14" cy="37.5" r="2.2" fill="#FFF4D1" />
        </svg>
      </div>

      {/* Horizontal Brass Hanging Rod */}
      <div
        className="mx-auto w-[94%] h-[2px] rounded-full mb-0"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${accentColor} 14%, ${accentColor} 86%, transparent 100%)`,
        }}
      />

      {/* 4 Hanging Temple Arch Pendants */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3.5 px-4 sm:px-6">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="pendant-sway flex flex-col items-center"
            style={{ ['--sway-delay' as string]: unit.delay } as React.CSSProperties}
          >
            {/* Hanging Gold Chain & Bead */}
            <div className="flex flex-col items-center">
              <span
                className="w-1.5 h-1.5 rounded-full -mt-[4px]"
                style={{ backgroundColor: accentColor }}
              />
              <span
                className="w-[1.5px]"
                style={{
                  height: `${unit.chainH}px`,
                  background: `linear-gradient(180deg, ${accentColor}, ${accentColor}88)`,
                }}
              />
            </div>

            {/* Scalloped Jharokha Arch Pendant */}
            <div
              className="relative w-full pt-4 pb-3 px-1.5 text-center rounded-t-[36px] rounded-b-xl border shadow-md"
              style={{
                backgroundColor: cardBg,
                borderColor: `${accentColor}66`,
                boxShadow: `0 10px 24px rgba(0,0,0,0.22), inset 0 0 12px ${accentColor}1F`,
              }}
            >
              {/* Arch Crown Dot */}
              <span
                className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              <span
                className="block font-serif text-2xl sm:text-3xl font-semibold tabular-nums leading-none mt-1"
                style={{ color: valueColor }}
              >
                {String(unit.value).padStart(2, '0')}
              </span>
              <span
                className="block mt-1.5 text-[9px] uppercase tracking-[0.2em] font-semibold"
                style={{ color: labelColor }}
              >
                {unit.label}
              </span>
            </div>

            {/* Tiny Hanging Temple Bell Tassel */}
            <div className="flex flex-col items-center">
              <span className="w-[1px] h-2" style={{ backgroundColor: `${accentColor}99` }} />
              <span
                className="w-2.5 h-2 rounded-t-full rounded-b-sm"
                style={{ backgroundColor: accentColor }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 9. Mangalya — 4-Chapter Temple Celebration Timeline ("Our Celebrations — Four Auspicious Chapters")
 * Vertical golden thread with numbered wax-seal badges (1-4), scroll-reveal ceremony cards,
 * and View on Map buttons.
 */
export const FourChaptersJharokhaTimeline: React.FC<{
  ceremonies: InvitationData['ceremonies'];
  fallbackMapUrl?: string;
  accentColor?: string;
  isLightSurface?: boolean;
}> = ({ ceremonies, fallbackMapUrl, accentColor = '#D8B467', isLightSurface = false }) => {
  const { translateCeremony } = useLanguage();
  const cardBg = isLightSurface ? 'rgba(255, 253, 248, 0.94)' : 'rgba(54, 10, 18, 0.72)';
  const headingColor = isLightSurface ? '#2C1810' : '#FBF5E9';
  const mutedColor = isLightSurface ? '#6D5446' : '#E3CFAF';
  const sealBg = isLightSurface ? '#8F6A26' : accentColor;
  const sealText = isLightSurface ? '#FFFDF8' : '#26060B';

  return (
    <div className="relative pl-10 sm:pl-12 space-y-5 text-left">
      {/* Continuous Vertical Golden Thread */}
      <div
        className="pointer-events-none absolute left-[17px] sm:left-[19px] top-4 bottom-6 w-[1.5px]"
        style={{
          background: `linear-gradient(180deg, ${accentColor}22 0%, ${accentColor} 12%, ${accentColor} 88%, ${accentColor}22 100%)`,
        }}
        aria-hidden="true"
      />

      {ceremonies.map((ev, index) => {
        const mapHref =
          ev.mapsUrl && isSafeHttpUrl(ev.mapsUrl)
            ? ev.mapsUrl
            : ev.venueName
              ? `https://maps.google.com/?q=${encodeURIComponent(
                  [ev.venueName, ev.venueAddress].filter(Boolean).join(', ')
                )}`
              : fallbackMapUrl;
        const chapterLabel = `Chapter 0${index + 1}`;
        return (
          <motion.article
            key={ev.id || index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
            className="relative rounded-2xl border p-4 sm:p-5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5"
            style={{
              backgroundColor: cardBg,
              borderColor: `${accentColor}4A`,
              boxShadow: '0 10px 28px rgba(0,0,0,0.12)',
            }}
          >
            {/* Numbered Wax-Seal Chapter Badge on the Golden Thread */}
            <div
              className="absolute -left-10 sm:-left-12 top-5 w-9 h-9 rounded-full flex items-center justify-center font-serif text-sm font-bold shadow-md"
              style={{
                background: `radial-gradient(circle at 35% 30%, ${sealBg}, ${isLightSurface ? '#5E4213' : '#9B752E'})`,
                color: sealText,
                border: `2px solid ${isLightSurface ? '#FAF4E8' : '#2C070E'}`,
                boxShadow: `0 0 0 2px ${accentColor}55, 0 6px 16px rgba(0,0,0,0.28)`,
              }}
              aria-label={`Chapter ${index + 1}`}
            >
              {index + 1}
            </div>

            {/* Chapter Heading & Time Pill */}
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="min-w-0">
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.26em]"
                  style={{ color: isLightSurface ? '#8F6A26' : accentColor }}
                >
                  {chapterLabel}
                </p>
                <h4
                  className="font-serif text-xl sm:text-2xl font-semibold leading-snug mt-0.5"
                  style={{ color: headingColor }}
                >
                  {translateCeremony(ev.title)}
                </h4>
              </div>

              {ev.time && (
                <span
                  className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full border tabular-nums"
                  style={{
                    borderColor: `${accentColor}55`,
                    color: isLightSurface ? '#7C5D3B' : accentColor,
                    backgroundColor: `${accentColor}14`,
                  }}
                >
                  {ev.time}
                </span>
              )}
            </div>

            <p className="text-xs font-medium tracking-wide" style={{ color: mutedColor }}>
              {formatReadableDate(ev.date)} · {ev.venueName}
            </p>

            {ev.venueAddress && (
              <p className="text-xs mt-1.5 leading-relaxed opacity-90" style={{ color: mutedColor }}>
                {ev.venueAddress}
              </p>
            )}

            {mapHref && (
              <div
                className="mt-3.5 pt-3 border-t flex items-center justify-end"
                style={{ borderColor: `${accentColor}26` }}
              >
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wide transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: `${accentColor}22`,
                    border: `1px solid ${accentColor}66`,
                    color: isLightSurface ? '#5E4213' : accentColor,
                  }}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Open Google Maps
                </a>
              </div>
            )}
          </motion.article>
        );
      })}
    </div>
  );
};

/**
 * 10. Mangalya — Floating Lotus Diya Wishing Pond (Interactive Guestbook)
 * Shimmering twilight Sacred Wishing Pond below RSVP with illuminated lotus diyas gliding onto
 * the water and anchoring with miniature glowing wish tags.
 * Safeguard: Demo/embedded previews stay strictly in local browser React state (zero Firebase writes);
 * Published live links persist under `invites/{inviteId}/blessings`.
 */
const DEFAULT_SEED_DIYAS: BlessingDiya[] = [
  {
    id: 'seed-diya-1',
    guestName: 'Ajja & Ajji',
    message: 'May your home forever glow with laughter, devotion, and timeless togetherness.',
    createdAt: Date.now() - 86400000 * 2,
    x: 22,
    y: 34,
  },
  {
    id: 'seed-diya-2',
    guestName: 'Meera & Karthik',
    message: 'Counting down the hours to celebrate with you both at TMA Pai Hall!',
    createdAt: Date.now() - 86400000,
    x: 68,
    y: 44,
  },
  {
    id: 'seed-diya-3',
    guestName: 'Rohan Malhotra',
    message: 'Wishing you a lifetime of royal adventures, warmth, and endless love.',
    createdAt: Date.now() - 43200000,
    x: 44,
    y: 68,
  },
];

function computeDiyaPosition(seedText: string, index: number): { x: number; y: number } {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 997;
  }
  const slots = [
    { x: 20, y: 30 },
    { x: 74, y: 34 },
    { x: 46, y: 66 },
    { x: 24, y: 68 },
    { x: 76, y: 66 },
    { x: 50, y: 30 },
    { x: 34, y: 48 },
    { x: 64, y: 50 },
  ];
  const base = slots[index % slots.length];
  const jitterX = ((hash % 9) - 4) * 1.4;
  const jitterY = (((hash >> 3) % 7) - 3) * 1.4;
  return {
    x: Math.max(14, Math.min(86, Math.round(base.x + jitterX))),
    y: Math.max(22, Math.min(78, Math.round(base.y + jitterY))),
  };
}

export const SacredWishingPond: React.FC<{
  invite: InvitationData;
  accentColor?: string;
  isLivePublished: boolean;
}> = ({ invite, accentColor = '#D8B467', isLivePublished }) => {
  const [localDiyas, setLocalDiyas] = useState<BlessingDiya[]>(() =>
    isLivePublished ? [] : DEFAULT_SEED_DIYAS
  );
  const [showComposer, setShowComposer] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justFloatedId, setJustFloatedId] = useState<string | null>(null);
  const [selectedDiya, setSelectedDiya] = useState<BlessingDiya | null>(null);
  const [statusNote, setStatusNote] = useState('');

  // Merge remote blessings (published) with local optimistic diyas (or demo diyas)
  const remoteDiyas = useMemo<BlessingDiya[]>(() => {
    if (!invite.blessings) return [];
    return Object.values(invite.blessings).sort((a, b) => a.createdAt - b.createdAt);
  }, [invite.blessings]);

  const diyas = useMemo<BlessingDiya[]>(() => {
    const source = isLivePublished
      ? remoteDiyas.length > 0 || localDiyas.length > 0
        ? [
            ...remoteDiyas,
            ...localDiyas.filter((ld) => !remoteDiyas.some((rd) => rd.id === ld.id)),
          ]
        : DEFAULT_SEED_DIYAS.slice(0, 2)
      : localDiyas;

    return source.map((item, idx) => {
      if (typeof item.x === 'number' && typeof item.y === 'number') return item;
      const pos = computeDiyaPosition(item.id || item.guestName, idx);
      return { ...item, x: pos.x, y: pos.y };
    });
  }, [isLivePublished, remoteDiyas, localDiyas]);

  const handleFloatDiya = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = guestName.trim();
    const cleanMsg = message.trim();
    if (!cleanName || !cleanMsg || submitting) return;

    setSubmitting(true);
    setStatusNote('');

    const id = `diya_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const pos = computeDiyaPosition(cleanName + id, diyas.length);
    const newDiya: BlessingDiya = {
      id,
      guestName: cleanName,
      message: cleanMsg,
      createdAt: Date.now(),
      x: pos.x,
      y: pos.y,
    };

    try {
      if (isLivePublished && invite.slug) {
        await submitBlessingDiya(invite.slug, newDiya);
      }
      setLocalDiyas((prev) => [...prev, newDiya]);
      setJustFloatedId(id);
      setSelectedDiya(newDiya);
      setGuestName('');
      setMessage('');
      setShowComposer(false);
      setStatusNote(
        isLivePublished
          ? 'Your lotus diya is now floating on the sacred pond.'
          : 'Demo preview: your diya floated locally (live links save wishes permanently).'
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
          'linear-gradient(180deg, #0D1628 0%, #091121 48%, #070D19 100%)',
        borderColor: `${accentColor}4D`,
      }}
    >
      {/* Header */}
      <div className="relative z-10 text-center mb-4">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.3em]"
          style={{ color: accentColor }}
        >
          Interactive Blessings Pond
        </p>
        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FBF5E9] mt-1">
          Sacred Wishing Pond
        </h3>
        <p className="text-xs text-[#C8D0E0] mt-1 max-w-sm mx-auto">
          Tap any glowing lotus diya to read a blessing, or float your own wish across the water.
        </p>
      </div>

      {/* Shimmering Twilight Water Surface */}
      <div
        className="relative w-full h-[270px] sm:h-[300px] rounded-2xl overflow-hidden border"
        style={{
          background:
            'radial-gradient(ellipse at 50% 20%, #192B4A 0%, #0D1930 56%, #070E1D 100%)',
          borderColor: `${accentColor}38`,
          boxShadow: 'inset 0 0 42px rgba(0, 0, 0, 0.55)',
        }}
      >
        {/* Subtle Moonlit Water Shimmer & Ripples */}
        <svg
          viewBox="0 0 400 280"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <ellipse cx="200" cy="40" rx="115" ry="26" fill={accentColor} fillOpacity="0.1" />
          <path d="M40 96 Q120 90 200 96 T360 96" stroke="#9DB5D9" strokeOpacity="0.18" strokeWidth="1" />
          <path d="M20 156 Q110 150 200 156 T380 156" stroke="#9DB5D9" strokeOpacity="0.14" strokeWidth="1" />
          <path d="M55 218 Q135 212 215 218 T355 218" stroke="#9DB5D9" strokeOpacity="0.16" strokeWidth="1" />
        </svg>

        {/* Floating Illuminated Lotus Diyas */}
        {diyas.slice(-14).map((diya, index) => {
          const isNew = diya.id === justFloatedId;
          const isSelected = selectedDiya?.id === diya.id;
          return (
            <motion.button
              key={diya.id}
              type="button"
              onClick={() => setSelectedDiya(diya)}
              initial={isNew ? { opacity: 0, y: 70, scale: 0.72 } : { opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: isNew ? 1.15 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none z-10"
              style={{ left: `${diya.x ?? 50}%`, top: `${diya.y ?? 50}%` }}
              aria-label={`Read blessing from ${diya.guestName}`}
            >
              <div
                className="diya-float relative flex flex-col items-center"
                style={{ ['--float-delay' as string]: `${(index % 5) * 0.7}s` } as React.CSSProperties}
              >
                {/* Concentric Water Ripple */}
                <span
                  className="pond-ripple pointer-events-none absolute -bottom-1 w-11 h-4 rounded-full border"
                  style={{ borderColor: `${accentColor}77` }}
                />

                {/* Illuminated Lotus Diya SVG */}
                <svg width="40" height="32" viewBox="0 0 40 32" fill="none" className="drop-shadow-md">
                  {/* Warm Radial Glow */}
                  <circle cx="20" cy="11" r="10" fill="#FBBF24" fillOpacity={isSelected ? '0.36' : '0.22'} />
                  {/* Flickering Flame */}
                  <path
                    d="M20 4 C22.5 8 23 11 20 13.5 C17 11 17.5 8 20 4 Z"
                    fill="#FDE68A"
                    className="diya-flame"
                  />
                  {/* Lotus Petals */}
                  <path d="M10 20 C13 15 17 16 20 21 C15 22 11 22 10 20 Z" fill="#F4A5AE" fillOpacity="0.9" />
                  <path d="M30 20 C27 15 23 16 20 21 C25 22 29 22 30 20 Z" fill="#F4A5AE" fillOpacity="0.9" />
                  <path d="M13 22 C16 18 24 18 27 22 C24 25 16 25 13 22 Z" fill="#E87989" />
                  {/* Golden Brass Diya Bowl */}
                  <path d="M15 18 H25 L23 22 H17 Z" fill={accentColor} />
                </svg>

                {/* Miniature Glowing Wish Tag */}
                <span
                  className="mt-0.5 max-w-[92px] truncate px-2 py-0.5 rounded-full text-[9px] font-medium tracking-wide transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: isSelected ? accentColor : 'rgba(13, 25, 48, 0.84)',
                    color: isSelected ? '#1B1109' : '#FBF5E9',
                    border: `1px solid ${accentColor}66`,
                    boxShadow: isSelected ? `0 0 12px ${accentColor}99` : 'none',
                  }}
                >
                  {diya.guestName}
                </span>
              </div>
            </motion.button>
          );
        })}

        {/* Expanded Blessing Overlay Card */}
        {selectedDiya && (
          <div className="absolute inset-x-3 bottom-3 z-20 rounded-2xl border p-3.5 backdrop-blur-md bg-[#0C172B]/92 shadow-xl"
            style={{ borderColor: `${accentColor}66` }}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Flame className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                <p className="text-xs font-semibold truncate" style={{ color: accentColor }}>
                  {selectedDiya.guestName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDiya(null)}
                className="p-0.5 rounded-full text-[#C8D0E0] hover:text-white cursor-pointer"
                aria-label="Close blessing"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#FBF5E9] mt-1.5 leading-relaxed font-serif italic">
              “{selectedDiya.message}”
            </p>
          </div>
        )}
      </div>

      {/* Action Row / Inline Composer */}
      <div className="relative z-10 mt-4">
        {!showComposer ? (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedDiya(null);
                setShowComposer(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.16em] shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
              style={{
                backgroundColor: accentColor,
                color: '#1E0D08',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Float a Blessing Diya
            </button>
            {statusNote && (
              <p className="text-[11px] text-[#D8E2F1] text-center">{statusNote}</p>
            )}
          </div>
        ) : (
          <form onSubmit={handleFloatDiya} className="space-y-2.5 bg-[#101D36]/85 border rounded-2xl p-4" style={{ borderColor: `${accentColor}44` }}>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: accentColor }}>
                Light &amp; Float Your Lotus Diya
              </p>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="text-[#B6C2D9] hover:text-white cursor-pointer"
                aria-label="Cancel"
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
              placeholder="Your name (e.g., Ananya & Vikram)"
              className="w-full rounded-xl bg-[#091224] border px-3 py-2 text-xs text-[#FBF5E9] placeholder:text-[#7D8CA8] focus:outline-none"
              style={{ borderColor: `${accentColor}44` }}
            />
            <textarea
              required
              rows={2}
              maxLength={180}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your heartfelt blessing for the couple..."
              className="w-full rounded-xl bg-[#091224] border px-3 py-2 text-xs text-[#FBF5E9] placeholder:text-[#7D8CA8] focus:outline-none resize-none"
              style={{ borderColor: `${accentColor}44` }}
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl text-xs font-semibold uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: accentColor,
                color: '#1E0D08',
              }}
            >
              {submitting ? 'Floating Diya...' : 'Light & Float on Pond →'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};


