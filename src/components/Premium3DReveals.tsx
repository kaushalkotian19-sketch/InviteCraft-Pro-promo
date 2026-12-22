import React, { useEffect, useRef, useState } from 'react';
import { InvitationData } from '../types';
import {
  formatReadableDate,
  playJharokhaOpenSound,
  playSilkVeilOpenSound,
  playWaxSealOpenSound,
} from '../utils/inviteTools';

interface RevealProps {
  invite: InvitationData;
  monogram: string;
  isEmbeddedPreview?: boolean;
  onOpened: () => void;
}

function getRevealColors(
  invite: InvitationData,
  defaults: {
    start: string;
    end: string;
    deep: string;
    accent: string;
    creamAccent: string;
    isLight: boolean;
  }
) {
  const c = invite.customPalette;
  const start = c?.coverStart ?? defaults.start;
  const end = c?.coverEnd ?? defaults.end;
  const deep = c?.deepBg ?? defaults.deep;
  const accent = c?.accent ?? defaults.accent;
  const isLight = c ? c.isLightCover : defaults.isLight;
  const textPrimary = isLight ? '#2C1810' : '#FAF6EE';
  const textMuted = isLight ? '#6B5548' : 'rgba(250, 246, 238, 0.72)';
  return { start, end, deep, accent, isLight, textPrimary, textMuted };
}

/**
 * 1. 3D Parallax Temple Mandap Reveal
 * Layered 3D architectural temple pillars (preserve-3d) that shift in depth on pointer/touch drag & scroll
 * to reveal a glowing floral mandap inside.
 */
export const TempleParallax3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [opening, setOpening] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#6B141A',
    end: '#2A0609',
    deep: '#4C0D12',
    accent: '#C5A059',
    creamAccent: '#8C1D24',
    isLight: false,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleMove = (clientX: number, clientY: number, rect: DOMRect) => {
    if (opening) return;
    const nx = ((clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const triggerOpen = () => {
    if (opening) return;
    setOpening(true);
    if (invite.enableSoundChime !== false) {
      playJharokhaOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 980);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  return (
    <div
      className={`${posClass} overflow-hidden select-none flex items-center justify-center`}
      style={{
        background: `radial-gradient(ellipse at 50% 42%, ${pal.start} 0%, ${pal.end} 82%)`,
        perspective: '1100px',
        opacity: opening ? 0 : 1,
        transition: 'opacity 420ms ease 560ms',
      }}
      onPointerMove={(e) => handleMove(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
      onWheel={(e) => {
        if (Math.abs(e.deltaY) > 12) {
          setTilt((prev) => ({
            x: prev.x,
            y: Math.max(-1, Math.min(1, prev.y + (e.deltaY > 0 ? 0.28 : -0.28))),
          }));
        }
      }}
      onClick={triggerOpen}
      role="button"
      tabIndex={0}
      aria-label="Enter 3D Temple Mandap Invitation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerOpen();
        }
      }}
    >
      {/* 3D Depth Stage */}
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{
          transformStyle: 'preserve-3d',
          transform: opening
            ? 'scale(1.18) translateZ(90px)'
            : `rotateY(${tilt.x * 10}deg) rotateX(${-tilt.y * 7}deg)`,
          transition: opening
            ? 'transform 950ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 180ms ease-out',
        }}
      >
        {/* Back Layer: Glowing Floral Mandap Sanctum */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{
            transform: `translate3d(${-tilt.x * 14}px, ${-tilt.y * 10}px, -40px)`,
            transition: 'transform 200ms ease-out',
          }}
        >
          <div
            className="w-[82%] max-w-sm aspect-[3/4] rounded-t-[160px] flex flex-col items-center justify-center px-6 text-center relative overflow-hidden"
            style={{
              background: `radial-gradient(circle at 50% 35%, ${pal.accent}36 0%, ${pal.start} 55%, ${pal.end} 100%)`,
              border: `1.5px solid ${pal.accent}88`,
              boxShadow: `0 0 70px -10px ${pal.accent}55, inset 0 0 40px ${pal.accent}25`,
            }}
          >
            {/* Radiant Mandap Halo */}
            <div
              className="absolute top-12 w-40 h-40 rounded-full blur-2xl opacity-55"
              style={{ background: `radial-gradient(circle, ${pal.accent} 0%, transparent 72%)` }}
            />
            {invite.invocation && (
              <p
                className="text-[11px] tracking-[0.2em] uppercase mb-2 relative z-10"
                style={{ color: pal.accent }}
              >
                {invite.invocation}
              </p>
            )}
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl font-semibold mb-4 relative z-10"
              style={{
                border: `1.5px solid ${pal.accent}`,
                background: `${pal.end}CC`,
                color: pal.accent,
                boxShadow: `0 0 24px ${pal.accent}55`,
              }}
            >
              {monogram}
            </div>
            <p
              className="text-[10px] tracking-[0.26em] uppercase mb-1.5 relative z-10"
              style={{ color: pal.textMuted }}
            >
              {invite.eventLabel}
            </p>
            <h2
              className="font-serif text-3xl sm:text-4xl font-semibold leading-tight relative z-10"
              style={{ color: pal.textPrimary }}
            >
              {invite.coupleNames}
            </h2>
            <p
              className="text-[11px] tracking-[0.18em] uppercase mt-2.5 relative z-10"
              style={{ color: pal.accent }}
            >
              {formatReadableDate(invite.mainDateTime)}
            </p>
          </div>
        </div>

        {/* Mid Layer: Hanging Marigold & Jasmine Toran Arch */}
        <div
          className="absolute top-0 left-0 right-0 flex justify-center pointer-events-none"
          style={{
            transform: opening
              ? 'translate3d(0, -120%, 40px)'
              : `translate3d(${tilt.x * 16}px, ${tilt.y * 8}px, 32px)`,
            transition: opening ? 'transform 800ms ease-in' : 'transform 160ms ease-out',
          }}
        >
          <svg viewBox="0 0 420 110" className="w-full max-w-md h-24 sm:h-28" fill="none">
            <path
              d="M0 14 Q105 78 210 24 Q315 78 420 14"
              stroke={pal.accent}
              strokeWidth="2.4"
              strokeOpacity="0.85"
            />
            {[40, 75, 110, 145, 180, 210, 240, 275, 310, 345, 380].map((cx, i) => {
              const cy = i === 5 ? 28 : 42 + Math.sin((i / 10) * Math.PI) * 18;
              return (
                <g key={cx}>
                  <circle cx={cx} cy={cy} r={i % 2 === 0 ? 7.5 : 5.5} fill={i % 2 === 0 ? '#F59E0B' : '#FFF7E2'} />
                  <circle cx={cx} cy={cy} r="2.2" fill={i % 2 === 0 ? '#EA580C' : pal.accent} />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Foreground Left Carved Temple Pillar */}
        <div
          className="absolute inset-y-0 left-0 w-[23%] sm:w-[21%] pointer-events-none flex items-stretch"
          style={{
            transform: opening
              ? 'translate3d(-115%, 0, 70px) rotateY(-28deg)'
              : `translate3d(${tilt.x * 26}px, ${tilt.y * 12}px, 65px)`,
            transition: opening
              ? 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'transform 140ms ease-out',
          }}
        >
          <div
            className="w-full h-full relative flex flex-col justify-between py-6 px-2"
            style={{
              background: `linear-gradient(90deg, ${pal.end} 0%, ${pal.start} 62%, ${pal.end} 100%)`,
              borderRight: `2px solid ${pal.accent}AA`,
              boxShadow: '16px 0 36px rgba(0,0,0,0.52)',
            }}
          >
            <div className="h-10 rounded-sm" style={{ border: `1px solid ${pal.accent}66`, background: `${pal.accent}1A` }} />
            <div className="flex-1 my-3 flex flex-col items-center justify-around opacity-65">
              {[0, 1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="w-6 h-6 rotate-45"
                  style={{ border: `1px solid ${pal.accent}`, background: `${pal.accent}20` }}
                />
              ))}
            </div>
            <div className="h-12 rounded-sm" style={{ border: `1px solid ${pal.accent}66`, background: `${pal.accent}1A` }} />
          </div>
        </div>

        {/* Foreground Right Carved Temple Pillar */}
        <div
          className="absolute inset-y-0 right-0 w-[23%] sm:w-[21%] pointer-events-none flex items-stretch"
          style={{
            transform: opening
              ? 'translate3d(115%, 0, 70px) rotateY(28deg)'
              : `translate3d(${tilt.x * 26}px, ${tilt.y * 12}px, 65px)`,
            transition: opening
              ? 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)'
              : 'transform 140ms ease-out',
          }}
        >
          <div
            className="w-full h-full relative flex flex-col justify-between py-6 px-2"
            style={{
              background: `linear-gradient(270deg, ${pal.end} 0%, ${pal.start} 62%, ${pal.end} 100%)`,
              borderLeft: `2px solid ${pal.accent}AA`,
              boxShadow: '-16px 0 36px rgba(0,0,0,0.52)',
            }}
          >
            <div className="h-10 rounded-sm" style={{ border: `1px solid ${pal.accent}66`, background: `${pal.accent}1A` }} />
            <div className="flex-1 my-3 flex flex-col items-center justify-around opacity-65">
              {[0, 1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="w-6 h-6 rotate-45"
                  style={{ border: `1px solid ${pal.accent}`, background: `${pal.accent}20` }}
                />
              ))}
            </div>
            <div className="h-12 rounded-sm" style={{ border: `1px solid ${pal.accent}66`, background: `${pal.accent}1A` }} />
          </div>
        </div>

        {/* Bottom Interactive CTA */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2"
          style={{ transform: 'translate3d(-50%, 0, 90px)' }}
        >
          <span
            className="relative px-6 py-2.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.22em] shadow-xl"
            style={{
              backgroundColor: pal.accent,
              color: pal.isLight ? '#FFFFFF' : '#240508',
            }}
          >
            <span
              className="tap-pulse-ring absolute inset-0 rounded-full"
              style={{ border: `1.5px solid ${pal.accent}` }}
            />
            Tap to Enter 3D Mandap
          </span>
          <span className="text-[10px] tracking-[0.18em] uppercase" style={{ color: pal.textMuted }}>
            Tilt or drag for 3D depth
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * 2. 3D Origami Fold-Out Keepsake Reveal
 * Hinged luxury card panels (rotateY / rotateX with realistic fold shadows) that unfold on tap,
 * with metallic gold foil shimmer gliding across the couple's monogram.
 */
export const OrigamiFold3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [unfolding, setUnfolding] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#F6EEE3',
    end: '#E5D6C3',
    deep: '#4A332A',
    accent: '#B76E79',
    creamAccent: '#8C4E58',
    isLight: true,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerUnfold = () => {
    if (unfolding) return;
    setUnfolding(true);
    if (invite.enableSoundChime !== false) {
      playWaxSealOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 1050);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  return (
    <div
      className={`${posClass} flex flex-col items-center justify-center p-5 select-none overflow-hidden`}
      style={{
        background: `radial-gradient(ellipse at 50% 35%, ${pal.start} 0%, ${pal.end} 82%)`,
        perspective: '1250px',
        opacity: unfolding ? 0 : 1,
        transition: 'opacity 360ms ease 680ms',
      }}
      onClick={triggerUnfold}
      role="button"
      tabIndex={0}
      aria-label="Unfold 3D Origami Keepsake Invitation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerUnfold();
        }
      }}
    >
      <p
        className="text-[10px] uppercase tracking-[0.28em] font-medium mb-4"
        style={{ color: pal.accent }}
      >
        3D Origami Keepsake
      </p>

      {/* Origami Tri-Fold Card Assembly */}
      <div
        className="relative w-full max-w-[300px] aspect-[3/4]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Inner Center Panel (revealed as wings open) */}
        <div
          className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center text-center p-6 overflow-hidden"
          style={{
            background: pal.isLight ? '#FFFDF9' : pal.deep,
            border: `1.5px solid ${pal.accent}77`,
            boxShadow: '0 24px 60px -20px rgba(35, 18, 12, 0.35)',
          }}
        >
          <p className="text-[9px] uppercase tracking-[0.26em] mb-2" style={{ color: pal.accent }}>
            {invite.eventLabel}
          </p>
          <h2 className="font-serif text-3xl font-semibold" style={{ color: pal.textPrimary }}>
            {invite.coupleNames}
          </h2>
          <p className="text-[11px] mt-2" style={{ color: pal.textMuted }}>
            {formatReadableDate(invite.mainDateTime)}
          </p>
        </div>

        {/* Left Hinged Origami Wing */}
        <div
          className="absolute inset-y-0 left-0 w-1/2 rounded-l-2xl overflow-hidden"
          style={{
            transformOrigin: 'left center',
            transform: unfolding ? 'rotateY(-128deg)' : 'rotateY(0deg)',
            transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
            background: `linear-gradient(135deg, ${pal.start} 0%, ${pal.end} 100%)`,
            borderTop: `1.5px solid ${pal.accent}88`,
            borderBottom: `1.5px solid ${pal.accent}88`,
            borderLeft: `1.5px solid ${pal.accent}88`,
            borderRight: `1px solid ${pal.accent}44`,
            boxShadow: unfolding
              ? '-14px 12px 32px rgba(0,0,0,0.28)'
              : 'inset -10px 0 22px rgba(44,24,16,0.08)',
            backfaceVisibility: 'hidden',
          }}
        >
          {/* Diagonal origami crease accent */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background: `linear-gradient(135deg, transparent 48%, ${pal.accent}55 50%, transparent 52%)`,
            }}
          />
        </div>

        {/* Right Hinged Origami Wing */}
        <div
          className="absolute inset-y-0 right-0 w-1/2 rounded-r-2xl overflow-hidden"
          style={{
            transformOrigin: 'right center',
            transform: unfolding ? 'rotateY(128deg)' : 'rotateY(0deg)',
            transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
            background: `linear-gradient(225deg, ${pal.start} 0%, ${pal.end} 100%)`,
            borderTop: `1.5px solid ${pal.accent}88`,
            borderBottom: `1.5px solid ${pal.accent}88`,
            borderRight: `1.5px solid ${pal.accent}88`,
            borderLeft: `1px solid ${pal.accent}44`,
            boxShadow: unfolding
              ? '14px 12px 32px rgba(0,0,0,0.28)'
              : 'inset 10px 0 22px rgba(44,24,16,0.08)',
            backfaceVisibility: 'hidden',
          }}
        >
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background: `linear-gradient(225deg, transparent 48%, ${pal.accent}55 50%, transparent 52%)`,
            }}
          />
        </div>

        {/* Top Hinged Diamond Origami Flap */}
        <div
          className="absolute top-0 inset-x-0 h-[44%] pointer-events-none"
          style={{
            transformOrigin: 'top center',
            transform: unfolding ? 'rotateX(142deg)' : 'rotateX(0deg)',
            transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            background: `linear-gradient(180deg, ${pal.end} 0%, ${pal.start} 100%)`,
            filter: 'drop-shadow(0 8px 14px rgba(44, 24, 16, 0.16))',
            backfaceVisibility: 'hidden',
          }}
        />

        {/* Center Metallic Gold Foil Shimmer Monogram Crest */}
        <div
          className="absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          style={{
            opacity: unfolding ? 0 : 1,
            transform: unfolding ? 'translate(-50%, -50%) scale(0.7)' : 'translate(-50%, -50%) scale(1)',
            transition: 'transform 340ms ease, opacity 320ms ease',
          }}
        >
          <div
            className="relative w-20 h-20 rounded-full flex items-center justify-center overflow-hidden shadow-xl"
            style={{
              background: `linear-gradient(145deg, ${pal.accent} 0%, #DFC085 50%, ${pal.accent} 100%)`,
              border: '2px solid rgba(255,255,255,0.55)',
            }}
          >
            <span className="font-serif text-2xl font-semibold text-white tracking-wider relative z-10">
              {monogram}
            </span>
            {/* Gliding Gold Foil Shimmer */}
            <span
              className="foil-shimmer-sweep absolute inset-y-0 w-10 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.75) 50%, transparent 100%)',
              }}
            />
          </div>
          <span
            className="tap-pulse-ring absolute -inset-2 rounded-full pointer-events-none"
            style={{ border: `1.5px solid ${pal.accent}` }}
          />
        </div>
      </div>

      <div className="mt-6 text-center">
        <p className="font-serif text-xl font-medium" style={{ color: pal.textPrimary }}>
          {invite.coupleNames}
        </p>
        <p
          className="text-[11px] uppercase tracking-[0.22em] mt-1.5 font-medium"
          style={{ color: pal.accent }}
        >
          Tap Seal to Unfold Keepsake
        </p>
      </div>
    </div>
  );
};

/**
 * 3. Haldi Carnival — 3D Mirrorwork Double Doors Reveal
 * Festive mirrorwork-bordered double doors swing open in 3D (rotateY) with a subtle celebratory chime.
 */
export const MirrorworkDoors3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [swinging, setSwinging] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#F5B810',
    end: '#C47E04',
    deep: '#7A4604',
    accent: '#FFF6D6',
    creamAccent: '#B45309',
    isLight: false,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerSwing = () => {
    if (swinging) return;
    setSwinging(true);
    if (invite.enableSoundChime !== false) {
      playJharokhaOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 980);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  const renderMirrorStrip = () => (
    <div className="flex flex-col items-center justify-around h-full py-6">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="w-3.5 h-3.5 rotate-45 block shadow-inner"
          style={{
            background:
              'linear-gradient(135deg, #FFFFFF 0%, #FEF08A 48%, #CBD5E1 100%)',
            border: '1.5px solid #DB2777',
          }}
        />
      ))}
    </div>
  );

  return (
    <div
      className={`${posClass} overflow-hidden select-none flex items-center justify-center`}
      style={{
        background: 'radial-gradient(circle at 50% 45%, #FFFBEB 0%, #FDE68A 65%, #F59E0B 100%)',
        perspective: '1200px',
        opacity: swinging ? 0 : 1,
        transition: 'opacity 380ms ease 580ms',
      }}
      onClick={triggerSwing}
      role="button"
      tabIndex={0}
      aria-label="Swing Open Haldi Carnival Mirrorwork Doors"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerSwing();
        }
      }}
    >
      {/* Sunlit Festive Glow Behind Doors */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#DB2777] font-semibold mb-1.5">
          {invite.eventLabel}
        </p>
        <h2 className="font-serif text-4xl font-semibold text-[#422006]">
          {invite.coupleNames}
        </h2>
      </div>

      {/* Left 3D Mirrorwork Door */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 flex justify-between px-3 sm:px-5"
        style={{
          transformOrigin: 'left center',
          transform: swinging ? 'rotateY(-112deg)' : 'rotateY(0deg)',
          transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
          background: `linear-gradient(160deg, ${pal.start} 0%, ${pal.end} 100%)`,
          borderRight: '2.5px solid #FFF7D6',
          boxShadow: 'inset -12px 0 28px rgba(120, 53, 15, 0.25)',
          backfaceVisibility: 'hidden',
        }}
      >
        {renderMirrorStrip()}
        <div className="my-auto pr-1 sm:pr-2">
          <div className="w-3 h-10 rounded-full bg-[#DB2777] border border-[#FFF7D6]" />
        </div>
      </div>

      {/* Right 3D Mirrorwork Door */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 flex justify-between px-3 sm:px-5"
        style={{
          transformOrigin: 'right center',
          transform: swinging ? 'rotateY(112deg)' : 'rotateY(0deg)',
          transition: 'transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
          background: `linear-gradient(200deg, ${pal.start} 0%, ${pal.end} 100%)`,
          borderLeft: '2.5px solid #FFF7D6',
          boxShadow: 'inset 12px 0 28px rgba(120, 53, 15, 0.25)',
          backfaceVisibility: 'hidden',
        }}
      >
        <div className="my-auto pl-1 sm:pl-2">
          <div className="w-3 h-10 rounded-full bg-[#DB2777] border border-[#FFF7D6]" />
        </div>
        {renderMirrorStrip()}
      </div>

      {/* Center Festive Marigold & Mirrorwork Medallion */}
      <div
        className="relative z-20 flex flex-col items-center text-center px-6"
        style={{
          opacity: swinging ? 0 : 1,
          transform: swinging ? 'scale(0.85)' : 'scale(1)',
          transition: 'opacity 260ms ease, transform 260ms ease',
        }}
      >
        <div
          className="relative w-24 h-24 rounded-full flex items-center justify-center shadow-2xl mb-4"
          style={{
            background: 'radial-gradient(circle, #DB2777 0%, #9D174D 100%)',
            border: '3px solid #FFF7D6',
          }}
        >
          <span className="font-serif text-3xl font-semibold text-[#FFFDF5]">
            {monogram}
          </span>
          <span className="tap-pulse-ring absolute -inset-2 rounded-full border-2 border-[#FFF7D6]" />
        </div>
        <div className="bg-[#422006]/75 backdrop-blur-sm px-5 py-3 rounded-2xl border border-[#FFF7D6]/40">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#FDE047] font-semibold">
            {invite.invocation || '॥ शुभ हल्दी ॥'}
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#FFFDF5] font-semibold mt-0.5">
            {invite.coupleNames}
          </h3>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#FEF3C7] mt-1.5">
            Tap to Swing Open Doors
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * 5. Sangeet & Cocktail VIP Pass — 3D Holographic Metallic Pass Reveal
 * Dark metallic 3D VIP pass with holographic foil sheen tilting in 3D space on touch/drag & scroll.
 */
export const VipPass3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [tilt, setTilt] = useState({ rx: 4, ry: -6, gx: 50, gy: 35 });
  const [unlocking, setUnlocking] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#1B1B1F',
    end: '#09090B',
    deep: '#111114',
    accent: '#C5A059',
    creamAccent: '#8E6D2F',
    isLight: false,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const updateTilt = (clientX: number, clientY: number, rect: DOMRect) => {
    if (unlocking) return;
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * 26,
      ry: (px - 0.5) * 26,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const triggerUnlock = () => {
    if (unlocking) return;
    setUnlocking(true);
    if (invite.enableSoundChime !== false) {
      playWaxSealOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 820);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  return (
    <div
      className={`${posClass} overflow-hidden select-none flex flex-col items-center justify-center p-5`}
      style={{
        background: `radial-gradient(ellipse at 50% 25%, ${pal.start} 0%, #050507 80%)`,
        perspective: '1100px',
        opacity: unlocking ? 0 : 1,
        transition: 'opacity 340ms ease 460ms',
      }}
      onPointerMove={(e) => updateTilt(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
      onWheel={(e) => {
        setTilt((prev) => ({
          ...prev,
          rx: Math.max(-18, Math.min(18, prev.rx + (e.deltaY > 0 ? -4 : 4))),
        }));
      }}
      onClick={triggerUnlock}
      role="button"
      tabIndex={0}
      aria-label="Unlock 3D Sangeet VIP Pass Invitation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerUnlock();
        }
      }}
    >
      {/* Lanyard Strap Accent */}
      <div
        className="w-10 h-7 rounded-t-md -mb-1.5 z-10 border-x border-t"
        style={{
          background: 'linear-gradient(180deg, #27272A 0%, #09090B 100%)',
          borderColor: `${pal.accent}80`,
        }}
      />

      {/* 3D Metallic Holographic VIP Pass */}
      <div
        className="relative w-full max-w-[296px] rounded-[24px] p-6 overflow-hidden"
        style={{
          transformStyle: 'preserve-3d',
          transform: unlocking
            ? 'rotateY(180deg) scale(1.12)'
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: unlocking
            ? 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 140ms ease-out',
          background: `linear-gradient(155deg, ${pal.start} 0%, ${pal.end} 100%)`,
          border: `1.5px solid ${pal.accent}AA`,
          boxShadow: `0 30px 70px -18px rgba(0,0,0,0.85), 0 0 36px -10px ${pal.accent}45`,
        }}
      >
        {/* Dynamic Interactive Holographic Foil Sheen */}
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen opacity-55"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,244,210,0.52) 0%, rgba(197,160,89,0.22) 28%, rgba(168,85,247,0.16) 52%, transparent 74%)`,
          }}
        />
        <span
          className="foil-shimmer-sweep pointer-events-none absolute inset-y-0 w-16"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
          }}
        />

        {/* Lanyard Punch Slot */}
        <div className="mx-auto w-14 h-2 rounded-full bg-black/70 border border-white/15 mb-5" />

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-[0.22em] mb-4" style={{ color: pal.accent }}>
            <span>ALL-ACCESS VIP</span>
            <span>NO. 001</span>
          </div>

          <div
            className="mx-auto w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl font-semibold mb-4"
            style={{
              border: `1.5px solid ${pal.accent}`,
              background: 'rgba(255,255,255,0.04)',
              color: pal.accent,
            }}
          >
            {monogram}
          </div>

          <p className="text-[10px] uppercase tracking-[0.26em] text-slate-300/80 mb-1">
            {invite.eventLabel}
          </p>
          <h2 className="font-serif text-3xl font-semibold text-white tracking-tight">
            {invite.coupleNames}
          </h2>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] mt-2.5" style={{ color: pal.accent }}>
            {formatReadableDate(invite.mainDateTime)}
          </p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 mt-1">
            {invite.mainCity}
          </p>

          {/* Stylized Pass Barcode Divider */}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-[2px] h-5 opacity-60">
              {[2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2].map((w, idx) => (
                <span
                  key={idx}
                  className="h-full block rounded-[1px]"
                  style={{ width: `${w * 2}px`, backgroundColor: pal.accent }}
                />
              ))}
            </div>
            <span
              className="px-3 py-1 rounded-full text-[9px] font-semibold uppercase tracking-[0.2em]"
              style={{ backgroundColor: pal.accent, color: '#09090B' }}
            >
              TAP TO ENTER
            </span>
          </div>
        </div>
      </div>

      <p className="mt-5 text-[10px] uppercase tracking-[0.24em] text-slate-400">
        Tilt or drag card for holographic foil · Tap to unlock
      </p>
    </div>
  );
};

/**
 * 6. Shubh Griha Pravesh — 3D Carved Wooden Entrance Doors with Mango-Leaf Toran & Sacred Kalash
 * Doors swing open (rotateY) to unveil "॥ श्री गणेशाय नमः ॥" and the new home celebration.
 */
export const ToranDoors3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [swinging, setSwinging] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#8B1E1E',
    end: '#460B0B',
    deep: '#5C1111',
    accent: '#F2C14E',
    creamAccent: '#8B1E1E',
    isLight: false,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerOpen = () => {
    if (swinging) return;
    setSwinging(true);
    if (invite.enableSoundChime !== false) {
      playJharokhaOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 1020);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  return (
    <div
      className={`${posClass} overflow-hidden select-none flex items-center justify-center`}
      style={{
        background: 'radial-gradient(circle at 50% 42%, #FFF9EC 0%, #F5E6CA 68%, #E5C898 100%)',
        perspective: '1250px',
        opacity: swinging ? 0 : 1,
        transition: 'opacity 400ms ease 620ms',
      }}
      onClick={triggerOpen}
      role="button"
      tabIndex={0}
      aria-label="Swing Open Shubh Griha Pravesh Carved Doors"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerOpen();
        }
      }}
    >
      {/* Auspicious Sanctum Revealed Behind Wooden Doors */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
        <p className="font-serif text-lg sm:text-xl font-semibold text-[#8B1E1E] mb-1.5">
          {invite.invocation || '॥ श्री गणेशाय नमः ॥'}
        </p>
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#9A6B2F] font-semibold">
          {invite.eventLabel || 'Shubh Griha Pravesh'}
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B180E] mt-1">
          {invite.coupleNames}
        </h2>
      </div>

      {/* Left Carved Wooden Entrance Door */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 flex flex-col justify-between p-3 sm:p-5"
        style={{
          transformOrigin: 'left center',
          transform: swinging ? 'rotateY(-112deg)' : 'rotateY(0deg)',
          transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
          background: `linear-gradient(155deg, ${pal.start} 0%, ${pal.end} 100%)`,
          borderRight: `2px solid ${pal.accent}BB`,
          boxShadow: 'inset -14px 0 32px rgba(24, 6, 4, 0.38)',
          backfaceVisibility: 'hidden',
        }}
      >
        <div
          className="flex-1 rounded-sm border p-2.5 flex flex-col justify-between"
          style={{ borderColor: `${pal.accent}55` }}
        >
          <div className="h-14 rounded-t-full border" style={{ borderColor: `${pal.accent}45` }} />
          <div className="flex items-center justify-end pr-1">
            <span
              className="w-3.5 h-3.5 rounded-full border-2 shadow"
              style={{ borderColor: pal.accent, backgroundColor: `${pal.accent}33` }}
            />
          </div>
          <div className="h-16 rounded-sm border" style={{ borderColor: `${pal.accent}45` }} />
        </div>
      </div>

      {/* Right Carved Wooden Entrance Door */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 flex flex-col justify-between p-3 sm:p-5"
        style={{
          transformOrigin: 'right center',
          transform: swinging ? 'rotateY(112deg)' : 'rotateY(0deg)',
          transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
          background: `linear-gradient(205deg, ${pal.start} 0%, ${pal.end} 100%)`,
          borderLeft: `2px solid ${pal.accent}BB`,
          boxShadow: 'inset 14px 0 32px rgba(24, 6, 4, 0.38)',
          backfaceVisibility: 'hidden',
        }}
      >
        <div
          className="flex-1 rounded-sm border p-2.5 flex flex-col justify-between"
          style={{ borderColor: `${pal.accent}55` }}
        >
          <div className="h-14 rounded-t-full border" style={{ borderColor: `${pal.accent}45` }} />
          <div className="flex items-center justify-start pl-1">
            <span
              className="w-3.5 h-3.5 rounded-full border-2 shadow"
              style={{ borderColor: pal.accent, backgroundColor: `${pal.accent}33` }}
            />
          </div>
          <div className="h-16 rounded-sm border" style={{ borderColor: `${pal.accent}45` }} />
        </div>
      </div>

      {/* Top Hanging Mango-Leaf & Marigold Toran Over Entrance */}
      <div
        className="absolute top-0 inset-x-0 z-20 pointer-events-none flex justify-center"
        style={{
          transform: swinging ? 'translateY(-110%)' : 'translateY(0)',
          transition: 'transform 680ms ease-in',
        }}
      >
        <svg viewBox="0 0 420 96" className="w-full max-w-md h-20 sm:h-24" fill="none">
          <path
            d="M4 12 Q108 66 210 22 Q312 66 416 12"
            stroke="#F2C14E"
            strokeWidth="2.2"
          />
          {[36, 72, 108, 144, 180, 210, 240, 276, 312, 348, 384].map((cx, i) => {
            const cy = i === 5 ? 25 : 36 + Math.sin(((i % 5) / 4) * Math.PI) * 16;
            return (
              <g key={cx}>
                {/* Fresh Mango Leaf */}
                <path
                  d={`M${cx} ${cy - 2} C${cx - 6} ${cy + 8} ${cx - 5} ${cy + 20} ${cx} ${cy + 26} C${cx + 5} ${cy + 20} ${cx + 6} ${cy + 8} ${cx} ${cy - 2} Z`}
                  fill="#236B3B"
                  stroke="#A3D9A5"
                  strokeWidth="0.6"
                />
                {/* Marigold Blossom */}
                <circle cx={cx} cy={cy} r={i % 2 === 0 ? 6.5 : 5} fill={i % 2 === 0 ? '#F59E0B' : '#EA580C'} />
                <circle cx={cx} cy={cy} r="2" fill="#FEF08A" />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Center Sacred Kalash Medallion */}
      <div
        className="relative z-20 flex flex-col items-center text-center px-6"
        style={{
          opacity: swinging ? 0 : 1,
          transform: swinging ? 'scale(0.84)' : 'scale(1)',
          transition: 'opacity 280ms ease, transform 280ms ease',
        }}
      >
        <div
          className="relative w-24 h-24 rounded-full flex flex-col items-center justify-center shadow-2xl mb-4"
          style={{
            background: `radial-gradient(circle, ${pal.start} 0%, ${pal.end} 100%)`,
            border: `2.5px solid ${pal.accent}`,
          }}
        >
          <svg viewBox="0 0 64 64" className="w-12 h-12" fill="none" aria-hidden="true">
            {/* Mango Leaves */}
            <path d="M32 22 C24 14 16 14 14 20 C20 22 26 24 32 24 Z" fill="#2F855A" />
            <path d="M32 22 C40 14 48 14 50 20 C44 22 38 24 32 24 Z" fill="#2F855A" />
            {/* Sacred Coconut */}
            <ellipse cx="32" cy="18" rx="6.5" ry="7.5" fill="#C68642" stroke="#FDE68A" strokeWidth="1" />
            {/* Brass Kalash Vessel */}
            <path
              d="M22 25 H42 L39 30 C46 34 47 46 39 51 H25 C17 46 18 34 25 30 Z"
              fill={pal.accent}
              stroke="#FFF6D6"
              strokeWidth="1.2"
            />
            <circle cx="32" cy="40" r="3.2" fill="#8B1E1E" />
          </svg>
          <span
            className="tap-pulse-ring absolute -inset-2 rounded-full border-2"
            style={{ borderColor: pal.accent }}
          />
        </div>

        <div
          className="px-5 py-3 rounded-2xl border backdrop-blur-sm"
          style={{
            backgroundColor: pal.isLight ? 'rgba(255,253,248,0.88)' : 'rgba(42, 10, 10, 0.78)',
            borderColor: `${pal.accent}66`,
          }}
        >
          <p className="font-serif text-sm font-semibold" style={{ color: pal.isLight ? '#8B1E1E' : pal.accent }}>
            {invite.invocation || '॥ श्री गणेशाय नमः ॥'}
          </p>
          <h3
            className="font-serif text-2xl sm:text-3xl font-semibold mt-0.5"
            style={{ color: pal.textPrimary }}
          >
            {invite.coupleNames}
          </h3>
          <p
            className="text-[10px] uppercase tracking-[0.22em] mt-1.5"
            style={{ color: pal.textMuted }}
          >
            Tap Kalash to Open Doors · {monogram}
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * 7. Nanhi Kilkari — Soft Pastel Silk Ribbon & Blooming Lotus Seal 3D Reveal
 */
export const LotusRibbon3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [untying, setUntying] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#F6E1E4',
    end: '#DFB6BC',
    deep: '#7E464E',
    accent: '#D48C94',
    creamAccent: '#A65660',
    isLight: true,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerUntie = () => {
    if (untying) return;
    setUntying(true);
    if (invite.enableSoundChime !== false) {
      playSilkVeilOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 980);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  return (
    <div
      className={`${posClass} overflow-hidden select-none flex flex-col items-center justify-center p-5`}
      style={{
        background: `radial-gradient(ellipse at 50% 35%, ${pal.start} 0%, ${pal.end} 86%)`,
        perspective: '1150px',
        opacity: untying ? 0 : 1,
        transition: 'opacity 380ms ease 580ms',
      }}
      onClick={triggerUntie}
      role="button"
      tabIndex={0}
      aria-label="Untie Silk Ribbon and Blooming Lotus Seal"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerUntie();
        }
      }}
    >
      {/* Left Pastel Silk Drape */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 pointer-events-none"
        style={{
          transform: untying ? 'translateX(-108%) rotateY(-18deg)' : 'translateX(0)',
          transition: 'transform 860ms cubic-bezier(0.22, 1, 0.36, 1)',
          background: `linear-gradient(125deg, ${pal.start} 0%, ${pal.end} 100%)`,
          borderRight: `1px solid ${pal.accent}55`,
        }}
      />
      {/* Right Pastel Silk Drape */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 pointer-events-none"
        style={{
          transform: untying ? 'translateX(108%) rotateY(18deg)' : 'translateX(0)',
          transition: 'transform 860ms cubic-bezier(0.22, 1, 0.36, 1)',
          background: `linear-gradient(235deg, ${pal.start} 0%, ${pal.end} 100%)`,
          borderLeft: `1px solid ${pal.accent}55`,
        }}
      />

      {/* Horizontal Silk Ribbon Bands */}
      <div
        className="absolute left-0 right-1/2 top-1/2 -translate-y-1/2 h-9 pointer-events-none shadow-sm"
        style={{
          background: `linear-gradient(180deg, rgba(255,255,255,0.45) 0%, ${pal.accent}CC 50%, rgba(255,255,255,0.35) 100%)`,
          transform: untying ? 'translate(-105%, -50%)' : 'translate(0, -50%)',
          transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />
      <div
        className="absolute left-1/2 right-0 top-1/2 -translate-y-1/2 h-9 pointer-events-none shadow-sm"
        style={{
          background: `linear-gradient(180deg, rgba(255,255,255,0.45) 0%, ${pal.accent}CC 50%, rgba(255,255,255,0.35) 100%)`,
          transform: untying ? 'translate(105%, -50%)' : 'translate(0, -50%)',
          transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Center Blooming Lotus Seal */}
      <div
        className="relative z-20 flex flex-col items-center text-center max-w-xs"
        style={{
          transform: untying ? 'scale(1.18)' : 'scale(1)',
          opacity: untying ? 0 : 1,
          transition: 'transform 520ms ease, opacity 420ms ease',
        }}
      >
        <p
          className="text-[10px] uppercase tracking-[0.26em] font-semibold mb-3"
          style={{ color: pal.deep }}
        >
          {invite.eventLabel || 'Godh Bharai · Baby Shower'}
        </p>

        <div
          className="relative w-24 h-24 rounded-full flex items-center justify-center shadow-xl bg-[#FFFDF9] mb-4"
          style={{ border: `2px solid ${pal.accent}` }}
        >
          <svg viewBox="0 0 72 72" className="w-16 h-16" fill="none" aria-hidden="true">
            <path
              d="M36 14 C41 24 41 34 36 44 C31 34 31 24 36 14 Z"
              fill={pal.accent}
              fillOpacity="0.85"
            />
            <path
              d="M36 44 C26 38 19 30 20 20 C29 22 35 31 36 44 Z"
              fill={pal.accent}
              fillOpacity="0.58"
            />
            <path
              d="M36 44 C46 38 53 30 52 20 C43 22 37 31 36 44 Z"
              fill={pal.accent}
              fillOpacity="0.58"
            />
            <path
              d="M36 46 C24 46 14 41 12 32 C22 33 30 39 36 46 Z"
              fill={pal.accent}
              fillOpacity="0.34"
            />
            <path
              d="M36 46 C48 46 58 41 60 32 C50 33 42 39 36 46 Z"
              fill={pal.accent}
              fillOpacity="0.34"
            />
            <circle cx="36" cy="48" r="3" fill="#D4AF37" />
          </svg>
          <span
            className="tap-pulse-ring absolute -inset-2 rounded-full border-2"
            style={{ borderColor: pal.accent }}
          />
        </div>

        <h2 className="font-serif text-3xl font-semibold" style={{ color: pal.textPrimary }}>
          {invite.coupleNames}
        </h2>
        <p className="text-[11px] mt-1" style={{ color: pal.textMuted }}>
          {formatReadableDate(invite.mainDateTime)}
        </p>
        <span
          className="mt-4 px-4 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.2em] text-white shadow"
          style={{ backgroundColor: pal.deep }}
        >
          Tap Lotus Seal to Untie · {monogram}
        </span>
      </div>
    </div>
  );
};

/**
 * 8. Little Star Milestone — 3D Pop-Up Storybook Arch with Floating Golden Stars & Confetti Sparkles
 */
export const StorybookArch3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [opening, setOpening] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#DCEBF7',
    end: '#BFD8EC',
    deep: '#2F5675',
    accent: '#E6B85C',
    creamAccent: '#48769C',
    isLight: true,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const triggerOpen = () => {
    if (opening) return;
    setOpening(true);
    if (invite.enableSoundChime !== false) {
      playWaxSealOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 960);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  return (
    <div
      className={`${posClass} overflow-hidden select-none flex flex-col items-center justify-center p-5`}
      style={{
        background: `radial-gradient(ellipse at 50% 32%, ${pal.start} 0%, ${pal.end} 86%)`,
        perspective: '1200px',
        opacity: opening ? 0 : 1,
        transition: 'opacity 380ms ease 560ms',
      }}
      onClick={triggerOpen}
      role="button"
      tabIndex={0}
      aria-label="Open 3D Pop-Up Storybook Birthday Invitation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerOpen();
        }
      }}
    >
      {/* Floating Golden Stars & Confetti Sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {[
          { top: '12%', left: '16%', size: 18, color: '#E6B85C' },
          { top: '18%', right: '18%', size: 14, color: '#F59E0B' },
          { top: '34%', left: '10%', size: 12, color: '#7BC4A6' },
          { top: '28%', right: '11%', size: 16, color: '#E8998D' },
          { bottom: '20%', left: '15%', size: 14, color: '#E6B85C' },
          { bottom: '18%', right: '16%', size: 18, color: '#E6B85C' },
        ].map((star, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="absolute opacity-80"
            style={{
              top: star.top,
              left: star.left,
              right: star.right,
              bottom: star.bottom,
              width: `${star.size}px`,
              height: `${star.size}px`,
              transform: opening ? 'scale(1.6) translateY(-18px)' : 'scale(1)',
              transition: 'transform 700ms ease',
            }}
            fill={star.color}
          >
            <path d="M12 2L14.6 8.8L22 9.4L16.3 14L18.1 21.2L12 17.3L5.9 21.2L7.7 14L2 9.4L9.4 8.8L12 2Z" />
          </svg>
        ))}
      </div>

      {/* 3D Pop-Up Storybook Arch Stage */}
      <div
        className="relative w-full max-w-[294px] aspect-[3/4] flex items-center justify-center"
        style={{
          transformStyle: 'preserve-3d',
          transform: opening ? 'scale(1.16) rotateX(8deg)' : 'rotateX(4deg)',
          transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Inner Pop-Up Storybook Card */}
        <div
          className="absolute inset-0 rounded-t-[150px] rounded-b-[26px] flex flex-col items-center justify-center text-center px-6 py-8 shadow-2xl"
          style={{
            background: '#FFFDF9',
            border: `2px solid ${pal.accent}`,
            boxShadow: `0 24px 60px -18px ${pal.deep}44`,
          }}
        >
          {/* Decorative Star Crown */}
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mb-3 shadow-inner"
            style={{
              background: `linear-gradient(145deg, #FFF7DB 0%, ${pal.accent}55 100%)`,
              border: `1.5px solid ${pal.accent}`,
            }}
          >
            <svg viewBox="0 0 36 36" className="w-9 h-9" fill={pal.accent} aria-hidden="true">
              <path d="M18 3L21.8 12.6L32 13.4L24.2 19.8L26.7 30L18 24.4L9.3 30L11.8 19.8L4 13.4L14.2 12.6L18 3Z" />
            </svg>
          </div>

          <span
            className="px-3 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-[0.22em] mb-2"
            style={{ backgroundColor: `${pal.accent}28`, color: pal.deep }}
          >
            {invite.eventLabel || 'Turning One · Milestone Birthday'}
          </span>

          <h2 className="font-serif text-3xl font-semibold leading-tight" style={{ color: pal.deep }}>
            {invite.coupleNames}
          </h2>
          <p className="text-[11px] mt-2" style={{ color: '#635B52' }}>
            {formatReadableDate(invite.mainDateTime)}
          </p>

          <span
            className="relative mt-5 px-5 py-2 rounded-full text-[10px] font-semibold uppercase tracking-[0.2em] text-white shadow-md"
            style={{ backgroundColor: pal.deep }}
          >
            <span
              className="tap-pulse-ring absolute inset-0 rounded-full border-2"
              style={{ borderColor: pal.accent }}
            />
            Tap to Open Storybook · {monogram}
          </span>
        </div>

        {/* Left Pop-Up Storybook Gate Leaf */}
        <div
          className="absolute inset-y-0 left-0 w-[18%] rounded-tl-[150px] rounded-bl-[26px] pointer-events-none"
          style={{
            transformOrigin: 'left center',
            transform: opening ? 'rotateY(-125deg)' : 'rotateY(-18deg)',
            transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
            background: `linear-gradient(160deg, ${pal.start} 0%, ${pal.end} 100%)`,
            border: `1.5px solid ${pal.accent}99`,
          }}
        />
        {/* Right Pop-Up Storybook Gate Leaf */}
        <div
          className="absolute inset-y-0 right-0 w-[18%] rounded-tr-[150px] rounded-br-[26px] pointer-events-none"
          style={{
            transformOrigin: 'right center',
            transform: opening ? 'rotateY(125deg)' : 'rotateY(18deg)',
            transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
            background: `linear-gradient(200deg, ${pal.start} 0%, ${pal.end} 100%)`,
            border: `1.5px solid ${pal.accent}99`,
          }}
        />
      </div>
    </div>
  );
};

/**
 * 9. Velvet Soirée — 3D Tiltable Metallic Foil Invitation Card with Champagne Shimmer
 */
export const VelvetFoil3DReveal: React.FC<RevealProps> = ({
  invite,
  monogram,
  isEmbeddedPreview = false,
  onOpened,
}) => {
  const [tilt, setTilt] = useState({ rx: 4, ry: -5, gx: 52, gy: 32 });
  const [opening, setOpening] = useState(false);
  const timerRef = useRef<number | null>(null);

  const pal = getRevealColors(invite, {
    start: '#1E1A17',
    end: '#0C0B0A',
    deep: '#141414',
    accent: '#E2C285',
    creamAccent: '#9A7835',
    isLight: false,
  });

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const updateTilt = (clientX: number, clientY: number, rect: DOMRect) => {
    if (opening) return;
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * 24,
      ry: (px - 0.5) * 24,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const triggerOpen = () => {
    if (opening) return;
    setOpening(true);
    if (invite.enableSoundChime !== false) {
      playWaxSealOpenSound();
    }
    timerRef.current = window.setTimeout(() => {
      onOpened();
    }, 840);
  };

  const posClass = isEmbeddedPreview
    ? 'absolute inset-0 z-40'
    : 'fixed inset-0 z-50';

  return (
    <div
      className={`${posClass} overflow-hidden select-none flex flex-col items-center justify-center p-5`}
      style={{
        background: `radial-gradient(ellipse at 50% 25%, ${pal.start} 0%, ${pal.end} 82%)`,
        perspective: '1150px',
        opacity: opening ? 0 : 1,
        transition: 'opacity 360ms ease 480ms',
      }}
      onPointerMove={(e) => updateTilt(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
      onClick={triggerOpen}
      role="button"
      tabIndex={0}
      aria-label="Open 3D Metallic Foil Velvet Soirée Invitation"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerOpen();
        }
      }}
    >
      {/* 3D Tiltable Champagne Foil Invitation Card */}
      <div
        className="relative w-full max-w-[300px] aspect-[3/4] rounded-[24px] p-6 flex flex-col items-center justify-between text-center overflow-hidden"
        style={{
          transformStyle: 'preserve-3d',
          transform: opening
            ? 'rotateY(180deg) scale(1.12)'
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: opening
            ? 'transform 780ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 140ms ease-out',
          background: `linear-gradient(155deg, ${pal.start} 0%, ${pal.end} 100%)`,
          border: `1.5px solid ${pal.accent}BB`,
          boxShadow: `0 32px 72px -18px rgba(0,0,0,0.72), 0 0 40px -12px ${pal.accent}55`,
        }}
      >
        {/* Reactive Champagne Foil Shimmer Sheen */}
        <div
          className="pointer-events-none absolute inset-0 mix-blend-screen opacity-55"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,244,214,0.58) 0%, rgba(226,194,133,0.24) 32%, transparent 72%)`,
          }}
        />
        <span
          className="foil-shimmer-sweep pointer-events-none absolute inset-y-0 w-16"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,248,225,0.34) 50%, transparent 100%)',
          }}
        />

        {/* Inner Fine Foil Frame */}
        <div
          className="pointer-events-none absolute inset-3 rounded-[16px] border"
          style={{ borderColor: `${pal.accent}55` }}
        />

        <p
          className="relative z-10 text-[9.5px] uppercase tracking-[0.28em] font-medium pt-2"
          style={{ color: pal.accent }}
        >
          {invite.eventLabel || 'Velvet Soirée · Milestone Evening'}
        </p>

        <div className="relative z-10 flex flex-col items-center">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl font-semibold mb-4"
            style={{
              border: `1.5px solid ${pal.accent}`,
              background: pal.isLight ? 'rgba(255,253,248,0.65)' : 'rgba(255,255,255,0.04)',
              color: pal.isLight ? pal.deep : pal.accent,
            }}
          >
            {monogram}
          </div>
          <h2
            className="font-serif text-3xl font-semibold leading-tight"
            style={{ color: pal.textPrimary }}
          >
            {invite.coupleNames}
          </h2>
          <p
            className="text-[11px] font-mono uppercase tracking-[0.18em] mt-2.5"
            style={{ color: pal.isLight ? pal.deep : pal.accent }}
          >
            {formatReadableDate(invite.mainDateTime)}
          </p>
        </div>

        <div className="relative z-10 pb-1">
          <span
            className="relative inline-block px-5 py-2 rounded-full text-[10px] font-semibold uppercase tracking-[0.22em]"
            style={{
              backgroundColor: pal.accent,
              color: '#141414',
            }}
          >
            <span
              className="tap-pulse-ring absolute inset-0 rounded-full border"
              style={{ borderColor: pal.accent }}
            />
            Tap to Open Foil Card
          </span>
        </div>
      </div>

      <p
        className="mt-5 text-[10px] uppercase tracking-[0.24em]"
        style={{ color: pal.textMuted }}
      >
        Tilt card for champagne foil shimmer · Tap to enter
      </p>
    </div>
  );
};



