import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, X } from 'lucide-react';
import { LANGUAGE_OPTIONS, LanguageCode, useLanguage } from '../i18n/LanguageContext';

/**
 * First-visit dark-gold welcome modal ("Choose Your Invitation Language")
 * Saves selection / dismissal in localStorage so it does not reopen repeatedly.
 */
export const LanguageWelcomeModal: React.FC = () => {
  const { language, showWelcomeModal, dismissWelcomeModal } = useLanguage();

  useEffect(() => {
    if (!showWelcomeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissWelcomeModal('en');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showWelcomeModal, dismissWelcomeModal]);

  if (!showWelcomeModal) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/72 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-lang-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-[#D4AF37]/65 bg-gradient-to-b from-[#230A0F] via-[#170609] to-[#110407] text-[#FAF5EB] p-5 sm:p-7 shadow-[0_28px_70px_-14px_rgba(0,0,0,0.8)]">
        {/* Subtle inner hairline zari border */}
        <div
          className="pointer-events-none absolute inset-2 rounded-[14px] border border-[#D4AF37]/20"
          aria-hidden="true"
        />

        {/* Top-right close icon */}
        <button
          type="button"
          onClick={() => dismissWelcomeModal('en')}
          aria-label="Browse in English"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full border border-[#D4AF37]/30 bg-white/5 hover:bg-white/10 text-[#E8CF88] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 text-center space-y-2.5 pt-1">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#E6C775]">
            ॥ श्री गणेशाय नमः ॥
          </p>
          <h2
            id="welcome-lang-title"
            className="font-serif text-2xl sm:text-[28px] font-medium text-[#FDF6E7] leading-tight"
          >
            Choose Your Invitation Language
          </h2>
          <p className="text-xs text-[#D5C3AE] max-w-xs mx-auto leading-relaxed">
            Preview Hindu wedding ceremonies, Muhurat schedules &amp; invitations in your family’s
            preferred language.
          </p>
        </div>

        {/* Language Choice Grid */}
        <div className="relative z-10 grid grid-cols-2 gap-2.5 mt-5">
          {LANGUAGE_OPTIONS.map((opt, idx) => {
            const isCurrent = language === opt.code;
            const isOddTrailing = LANGUAGE_OPTIONS.length % 2 === 1 && idx === LANGUAGE_OPTIONS.length - 1;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => dismissWelcomeModal(opt.code)}
                className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  isOddTrailing ? 'col-span-2' : ''
                } ${
                  isCurrent
                    ? 'bg-gradient-to-br from-[#D4AF37]/25 to-[#8C6218]/20 border-[#F0D17B] text-[#FFF8E7] shadow-[0_0_20px_-6px_rgba(212,175,55,0.45)]'
                    : 'bg-white/[0.04] hover:bg-[#D4AF37]/12 border-[#D4AF37]/30 hover:border-[#E8CA72]/70 text-[#F7ECDA]'
                }`}
              >
                <div className="min-w-0">
                  <span className="block text-sm sm:text-[15px] font-semibold leading-tight truncate">
                    {opt.nativeLabel}
                  </span>
                  <span className="block text-[10.5px] text-[#CEB89B] mt-0.5 truncate">
                    {opt.code === 'en' ? 'Shubh Vivah' : `${opt.englishName} · ${opt.auspiciousGreeting}`}
                  </span>
                </div>
                {isCurrent && <Check className="w-4 h-4 text-[#F3D06B] shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Browse in English close link */}
        <div className="relative z-10 mt-5 pt-3.5 border-t border-[#D4AF37]/20 text-center">
          <button
            type="button"
            onClick={() => dismissWelcomeModal('en')}
            className="text-xs font-medium text-[#E5C878] hover:text-[#FFF5D6] underline underline-offset-4 decoration-[#D4AF37]/55 transition-colors cursor-pointer"
          >
            Browse in English
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Compact header language selector pill allowing instant switching across all 6 languages anytime.
 */
export const HeaderLanguagePill: React.FC = () => {
  const { language, languageOption, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleSelect = (code: LanguageCode) => {
    setLanguage(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Change invitation language"
        className="h-7 sm:h-8 px-2.5 sm:px-3 rounded-full border border-[#D4B475]/80 bg-[#230B10] hover:bg-[#341017] text-[#F5D98E] text-[11px] sm:text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
      >
        <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E5C267] shrink-0" />
        <span>{languageOption.shortLabel}</span>
        <ChevronDown
          className={`w-3 h-3 text-[#D4AF37] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select language"
          className="absolute right-0 mt-2 w-48 rounded-xl border border-[#D4AF37]/50 bg-[#1B090C] text-[#FAF4E8] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)] py-1.5 z-50"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(opt.code)}
                className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4AF37]/20 text-[#F8DF95] font-semibold'
                    : 'text-[#EFE4D4] hover:bg-white/8'
                }`}
              >
                <span className="truncate">
                  {opt.nativeLabel}
                  {opt.code !== 'en' && (
                    <span className="text-[10.5px] text-[#B9A48A] ml-1.5 font-normal">
                      {opt.englishName}
                    </span>
                  )}
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[#F3D06B] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
