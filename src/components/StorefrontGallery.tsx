import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Film, Globe, Play, RotateCcw, Sparkles, Star, X } from 'lucide-react';
import {
  StorefrontCategory,
  StorefrontTemplate,
  TemplateColorSwatch,
  ThemeId,
  UpiCheckoutDraft,
} from '../types';
import {
  STOREFRONT_CATEGORIES,
  STOREFRONT_TEMPLATES,
  createInviteFromTemplate,
} from '../data/presets';
import { HINDU_VIDEO_INVITES } from '../data/videoInvites';
import { InvitationRenderer } from './InvitationRenderer';
import { HowItWorksWalkthrough } from './HowItWorksWalkthrough';
import { VideoInvitesGrid } from './VideoInvitesGrid';
import { ExpressCardsSection } from './ExpressCardsSection';
import { WeddingComboBanner } from './WeddingComboBanner';
import { OrderModalTarget, VideoComboOrderModal } from './VideoComboOrderModal';
import { useLanguage } from '../i18n/LanguageContext';

interface StorefrontGalleryProps {
  onCustomizeTemplate: (templateId: string, swatchId?: string) => void;
  onOpenBlankBuilder: () => void;
  onProceedToPayment: (draft: UpiCheckoutDraft) => void;
}

const STAGE_TINTS: Record<ThemeId, string> = {
  'gilded-night': '#EDEFF4',
  evermore: '#F4ECE9',
  'royal-heritage': '#F4EDE6',
  'mandapam-ivory': '#F5F0E6',
  'midnight-emerald': '#EBF0EC',
  'pastel-floral': '#F3EDE9',
  'modern-minimalist': '#F0EDE8',
  'temple-mandap-3d': '#F4ECE5',
  'origami-keepsake-3d': '#F5EFE9',
  'haldi-carnival': '#F9F2DF',
  'sangeet-vip-pass': '#ECECEF',
  'shubh-griha-pravesh': '#F5ECE2',
  'nanhi-kilkari': '#F6ECEE',
  'little-star-milestone': '#EDF2F6',
  'velvet-soiree': '#EFECE7',
  'mangalya-temple-keepsake': '#F3EAE1',
  'kanjeevaram-heritage': '#F3E9DF',
  'verdant-heirloom': '#EAEFE4',
  'sindoor-marigold': '#F6EDE4',
};

const CompactDualPhoneStage: React.FC<{
  template: StorefrontTemplate;
  swatch: TemplateColorSwatch;
}> = ({ template, swatch }) => {
  const { language, translatePreviewLabel } = useLanguage();
  const stageBg = STAGE_TINTS[template.theme] ?? '#F4EFE8';
  const coverGradient = `linear-gradient(160deg, ${swatch.coverStart} 0%, ${swatch.coverEnd} 100%)`;
  const coverTextColor = swatch.isLightCover ? '#2A1D12' : '#FAF5EC';
  const accentBorder = swatch.isLightCover
    ? `${swatch.accent}66`
    : `${swatch.accent}78`;
  const translatedEventLine = translatePreviewLabel(template.previewEventLabel);

  return (
    <div
      className="relative rounded-lg aspect-[4/3] px-2.5 sm:px-3.5 py-2.5 sm:py-3 overflow-hidden flex items-center justify-center"
      style={{ backgroundColor: stageBg }}
    >
      {/* Soft Silk Ambient Sheen */}
      <div
        className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl opacity-45"
        style={{ backgroundColor: swatch.dotHex }}
        aria-hidden="true"
      />

      {/* Two Staggered Floating Mini Phone Mockups */}
      <div className="relative z-10 w-full max-w-[168px] sm:max-w-[196px] grid grid-cols-2 gap-2 sm:gap-2.5 items-center">
        {/* LEFT MINI PHONE (HIGHER): CLOSED COVER / ENVELOPE / GATES */}
        <div className="-translate-y-1.5 sm:-translate-y-2 transition-transform duration-300 ease-out group-hover:-translate-y-2.5">
          <div className="w-full aspect-[9/15.2] rounded-[11px] sm:rounded-[13px] p-[2.5px] sm:p-[3px] bg-[#221D1A] shadow-[0_12px_24px_-8px_rgba(44,24,16,0.34)] ring-1 ring-black/10">
            <div
              className="relative w-full h-full rounded-[8.5px] sm:rounded-[10px] overflow-hidden flex flex-col items-center justify-center text-center transition-colors duration-200"
              style={{ background: coverGradient }}
            >
              {/* Mini Dynamic Notch */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 z-30 w-4 sm:w-5 h-[3px] rounded-full bg-black/70" />

              {/* Cover Variant 1: Royal Jharokha Palace Gates */}
              {template.revealStyle === 'jharokha' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <rect
                      x="7"
                      y="9"
                      width="106"
                      height="182"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.72"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="60"
                      y1="9"
                      x2="60"
                      y2="191"
                      stroke={swatch.accent}
                      strokeOpacity="0.85"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M60,30 C52,30 46,37 40,44 C32,42 24,50 22,62 C16,68 14,78 14,92 L14,176 L106,176 L106,92 C106,78 104,68 98,62 C96,50 88,42 80,44 C74,37 68,30 60,30 Z"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.82"
                      strokeWidth="1.5"
                    />
                    <circle cx="52" cy="102" r="2.5" fill={swatch.accent} />
                    <circle cx="68" cy="102" r="2.5" fill={swatch.accent} />
                  </svg>

                  <div className="relative z-10 flex flex-col items-center gap-1 mt-1">
                    <div
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shadow-sm"
                      style={{
                        borderColor: swatch.accent,
                        backgroundColor: swatch.isLightCover ? '#FFFDF8' : swatch.coverEnd,
                      }}
                    >
                      <span
                        className="font-serif text-[7px] sm:text-[8px] font-semibold leading-none"
                        style={{ color: swatch.isLightCover ? swatch.creamAccent : swatch.accent }}
                      >
                        {template.previewMonogram}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 2: Gold Wax-Sealed Envelope */}
              {template.revealStyle === 'wax-seal' && (
                <>
                  {template.theme === 'gilded-night' && !swatch.isLightCover && (
                    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                      <span className="absolute top-3 left-2 w-1 h-1.5 rounded-full bg-[#FFCE72]/80" />
                      <span className="absolute top-5 right-2.5 w-1 h-1 rounded-full bg-[#FFE2A2]/80" />
                      <span className="absolute bottom-4 left-2.5 w-1 h-1.5 rounded-full bg-[#F5B756]/75" />
                    </div>
                  )}
                  <div className="relative z-10 w-[82%] flex flex-col items-center gap-1.5 mt-1">
                    <p
                      className="font-serif text-[6.5px] sm:text-[7.5px] font-semibold leading-none truncate max-w-full"
                      style={{ color: coverTextColor }}
                    >
                      {template.previewCoupleNames}
                    </p>
                    <div
                      className="relative w-full aspect-[4/3] rounded-[3px] border overflow-hidden shadow-sm"
                      style={{
                        borderColor: accentBorder,
                        backgroundColor: swatch.isLightCover
                          ? 'rgba(255,253,248,0.82)'
                          : 'rgba(0,0,0,0.22)',
                      }}
                    >
                      <svg
                        viewBox="0 0 120 90"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,0 L60,48 L120,0"
                          fill="none"
                          stroke={swatch.accent}
                          strokeOpacity="0.82"
                          strokeWidth="1.6"
                        />
                        <path
                          d="M0,90 L60,42 L120,90"
                          fill="none"
                          stroke={swatch.accent}
                          strokeOpacity="0.45"
                          strokeWidth="1.3"
                        />
                      </svg>
                      <div
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center shadow border"
                        style={{
                          background: `radial-gradient(circle at 35% 30%, #F9E5AE, ${swatch.accent})`,
                          borderColor: '#FBF0CC',
                        }}
                      >
                        <span className="font-serif text-[5.5px] sm:text-[6.5px] font-bold text-[#1A1108] leading-none">
                          {template.previewMonogram}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 3: Floral Silk Veil */}
              {template.revealStyle === 'silk-veil' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <line
                      x1="60"
                      y1="0"
                      x2="60"
                      y2="200"
                      stroke={swatch.accent}
                      strokeOpacity="0.55"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M52,14 C46,54 54,96 48,140 C44,168 52,186 50,198"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.48"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M68,14 C74,54 66,96 72,140 C76,168 68,186 70,198"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.48"
                      strokeWidth="1.3"
                    />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center gap-1 mt-1">
                    <div
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shadow-sm"
                      style={{
                        backgroundColor: '#FFFDF9',
                        borderColor: swatch.accent,
                      }}
                    >
                      <span
                        className="font-serif text-[7px] sm:text-[8px] font-semibold leading-none"
                        style={{ color: swatch.creamAccent }}
                      >
                        {template.previewMonogram}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 4: 3D Parallax Temple Mandap Pillars */}
              {template.revealStyle === 'temple-parallax-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    {/* Left & Right 3D Temple Pillars */}
                    <rect x="0" y="0" width="24" height="200" fill={swatch.coverEnd} fillOpacity="0.92" />
                    <rect x="96" y="0" width="24" height="200" fill={swatch.coverEnd} fillOpacity="0.92" />
                    <line x1="24" y1="0" x2="24" y2="200" stroke={swatch.accent} strokeWidth="1.6" />
                    <line x1="96" y1="0" x2="96" y2="200" stroke={swatch.accent} strokeWidth="1.6" />
                    {/* Hanging Marigold Toran */}
                    <path d="M18 18 Q60 44 102 18" stroke={swatch.accent} strokeWidth="1.5" fill="none" />
                    <circle cx="42" cy="28" r="3" fill="#F59E0B" />
                    <circle cx="60" cy="31" r="3.2" fill="#FFF7E2" />
                    <circle cx="78" cy="28" r="3" fill="#F59E0B" />
                    {/* Inner Mandap Sanctum Arch */}
                    <path
                      d="M32 182 V82 C32 58 60 46 60 46 C60 46 88 58 88 82 V182"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.72"
                      strokeWidth="1.3"
                    />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center gap-1 mt-4">
                    <div
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center shadow"
                      style={{
                        borderColor: swatch.accent,
                        backgroundColor: swatch.isLightCover ? '#FFFDF8' : swatch.coverEnd,
                      }}
                    >
                      <span
                        className="font-serif text-[7px] sm:text-[8px] font-semibold leading-none"
                        style={{ color: swatch.isLightCover ? swatch.creamAccent : swatch.accent }}
                      >
                        {template.previewMonogram}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 5: 3D Origami Fold-Out Keepsake */}
              {template.revealStyle === 'origami-fold-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <line x1="60" y1="0" x2="60" y2="200" stroke={swatch.accent} strokeOpacity="0.5" strokeWidth="1.2" />
                    <path d="M0 0 L60 88 L120 0" fill={swatch.coverEnd} fillOpacity="0.38" stroke={swatch.accent} strokeOpacity="0.7" strokeWidth="1.3" />
                    <path d="M0 200 L60 112 L120 200" fill="none" stroke={swatch.accent} strokeOpacity="0.35" strokeWidth="1.1" />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shadow-md border border-white/60"
                      style={{
                        background: `linear-gradient(135deg, ${swatch.accent}, #E5C88B)`,
                      }}
                    >
                      <span className="font-serif text-[7px] sm:text-[8px] font-bold text-white leading-none">
                        {template.previewMonogram}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 7: Haldi Carnival 3D Mirrorwork Doors */}
              {template.revealStyle === 'mirrorwork-doors-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <line x1="60" y1="0" x2="60" y2="200" stroke="#FFF7D6" strokeWidth="1.8" />
                    {[28, 62, 96, 130, 164].map((cy) => (
                      <g key={cy}>
                        <polygon points={`18,${cy - 5} 23,${cy} 18,${cy + 5} 13,${cy}`} fill="#FFFFFF" stroke="#DB2777" strokeWidth="1" />
                        <polygon points={`102,${cy - 5} 107,${cy} 102,${cy + 5} 97,${cy}`} fill="#FFFFFF" stroke="#DB2777" strokeWidth="1" />
                      </g>
                    ))}
                  </svg>
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-[#DB2777] border-2 border-[#FFF7D6] flex items-center justify-center shadow-md">
                      <span className="font-serif text-[7.5px] font-semibold text-white leading-none">
                        {template.previewMonogram}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 8: Sangeet & Cocktail 3D VIP Pass */}
              {template.revealStyle === 'vip-pass-3d' && (
                <div
                  className="relative z-10 w-[80%] h-[78%] rounded-md border flex flex-col items-center justify-between py-2 px-1.5 overflow-hidden shadow-lg"
                  style={{
                    borderColor: swatch.accent,
                    background: `linear-gradient(145deg, ${swatch.coverStart}, ${swatch.coverEnd})`,
                  }}
                >
                  <div
                    className="pointer-events-none absolute -inset-2 opacity-35"
                    style={{
                      background:
                        'linear-gradient(125deg, transparent 30%, rgba(255,245,210,0.6) 50%, transparent 70%)',
                    }}
                  />
                  <div className="w-5 h-1 rounded-full bg-black/70 border border-white/20" />
                  <span className="font-mono text-[4.5px] tracking-[0.2em]" style={{ color: swatch.accent }}>
                    VIP PASS
                  </span>
                  <div
                    className="w-6 h-6 rounded-full border flex items-center justify-center"
                    style={{ borderColor: swatch.accent }}
                  >
                    <span className="font-serif text-[7px] font-semibold" style={{ color: swatch.accent }}>
                      {template.previewMonogram}
                    </span>
                  </div>
                  <div className="w-full h-1.5 flex items-center justify-center gap-[1px] opacity-70">
                    {[1, 2, 1, 2, 1, 1, 2, 1, 2].map((w, idx) => (
                      <span key={idx} className="h-full block" style={{ width: `${w}px`, backgroundColor: swatch.accent }} />
                    ))}
                  </div>
                </div>
              )}

              {/* Cover Variant 9: Shubh Griha Pravesh 3D Toran Doors & Kalash */}
              {template.revealStyle === 'toran-doors-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    {/* Carved Wooden Door Seam & Inner Panels */}
                    <line x1="60" y1="22" x2="60" y2="192" stroke={swatch.accent} strokeWidth="1.6" />
                    <rect x="8" y="34" width="46" height="150" fill="none" stroke={swatch.accent} strokeOpacity="0.55" strokeWidth="1.2" />
                    <rect x="66" y="34" width="46" height="150" fill="none" stroke={swatch.accent} strokeOpacity="0.55" strokeWidth="1.2" />
                    {/* Mango-Leaf & Marigold Toran */}
                    <path d="M4 16 Q60 44 116 16" stroke={swatch.accent} strokeWidth="1.6" fill="none" />
                    {[28, 48, 60, 72, 92].map((cx, i) => (
                      <g key={cx}>
                        <path d={`M${cx} 28 L${cx - 4} 38 L${cx} 43 L${cx + 4} 38 Z`} fill="#236B3B" />
                        <circle cx={cx} cy={i === 2 ? 30 : 27} r="3.2" fill={i % 2 === 0 ? '#F59E0B' : '#EA580C'} />
                      </g>
                    ))}
                  </svg>
                  <div className="relative z-10 flex flex-col items-center mt-4">
                    <div
                      className="w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-md"
                      style={{
                        borderColor: swatch.accent,
                        backgroundColor: swatch.isLightCover ? '#FFFDF8' : swatch.coverEnd,
                      }}
                    >
                      <span
                        className="font-serif text-[7px] font-semibold leading-none"
                        style={{ color: swatch.isLightCover ? swatch.creamAccent : swatch.accent }}
                      >
                        {template.previewMonogram}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 10: Nanhi Kilkari Silk Ribbon & Blooming Lotus Seal */}
              {template.revealStyle === 'lotus-ribbon-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <line x1="60" y1="0" x2="60" y2="200" stroke={swatch.accent} strokeOpacity="0.45" strokeWidth="1.1" />
                    <rect x="0" y="92" width="120" height="16" fill={swatch.accent} fillOpacity="0.55" />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center">
                    <div
                      className="w-7 h-7 rounded-full bg-[#FFFDF9] border flex items-center justify-center shadow"
                      style={{ borderColor: swatch.accent }}
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill={swatch.accent} aria-hidden="true">
                        <path d="M12 4 C14 9 14 14 12 18 C10 14 10 9 12 4 Z" />
                        <path d="M12 18 C7 15 5 11 6 7 C9 8 11 12 12 18 Z" fillOpacity="0.6" />
                        <path d="M12 18 C17 15 19 11 18 7 C15 8 13 12 12 18 Z" fillOpacity="0.6" />
                      </svg>
                    </div>
                  </div>
                </>
              )}

              {/* Cover Variant 11: Little Star Milestone 3D Pop-Up Storybook Arch */}
              {template.revealStyle === 'storybook-arch-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 186 V74 C18 42 60 28 60 28 C60 28 102 42 102 74 V186 Z"
                      fill="#FFFDF9"
                      stroke={swatch.accent}
                      strokeWidth="2"
                    />
                    <circle cx="24" cy="30" r="2.5" fill="#E6B85C" />
                    <circle cx="96" cy="34" r="2.2" fill="#E8998D" />
                    <circle cx="100" cy="148" r="2" fill="#7BC4A6" />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center gap-1 mt-2">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill={swatch.accent} aria-hidden="true">
                      <path d="M12 2L14.6 8.8L22 9.4L16.3 14L18.1 21.2L12 17.3L5.9 21.2L7.7 14L2 9.4L9.4 8.8L12 2Z" />
                    </svg>
                    <span className="font-serif text-[6.5px] font-semibold" style={{ color: swatch.deepBg }}>
                      {template.previewMonogram}
                    </span>
                  </div>
                </>
              )}

              {/* Cover Variant 12: Velvet Soirée 3D Metallic Foil Card */}
              {template.revealStyle === 'velvet-foil-3d' && (
                <div
                  className="relative z-10 w-[82%] h-[80%] rounded-md border flex flex-col items-center justify-between py-2.5 px-1.5 overflow-hidden shadow-lg"
                  style={{
                    borderColor: swatch.accent,
                    background: `linear-gradient(145deg, ${swatch.coverStart}, ${swatch.coverEnd})`,
                  }}
                >
                  <div
                    className="pointer-events-none absolute -inset-2 opacity-40"
                    style={{
                      background:
                        'linear-gradient(125deg, transparent 28%, rgba(255,244,214,0.65) 50%, transparent 72%)',
                    }}
                  />
                  <div
                    className="pointer-events-none absolute inset-1 rounded-[3px] border"
                    style={{ borderColor: `${swatch.accent}55` }}
                  />
                  <span
                    className="font-mono text-[4.5px] tracking-[0.22em] uppercase"
                    style={{ color: swatch.isLightCover ? swatch.deepBg : swatch.accent }}
                  >
                    SOIRÉE
                  </span>
                  <div
                    className="w-6 h-6 rounded-full border flex items-center justify-center"
                    style={{ borderColor: swatch.accent }}
                  >
                    <span
                      className="font-serif text-[7px] font-semibold"
                      style={{ color: swatch.isLightCover ? swatch.deepBg : swatch.accent }}
                    >
                      {template.previewMonogram}
                    </span>
                  </div>
                  <div className="w-6 h-[1.5px] rounded-full" style={{ backgroundColor: swatch.accent }} />
                </div>
              )}

              {/* Cover Variant 13: Mangalya 3D South Indian Temple Doors & Curved Arch */}
              {template.revealStyle === 'mangalya-temple-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    {/* Fluted Side Temple Pillars */}
                    <rect
                      x="6"
                      y="24"
                      width="10"
                      height="168"
                      rx="2"
                      fill={swatch.accent}
                      fillOpacity="0.22"
                      stroke={swatch.accent}
                      strokeOpacity="0.82"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="104"
                      y="24"
                      width="10"
                      height="168"
                      rx="2"
                      fill={swatch.accent}
                      fillOpacity="0.22"
                      stroke={swatch.accent}
                      strokeOpacity="0.82"
                      strokeWidth="1.2"
                    />
                    {/* Curved Dravidian / Hoysala Temple Arch */}
                    <path
                      d="M14 58 C14 22 40 12 60 12 C80 12 106 22 106 58"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.92"
                      strokeWidth="2.4"
                    />
                    <path
                      d="M20 58 C20 28 43 19 60 19 C77 19 100 28 100 58"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.58"
                      strokeWidth="1"
                    />
                    {/* Crown Kalasha Finial */}
                    <circle cx="60" cy="8" r="2.6" fill={swatch.accent} />
                    {/* Left & Right Hanging Brass Temple Bells */}
                    <line x1="27" y1="26" x2="27" y2="39" stroke={swatch.accent} strokeWidth="1" />
                    <path d="M27 39 C23.5 40 22.5 45 21.5 49 L32.5 49 C31.5 45 30.5 40 27 39 Z" fill={swatch.accent} fillOpacity="0.9" />
                    <line x1="93" y1="26" x2="93" y2="39" stroke={swatch.accent} strokeWidth="1" />
                    <path d="M93 39 C89.5 40 88.5 45 87.5 49 L98.5 49 C97.5 45 96.5 40 93 39 Z" fill={swatch.accent} fillOpacity="0.9" />
                    {/* Carved Rosewood Double Doors & Lotus Relief */}
                    <rect
                      x="18"
                      y="58"
                      width="40"
                      height="132"
                      rx="2"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.68"
                      strokeWidth="1.1"
                    />
                    <rect
                      x="62"
                      y="58"
                      width="40"
                      height="132"
                      rx="2"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.68"
                      strokeWidth="1.1"
                    />
                    <circle cx="38" cy="124" r="9" fill="none" stroke={swatch.accent} strokeOpacity="0.48" strokeWidth="1" />
                    <circle cx="82" cy="124" r="9" fill="none" stroke={swatch.accent} strokeOpacity="0.48" strokeWidth="1" />
                    <line
                      x1="60"
                      y1="56"
                      x2="60"
                      y2="190"
                      stroke={swatch.accent}
                      strokeOpacity="0.92"
                      strokeWidth="1.4"
                    />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center gap-1 mt-3">
                    <div
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center shadow-md"
                      style={{
                        borderColor: swatch.accent,
                        backgroundColor: swatch.isLightCover ? '#FFFDF8' : swatch.coverEnd,
                      }}
                    >
                      <span
                        className="font-serif text-[7px] sm:text-[8.5px] font-semibold leading-none"
                        style={{ color: swatch.isLightCover ? swatch.creamAccent : swatch.accent }}
                      >
                        {template.previewMonogram}
                      </span>
                    </div>
                    <span
                      className="px-1.5 py-[1.5px] rounded-full text-[4.5px] font-semibold uppercase tracking-[0.14em]"
                      style={{
                        backgroundColor: swatch.accent,
                        color: swatch.isLightCover ? '#FFFDF8' : '#26060B',
                      }}
                    >
                      UNFOLD →
                    </span>
                  </div>
                </>
              )}

              {/* Cover Variant 14: Kanjeevaram Heritage 3D Teak & Brass Temple Doors */}
              {template.revealStyle === 'kanjeevaram-doors-3d' && (
                <>
                  <svg
                    viewBox="0 0 120 200"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    {/* Top Marigold & Mango-Leaf Toran Arch */}
                    <path
                      d="M0,0 L120,0 L120,30 Q90,14 60,22 Q30,14 0,30 Z"
                      fill="#2A0303"
                      stroke={swatch.accent}
                      strokeWidth="1.4"
                    />
                    <g fill="#1B6435">
                      <path d="M18,22 Q14,34 18,40 Q22,34 18,22 Z" />
                      <path d="M40,18 Q36,30 40,36 Q44,30 40,18 Z" />
                      <path d="M60,20 Q56,32 60,38 Q64,32 60,20 Z" />
                      <path d="M80,18 Q76,30 80,36 Q84,30 80,18 Z" />
                      <path d="M102,22 Q98,34 102,40 Q106,34 102,22 Z" />
                    </g>
                    <g fill="#F59E0B">
                      <circle cx="29" cy="21" r="4" />
                      <circle cx="50" cy="20" r="4" />
                      <circle cx="70" cy="20" r="4" />
                      <circle cx="91" cy="21" r="4" />
                    </g>
                    {/* Hanging Brass Temple Bells */}
                    <line x1="16" y1="26" x2="16" y2="42" stroke={swatch.accent} strokeWidth="1" />
                    <path d="M16,42 C13,43 12,48 11,53 L21,53 C20,48 19,43 16,42 Z" fill={swatch.accent} />
                    <line x1="104" y1="26" x2="104" y2="42" stroke={swatch.accent} strokeWidth="1" />
                    <path d="M104,42 C101,43 100,48 99,53 L109,53 C108,48 107,43 104,42 Z" fill={swatch.accent} />
                    {/* Twin Carved Teakwood Doors & Center Seam */}
                    <rect
                      x="8"
                      y="54"
                      width="49"
                      height="138"
                      rx="2"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.72"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="63"
                      y="54"
                      width="49"
                      height="138"
                      rx="2"
                      fill="none"
                      stroke={swatch.accent}
                      strokeOpacity="0.72"
                      strokeWidth="1.2"
                    />
                    <circle cx="32" cy="124" r="10" fill="none" stroke={swatch.accent} strokeOpacity="0.5" strokeWidth="1" />
                    <circle cx="88" cy="124" r="10" fill="none" stroke={swatch.accent} strokeOpacity="0.5" strokeWidth="1" />
                    <line
                      x1="60"
                      y1="52"
                      x2="60"
                      y2="192"
                      stroke={swatch.accent}
                      strokeOpacity="0.95"
                      strokeWidth="1.5"
                    />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center gap-1 mt-4">
                    <div
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center shadow-md"
                      style={{
                        borderColor: '#F3D06B',
                        background: 'radial-gradient(circle at 35% 30%, #FFF2B8 0%, #D4AF37 55%, #8C6413 100%)',
                      }}
                    >
                      <span className="font-serif text-[7px] sm:text-[8.5px] font-bold leading-none text-[#2E0202]">
                        {template.previewMonogram}
                      </span>
                    </div>
                    <span
                      className="px-1.5 py-[1.5px] rounded-full text-[4.5px] font-bold uppercase tracking-[0.12em]"
                      style={{
                        backgroundColor: '#F3D06B',
                        color: '#2E0202',
                      }}
                    >
                      Tap to Unfold
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT MINI PHONE (LOWER): OPENED ALTERNATING INVITATION CARD */}
        <div className="translate-y-1.5 sm:translate-y-2 transition-transform duration-300 ease-out group-hover:translate-y-1">
          <div className="w-full aspect-[9/15.2] rounded-[11px] sm:rounded-[13px] p-[2.5px] sm:p-[3px] bg-[#221D1A] shadow-[0_12px_24px_-8px_rgba(44,24,16,0.34)] ring-1 ring-black/10">
            <div className="relative w-full h-full rounded-[8.5px] sm:rounded-[10px] overflow-hidden flex flex-col bg-[#FAF7F2]">
              {/* Mini Dynamic Notch */}
              <div className="absolute top-1 left-1/2 -translate-x-1/2 z-30 w-4 sm:w-5 h-[3px] rounded-full bg-black/70" />

              {/* Top Deep Band Hero Inside Phone */}
              <div
                className="relative px-1.5 pt-3 pb-2 text-center flex flex-col items-center justify-center shrink-0 transition-colors duration-200"
                style={{ backgroundColor: swatch.deepBg, color: '#FAF5EC' }}
              >
                {language !== 'en' && (
                  <p
                    className="text-[4.5px] sm:text-[5px] font-semibold tracking-wider truncate max-w-full mb-0.5"
                    style={{ color: swatch.accent }}
                  >
                    {translatedEventLine}
                  </p>
                )}
                <p
                  className="font-serif text-[8px] sm:text-[9.5px] font-medium leading-tight truncate max-w-full"
                  style={{ color: '#FAF5EC' }}
                >
                  {template.previewCoupleNames}
                </p>
                <div
                  className="w-4 h-[1px] mx-auto my-1 opacity-75"
                  style={{ backgroundColor: swatch.accent }}
                />
                <p
                  className="font-mono text-[4.5px] sm:text-[5px] tracking-wider opacity-85 truncate max-w-full"
                  style={{ color: swatch.accent }}
                >
                  {template.previewDateLine}
                </p>
              </div>

              {/* Lower Warm Cream Editorial Section Inside Phone */}
              <div className="flex-1 px-1.5 py-1.5 flex flex-col items-center justify-between text-center bg-[#FAF7F2]">
                <div
                  className="w-5 h-6 sm:w-6 sm:h-7 rounded-t-full rounded-b-[2px] border flex items-center justify-center bg-[#F3ECE1]"
                  style={{ borderColor: `${swatch.creamAccent}88` }}
                >
                  <span
                    className="font-serif text-[6px] sm:text-[7px] font-semibold leading-none"
                    style={{ color: swatch.creamAccent }}
                  >
                    {template.previewMonogram}
                  </span>
                </div>

                {/* Mini Deep Countdown Bar */}
                <div
                  className="w-full h-2.5 sm:h-3 rounded-[2px] flex items-center justify-center px-1"
                  style={{ backgroundColor: swatch.deepBg }}
                >
                  <span
                    className="font-mono text-[4px] sm:text-[4.5px] tracking-widest uppercase truncate"
                    style={{ color: swatch.accent }}
                  >
                    RSVP · MAPS
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TRADITION_SUBTITLES: Record<'all' | 'hindu' | 'christian', string> = {
  all: 'Choose a wedding design & customize free • Pay only when you publish',
  hindu: 'Choose a Hindu wedding design & customize free • Pay only when you publish',
  christian: 'Choose a Christian wedding design & customize free • Pay only when you publish',
};

const TRADITION_SUBTITLES_ES: Record<'all' | 'hindu' | 'christian', string> = {
  all: 'Elige un diseño de boda y personalízalo gratis • Paga solo al publicar',
  hindu: 'Elige un diseño de boda hindú y personalízalo gratis • Paga solo al publicar',
  christian: 'Elige un diseño de boda cristiana y personalízalo gratis • Paga solo al publicar',
};

export const StorefrontGallery: React.FC<StorefrontGalleryProps> = ({
  onCustomizeTemplate,
  onOpenBlankBuilder,
  onProceedToPayment,
}) => {
  const { language, t } = useLanguage();
  const isEs = language === 'es';
  const [activeShowcaseTab, setActiveShowcaseTab] = useState<'express99' | 'websites' | 'videos'>('websites');
  const [selectedCategory, setSelectedCategory] = useState<StorefrontCategory>('All Themes');
  const [selectedTradition, setSelectedTradition] = useState<'all' | 'hindu' | 'christian'>('all');
  const [selectedSwatches, setSelectedSwatches] = useState<Record<string, string>>({});
  const [demoTemplate, setDemoTemplate] = useState<StorefrontTemplate | null>(null);
  const [demoRevealKey, setDemoRevealKey] = useState(0);
  const [orderModal, setOrderModal] = useState<OrderModalTarget | null>(null);
  const demoScrollRef = useRef<HTMLDivElement | null>(null);

  const filteredTemplates = useMemo(() => {
    return STOREFRONT_TEMPLATES.filter((tpl) => {
      const matchesCategory =
        selectedCategory === 'All Themes' || tpl.categories.includes(selectedCategory);
      if (!matchesCategory) return false;
      if (selectedTradition === 'all') return true;
      const supported = tpl.traditionsSupported ?? ['hindu'];
      return supported.includes(selectedTradition);
    });
  }, [selectedCategory, selectedTradition]);

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'All Themes') return HINDU_VIDEO_INVITES;
    return HINDU_VIDEO_INVITES.filter((v) => v.categories.includes(selectedCategory));
  }, [selectedCategory]);

  const getActiveSwatch = (template: StorefrontTemplate): TemplateColorSwatch => {
    const selectedId = selectedSwatches[template.id];
    return template.swatches.find((s) => s.id === selectedId) ?? template.swatches[0];
  };

  const handleSelectSwatch = (templateId: string, swatchId: string) => {
    setSelectedSwatches((prev) => ({ ...prev, [templateId]: swatchId }));
  };

  const demoActiveSwatch = demoTemplate ? getActiveSwatch(demoTemplate) : null;

  const demoInvite = useMemo(() => {
    if (!demoTemplate) return null;
    const activeSwatchId = selectedSwatches[demoTemplate.id] ?? demoTemplate.swatches[0]?.id;
    return createInviteFromTemplate(demoTemplate.id, activeSwatchId);
  }, [demoTemplate, selectedSwatches]);

  const openDemo = (template: StorefrontTemplate) => {
    setDemoTemplate(template);
    setDemoRevealKey((k) => k + 1);
  };

  const handleReplayDemo = () => {
    if (demoScrollRef.current) {
      demoScrollRef.current.scrollTop = 0;
    }
    setDemoRevealKey((k) => k + 1);
  };

  const featuredTemplate =
    filteredTemplates.length > 0 && filteredTemplates[0].isFeaturedFullWidth
      ? filteredTemplates[0]
      : null;
  const remainingTemplates = featuredTemplate ? filteredTemplates.slice(1) : filteredTemplates;

  const renderTemplateCard = (template: StorefrontTemplate) => {
    const activeSwatch = getActiveSwatch(template);

    if (template.isFeaturedFullWidth) {
      const featurePills = template.featureTag
        .split('·')
        .map((s) => s.trim())
        .filter(Boolean);

      return (
        <motion.article
          key={template.id}
          layout
          initial={{ opacity: 0.96, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="group col-span-2 md:col-span-3 lg:col-span-4 rounded-3xl border border-[#DFC9A4]/85 bg-gradient-to-br from-[#FFFDF9] via-[#FAF4E8] to-[#F3E7D4] p-3.5 sm:p-5 shadow-[0_14px_34px_-18px_rgba(74,14,23,0.22)] transition-colors hover:border-[#C09545]"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center">
            {/* Left / Top: Staggered Dual-Phone Platinum Showcase */}
            <div
              onClick={() => openDemo(template)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openDemo(template);
                }
              }}
              aria-label={`Preview ${template.title} in ${activeSwatch.name}`}
              className="md:col-span-5 lg:col-span-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A0E17] rounded-2xl overflow-hidden"
            >
              <CompactDualPhoneStage template={template} swatch={activeSwatch} />
            </div>

            {/* Right / Bottom: Flagship Editorial Copy, Swatches & CTAs */}
            <div className="md:col-span-7 lg:col-span-7 flex flex-col justify-between space-y-3 sm:space-y-4 px-0.5 sm:px-1 min-w-0">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-semibold tracking-[0.16em] uppercase bg-[#EFE3CC] text-[#6D4D14] border border-[#D9BD82]/75">
                    {template.badge || 'PLATINUM EDITION'}
                  </span>
                  <span className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.12em] text-[#8A6522] font-medium">
                    {template.theme === 'kanjeevaram-heritage'
                      ? 'Kanjeevaram Silk & 3D Temple Doors'
                      : 'South Indian Temple Keepsake · 3D Three.js'}
                  </span>
                </div>

                <h2 className="font-serif text-[25px] sm:text-[32px] font-medium uppercase tracking-[0.04em] text-[#2C1810] leading-tight">
                  {template.title}
                </h2>

                <p className="text-xs sm:text-sm text-[#6B5A4E] leading-relaxed">
                  {template.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {featurePills.map((pill) => (
                    <span
                      key={pill}
                      className="px-2 py-0.5 rounded-full bg-white/75 border border-[#E4D5BF] text-[9.5px] sm:text-[10px] uppercase tracking-[0.08em] font-medium text-[#6C5A4C]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interactive Swatch Theme Bar */}
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <div
                  className="flex items-center gap-2"
                  role="radiogroup"
                  aria-label={`Choose color theme for ${template.title}`}
                >
                  {template.swatches.map((swatch) => {
                    const isActive = activeSwatch.id === swatch.id;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        aria-label={`${swatch.name} color palette`}
                        title={swatch.name}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectSwatch(template.id, swatch.id);
                        }}
                        className="p-0.5 rounded-full inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A0E17]"
                      >
                        <span
                          className={`block w-4 h-4 rounded-full transition-transform ${
                            isActive
                              ? 'ring-2 ring-offset-2 ring-offset-[#FAF4E8] ring-[#4A0E17] scale-105'
                              : 'hover:scale-110'
                          }`}
                          style={{
                            backgroundColor: swatch.dotHex,
                            border: '1px solid rgba(44, 24, 16, 0.25)',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-medium text-[#6B5A4E]">
                  {activeSwatch.name}
                </span>
              </div>

              {/* Price & Editorial Action Bar */}
              <div className="pt-3 border-t border-[#E4D6C1] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono tabular-nums text-xl font-bold text-[#2C1810]">
                    ₹{template.price}
                  </span>
                  <span className="font-mono tabular-nums text-xs text-[#9C8D80] line-through">
                    ₹{template.anchorPrice}
                  </span>
                  <span className="text-[10.5px] text-[#7D6E63] hidden sm:inline">
                    · {t.storefront.designFreeNote}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => openDemo(template)}
                    className="min-h-[38px] px-4 rounded-full border border-[#D4C3AC] bg-white/85 hover:bg-white hover:border-[#4A0E17]/50 text-xs font-medium text-[#4A0E17] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.storefront.preview}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onCustomizeTemplate(template.id, activeSwatch.id)}
                    className="min-h-[38px] px-5 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] text-[#FAF7F2] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_18px_-8px_rgba(74,14,23,0.55)]"
                  >
                    <span>{t.storefront.customize.replace(/\s*→\s*$/, '')}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.article>
      );
    }

    return (
      <motion.article
        key={template.id}
        layout
        initial={{ opacity: 0.96, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="group rounded-3xl border border-[#EAE1D5] bg-[#FFFDF9] p-2.5 sm:p-3 flex flex-col justify-between shadow-[0_10px_28px_-18px_rgba(44,24,16,0.2)] transition-colors hover:border-[#D3C0A5] min-w-0"
      >
        <div className="min-w-0">
          {/* Soft Silk-Tinted Staggered Dual-Phone Preview Box */}
          <div
            onClick={() => openDemo(template)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openDemo(template);
              }
            }}
            aria-label={`Preview ${template.title} in ${activeSwatch.name}`}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A0E17] rounded-2xl overflow-hidden"
          >
            <CompactDualPhoneStage template={template} swatch={activeSwatch} />
          </div>

          {/* Crisp Editorial Card Metadata */}
          <div className="pt-2.5 px-0.5 space-y-1.5 min-w-0">
            {template.badge && (
              <div>
                <span
                  className={`inline-block px-2 py-[2px] rounded-full text-[8px] sm:text-[8.5px] font-semibold tracking-[0.12em] uppercase border ${
                    template.badge === '3D' || template.badge === 'PLATINUM EDITION'
                      ? 'bg-[#EFE3CC] border-[#D9BD82]/75 text-[#6D4D14]'
                      : template.badge === 'NEW • BOTANICAL'
                      ? 'bg-[#52623D] border-[#52623D] text-[#F8F6F0]'
                      : template.badge === 'NEW • ROYAL EDITORIAL'
                      ? 'bg-[#9E1B32] border-[#9E1B32] text-[#FAF7F2]'
                      : template.badge === 'NEW'
                      ? 'bg-[#4A0E17]/[0.07] border-[#4A0E17]/22 text-[#4A0E17]'
                      : 'bg-[#F5EBD6] border-[#DFC48C] text-[#7A581B]'
                  }`}
                >
                  {template.badge}
                </span>
              </div>
            )}

            <h2 className="font-serif text-[14.5px] sm:text-[18px] font-medium uppercase tracking-[0.025em] text-[#2C1810] leading-tight truncate">
              {template.title}
            </h2>

            {/* Interactive Circular Color Swatch Dots */}
            <div
              className="flex items-center gap-1.5"
              role="radiogroup"
              aria-label={`Choose color theme for ${template.title}`}
            >
              {template.swatches.map((swatch) => {
                const isActive = activeSwatch.id === swatch.id;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    aria-label={`${swatch.name} color palette`}
                    title={swatch.name}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectSwatch(template.id, swatch.id);
                    }}
                    className="p-0.5 rounded-full inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A0E17]"
                  >
                    <span
                      className={`block w-3 h-3 rounded-full transition-transform ${
                        isActive
                          ? 'ring-2 ring-offset-[1.5px] ring-offset-[#FFFDF9] ring-[#4A0E17] scale-105'
                          : 'hover:scale-110'
                      }`}
                      style={{
                        backgroundColor: swatch.dotHex,
                        border: '1px solid rgba(44, 24, 16, 0.22)',
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Concise 1-Line Feature Tag */}
            <p className="text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.05em] text-[#7D6E63] truncate">
              {template.featureTag}
            </p>
          </div>
        </div>

        {/* Clean Price + Compact Pill Actions */}
        <div className="pt-2 mt-2 px-0.5 space-y-2 border-t border-[#F0E8DC]">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono tabular-nums text-[13px] sm:text-[15px] font-bold text-[#2C1810]">
              ₹{template.price}
            </span>
            <span className="font-mono tabular-nums text-[10px] sm:text-[11px] text-[#A5978B] line-through">
              ₹{template.anchorPrice}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => openDemo(template)}
              className="flex-1 min-w-0 min-h-[32px] px-2 rounded-full border border-[#D8C8B4] bg-white hover:border-[#4A0E17]/50 text-[10.5px] sm:text-[11.5px] font-medium text-[#4A0E17] transition-colors cursor-pointer whitespace-nowrap truncate"
            >
              {t.storefront.preview}
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => onCustomizeTemplate(template.id, activeSwatch.id)}
              className="flex-[1.35] min-w-0 min-h-[32px] px-2 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] text-[#FAF7F2] text-[10.5px] sm:text-[11.5px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap shadow-[0_6px_14px_-8px_rgba(74,14,23,0.55)]"
            >
              <span className="truncate">{t.storefront.customize.replace(/\s*→\s*$/, '')}</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </motion.button>
          </div>
        </div>
      </motion.article>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6 overflow-x-hidden">
      {/* Refined Editorial Hero + Elevated Product Switcher + Clean Filters */}
      <section className="space-y-3.5 sm:space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <h1 className="font-serif text-[29px] sm:text-[40px] font-medium text-[#4A0E17] leading-[1.06] tracking-[-0.015em]">
              {t.storefront.heading}
            </h1>
            {/* Delicate Antique-Gold Editorial Flourish SVG */}
            <svg
              viewBox="0 0 64 20"
              className="w-12 sm:w-16 h-4 sm:h-5 text-[#C6A152] shrink-0 mt-1"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 12 C12 12, 16 4, 26 4 C34 4, 34 15, 44 15 C51 15, 55 10, 62 9"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M14 14 C19 10, 23 10, 28 11"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.7"
              />
              <circle cx="26" cy="4" r="1.4" fill="currentColor" opacity="0.85" />
            </svg>
          </div>

          <p className="text-[12px] sm:text-[13.5px] text-[#6B5A4E] leading-snug max-w-2xl">
            {isEs
              ? TRADITION_SUBTITLES_ES[selectedTradition]
              : TRADITION_SUBTITLES[selectedTradition]}
          </p>

          <div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                document
                  .getElementById('how-it-works')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="h-8 px-3.5 rounded-full border border-[#D9CBB6] bg-white/90 hover:border-[#4A0E17] hover:bg-white text-[11px] sm:text-[11.5px] font-medium text-[#4A0E17] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_12px_-8px_rgba(44,24,16,0.22)]"
            >
              <Play className="w-2.5 h-2.5 fill-current" />
              <span>{t.storefront.watchHowItWorks}</span>
            </motion.button>
          </div>
        </div>

        {/* 3 Individual Elevated Product Switcher Cards + Sleek 1-Line Explainer Pill */}
        <div className="space-y-2.5 max-w-2xl">
          <div
            className="grid grid-cols-3 gap-2 sm:gap-3 pt-2.5"
            role="tablist"
            aria-label="Choose invitation format"
          >
            {(
              [
                {
                  id: 'express99' as const,
                  icon: Sparkles,
                  copy: t.storefront.formatTabs.express99,
                  popular: false,
                },
                {
                  id: 'websites' as const,
                  icon: Globe,
                  copy: t.storefront.formatTabs.websites,
                  popular: true,
                },
                {
                  id: 'videos' as const,
                  icon: Film,
                  copy: t.storefront.formatTabs.videos,
                  popular: false,
                },
              ] as const
            ).map(({ id, icon: Icon, copy, popular }) => {
              const isActive = activeShowcaseTab === id;
              return (
                <motion.button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveShowcaseTab(id)}
                  className={`relative px-1.5 sm:px-3 py-2.5 sm:py-3 rounded-2xl flex flex-col items-center justify-center text-center gap-0.5 cursor-pointer border transition-all duration-200 ${
                    isActive
                      ? 'border-[#D4AF37]/80 text-white shadow-[0_12px_26px_-10px_rgba(74,14,23,0.6),0_0_0_1px_rgba(212,175,55,0.28)]'
                      : 'border-[#E6DAC8] bg-[#FFFDF9] text-[#3A221A] shadow-[0_6px_16px_-12px_rgba(44,24,16,0.25)] hover:border-[#C9B390] hover:bg-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="product-tab-active-bg"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-[15px] bg-gradient-to-br from-[#4A0E17] via-[#5E1420] to-[#3A0A12]"
                      aria-hidden="true"
                    />
                  )}

                  {popular && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 px-2 py-[1.5px] rounded-full bg-gradient-to-r from-[#F4D374] to-[#D4AF37] text-[#2A090E] text-[8px] sm:text-[9px] font-bold tracking-[0.09em] uppercase whitespace-nowrap shadow-[0_4px_10px_-3px_rgba(180,130,30,0.55)] inline-flex items-center gap-0.5">
                      <Star className="w-2 h-2 fill-current shrink-0" />
                      <span>POPULAR</span>
                    </span>
                  )}

                  <span className="relative z-10 inline-flex items-center justify-center gap-1 text-[10.5px] sm:text-[13px] font-bold leading-tight whitespace-nowrap">
                    <Icon
                      className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${
                        isActive ? 'text-[#F5D376]' : 'text-[#9A7228]'
                      }`}
                    />
                    <span>{copy.title}</span>
                  </span>
                  <span
                    className={`relative z-10 font-mono tabular-nums text-[10px] sm:text-[11px] font-bold leading-tight whitespace-nowrap ${
                      isActive ? 'text-[#F5D376]' : 'text-[#8A6522]'
                    }`}
                  >
                    {copy.price}
                  </span>
                  <span
                    className={`relative z-10 text-[9px] sm:text-[10.5px] font-medium leading-tight whitespace-nowrap ${
                      isActive ? 'text-[#F3E6D6]/85' : 'text-[#7A6A5F]'
                    }`}
                  >
                    {copy.subtitle}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={activeShowcaseTab}
              initial={{ opacity: 0.9, y: 2 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.9, y: -2 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="text-center text-[10.5px] sm:text-[11.5px] text-[#665447] bg-[#F7EFE2]/80 border border-[#E5D6BE] rounded-2xl sm:rounded-full px-3.5 py-1.5 leading-snug"
            >
              {t.storefront.formatTabs[activeShowcaseTab].explainer}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Clean Tradition Toggle (All | Hindu | Christian) + Wrapped Themes Pills (Zero Scrollbars) */}
        {activeShowcaseTab !== 'express99' && (
          <div className="space-y-2.5 pt-0.5">
            {activeShowcaseTab === 'websites' && (
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D6E63] font-semibold">
                  {isEs ? 'Tradición' : 'Tradition'}
                </p>
                <div
                  className="inline-flex items-center p-1 rounded-full border border-[#DFCEB5] bg-[#F4ECE0]"
                  role="tablist"
                  aria-label="Filter wedding websites by tradition"
                >
                  {(
                    [
                      { id: 'all', label: isEs ? 'Todas' : 'All' },
                      { id: 'hindu', label: isEs ? 'Hindú' : 'Hindu' },
                      { id: 'christian', label: isEs ? 'Cristiana' : 'Christian' },
                    ] as const
                  ).map((opt) => {
                    const active = selectedTradition === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setSelectedTradition(opt.id);
                          if (opt.id === 'christian') {
                            setSelectedCategory('All Themes');
                          }
                        }}
                        className={`relative h-7 px-4 rounded-full text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active ? 'text-[#FAF7F2]' : 'text-[#66584E] hover:text-[#2C1810]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="tradition-active-pill"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute inset-0 rounded-full bg-[#4A0E17] shadow-xs"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#7D6E63] font-semibold">
                {isEs ? 'Temas' : 'Themes'}
              </p>
              <div
                className="flex flex-wrap items-center gap-2 no-scrollbar"
                role="tablist"
                aria-label="Filter wedding themes by style"
              >
                {STOREFRONT_CATEGORIES.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <motion.button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedCategory(category)}
                      className={`h-8 px-3.5 rounded-full text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                        active
                          ? category === 'Botanical & Modern'
                            ? 'bg-[#52623D] border-[#52623D] text-[#F8F6F0] shadow-xs'
                            : 'bg-[#4A0E17] border-[#4A0E17] text-[#FAF7F2] shadow-xs'
                          : 'bg-[#FFFDF9] border-[#E2D6C5] text-[#605046] hover:border-[#B8903B] hover:text-[#2C1810]'
                      }`}
                    >
                      {t.filters[category]}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Active Tab Content with Smooth GPU-Friendly Transitions */}
      <section aria-label="Curated wedding invitation designs" className="space-y-4 sm:space-y-5">
        <AnimatePresence mode="wait">
          {activeShowcaseTab === 'express99' ? (
            <motion.div
              key="tab-express99"
              initial={{ opacity: 0.95, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.95, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4 sm:space-y-5"
            >
              <WeddingComboBanner
                selectedTradition={selectedTradition}
                onBookCombo={() => setOrderModal({ mode: 'combo' })}
              />
              <ExpressCardsSection onProceedToPayment={onProceedToPayment} />
            </motion.div>
          ) : activeShowcaseTab === 'videos' ? (
            <motion.div
              key="tab-videos"
              initial={{ opacity: 0.95, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.95, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4 sm:space-y-5"
            >
              <WeddingComboBanner
                selectedTradition={selectedTradition}
                onBookCombo={() => setOrderModal({ mode: 'combo' })}
              />
              <VideoInvitesGrid
                videos={filteredVideos}
                onProceedToPayment={onProceedToPayment}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`tab-websites-${selectedTradition}-${selectedCategory}`}
              initial={{ opacity: 0.95, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0.95, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4 sm:space-y-5"
            >
              {featuredTemplate && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {renderTemplateCard(featuredTemplate)}
                </div>
              )}

              <WeddingComboBanner
                selectedTradition={selectedTradition}
                onBookCombo={() => setOrderModal({ mode: 'combo' })}
              />

              {remainingTemplates.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {remainingTemplates.map(renderTemplateCard)}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive 10-Second Animated Phone Walkthrough */}
        <HowItWorksWalkthrough onStartDesigning={onOpenBlankBuilder} />
      </section>

      {/* Interactive "Tap to Try" Centered Mobile Phone Frame Detail Modal */}
      {demoTemplate && demoInvite && demoActiveSwatch && (
        <div
          className="fixed inset-0 z-50 bg-[#FAF7F2]/98 backdrop-blur-md flex flex-col text-[#2C1810]"
          role="dialog"
          aria-modal="true"
          aria-label={`${demoTemplate.title} interactive phone preview`}
        >
          {/* Minimal Editorial Detail Header */}
          <div className="shrink-0 h-14 px-3 sm:px-8 border-b border-[#E8DFD3] bg-[#FAF7F2]/95 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDemoTemplate(null)}
              className="min-h-[36px] text-xs font-medium text-[#6A5C52] hover:text-[#2C1810] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{t.storefront.backToCollection}</span>
              <span className="sm:hidden">{t.storefront.backShort}</span>
            </button>

            <div className="flex flex-col items-center min-w-0">
              <p className="font-serif text-lg sm:text-2xl font-medium text-[#2C1810] truncate leading-tight">
                {demoTemplate.title}
              </p>
              {/* Live Swatch Switcher Inside Preview Modal */}
              <div className="flex items-center gap-2 mt-0.5">
                {demoTemplate.swatches.map((swatch) => {
                  const isActive = demoActiveSwatch.id === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      aria-label={`Preview in ${swatch.name}`}
                      title={swatch.name}
                      onClick={() => {
                        handleSelectSwatch(demoTemplate.id, swatch.id);
                        handleReplayDemo();
                      }}
                      className="p-0.5 rounded-full cursor-pointer"
                    >
                      <span
                        className={`block w-3 h-3 rounded-full ${
                          isActive
                            ? 'ring-1 ring-offset-1 ring-offset-[#FAF7F2] ring-[#4A0E17]'
                            : ''
                        }`}
                        style={{
                          backgroundColor: swatch.dotHex,
                          border: '1px solid rgba(44, 24, 16, 0.24)',
                        }}
                      />
                    </button>
                  );
                })}
                <span className="hidden sm:inline text-[10px] uppercase tracking-[0.14em] text-[#847569] ml-1">
                  {demoActiveSwatch.name}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleReplayDemo}
                className="min-h-[34px] px-2.5 sm:px-3 rounded-full border border-[#DDD3C5] bg-white/75 hover:bg-white text-[11px] sm:text-xs font-medium text-[#4A0E17] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.storefront.replay}</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoTemplate(null)}
                aria-label="Close interactive preview"
                className="min-h-[34px] min-w-[34px] rounded-full border border-[#DDD3C5] text-[#6A5C52] hover:text-[#2C1810] hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Centered Interactive Mobile Phone Frame Stage */}
          <div className="flex-1 overflow-y-auto px-4 py-4 sm:py-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-[392px] rounded-[44px] p-[11px] bg-gradient-to-b from-[#2B2420] via-[#1B1613] to-[#26201C] shadow-[0_36px_80px_-20px_rgba(44,24,16,0.36)] ring-1 ring-black/15">
              <div
                className={`relative rounded-[34px] overflow-hidden h-[min(700px,calc(100dvh-186px))] min-h-[480px] flex flex-col ${
                  demoTemplate.id === 'sindoor-marigold' ? 'bg-[#FAF7F2]' : 'bg-[#0B132B]'
                }`}
              >
                {/* Speaker Notch */}
                {demoTemplate.id === 'sindoor-marigold' ? (
                  <div className="shrink-0 h-8 w-full bg-[#FAF7F2] border-b border-[#EDE4D5]/70 flex items-center justify-center z-50">
                    <div className="w-24 h-5 rounded-full bg-black/90 border border-white/10" />
                  </div>
                ) : (
                  <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-50 w-24 h-5 rounded-full bg-black/85 border border-white/10" />
                )}

                {/* Scrollable Interactive Invitation with Pulsing Tap-to-Open Prompt */}
                <div
                  ref={demoScrollRef}
                  className="flex-1 overflow-y-auto thin-scrollbar relative"
                >
                  <InvitationRenderer
                    invite={demoInvite}
                    isEmbeddedPreview={true}
                    revealKey={demoRevealKey}
                    showTapToOpenCue={true}
                    onRequestUnlock={() => {
                      const id = demoTemplate.id;
                      const swatchId = demoActiveSwatch.id;
                      setDemoTemplate(null);
                      onCustomizeTemplate(id, swatchId);
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sleek Sticky Bottom CTA Bar */}
          <div className="shrink-0 px-4 sm:px-8 py-3 border-t border-[#E8DFD3] bg-[#FAF7F2]/96 backdrop-blur-md">
            <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono tabular-nums text-base sm:text-lg font-semibold text-[#2C1810]">
                    ₹{demoTemplate.price}
                  </span>
                  <span className="font-mono tabular-nums text-xs text-[#9E9084] line-through">
                    ₹{demoTemplate.anchorPrice}
                  </span>
                  <span className="hidden sm:inline text-xs text-[#7A6B60]">
                    · {t.storefront.payAtPublish}
                  </span>
                </div>
                <p className="sm:hidden text-[10.5px] text-[#7A6B60] truncate">
                  {demoActiveSwatch.name} · {t.storefront.designFreeNote}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const id = demoTemplate.id;
                  const swatchId = demoActiveSwatch.id;
                  setDemoTemplate(null);
                  onCustomizeTemplate(id, swatchId);
                }}
                className="min-h-[42px] px-5 sm:px-7 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] text-[#FAF7F2] text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                {t.storefront.customizeFreeCta}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete Hindu Wedding Combo Checkout Intake Modal */}
      {orderModal && (
        <VideoComboOrderModal
          target={orderModal}
          onClose={() => setOrderModal(null)}
          onProceedToPayment={(draft) => {
            setOrderModal(null);
            onProceedToPayment(draft);
          }}
        />
      )}
    </div>
  );
};
