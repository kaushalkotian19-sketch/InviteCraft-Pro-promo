import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Crown } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface WeddingComboBannerProps {
  onBookCombo: () => void;
  selectedTradition?: 'all' | 'hindu' | 'christian';
}

const COMBO_TITLES: Record<'all' | 'hindu' | 'christian', string> = {
  all: 'Complete Wedding Combo',
  hindu: 'Complete Hindu Wedding Combo',
  christian: 'Complete Christian Wedding Combo',
};

const COMBO_TITLES_ES: Record<'all' | 'hindu' | 'christian', string> = {
  all: 'Combo Completo de Boda',
  hindu: 'Combo Completo de Boda Hindú',
  christian: 'Combo Completo de Boda Cristiana',
};

/**
 * Highlighted gold-bordered "Best Value Combo" banner visible across
 * 3D Interactive Websites, 3D Video Invites, and Express Card tabs.
 */
export const WeddingComboBanner: React.FC<WeddingComboBannerProps> = ({
  onBookCombo,
  selectedTradition = 'all',
}) => {
  const { language, t } = useLanguage();
  const dynamicTitle =
    language === 'es' ? COMBO_TITLES_ES[selectedTradition] : COMBO_TITLES[selectedTradition];
  const ctaLabel = t.combo.cta.includes('→') ? t.combo.cta : t.combo.cta.trim();

  return (
    <section
      aria-label={`${dynamicTitle} offer`}
      className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/70 bg-gradient-to-br from-[#3C0B13] via-[#4E101A] to-[#26060C] text-[#FAF5EB] p-3.5 sm:p-5 shadow-[0_16px_38px_-18px_rgba(44,10,16,0.58)]"
    >
      {/* Subtle Inner Gold Hairline Frame */}
      <div
        className="pointer-events-none absolute inset-1.5 rounded-[18px] border border-[#D4AF37]/20"
        aria-hidden="true"
      />

      {/* Faint Oversized Geometric Mandala Watermark (Top-Right) */}
      <svg
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -top-16 -right-14 w-52 h-52 sm:w-64 sm:h-64 text-[#F3D06B] opacity-[0.09]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="120" r="88" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 5" />
        <circle cx="120" cy="120" r="64" stroke="currentColor" strokeWidth="1" />
        <circle cx="120" cy="120" r="36" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="120" cy="120" r="12" stroke="currentColor" strokeWidth="1" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = i * 30;
          return (
            <g key={angle} transform={`rotate(${angle} 120 120)`}>
              <path
                d="M120 16 C132 42, 132 58, 120 84 C108 58, 108 42, 120 16 Z"
                stroke="currentColor"
                strokeWidth="0.9"
              />
              <path
                d="M120 56 C128 72, 128 84, 120 100 C112 84, 112 72, 120 56 Z"
                stroke="currentColor"
                strokeWidth="0.7"
              />
            </g>
          );
        })}
      </svg>

      {/* Soft Warm Gold Ambient Sheen */}
      <div
        className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, #F3D06B 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-5">
        <div className="space-y-2 max-w-3xl">
          {/* Clean Unboxed Kicker + Savings Metadata */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#F3D06B]">
            <span className="inline-flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-[#F3D06B]" />
              {t.combo.kicker}
            </span>
            <span className="text-[#D4AF37]/50" aria-hidden="true">
              ·
            </span>
            <span className="text-[#FFE9A8]">{t.combo.saveTag}</span>
          </div>

          <h2 className="font-serif text-[21px] sm:text-2xl lg:text-[26px] font-medium text-[#FFF9EE] leading-snug tracking-tight">
            {dynamicTitle}
          </h2>

          <ul className="space-y-1 text-[11.5px] sm:text-[13px] text-[#EBDCC7]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F3D06B] shrink-0 mt-0.5" />
              <span>{t.combo.includesWebsite}</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F3D06B] shrink-0 mt-0.5" />
              <span>{t.combo.includesVideo}</span>
            </li>
          </ul>
        </div>

        {/* Right Price & Primary Gold CTA */}
        <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2.5 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-[#D4AF37]/25 shrink-0">
          <div className="text-left lg:text-right">
            <div className="flex items-baseline gap-2 lg:justify-end">
              <span className="font-mono tabular-nums text-[22px] sm:text-[28px] font-bold text-[#F9DF92] leading-none">
                ₹1,199
              </span>
              <span className="font-mono tabular-nums text-xs text-[#C8B297] line-through">
                ₹1,398
              </span>
            </div>
            <p className="text-[10.5px] text-[#E6C775] font-medium mt-1">
              {t.combo.saveTag} • {t.combo.instantUnlockTag}
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onBookCombo}
            className="min-h-[42px] px-4 sm:px-5 rounded-full bg-gradient-to-r from-[#F6D778] via-[#E8C258] to-[#D4AF37] hover:brightness-105 text-[#28080D] text-xs sm:text-[13px] font-bold tracking-wide inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shadow-[0_8px_24px_-6px_rgba(243,208,107,0.55)]"
          >
            <span>{ctaLabel}</span>
            {!t.combo.cta.includes('→') && <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
          </motion.button>
        </div>
      </div>
    </section>
  );
};

