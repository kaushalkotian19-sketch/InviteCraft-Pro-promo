import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { WeddingTradition } from '../types';

interface SplitCurtainPreloaderProps {
  /** Wait until the live invitation record is loaded before auto-parting (tapping parts immediately) */
  isInviteReady: boolean;
  /** Optional couple names subtly displayed under the golden emblem if already loaded */
  coupleNames?: string;
  /** Wedding tradition — Hindu keeps exact maroon Ganesha curtain; Christian uses muted olive/ivory Cross & laurel */
  tradition?: WeddingTradition;
  /** Whether to show the faith emblem on the curtain (respected in Christian mode) */
  showEmblem?: boolean;
  /** Optional blessing line shown on the Christian curtain */
  blessingText?: string;
}

const CURTAIN_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const AUTO_OPEN_DELAY_MS = 1200;
const PARTING_DURATION_SEC = 1.1;

/**
 * Subtle inline SVG Cross & Botanical Laurel Seal for Christian invitations
 */
const ChristianLaurelSealSvg: React.FC = () => (
  <svg
    viewBox="0 0 120 120"
    className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_6px_18px_rgba(24,32,16,0.28)]"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="curtain-christian-champagne" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#FAF7F0" />
        <stop offset="55%" stopColor="#DFC99B" />
        <stop offset="100%" stopColor="#B89B5B" />
      </radialGradient>
    </defs>
    <circle cx="60" cy="60" r="46" fill="url(#curtain-christian-champagne)" />
    <circle cx="60" cy="60" r="41" fill="#52623D" stroke="#F8F6F0" strokeWidth="1.2" />
    <circle
      cx="60"
      cy="60"
      r="36"
      fill="none"
      stroke="#DFC99B"
      strokeWidth="0.9"
      strokeDasharray="2.5 3.5"
      opacity="0.75"
    />
    {/* Minimalist Cross & Botanical Laurel */}
    <g fill="none" stroke="#F8F6F0" strokeLinecap="round" strokeLinejoin="round">
      <line x1="60" y1="31" x2="60" y2="75" strokeWidth="2.1" />
      <line x1="47" y1="45" x2="73" y2="45" strokeWidth="2.1" />
      <path d="M51 82 C36 77 31 64 31 51" strokeWidth="1.4" stroke="#E8D8B2" />
      <path d="M39 74 L35 69 M35 66 L30 61 M32 58 L36 52" strokeWidth="1.2" stroke="#E8D8B2" />
      <path d="M69 82 C84 77 89 64 89 51" strokeWidth="1.4" stroke="#E8D8B2" />
      <path d="M81 74 L85 69 M85 66 L90 61 M88 58 L84 52" strokeWidth="1.2" stroke="#E8D8B2" />
      <circle cx="60" cy="86" r="1.8" fill="#E8D8B2" stroke="none" />
    </g>
  </svg>
);

/**
 * Intricate inline SVG Antique-Gold Mandala + Lord Ganesha Wax-Seal Emblem
 * Zero external assets — renders instantaneously at crisp vector quality.
 */
const GaneshMandalaSealSvg: React.FC = () => (
  <svg
    viewBox="0 0 120 120"
    className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="curtain-seal-gold" cx="35%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#FFF2BF" />
        <stop offset="45%" stopColor="#E5BD59" />
        <stop offset="82%" stopColor="#B88728" />
        <stop offset="100%" stopColor="#7C5410" />
      </radialGradient>
      <radialGradient id="curtain-seal-inner" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stopColor="#6D1221" />
        <stop offset="75%" stopColor="#420812" />
        <stop offset="100%" stopColor="#2A040A" />
      </radialGradient>
    </defs>

    {/* Outer Mandala Scalloped Wax-Seal Petals */}
    <g fill="url(#curtain-seal-gold)">
      {Array.from({ length: 16 }).map((_, idx) => {
        const angle = idx * 22.5;
        return (
          <ellipse
            key={idx}
            cx="60"
            cy="11"
            rx="4.6"
            ry="8.5"
            transform={`rotate(${angle} 60 60)`}
            opacity={idx % 2 === 0 ? 0.96 : 0.78}
          />
        );
      })}
    </g>

    {/* Beveled Metallic Gold Ring */}
    <circle cx="60" cy="60" r="46" fill="url(#curtain-seal-gold)" />
    <circle cx="60" cy="60" r="41" fill="url(#curtain-seal-inner)" stroke="#FFF0B8" strokeWidth="1.2" />
    <circle
      cx="60"
      cy="60"
      r="36"
      fill="none"
      stroke="#E5BD59"
      strokeWidth="0.9"
      strokeDasharray="2.5 3.5"
      opacity="0.85"
    />

    {/* Inner Lotus Mandala Petals */}
    <g stroke="#F5D67B" strokeWidth="0.85" fill="none" opacity="0.65">
      {Array.from({ length: 8 }).map((_, idx) => (
        <path
          key={idx}
          d="M60 28 C64 34 64 40 60 44 C56 40 56 34 60 28 Z"
          transform={`rotate(${idx * 45} 60 60)`}
        />
      ))}
    </g>

    {/* Stylized Sacred Lord Ganesha Emblem */}
    <g fill="none" stroke="#FCE59B" strokeLinecap="round" strokeLinejoin="round">
      {/* Mukut (Crown) */}
      <path d="M53 42 Q60 32 67 42" strokeWidth="2.1" fill="#E5BD59" fillOpacity="0.28" />
      <circle cx="60" cy="34.5" r="2" fill="#FFF2BF" stroke="none" />
      {/* Sacred Tilak */}
      <line x1="57" y1="45" x2="63" y2="45" strokeWidth="1.3" />
      <line x1="57.5" y1="47.5" x2="62.5" y2="47.5" strokeWidth="1.1" />
      {/* Graceful Ears */}
      <path d="M49 48 C41 47 40 59 47 61" strokeWidth="1.8" />
      <path d="M71 48 C79 47 80 59 73 61" strokeWidth="1.8" />
      {/* Head & Curved Trunk */}
      <path d="M51 47 C51 42 69 42 69 47 C69 55 64 58 61 62 C59 65 59 71 65 73 C69 74 71 71 69 68" strokeWidth="2.4" />
      {/* Seated Posture & Auspicious Lotus Base */}
      <path d="M47 72 C51 66 56 66 58 72" strokeWidth="1.8" />
      <path d="M44 79 Q60 85 76 79" strokeWidth="1.8" />
      <path d="M49 82 Q60 88 71 82" strokeWidth="1.2" opacity="0.85" />
    </g>
  </svg>
);

/**
 * Luxury Split-Curtain Preloader Reveal rendered exclusively on live invitation links (`/?invite=...`).
 * Parts smoothly left & right after 1.2s (or immediately on tap) with Framer Motion, then unmounts cleanly.
 * Strictly gates maroon Ganesha styling behind `tradition === 'hindu'`.
 */
export const SplitCurtainPreloader: React.FC<SplitCurtainPreloaderProps> = ({
  isInviteReady,
  coupleNames,
  tradition = 'hindu',
  showEmblem = true,
  blessingText,
}) => {
  const [phase, setPhase] = useState<'closed' | 'parting' | 'unmounted'>('closed');
  const [minDelayElapsed, setMinDelayElapsed] = useState(false);
  const hasTriggeredRef = useRef(false);

  const isChristian = tradition === 'christian';

  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const triggerParting = useCallback(() => {
    if (hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    setPhase('parting');
  }, []);

  // 1.2s luxury reveal timer
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinDelayElapsed(true);
    }, reducedMotion ? 350 : AUTO_OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  // Auto-part smoothly once both 1.2s elapsed AND invitation content is ready behind the curtains
  useEffect(() => {
    if (minDelayElapsed && isInviteReady && phase === 'closed') {
      triggerParting();
    }
  }, [minDelayElapsed, isInviteReady, phase, triggerParting]);

  // Guaranteed unmount safety fallback after parting finishes so nothing underneath can ever be blocked
  useEffect(() => {
    if (phase !== 'parting') return;
    const unmountTimer = window.setTimeout(() => {
      setPhase('unmounted');
    }, (reducedMotion ? 350 : PARTING_DURATION_SEC * 1000) + 120);
    return () => window.clearTimeout(unmountTimer);
  }, [phase, reducedMotion]);

  if (phase === 'unmounted') {
    return null;
  }

  const isParting = phase === 'parting';
  const duration = reducedMotion ? 0.3 : PARTING_DURATION_SEC;

  const brocadePatternStyle: React.CSSProperties = isChristian
    ? {
        backgroundImage: `
          repeating-linear-gradient(
            90deg,
            rgba(47, 58, 34, 0.25) 0px,
            rgba(101, 118, 76, 0.14) 24px,
            rgba(248, 246, 240, 0.06) 44px,
            rgba(47, 58, 34, 0.22) 72px,
            rgba(92, 108, 68, 0.12) 98px
          ),
          radial-gradient(ellipse 85% 65% at 50% 35%, #65754C 0%, #52623D 58%, #374327 100%)
        `,
      }
    : {
        backgroundImage: `
          repeating-linear-gradient(
            90deg,
            rgba(0, 0, 0, 0.34) 0px,
            rgba(148, 28, 46, 0.14) 24px,
            rgba(245, 208, 118, 0.06) 44px,
            rgba(0, 0, 0, 0.32) 72px,
            rgba(120, 18, 34, 0.12) 98px
          ),
          radial-gradient(ellipse 85% 65% at 50% 35%, #6A1020 0%, #440812 58%, #220308 100%)
        `,
      };

  return (
    <AnimatePresence>
      <div
        className={`fixed inset-0 z-[120] overflow-hidden select-none ${
          isParting ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
        role="dialog"
        aria-modal={!isParting}
        aria-label="Opening wedding invitation"
      >
        {/* LEFT SILK CURTAIN */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: isParting ? '-102%' : '0%' }}
          transition={{ duration, ease: CURTAIN_EASE }}
          onAnimationComplete={() => {
            if (isParting) setPhase('unmounted');
          }}
          style={brocadePatternStyle}
          className="absolute inset-y-0 left-0 w-1/2 overflow-hidden shadow-[14px_0_40px_rgba(0,0,0,0.45)]"
        >
          <svg
            className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <pattern id="royal-brocade-left" width="76" height="76" patternUnits="userSpaceOnUse">
                <path
                  d="M38 6 L46 22 L38 38 L30 22 Z M38 38 L46 54 L38 70 L30 54 Z M6 38 L22 30 L38 38 L22 46 Z M38 38 L54 30 L70 38 L54 46 Z"
                  fill="none"
                  stroke={isChristian ? '#F8F6F0' : '#F5D376'}
                  strokeWidth="1"
                />
                <circle cx="38" cy="38" r="2.2" fill={isChristian ? '#DFC99B' : '#F5D376'} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#royal-brocade-left)" />
          </svg>

          <div
            className={`absolute inset-y-0 right-0 w-[10px] sm:w-[14px] opacity-90 ${
              isChristian
                ? 'bg-gradient-to-l from-[#DFC99B] via-[#F8F6F0] to-[#A98D50]'
                : 'bg-gradient-to-l from-[#D4AF37] via-[#F7DF94] to-[#9E731E]'
            }`}
          />
          <div
            className={`absolute inset-y-0 right-[16px] sm:right-[22px] w-[1.5px] ${
              isChristian ? 'bg-[#F8F6F0]/45' : 'bg-[#F5D376]/55'
            }`}
          />
        </motion.div>

        {/* RIGHT SILK CURTAIN */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: isParting ? '102%' : '0%' }}
          transition={{ duration, ease: CURTAIN_EASE }}
          style={brocadePatternStyle}
          className="absolute inset-y-0 right-0 w-1/2 overflow-hidden shadow-[-14px_0_40px_rgba(0,0,0,0.45)]"
        >
          <svg
            className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none"
            aria-hidden="true"
          >
            <defs>
              <pattern id="royal-brocade-right" width="76" height="76" patternUnits="userSpaceOnUse">
                <path
                  d="M38 6 L46 22 L38 38 L30 22 Z M38 38 L46 54 L38 70 L30 54 Z M6 38 L22 30 L38 38 L22 46 Z M38 38 L54 30 L70 38 L54 46 Z"
                  fill="none"
                  stroke={isChristian ? '#F8F6F0' : '#F5D376'}
                  strokeWidth="1"
                />
                <circle cx="38" cy="38" r="2.2" fill={isChristian ? '#DFC99B' : '#F5D376'} />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#royal-brocade-right)" />
          </svg>

          <div
            className={`absolute inset-y-0 left-0 w-[10px] sm:w-[14px] opacity-90 ${
              isChristian
                ? 'bg-gradient-to-r from-[#DFC99B] via-[#F8F6F0] to-[#A98D50]'
                : 'bg-gradient-to-r from-[#D4AF37] via-[#F7DF94] to-[#9E731E]'
            }`}
          />
          <div
            className={`absolute inset-y-0 left-[16px] sm:left-[22px] w-[1.5px] ${
              isChristian ? 'bg-[#F8F6F0]/45' : 'bg-[#F5D376]/55'
            }`}
          />
        </motion.div>

        {/* CENTER EMBLEM */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={isParting ? { opacity: 0, scale: 1.08 } : { opacity: 1, scale: 1 }}
          transition={{ duration: isParting ? 0.32 : 0.45, ease: CURTAIN_EASE }}
          className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center pointer-events-none"
        >
          <button
            type="button"
            onClick={triggerParting}
            className={`group relative flex flex-col items-center justify-center gap-3.5 pointer-events-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 rounded-3xl p-4 ${
              isChristian ? 'focus-visible:ring-[#F8F6F0]' : 'focus-visible:ring-[#F5D376]'
            }`}
            aria-label="Tap to Open Invitation"
          >
            {isChristian ? (
              <span className="max-w-[290px] text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase text-[#F8F6F0]/92 drop-shadow-[0_2px_8px_rgba(24,32,16,0.45)]">
                {blessingText || 'With the blessing of God and our parents'}
              </span>
            ) : (
              <span className="text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#F5D376] drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                ॥ श्री गणेशाय नमः ॥
              </span>
            )}

            {(!isChristian || showEmblem) && (
              <div className="relative flex items-center justify-center">
                <span
                  className={`tap-pulse-ring absolute inset-0 rounded-full border ${
                    isChristian ? 'border-[#DFC99B]/60' : 'border-[#F5D376]/60'
                  }`}
                  aria-hidden="true"
                />
                <span className="relative transition-transform duration-300 group-hover:scale-105 group-active:scale-95">
                  {isChristian ? <ChristianLaurelSealSvg /> : <GaneshMandalaSealSvg />}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              {coupleNames && (
                <p className="font-serif text-xl sm:text-2xl font-medium text-[#FFFDF8] tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
                  {coupleNames}
                </p>
              )}
              <span
                className={`inline-flex items-center justify-center px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] shadow-[0_8px_22px_-6px_rgba(0,0,0,0.45)] transition-colors border ${
                  isChristian
                    ? 'bg-[#F8F6F0]/92 border-[#DFC99B] text-[#2F3A22] group-hover:bg-white'
                    : 'bg-[#24050A]/85 border-[#E5BD59]/65 text-[#F9E3A0] group-hover:bg-[#360810]'
                }`}
              >
                Tap to Open Invitation
              </span>
            </div>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

