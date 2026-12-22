import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Check,
  Film,
  Gift,
  Globe,
  Link2,
  MapPin,
  Music2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ComboWeddingEvent,
  ExpressCardTemplateId,
  UpiCheckoutDraft,
  VideoInviteTemplate,
  VideoMusicTrackId,
} from '../types';
import {
  HINDU_VIDEO_INVITES,
  getVideoInviteTemplate,
  getVideoMusicTrack,
} from '../data/videoInvites';
import { EXPRESS_CARD_TEMPLATES, getExpressCardTemplate } from '../data/expressCards';
import { LANGUAGE_OPTIONS, LanguageCode, useLanguage } from '../i18n/LanguageContext';
import { VideoPhoneAnimationStage } from './VideoInvitesGrid';
import { InvitationRenderer } from './InvitationRenderer';
import { SoundtrackSelector } from './SoundtrackSelector';
import { sharedSoundtrackPreview } from '../utils/soundtrackPreviewPlayer';
import {
  ComboWebsiteThemeId,
  PLATINUM_WEBSITE_OPTIONS,
  buildComboWebsiteInviteData,
  createDefaultComboEvents,
  getMainWeddingEvent,
  parseComboDateTime,
  splitVenueAndAddress,
} from '../utils/comboInviteMapper';

export type OrderModalTarget =
  | { mode: 'video'; video: VideoInviteTemplate }
  | { mode: 'combo' };

interface VideoComboOrderModalProps {
  target: OrderModalTarget;
  onClose: () => void;
  onProceedToPayment: (draft: UpiCheckoutDraft) => void;
}

const MAX_COMBO_EVENTS = 5;

export const VideoComboOrderModal: React.FC<VideoComboOrderModalProps> = ({
  target,
  onClose,
  onProceedToPayment,
}) => {
  const { language, t } = useLanguage();
  const isCombo = target.mode === 'combo';

  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    target.mode === 'video' ? target.video.id : HINDU_VIDEO_INVITES[0].id
  );

  const activeVideo = useMemo(
    () => (target.mode === 'video' ? target.video : getVideoInviteTemplate(selectedVideoId)),
    [target, selectedVideoId]
  );

  // Shared personalization fields
  const [selectedWebsiteId, setSelectedWebsiteId] = useState<ComboWebsiteThemeId>(
    PLATINUM_WEBSITE_OPTIONS[0].id
  );
  const [selectedBonusCardId, setSelectedBonusCardId] = useState<ExpressCardTemplateId>(
    EXPRESS_CARD_TEMPLATES[0].id
  );
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(language);
  const [brideName, setBrideName] = useState(activeVideo.defaultBride);
  const [groomName, setGroomName] = useState(activeVideo.defaultGroom);
  const [musicTrackId, setMusicTrackId] = useState<VideoMusicTrackId>(
    activeVideo.defaultMusicTrack
  );
  const [customSongRequest, setCustomSongRequest] = useState('');

  useEffect(() => {
    return () => {
      sharedSoundtrackPreview.stop();
    };
  }, []);

  // Standalone Video-only Date/Time/Venue state (preserved untouched for ₹399 single video orders)
  const [weddingDate, setWeddingDate] = useState(activeVideo.defaultDate);
  const [weddingTime, setWeddingTime] = useState(activeVideo.defaultTime);
  const [venueName, setVenueName] = useState(activeVideo.defaultVenue);
  const [cityName, setCityName] = useState(activeVideo.defaultCity);

  // Combo-only state: Parents, Multi-Event Schedule (1–5 events), & Dual Preview Switcher
  const [brideParents, setBrideParents] = useState('');
  const [groomParents, setGroomParents] = useState('');
  const [comboEvents, setComboEvents] = useState<ComboWeddingEvent[]>(() =>
    createDefaultComboEvents()
  );
  const [previewTab, setPreviewTab] = useState<'video' | 'website'>('video');
  const [show3DDoorPreview, setShow3DDoorPreview] = useState(false);
  const [doorReplayKey, setDoorReplayKey] = useState(0);

  const selectedWebsiteOption = useMemo(
    () =>
      PLATINUM_WEBSITE_OPTIONS.find((opt) => opt.id === selectedWebsiteId) ??
      PLATINUM_WEBSITE_OPTIONS[0],
    [selectedWebsiteId]
  );

  const selectedBonusCard = useMemo(
    () => getExpressCardTemplate(selectedBonusCardId),
    [selectedBonusCardId]
  );

  const selectedTrack = useMemo(
    () => getVideoMusicTrack(musicTrackId),
    [musicTrackId]
  );

  // Auto-sync Event 3 ("Shubh Muhurat / Wedding" or flagged main wedding event) into Video Invite fields
  const syncedMainWedding = useMemo(() => {
    const mainEv = getMainWeddingEvent(comboEvents);
    const parsedDt = parseComboDateTime(mainEv?.dateTime || '');
    const venueParts = splitVenueAndAddress(mainEv?.venue || '');
    return {
      eventId: mainEv?.id,
      title: mainEv?.title?.trim() || activeVideo.defaultCeremonyType,
      dateLabel: parsedDt.dateLabel || activeVideo.defaultDate,
      timeLabel: parsedDt.timeLabel || activeVideo.defaultTime,
      venueFull: mainEv?.venue?.trim() || activeVideo.defaultVenue,
      venuePrimary: venueParts.venueName || activeVideo.defaultVenue,
      city: venueParts.city || activeVideo.defaultCity,
    };
  }, [comboEvents, activeVideo]);

  const price = isCombo ? 1199 : activeVideo.price;
  const anchorPrice = isCombo ? 1497 : activeVideo.anchorPrice;
  const langLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === selectedLang)?.nativeLabel ?? 'English';
  const coupleDisplay = `${brideName.trim() || activeVideo.defaultBride} & ${
    groomName.trim() || activeVideo.defaultGroom
  }`;

  const effectiveVideoDate = isCombo ? syncedMainWedding.dateLabel : weddingDate;
  const effectiveVideoVenue = isCombo
    ? syncedMainWedding.venueFull
    : `${venueName}${cityName ? `, ${cityName}` : ''}`;

  // Live 3D Website InvitationData for Combo preview & Firebase persistence
  const liveComboWebsiteInvite = useMemo(() => {
    if (!isCombo) return null;
    return buildComboWebsiteInviteData({
      slug: 'combo-live-preview',
      websiteThemeId: selectedWebsiteId,
      websiteThemeName: selectedWebsiteOption.label,
      brideName,
      groomName,
      parents: {
        brideParents: brideParents.trim() || undefined,
        groomParents: groomParents.trim() || undefined,
      },
      events: comboEvents,
      familyBlessing: activeVideo.defaultFamilyBlessing,
      backgroundMusicId: selectedTrack.id,
      backgroundMusic: selectedTrack.name,
      isUnlocked: false,
    });
  }, [
    isCombo,
    selectedWebsiteId,
    selectedWebsiteOption.label,
    brideName,
    groomName,
    brideParents,
    groomParents,
    comboEvents,
    activeVideo.defaultFamilyBlessing,
    selectedTrack.id,
    selectedTrack.name,
  ]);

  const previewWebsiteInvite = useMemo(() => {
    if (!liveComboWebsiteInvite) return null;
    if (show3DDoorPreview) return liveComboWebsiteInvite;
    return {
      ...liveComboWebsiteInvite,
      revealStyle: 'none' as const,
      enableEnvelopeReveal: false,
    };
  }, [liveComboWebsiteInvite, show3DDoorPreview]);

  const handleUpdateComboEvent = (
    eventId: string,
    field: keyof Omit<ComboWeddingEvent, 'id' | 'isMainWedding'>,
    value: string
  ) => {
    setComboEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, [field]: value } : ev))
    );
  };

  const handleAddComboEvent = () => {
    if (comboEvents.length >= MAX_COMBO_EVENTS) return;
    const nextNum = comboEvents.length + 1;
    setComboEvents((prev) => [
      ...prev,
      {
        id: `combo-ev-${Date.now()}-${nextNum}`,
        title: `Celebration Event ${nextNum}`,
        dateTime: '26 Dec 2026 · 11:00 AM',
        venue: 'Grand Temple Courtyard, Mangaluru',
        googleMapsUrl: '',
      },
    ]);
  };

  const handleRemoveComboEvent = (eventId: string) => {
    setComboEvents((prev) => {
      if (prev.length <= 1) return prev;
      const filtered = prev.filter((ev) => ev.id !== eventId);
      const stillHasMain = filtered.some((ev) => ev.isMainWedding);
      if (!stillHasMain && filtered.length > 0) {
        const fallbackIdx = Math.min(2, filtered.length - 1);
        return filtered.map((ev, idx) =>
          idx === fallbackIdx ? { ...ev, isMainWedding: true } : ev
        );
      }
      return filtered;
    });
  };

  const handleSetMainVideoEvent = (eventId: string) => {
    setComboEvents((prev) =>
      prev.map((ev) => ({
        ...ev,
        isMainWedding: ev.id === eventId,
      }))
    );
  };

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    sharedSoundtrackPreview.stop();
    const track = getVideoMusicTrack(musicTrackId);
    const cleanBride = brideName.trim() || activeVideo.defaultBride;
    const cleanGroom = groomName.trim() || activeVideo.defaultGroom;

    if (isCombo) {
      const cleanedEvents: ComboWeddingEvent[] = comboEvents.map((ev, idx) => ({
        id: ev.id || `combo-ev-${idx + 1}`,
        title: ev.title.trim() || `Wedding Event ${idx + 1}`,
        dateTime: ev.dateTime.trim() || activeVideo.defaultDate,
        venue: ev.venue.trim() || activeVideo.defaultVenue,
        googleMapsUrl: ev.googleMapsUrl.trim(),
        ...(ev.isMainWedding ? { isMainWedding: true } : {}),
      }));

      const parentsPayload =
        brideParents.trim() || groomParents.trim()
          ? {
              ...(brideParents.trim() ? { brideParents: brideParents.trim() } : {}),
              ...(groomParents.trim() ? { groomParents: groomParents.trim() } : {}),
            }
          : undefined;

      const websiteInviteData = buildComboWebsiteInviteData({
        slug: 'pending-combo-order',
        websiteThemeId: selectedWebsiteId,
        websiteThemeName: selectedWebsiteOption.label,
        brideName: cleanBride,
        groomName: cleanGroom,
        parents: parentsPayload,
        events: cleanedEvents,
        familyBlessing: activeVideo.defaultFamilyBlessing,
        backgroundMusicId: track.id,
        backgroundMusic: track.name,
        isUnlocked: false,
      });

      const draft: UpiCheckoutDraft = {
        orderType: 'combo',
        templateId: activeVideo.id,
        templateTitle: `Complete Hindu Wedding Combo (${selectedWebsiteOption.shortTitle} + ${activeVideo.title} + Free ${selectedBonusCard.title} Card)`,
        tierLabel: 'Complete Hindu Wedding Combo',
        amount: price,
        coupleNames: `${cleanBride} & ${cleanGroom}`,
        brideName: cleanBride,
        groomName: cleanGroom,
        ceremonyType: syncedMainWedding.title || activeVideo.defaultCeremonyType,
        weddingDate: syncedMainWedding.dateLabel,
        weddingTime: syncedMainWedding.timeLabel,
        venue: syncedMainWedding.venuePrimary,
        city: syncedMainWedding.city,
        familyBlessing: activeVideo.defaultFamilyBlessing,
        musicTrackId: track.id,
        musicTrackName: track.name,
        customSongRequest: customSongRequest.trim() || undefined,
        languageLabel: langLabel,
        websiteThemeId: selectedWebsiteId,
        websiteThemeName: selectedWebsiteOption.label,
        events: cleanedEvents,
        parents: parentsPayload,
        bonusExpressCardId: selectedBonusCard.id,
        bonusExpressCardTitle: `${selectedBonusCard.title} (${selectedBonusCard.region})`,
        websiteInviteData,
      };

      onProceedToPayment(draft);
      return;
    }

    const cleanVenue = venueName.trim() || activeVideo.defaultVenue;
    const cleanCity = cityName.trim() || activeVideo.defaultCity;

    const draft: UpiCheckoutDraft = {
      orderType: 'video',
      templateId: activeVideo.id,
      templateTitle: activeVideo.title,
      tierLabel: 'Signature 3D Video Invite',
      amount: price,
      coupleNames: `${cleanBride} & ${cleanGroom}`,
      brideName: cleanBride,
      groomName: cleanGroom,
      ceremonyType: activeVideo.defaultCeremonyType,
      weddingDate: weddingDate.trim() || activeVideo.defaultDate,
      weddingTime: weddingTime.trim() || activeVideo.defaultTime,
      venue: cleanVenue,
      city: cleanCity,
      familyBlessing: activeVideo.defaultFamilyBlessing,
      musicTrackId: track.id,
      musicTrackName: track.name,
      customSongRequest: customSongRequest.trim() || undefined,
      languageLabel: langLabel,
    };

    onProceedToPayment(draft);
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-combo-modal-title"
    >
      <div
        className={`relative w-full ${
          isCombo ? 'max-w-5xl' : 'max-w-3xl'
        } my-auto rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#20090D] via-[#150609] to-[#100406] text-[#FAF5EB] shadow-[0_28px_72px_-16px_rgba(0,0,0,0.85)] overflow-hidden`}
      >
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#F3D06B]">
              {isCombo ? t.combo.kicker : t.storefront.whatsappReadyTag}
            </p>
            <h2
              id="video-combo-modal-title"
              className="font-serif text-xl sm:text-2xl font-medium text-[#FFF8EB] truncate"
            >
              {isCombo ? t.combo.title : `${activeVideo.title} — Personalise`}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              sharedSoundtrackPreview.stop();
              onClose();
            }}
            aria-label="Close booking modal"
            className="w-9 h-9 rounded-full border border-[#D4AF37]/35 bg-white/5 hover:bg-white/10 text-[#F3D06B] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleProceed}
          className="p-4 sm:p-6 max-h-[84dvh] overflow-y-auto thin-scrollbar grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* INTERACTIVE 3-SLOT BUNDLE CONFIGURATOR (TOP OF ₹1,199 COMBO MODAL) */}
          {isCombo && (
            <div className="lg:col-span-12 space-y-3.5 pb-4 border-b border-[#D4AF37]/25">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                {/* SLOT 1: 3D WEBSITE THEME */}
                <div className="rounded-2xl border border-[#D4AF37]/35 bg-white/[0.03] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F9DF92]">
                      <Globe className="w-3.5 h-3.5 text-[#F3D06B]" />
                      Slot 1 · 3D Website Theme
                    </span>
                    <span className="text-[10px] font-mono text-[#D2B996]">₹999 Value</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {PLATINUM_WEBSITE_OPTIONS.map((opt) => {
                      const active = selectedWebsiteId === opt.id;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setSelectedWebsiteId(opt.id)}
                          aria-pressed={active}
                          className={`relative rounded-xl border p-2 text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                            active
                              ? 'border-[#F3D06B] bg-[#3A1219]/90 shadow-[0_10px_24px_-10px_rgba(243,208,107,0.45)]'
                              : 'border-white/12 bg-black/30 hover:border-[#D4AF37]/45'
                          }`}
                        >
                          {/* Miniature Visual Swatch Card */}
                          <div
                            className="relative h-12 w-full rounded-lg border overflow-hidden flex flex-col items-center justify-center px-1 text-center"
                            style={{
                              background: `linear-gradient(155deg, ${opt.bgStart} 0%, ${opt.bgEnd} 100%)`,
                              borderColor: `${opt.accent}66`,
                            }}
                          >
                            <div
                              className="w-6 h-7 rounded-t-full border border-b-0 opacity-85 flex items-center justify-center"
                              style={{ borderColor: opt.accent }}
                            >
                              <span
                                className="font-serif text-[9px] font-bold"
                                style={{ color: opt.accent }}
                              >
                                ॐ
                              </span>
                            </div>
                            {active && (
                              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#F3D06B] text-[#22060A] flex items-center justify-center shadow">
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>
                            )}
                          </div>

                          <div className="space-y-0.5 min-w-0">
                            <p className="text-[10.5px] font-semibold text-[#FFF8EB] leading-tight">
                              {opt.shortTitle}
                            </p>
                            <p className="text-[9px] text-[#CBB59B] leading-tight line-clamp-1">
                              {opt.subtitle}
                            </p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* SLOT 2: 3D VIDEO TEMPLATE & SOUNDTRACK */}
                <div className="rounded-2xl border border-[#D4AF37]/35 bg-white/[0.03] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F9DF92]">
                      <Film className="w-3.5 h-3.5 text-[#F3D06B]" />
                      Slot 2 · 3D Video &amp; Soundtrack
                    </span>
                    <span className="text-[10px] font-mono text-[#D2B996]">₹399 Value</span>
                  </div>

                  {/* 4 Video Theme Cards (Preloads scenes + default track) */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {HINDU_VIDEO_INVITES.map((vid) => {
                      const active = activeVideo.id === vid.id;
                      const thumbSrc = vid.scenes[0]?.imageSrc;
                      return (
                        <motion.button
                          key={vid.id}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => {
                            setSelectedVideoId(vid.id);
                            setMusicTrackId(vid.defaultMusicTrack);
                            sharedSoundtrackPreview.stop();
                          }}
                          aria-pressed={active}
                          className={`rounded-xl border p-1.5 text-left transition-all cursor-pointer flex items-center gap-2 ${
                            active
                              ? 'border-[#F3D06B] bg-[#3A1219]/90 shadow-sm'
                              : 'border-white/12 bg-black/30 hover:border-[#D4AF37]/45'
                          }`}
                        >
                          <div
                            className="relative w-7 h-10 rounded-md overflow-hidden border shrink-0"
                            style={{
                              borderColor: `${vid.accentHex}66`,
                              background: `linear-gradient(160deg, ${vid.bgStart}, ${vid.bgEnd})`,
                            }}
                          >
                            {thumbSrc && (
                              <img
                                src={thumbSrc}
                                alt={vid.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                            {active && (
                              <span className="absolute inset-0 bg-black/35 flex items-center justify-center">
                                <Check className="w-3 h-3 text-[#F3D06B] stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-[#FFF8EB] leading-tight line-clamp-2">
                              {vid.title}
                            </p>
                            <p className="text-[8.5px] text-[#CBB59B] truncate leading-tight mt-0.5">
                              {vid.badge}
                            </p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="pt-0.5">
                    <SoundtrackSelector
                      selectedTrackId={musicTrackId}
                      onSelectTrack={(tr) => setMusicTrackId(tr.id)}
                      variant="dark"
                      compact={true}
                      maxListHeightClass="max-h-[168px]"
                    />
                  </div>
                </div>

                {/* SLOT 3: FREE BONUS EXPRESS CARD (7 REGIONAL STYLES) */}
                <div className="rounded-2xl border border-[#D4AF37]/35 bg-white/[0.03] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F9DF92]">
                      <Gift className="w-3.5 h-3.5 text-emerald-400" />
                      Slot 3 · Free Bonus Express Card
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-[9.5px] font-bold uppercase tracking-wider text-emerald-300">
                      ₹99 Free
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 max-h-[172px] overflow-y-auto thin-scrollbar pr-0.5">
                    {EXPRESS_CARD_TEMPLATES.map((card) => {
                      const active = selectedBonusCardId === card.id;
                      return (
                        <motion.button
                          key={card.id}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => setSelectedBonusCardId(card.id)}
                          aria-pressed={active}
                          className={`rounded-xl border px-2 py-1.5 text-left transition-all cursor-pointer flex items-center gap-2 ${
                            active
                              ? 'border-[#F3D06B] bg-[#3A1219]/90 shadow-sm'
                              : 'border-white/12 bg-black/30 hover:border-[#D4AF37]/45'
                          }`}
                        >
                          <span
                            className="w-5 h-7 rounded-md border shrink-0 flex items-center justify-center"
                            style={{
                              background: `linear-gradient(150deg, ${card.palette.bgStart}, ${card.palette.bgEnd})`,
                              borderColor: card.palette.border,
                            }}
                          >
                            {active && (
                              <Check
                                className="w-3 h-3 stroke-[3]"
                                style={{ color: card.palette.gold }}
                              />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[10.5px] font-semibold text-[#FFF8EB] truncate leading-tight">
                              {card.title}
                            </span>
                            <span className="block text-[9px] text-[#CBB59B] truncate leading-tight">
                              {card.region}
                            </span>
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* LIVE SAVINGS SUMMARY STRIP */}
              <div className="rounded-2xl border border-[#F3D06B]/55 bg-gradient-to-r from-[#2E0B12] via-[#3E1019] to-[#26090F] px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-[0_12px_30px_-14px_rgba(243,208,107,0.3)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${selectedWebsiteOption.id}-${activeVideo.id}-${selectedTrack.id}-${selectedBonusCard.id}`}
                    initial={{ opacity: 0.5, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0.5, y: -3 }}
                    transition={{ duration: 0.16 }}
                    className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs min-w-0"
                  >
                    <span className="inline-flex items-center gap-1 text-[#FFF8EB] font-semibold">
                      <Globe className="w-3.5 h-3.5 text-[#F3D06B] shrink-0" />
                      <span>{selectedWebsiteOption.shortTitle}</span>
                    </span>
                    <span className="text-[#D4AF37]/50" aria-hidden="true">
                      +
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#F6E2BE]">
                      <Film className="w-3.5 h-3.5 text-[#F3D06B] shrink-0" />
                      <span className="font-semibold text-[#FFF8EB]">{activeVideo.title}</span>
                      <span className="truncate max-w-[160px] sm:max-w-[200px] text-[#DEC6A1]">
                        ({selectedTrack.name})
                      </span>
                    </span>
                    <span className="text-[#D4AF37]/50" aria-hidden="true">
                      +
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                      <Gift className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {selectedBonusCard.title} ({selectedBonusCard.region}) Free
                      </span>
                    </span>
                  </motion.div>
                </AnimatePresence>

                <div className="flex items-center md:justify-end gap-2.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#D4AF37]/20">
                  <span className="font-mono tabular-nums text-xs sm:text-sm text-[#BDA78D] line-through">
                    ₹1,497
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3D06B] text-[#22060A] font-mono tabular-nums text-xs sm:text-sm font-extrabold whitespace-nowrap shadow-sm">
                    ₹1,199 • Save ₹298
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Left Column: Preview Frame (+ Dual Preview Switcher for Combo) */}
          <div className="lg:col-span-5 flex flex-col items-center gap-3 lg:sticky lg:top-0">
            {isCombo && (
              <div
                className="w-full max-w-[330px] p-1 rounded-full border border-[#D4AF37]/40 bg-black/45 grid grid-cols-2 gap-1"
                role="tablist"
                aria-label="Combo Live Preview Mode"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'video'}
                  onClick={() => setPreviewTab('video')}
                  className={`min-h-[38px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    previewTab === 'video'
                      ? 'bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#22060A] shadow-sm'
                      : 'text-[#E7D3AD] hover:text-white'
                  }`}
                >
                  <Film className="w-3.5 h-3.5 shrink-0" />
                  <span>Preview 3D Video</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewTab === 'website'}
                  onClick={() => setPreviewTab('website')}
                  className={`min-h-[38px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    previewTab === 'website'
                      ? 'bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#22060A] shadow-sm'
                      : 'text-[#E7D3AD] hover:text-white'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>Preview 3D Website</span>
                </button>
              </div>
            )}

            {!isCombo || previewTab === 'video' ? (
              <VideoPhoneAnimationStage
                video={activeVideo}
                coupleNames={coupleDisplay}
                dateLabel={effectiveVideoDate}
                venueLabel={effectiveVideoVenue}
                musicTrack={musicTrackId}
                compact={true}
              />
            ) : (
              previewWebsiteInvite && (
                <div className="w-full max-w-[336px] space-y-2">
                  {/* Live Interactive 3D Website Phone Frame */}
                  <div className="relative w-full h-[520px] rounded-[28px] border-2 border-[#D4AF37]/55 bg-[#120406] overflow-hidden shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)]">
                    <div
                      className={`w-full h-full ${
                        show3DDoorPreview
                          ? 'overflow-hidden'
                          : 'overflow-y-auto thin-scrollbar'
                      }`}
                    >
                      <InvitationRenderer
                        invite={previewWebsiteInvite}
                        isEmbeddedPreview={true}
                        revealKey={doorReplayKey}
                        onCoverOpened={() => setShow3DDoorPreview(false)}
                      />
                    </div>
                  </div>

                  {/* Quick Toggle: Inspect Events/Maps/RSVP vs Replay 3D Doors */}
                  <div className="flex items-center justify-between gap-2 px-1">
                    <span className="text-[10.5px] text-[#D7C4AE]">
                      {show3DDoorPreview
                        ? 'Tap doors to enter website'
                        : 'Scroll inside to test Events, Maps & RSVP'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (show3DDoorPreview) {
                          setShow3DDoorPreview(false);
                        } else {
                          setDoorReplayKey((k) => k + 1);
                          setShow3DDoorPreview(true);
                        }
                      }}
                      className="text-[10.5px] font-semibold text-[#F3D06B] hover:text-[#FFF0BC] inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      {show3DDoorPreview ? 'Show Itinerary' : 'Play 3D Doors'}
                    </button>
                  </div>
                </div>
              )
            )}

            <div className="text-center space-y-0.5">
              <div className="flex items-baseline justify-center gap-2">
                <span className="font-mono tabular-nums text-xl font-bold text-[#F9DF92]">
                  ₹{price.toLocaleString('en-IN')}
                </span>
                <span className="font-mono tabular-nums text-xs text-[#BDA78D] line-through">
                  ₹{anchorPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-[11px] text-[#D7C4AE]">
                {isCombo
                  ? `${selectedWebsiteOption.shortTitle} + ${activeVideo.title} + Free ${selectedBonusCard.title} Card`
                  : `${activeVideo.duration} WhatsApp Ready MP4 • Instant Download in My Invite`}
              </p>
            </div>
          </div>

          {/* Right Column: Customization Inputs */}
          <div className="lg:col-span-7 space-y-4">

            {/* Bride & Groom Names */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                  Bride Name
                </label>
                <input
                  type="text"
                  required
                  value={brideName}
                  onChange={(e) => setBrideName(e.target.value)}
                  placeholder="e.g. Vaidehi"
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs sm:text-sm text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                  Groom Name
                </label>
                <input
                  type="text"
                  required
                  value={groomName}
                  onChange={(e) => setGroomName(e.target.value)}
                  placeholder="e.g. Raghav"
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs sm:text-sm text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                />
              </div>
            </div>

            {/* Combo-only Optional Parents / Family Details for 3D Website Welcome Section */}
            {isCombo && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                    <Users className="w-3 h-3 inline mr-1" />
                    Bride&apos;s Parents / Family (Optional)
                  </label>
                  <input
                    type="text"
                    value={brideParents}
                    onChange={(e) => setBrideParents(e.target.value)}
                    placeholder="e.g. Smt. Meenakshi & Sri Narayana Shenoy"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                    <Users className="w-3 h-3 inline mr-1" />
                    Groom&apos;s Parents / Family (Optional)
                  </label>
                  <input
                    type="text"
                    value={groomParents}
                    onChange={(e) => setGroomParents(e.target.value)}
                    placeholder="e.g. Smt. Lalitha & Sri Vishwanath Bhat"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                  />
                </div>
              </div>
            )}

            {/* Combo Multi-Event Schedule & Google Maps Links vs Single Video Date/Time/Venue */}
            {isCombo ? (
              <div className="rounded-2xl border border-[#D4AF37]/35 bg-black/25 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs sm:text-[13px] font-semibold text-[#F9DF92] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Wedding Events &amp; Google Maps Locations (For 3D Website)</span>
                    </h3>
                    <p className="text-[10.5px] text-[#CBB59B] mt-0.5">
                      Event marked &ldquo;Also shown in Video Invite&rdquo; auto-syncs into your 3D
                      WhatsApp Video.
                    </p>
                  </div>

                  {comboEvents.length < MAX_COMBO_EVENTS && (
                    <button
                      type="button"
                      onClick={handleAddComboEvent}
                      className="min-h-[32px] px-3 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/12 hover:bg-[#D4AF37]/22 text-[#F9DF92] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Event
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {comboEvents.map((ev, index) => {
                    const isMain = ev.id === syncedMainWedding.eventId;
                    return (
                      <div
                        key={ev.id}
                        className={`rounded-xl border p-3 space-y-2.5 transition-colors ${
                          isMain
                            ? 'border-[#F3D06B]/70 bg-gradient-to-br from-[#3A1219]/75 to-[#1E080D]/80'
                            : 'border-[#D4AF37]/25 bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E9D2A0]">
                              Event {index + 1}
                            </span>
                            {isMain ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3D06B]/20 border border-[#F3D06B]/55 text-[#F9DF92] text-[10px] font-semibold">
                                <Sparkles className="w-2.5 h-2.5" />
                                Also shown in Video Invite
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSetMainVideoEvent(ev.id)}
                                className="text-[10px] text-[#BDA78D] hover:text-[#F3D06B] underline underline-offset-2 cursor-pointer"
                              >
                                Sync to Video Invite
                              </button>
                            )}
                          </div>

                          {comboEvents.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveComboEvent(ev.id)}
                              aria-label={`Remove Event ${index + 1}`}
                              className="text-[10.5px] text-rose-300/80 hover:text-rose-200 inline-flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-rose-500/15 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10.5px] text-[#D7C2A2] mb-1">
                              Event Title
                            </label>
                            <input
                              type="text"
                              required
                              value={ev.title}
                              onChange={(e) =>
                                handleUpdateComboEvent(ev.id, 'title', e.target.value)
                              }
                              placeholder="e.g. Haldi Ceremony"
                              className="w-full min-h-[38px] px-2.5 rounded-lg bg-white/[0.06] border border-[#D4AF37]/30 text-xs text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                            />
                          </div>

                          <div>
                            <label className="block text-[10.5px] text-[#D7C2A2] mb-1">
                              Date &amp; Time
                            </label>
                            <input
                              type="text"
                              required
                              value={ev.dateTime}
                              onChange={(e) =>
                                handleUpdateComboEvent(ev.id, 'dateTime', e.target.value)
                              }
                              placeholder="e.g. 25 Dec 2026 · 09:45 AM"
                              className="w-full min-h-[38px] px-2.5 rounded-lg bg-white/[0.06] border border-[#D4AF37]/30 text-xs text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10.5px] text-[#D7C2A2] mb-1">
                              <MapPin className="w-3 h-3 inline mr-1" />
                              Venue Name &amp; Address
                            </label>
                            <input
                              type="text"
                              required
                              value={ev.venue}
                              onChange={(e) =>
                                handleUpdateComboEvent(ev.id, 'venue', e.target.value)
                              }
                              placeholder="e.g. TMA Pai Hall, MG Road, Mangaluru"
                              className="w-full min-h-[38px] px-2.5 rounded-lg bg-white/[0.06] border border-[#D4AF37]/30 text-xs text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                            />
                          </div>

                          <div>
                            <label className="block text-[10.5px] text-[#D7C2A2] mb-1">
                              <Link2 className="w-3 h-3 inline mr-1" />
                              Google Maps Location Link
                            </label>
                            <input
                              type="url"
                              value={ev.googleMapsUrl}
                              onChange={(e) =>
                                handleUpdateComboEvent(ev.id, 'googleMapsUrl', e.target.value)
                              }
                              placeholder="https://maps.google.com/..."
                              className="w-full min-h-[38px] px-2.5 rounded-lg bg-white/[0.06] border border-[#D4AF37]/30 text-xs text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                      Wedding / Muhurat Date
                    </label>
                    <input
                      type="text"
                      required
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      placeholder="e.g. 25 DEC 2026"
                      className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs sm:text-sm text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                      Muhurat Time
                    </label>
                    <input
                      type="text"
                      value={weddingTime}
                      onChange={(e) => setWeddingTime(e.target.value)}
                      placeholder="e.g. 09:45 AM"
                      className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs sm:text-sm text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                      Venue / Hall
                    </label>
                    <input
                      type="text"
                      required
                      value={venueName}
                      onChange={(e) => setVenueName(e.target.value)}
                      placeholder="e.g. TMA Pai Convention Hall"
                      className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs sm:text-sm text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={cityName}
                      onChange={(e) => setCityName(e.target.value)}
                      placeholder="e.g. Mangaluru"
                      className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs sm:text-sm text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Wedding Soundtrack Selector (for standalone Video) & Invitation Language */}
            <div className="space-y-3">
              {!isCombo && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-[11px] font-medium text-[#E9D2A0]">
                      Wedding Soundtrack (7 Tracks · Tap ▶ to Preview)
                    </label>
                    <span className="text-[10px] text-[#DEC6A1] truncate max-w-[180px]">
                      {selectedTrack.name}
                    </span>
                  </div>
                  <SoundtrackSelector
                    selectedTrackId={musicTrackId}
                    onSelectTrack={(tr) => setMusicTrackId(tr.id)}
                    variant="dark"
                    compact={true}
                    maxListHeightClass="max-h-[190px]"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                  Invitation Language
                </label>
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value as LanguageCode)}
                  className="w-full min-h-[40px] px-3 rounded-xl bg-[#2A0E14] border border-[#D4AF37]/35 text-xs text-[#FAF5EB] focus:outline-none focus:border-[#F3D06B]"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.nativeLabel}
                      {opt.code !== 'en' ? ` (${opt.englishName})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#E9D2A0] mb-1">
                <Music2 className="w-3 h-3 inline mr-1" />
                Custom Song Request (Optional — Bollywood / Kannada / Tamil / Telugu)
              </label>
              <input
                type="text"
                value={customSongRequest}
                onChange={(e) => setCustomSongRequest(e.target.value)}
                placeholder="e.g. Kudmayi / Kesariya / Mugulu Nage"
                className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.06] border border-[#D4AF37]/35 text-xs text-[#FFF9EE] placeholder:text-[#A9927E] focus:outline-none focus:border-[#F3D06B]"
              />
            </div>

            {/* Primary Proceed to Payment CTA -> Opens Two-Button In-App UPI Checkout Modal */}
            <div className="pt-2">
              <button
                type="submit"
                className="w-full min-h-[48px] px-5 rounded-full bg-gradient-to-r from-[#F3D06B] via-[#E5BE52] to-[#D4AF37] hover:brightness-105 text-[#22060A] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_10px_26px_-6px_rgba(243,208,107,0.48)]"
              >
                <span>Proceed to Payment · ₹{price.toLocaleString('en-IN')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
