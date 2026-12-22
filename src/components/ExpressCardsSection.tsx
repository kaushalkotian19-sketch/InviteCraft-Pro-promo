import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Eye, Sparkles, X } from 'lucide-react';
import {
  ExpressCardData,
  ExpressCardTemplate,
  UpiCheckoutDraft,
} from '../types';
import {
  EXPRESS_CARD_TEMPLATES,
  EXPRESS_REGION_FILTERS,
  ExpressRegionFilter,
  buildExpressCardInviteData,
  getDefaultExpressCardData,
} from '../data/expressCards';
import { LANGUAGE_OPTIONS, LanguageCode, useLanguage } from '../i18n/LanguageContext';
import { ExpressWeddingCardCanvas } from './ExpressWeddingCardCanvas';

interface ExpressCardsSectionProps {
  onProceedToPayment: (draft: UpiCheckoutDraft) => void;
}

const ARC_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
  mass: 0.9,
};

function getSignedArcOffset(index: number, activeIndex: number, total: number): number {
  let diff = index - activeIndex;
  if (total >= 3) {
    const half = Math.floor(total / 2);
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
  }
  return diff;
}

export const ExpressCardsSection: React.FC<ExpressCardsSectionProps> = ({
  onProceedToPayment,
}) => {
  const { language } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<ExpressRegionFilter>('All 7 Styles');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [previewTemplate, setPreviewTemplate] = useState<ExpressCardTemplate | null>(null);
  const [customizingTemplate, setCustomizingTemplate] = useState<ExpressCardTemplate | null>(null);
  const [formData, setFormData] = useState<ExpressCardData | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  // Touch-swipe tracking refs (preserves vertical page scroll cleanly)
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isSwipingHorizontalRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredCards = useMemo(() => {
    if (selectedRegion === 'All 7 Styles') return EXPRESS_CARD_TEMPLATES;
    return EXPRESS_CARD_TEMPLATES.filter((c) => c.region === selectedRegion);
  }, [selectedRegion]);

  // Reset active card cleanly whenever the regional filter changes
  useEffect(() => {
    setActiveIndex(0);
  }, [selectedRegion]);

  const safeActiveIndex =
    filteredCards.length > 0 ? Math.min(activeIndex, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeActiveIndex] ?? EXPRESS_CARD_TEMPLATES[0];

  const canNavigate = filteredCards.length > 1;

  const goPrev = useCallback(() => {
    if (filteredCards.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  }, [filteredCards.length]);

  const goNext = useCallback(() => {
    if (filteredCards.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % filteredCards.length);
  }, [filteredCards.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    isSwipingHorizontalRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 12) {
      isSwipingHorizontalRef.current = true;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null) return;
    const touch = e.changedTouches[0];
    if (touch && isSwipingHorizontalRef.current) {
      const dx = touch.clientX - touchStartXRef.current;
      if (dx <= -38) {
        goNext();
      } else if (dx >= 38) {
        goPrev();
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    isSwipingHorizontalRef.current = false;
  };

  const openCustomizer = (template: ExpressCardTemplate) => {
    setPreviewTemplate(null);
    setCustomizingTemplate(template);
    setFormData(getDefaultExpressCardData(template.id, language));
  };

  const handleCloseCustomizer = () => {
    setCustomizingTemplate(null);
    setFormData(null);
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customizingTemplate || !formData) return;

    const bride = formData.brideName.trim() || customizingTemplate.sample.brideName;
    const groom = formData.groomName.trim() || customizingTemplate.sample.groomName;
    const parentsBlessing = formData.parentsBlessing?.trim() || '';
    const weddingDate = formData.weddingDate.trim() || customizingTemplate.sample.weddingDate;
    const weddingTime = formData.weddingTime.trim() || customizingTemplate.sample.weddingTime;
    const venueAddress = formData.venueAddress.trim() || customizingTemplate.sample.venueAddress;
    const langOption =
      LANGUAGE_OPTIONS.find((opt) => opt.code === formData.languageCode) ?? LANGUAGE_OPTIONS[0];

    const normalizedExpressCard: ExpressCardData = {
      templateId: customizingTemplate.id,
      brideName: bride,
      groomName: groom,
      parentsBlessing,
      weddingDate,
      weddingTime,
      venueAddress,
      languageCode: formData.languageCode,
    };

    const websiteInviteData = buildExpressCardInviteData({
      slug: `express-${customizingTemplate.id}`,
      expressCard: normalizedExpressCard,
      isUnlocked: false,
    });

    const draft: UpiCheckoutDraft = {
      orderType: 'express99',
      tier: 'express99',
      templateId: customizingTemplate.id,
      templateTitle: `${customizingTemplate.title} (${customizingTemplate.region})`,
      tierLabel: '₹99 Express Wedding Card',
      amount: 99,
      coupleNames: `${bride} & ${groom}`,
      brideName: bride,
      groomName: groom,
      ceremonyType: 'Wedding Invitation',
      weddingDate,
      weddingTime,
      venue: venueAddress,
      city: '',
      familyBlessing: parentsBlessing,
      musicTrackId: 'track-2',
      musicTrackName: 'Pure Visual Animated Card',
      languageLabel: langOption.nativeLabel,
      expressCard: normalizedExpressCard,
      websiteInviteData,
    };

    handleCloseCustomizer();
    onProceedToPayment(draft);
  };

  // Responsive semicircular arc spacing
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;
  const stepX = isMobile ? 144 : isTablet ? 196 : 228;
  const maxVisibleDistance = isMobile ? 1 : 2;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header & Regional Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6522]">
            Instant Single-Ceremony Digital Wedding Cards · Zero Audio / Instant Load
          </p>
          <p className="text-xs sm:text-sm text-[#6B5A4E]">
            7 handcrafted regional Hindu wedding designs across India. Swipe the arc, preview live,
            and unlock both your shareable link &amp; 1080×1920 WhatsApp PNG for ₹99.
          </p>
        </div>

        {/* Regional Filter Pills */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto thin-scrollbar pb-0.5 shrink-0"
          role="tablist"
          aria-label="Filter ₹99 Express Wedding Cards by Indian region"
        >
          {EXPRESS_REGION_FILTERS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedRegion(region)}
                className={`h-8 px-3.5 rounded-full text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#4A0E17] border-[#4A0E17] text-[#FAF7F2]'
                    : 'bg-white/75 border-[#E2D8CA] text-[#66584E] hover:border-[#B38632] hover:text-[#2C1810]'
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* CURVED ARC PATH CAROUSEL STAGE */}
      <div
        className="relative rounded-3xl border border-[#E5D7C2] bg-gradient-to-b from-[#FFFDF9] via-[#FAF4E8] to-[#F3E8D7] px-2 sm:px-6 pt-5 pb-6 overflow-hidden shadow-[0_18px_44px_-24px_rgba(74,14,23,0.22)]"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goPrev();
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            goNext();
          }
        }}
        aria-roledescription="carousel"
        aria-label="Regional ₹99 Express Wedding Cards Curved Arc Carousel"
      >
        {/* Decorative Subtle Golden Semicircular Guide Arc */}
        <svg
          viewBox="0 0 1000 320"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-6 w-[980px] max-w-none opacity-45"
          aria-hidden="true"
        >
          <path
            d="M 40 280 Q 500 20 960 280"
            fill="none"
            stroke="#C9A45C"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
        </svg>

        {/* Active Center Region & Style Badge Above Arc */}
        <div className="relative z-20 flex items-center justify-center mb-2 sm:mb-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCard.id}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
              className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#4A0E17] border border-[#D4AF37]/60 text-[#F8DF95] shadow-sm"
            >
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em]">
                {activeCard.region}
              </span>
              <span className="opacity-45" aria-hidden="true">
                •
              </span>
              <span className="font-serif text-xs sm:text-sm font-semibold text-white">
                {activeCard.title}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Semicircular Swipeable Arc Track */}
        <div
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="relative h-[405px] sm:h-[465px] w-full flex items-center justify-center touch-pan-y select-none"
        >
          {/* Left / Right Navigation Arrow Controls */}
          {canNavigate && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous regional wedding card"
                className="absolute left-1.5 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/92 hover:bg-[#4A0E17] text-[#4A0E17] hover:text-[#F8DF95] border border-[#D8C4A0] shadow-[0_8px_24px_-8px_rgba(44,24,16,0.35)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next regional wedding card"
                className="absolute right-1.5 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/92 hover:bg-[#4A0E17] text-[#4A0E17] hover:text-[#F8DF95] border border-[#D8C4A0] shadow-[0_8px_24px_-8px_rgba(44,24,16,0.35)] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Positioned Arc Cards */}
          {filteredCards.map((card, index) => {
            const offset = getSignedArcOffset(index, safeActiveIndex, filteredCards.length);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isVisible = absOffset <= maxVisibleDistance;

            // Semicircular arc geometry: rotate + parabolic vertical drop
            const translateX = offset * stepX;
            const translateY =
              absOffset === 0 ? -8 : absOffset === 1 ? 26 : absOffset === 2 ? 78 : 110;
            const rotateDeg = offset * (isMobile ? 10 : 11);
            const scaleVal = absOffset === 0 ? 1 : absOffset === 1 ? 0.9 : 0.78;
            const opacityVal = !isVisible
              ? 0
              : absOffset === 0
                ? 1
                : absOffset === 1
                  ? 0.76
                  : 0.45;
            const zIndex = 30 - absOffset * 8;

            const sampleData = getDefaultExpressCardData(card.id, language);

            return (
              <motion.div
                key={card.id}
                initial={false}
                animate={{
                  x: translateX,
                  y: translateY,
                  rotate: rotateDeg,
                  scale: scaleVal,
                  opacity: opacityVal,
                }}
                transition={ARC_SPRING}
                style={{
                  zIndex,
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
                onClick={() => {
                  if (isCenter) {
                    setPreviewTemplate(card);
                  } else {
                    setActiveIndex(index);
                  }
                }}
                role="button"
                tabIndex={isCenter ? 0 : -1}
                aria-label={
                  isCenter
                    ? `Preview ${card.title} (${card.region})`
                    : `Select ${card.title} (${card.region})`
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isCenter) {
                      setPreviewTemplate(card);
                    } else {
                      setActiveIndex(index);
                    }
                  }
                }}
                className={`absolute w-[205px] sm:w-[238px] rounded-2xl transition-shadow cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A0E17] ${
                  isCenter
                    ? 'ring-2 ring-[#D4AF37]/85 shadow-[0_28px_56px_-18px_rgba(74,14,23,0.48)]'
                    : 'ring-1 ring-[#C9A45C]/40 shadow-[0_14px_28px_-14px_rgba(44,24,16,0.3)] hover:opacity-95'
                }`}
              >
                <ExpressWeddingCardCanvas data={sampleData} compact showWatermark={false} />
              </motion.div>
            );
          })}
        </div>

        {/* FIXED CENTER ACTION DOCK */}
        <div className="relative z-30 max-w-md mx-auto mt-1 sm:mt-2">
          <div className="rounded-2xl border border-[#DFC9A4] bg-white/92 backdrop-blur-sm px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_14px_34px_-16px_rgba(74,14,23,0.22)] space-y-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCard.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8A6522]">
                      {activeCard.region}
                    </span>
                    <span className="text-[10px] font-mono text-[#9A897B]">
                      {safeActiveIndex + 1} / {filteredCards.length}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#2C1810] leading-tight truncate">
                    {activeCard.title}
                  </h3>
                  <p className="text-[11px] text-[#736459] leading-snug line-clamp-1">
                    {activeCard.heritageTag}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-baseline justify-end gap-1.5">
                    <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#4A0E17]">
                      ₹{activeCard.price}
                    </span>
                    <span className="font-mono tabular-nums text-xs text-[#9C8D80] line-through">
                      ₹{activeCard.anchorPrice}
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-[#7D6E63]">
                    Shareable Link + PNG
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Two Side-by-Side Primary Actions */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPreviewTemplate(activeCard)}
                className="min-h-[42px] px-3 rounded-full border border-[#D4C1A3] bg-white hover:border-[#4A0E17] text-xs sm:text-[13px] font-semibold text-[#4A0E17] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                Preview Card
              </button>
              <button
                type="button"
                onClick={() => openCustomizer(activeCard)}
                className="min-h-[42px] px-3 rounded-full bg-[#4A0E17] hover:bg-[#611521] text-[#FAF7F2] text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-8px_rgba(74,14,23,0.6)]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F5D376] shrink-0" />
                Customize @ ₹99
              </button>
            </div>
          </div>

          {/* Interactive Dot Track + Swipe Hint */}
          {canNavigate && (
            <div className="flex items-center justify-center gap-1.5 pt-3">
              {filteredCards.map((card, idx) => {
                const isSelected = idx === safeActiveIndex;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Jump to ${card.title}`}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'w-6 bg-[#4A0E17]'
                        : 'w-2 bg-[#CFBFA8] hover:bg-[#8A6522]'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* FULL ANIMATED REGIONAL PREVIEW MODAL */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="express-preview-title"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md my-auto rounded-2xl border border-[#D4AF37]/55 bg-[#19080B] text-[#FAF5EB] p-4 sm:p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F3D06B]">
                  {previewTemplate.region} · ₹99 Express Wedding Card
                </p>
                <h2
                  id="express-preview-title"
                  className="font-serif text-xl sm:text-2xl text-[#FFF8EB] leading-tight"
                >
                  {previewTemplate.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                aria-label="Close card preview"
                className="w-9 h-9 rounded-full border border-[#D4AF37]/35 bg-white/5 hover:bg-white/10 text-[#F3D06B] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-w-[300px] sm:max-w-[320px] mx-auto">
              <ExpressWeddingCardCanvas
                data={getDefaultExpressCardData(previewTemplate.id, language)}
                showWatermark
              />
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="min-h-[44px] px-4 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-xs font-medium text-[#E8DFD2] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => openCustomizer(previewTemplate)}
                className="flex-1 min-h-[44px] px-5 rounded-full bg-gradient-to-r from-[#F3D06B] via-[#E5BE52] to-[#D4AF37] hover:brightness-105 text-[#22060A] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                Customize @ ₹99
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAST 1-SCREEN WEDDING-ONLY CUSTOMIZER MODAL (₹99) */}
      {customizingTemplate && formData && (
        <div
          className="fixed inset-0 z-[82] bg-black/82 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="express-customizer-title"
        >
          <div className="relative w-full max-w-4xl my-auto rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#21090E] via-[#150609] to-[#0E0305] text-[#FAF5EB] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.92)] overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#F3D06B]">
                  {customizingTemplate.region} · ₹99 Express Wedding Card
                </p>
                <h2
                  id="express-customizer-title"
                  className="font-serif text-xl sm:text-2xl font-medium text-[#FFF8EB] truncate"
                >
                  Customize {customizingTemplate.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCloseCustomizer}
                aria-label="Close wedding card customizer"
                className="w-9 h-9 rounded-full border border-[#D4AF37]/35 bg-white/5 hover:bg-white/10 text-[#F3D06B] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Split Live Preview + Fast 7-Field Wedding Form */}
            <form
              onSubmit={handleProceed}
              className="grid grid-cols-1 md:grid-cols-12 gap-5 p-4 sm:p-6 max-h-[82dvh] overflow-y-auto thin-scrollbar"
            >
              {/* Live-Updating Regional Card Preview */}
              <div className="md:col-span-5 flex flex-col items-center justify-start space-y-2.5">
                <div className="w-full max-w-[270px] sm:max-w-[295px] mx-auto">
                  <ExpressWeddingCardCanvas data={formData} showWatermark />
                </div>
                <p className="text-[11px] text-[#C8B49A] text-center">
                  Live preview updates as you type · Watermark removed upon approval
                </p>
              </div>

              {/* Strictly the 7 Requested Wedding-Only Fields */}
              <div className="md:col-span-7 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="express-bride-name"
                      className="block text-xs font-semibold text-[#F5DC93] mb-1"
                    >
                      Bride Name *
                    </label>
                    <input
                      id="express-bride-name"
                      type="text"
                      required
                      value={formData.brideName}
                      onChange={(e) =>
                        setFormData((prev) =>
                          prev ? { ...prev, brideName: e.target.value } : prev
                        )
                      }
                      placeholder="e.g. Meera Rathore"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/35 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="express-groom-name"
                      className="block text-xs font-semibold text-[#F5DC93] mb-1"
                    >
                      Groom Name *
                    </label>
                    <input
                      id="express-groom-name"
                      type="text"
                      required
                      value={formData.groomName}
                      onChange={(e) =>
                        setFormData((prev) =>
                          prev ? { ...prev, groomName: e.target.value } : prev
                        )
                      }
                      placeholder="e.g. Devendra Singh"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/35 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="express-parents-blessing"
                    className="block text-xs font-semibold text-[#F5DC93] mb-1"
                  >
                    Parents / Family Blessings Line{' '}
                    <span className="font-normal text-[#BFA990]">(optional)</span>
                  </label>
                  <input
                    id="express-parents-blessing"
                    type="text"
                    value={formData.parentsBlessing ?? ''}
                    onChange={(e) =>
                      setFormData((prev) =>
                        prev ? { ...prev, parentsBlessing: e.target.value } : prev
                      )
                    }
                    placeholder="e.g. With the blessings of Smt. Padma & Shri Rajendra Singh"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/35 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="express-wedding-date"
                      className="block text-xs font-semibold text-[#F5DC93] mb-1"
                    >
                      Wedding Date *
                    </label>
                    <input
                      id="express-wedding-date"
                      type="text"
                      required
                      value={formData.weddingDate}
                      onChange={(e) =>
                        setFormData((prev) =>
                          prev ? { ...prev, weddingDate: e.target.value } : prev
                        )
                      }
                      placeholder="e.g. Sunday, 22 November 2026"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/35 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="express-wedding-time"
                      className="block text-xs font-semibold text-[#F5DC93] mb-1"
                    >
                      Muhurat / Ceremony Time *
                    </label>
                    <input
                      id="express-wedding-time"
                      type="text"
                      required
                      value={formData.weddingTime}
                      onChange={(e) =>
                        setFormData((prev) =>
                          prev ? { ...prev, weddingTime: e.target.value } : prev
                        )
                      }
                      placeholder="e.g. 10:30 AM · Shubh Muhurat"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/35 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="express-venue-address"
                    className="block text-xs font-semibold text-[#F5DC93] mb-1"
                  >
                    Venue &amp; Full Address *
                  </label>
                  <textarea
                    id="express-venue-address"
                    required
                    rows={3}
                    value={formData.venueAddress}
                    onChange={(e) =>
                      setFormData((prev) =>
                        prev ? { ...prev, venueAddress: e.target.value } : prev
                      )
                    }
                    placeholder="Enter hall name, street, landmark, and city"
                    className="w-full p-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/35 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95] resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="express-language"
                    className="block text-xs font-semibold text-[#F5DC93] mb-1"
                  >
                    Invitation Language
                  </label>
                  <select
                    id="express-language"
                    value={formData.languageCode}
                    onChange={(e) =>
                      setFormData((prev) =>
                        prev
                          ? { ...prev, languageCode: e.target.value as LanguageCode }
                          : prev
                      )
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#240B10] border border-[#D4AF37]/35 text-sm text-[#FFF9EE] focus:outline-none focus:border-[#F8DF95] cursor-pointer"
                  >
                    {LANGUAGE_OPTIONS.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.nativeLabel} ({opt.englishName})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Single Primary Checkout CTA */}
                <div className="pt-2 space-y-2">
                  <button
                    type="submit"
                    className="w-full min-h-[50px] px-5 rounded-full bg-gradient-to-r from-[#F3D06B] via-[#E5BE52] to-[#D4AF37] hover:brightness-105 text-[#22060A] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_12px_28px_-8px_rgba(243,208,107,0.5)]"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    Proceed to Payment • ₹99
                  </button>
                  <p className="text-[11px] text-[#C6B199] text-center">
                    Includes watermark-free shareable link + crisp 1080×1920 WhatsApp PNG download
                  </p>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
