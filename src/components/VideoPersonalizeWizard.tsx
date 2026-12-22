import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clapperboard,
  Copy,
  GripHorizontal,
  Lock,
  Maximize2,
  Music2,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import {
  UpiCheckoutDraft,
  VideoInviteTemplate,
  VideoPersonalizationData,
} from '../types';
import { getVideoMusicTrack } from '../data/videoInvites';
import { LANGUAGE_OPTIONS, LanguageCode, useLanguage } from '../i18n/LanguageContext';
import { sharedSoundtrackPreview } from '../utils/soundtrackPreviewPlayer';
import { HinduVideoPlayer } from './HinduVideoPlayer';
import { SoundtrackSelector } from './SoundtrackSelector';

interface VideoPersonalizeWizardProps {
  video: VideoInviteTemplate;
  onClose: () => void;
  onOpenFullscreen: (data: VideoPersonalizationData, mode: 'fullscreen' | 'clean-export') => void;
  onProceedToPayment?: (draft: UpiCheckoutDraft) => void;
}

const STEP_LABELS = [
  { step: 1, short: 'Bride', scene: 1, title: 'Bride Name' },
  { step: 2, short: 'Groom', scene: 2, title: 'Groom Name' },
  { step: 3, short: 'Ceremony', scene: 0, title: 'Ceremony Type & Date' },
  { step: 4, short: 'Venue', scene: 3, title: 'Venue & Family Blessings' },
  { step: 5, short: 'Music', scene: null, title: 'Select MP3 Soundtrack' },
  { step: 6, short: 'Review', scene: null, title: 'Review & Order Summary' },
] as const;

const CEREMONY_TYPE_OPTIONS = [
  'Wedding Invitation',
  'Shubh Vivah',
  'Engagement Invitation',
  'Muhurat Invitation',
] as const;

/**
 * 6-Step Mobile-First Video Personalization Wizard with Draggable / Pinned
 * Floating Picture-in-Picture (PiP) Live Mini Video Player, real HTML5 <audio> MP3 preview,
 * and Custom Song Request input.
 */
export const VideoPersonalizeWizard: React.FC<VideoPersonalizeWizardProps> = ({
  video,
  onClose,
  onOpenFullscreen,
  onProceedToPayment,
}) => {
  const { language, t } = useLanguage();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedLang, setSelectedLang] = useState<LanguageCode>(language);
  const [data, setData] = useState<VideoPersonalizationData>({
    brideName: video.defaultBride,
    groomName: video.defaultGroom,
    ceremonyType: video.defaultCeremonyType,
    dateStr: video.defaultDate,
    timeStr: video.defaultTime,
    venue: video.defaultVenue,
    city: video.defaultCity,
    familyBlessing: video.defaultFamilyBlessing,
    musicTrack: video.defaultMusicTrack,
    customSongRequest: '',
  });

  // PiP controls: scene-locked to active step by default or continuous 4-scene auto-loop
  const [pipAutoLoop, setPipAutoLoop] = useState<boolean>(false);
  const [confirmedSpellings, setConfirmedSpellings] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  // Draggable PiP floating coordinates (offset from bottom-right anchor)
  const [pipOffset, setPipOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  // Jump floating PiP to the relevant scene for Steps 1–4, or continuous loop for Steps 5–6
  const stepTargetScene = useMemo<number | null>(() => {
    if (pipAutoLoop) return null;
    if (currentStep === 1) return 1; // Scene 2: Bride
    if (currentStep === 2) return 2; // Scene 3: Groom
    if (currentStep === 3) return 0; // Scene 1: Ceremony Type / Blessing
    if (currentStep === 4) return 3; // Scene 4: Venue, Date & Family Blessings
    return null;
  }, [currentStep, pipAutoLoop]);

  useEffect(() => {
    return () => {
      sharedSoundtrackPreview.stop();
    };
  }, []);

  // Draggable PiP Pointer Handlers
  const handlePipPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pipOffset.x,
      origY: pipOffset.y,
    };
  };

  const handlePipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxLeft = -(window.innerWidth - 150);
    const maxUp = -(window.innerHeight - 250);
    const nextX = Math.min(8, Math.max(maxLeft, dragRef.current.origX + dx));
    const nextY = Math.min(8, Math.max(maxUp, dragRef.current.origY + dy));
    setPipOffset({ x: nextX, y: nextY });
  };

  const handlePipPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.dragging) return;
    dragRef.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  const activeTrackMeta = getVideoMusicTrack(data.musicTrack);
  const langLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === selectedLang)?.nativeLabel ?? 'English';

  const whatsappOrderText = useMemo(() => {
    const cleanCustomSong = data.customSongRequest.trim();
    return [
      `Namaste InviteCraft Pro!`,
      `I have personalised my Hindu Video Invite and would like to book the HD MP4:`,
      ``,
      `Template: *${video.title}* (${video.duration} · ₹${video.price})`,
      `Bride Name: ${data.brideName.trim() || video.defaultBride}`,
      `Groom Name: ${data.groomName.trim() || video.defaultGroom}`,
      `Ceremony Type: ${data.ceremonyType.trim() || video.defaultCeremonyType}`,
      `Date & Time: ${data.dateStr.trim() || video.defaultDate} · ${data.timeStr.trim() || video.defaultTime}`,
      `Venue & City: ${data.venue.trim() || video.defaultVenue}, ${data.city.trim() || video.defaultCity}`,
      `Family Blessings: ${data.familyBlessing.trim() || video.defaultFamilyBlessing}`,
      `Selected Music Track: ${activeTrackMeta.name} (${activeTrackMeta.src})`,
      ...(cleanCustomSong ? [`Custom Song Request: ${cleanCustomSong}`] : []),
      `Preferred Language: ${langLabel}`,
      ``,
      `Total Payable: ₹${video.price} (WhatsApp Ready MP4 • Instant Download in My Invite)`,
    ].join('\n');
  }, [video, data, activeTrackMeta, langLabel]);

  const handleProceedToPayment = () => {
    sharedSoundtrackPreview.stop();
    const cleanBride = data.brideName.trim() || video.defaultBride;
    const cleanGroom = data.groomName.trim() || video.defaultGroom;
    const draft: UpiCheckoutDraft = {
      orderType: 'video',
      templateId: video.id,
      templateTitle: video.title,
      tierLabel: `3D Video Invite (${video.duration} HD MP4)`,
      amount: video.price,
      coupleNames: `${cleanBride} & ${cleanGroom}`,
      brideName: cleanBride,
      groomName: cleanGroom,
      ceremonyType: data.ceremonyType.trim() || video.defaultCeremonyType,
      weddingDate: data.dateStr.trim() || video.defaultDate,
      weddingTime: data.timeStr.trim() || video.defaultTime,
      venue: data.venue.trim() || video.defaultVenue,
      city: data.city.trim() || video.defaultCity,
      familyBlessing: data.familyBlessing.trim() || video.defaultFamilyBlessing,
      musicTrackId: data.musicTrack,
      musicTrackName: activeTrackMeta.name,
      customSongRequest: data.customSongRequest.trim(),
      languageLabel: langLabel,
    };
    onProceedToPayment?.(draft);
  };

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(whatsappOrderText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-5 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-wizard-title"
    >
      {/* Main 6-Step Wizard Modal Shell */}
      <div className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col rounded-2xl border border-[#D4AF37]/60 bg-gradient-to-b from-[#21090E] via-[#150609] to-[#0F0406] text-[#FAF5EB] shadow-[0_30px_80px_-14px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Top Header */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#F3D06B] truncate">
              Step {currentStep} of 6 · {video.title}
            </p>
            <h2
              id="video-wizard-title"
              className="font-serif text-lg sm:text-2xl font-medium text-[#FFF8EB] truncate"
            >
              {STEP_LABELS[currentStep - 1].title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                sharedSoundtrackPreview.stop();
                onOpenFullscreen(data, 'clean-export');
              }}
              title="Clean Fullscreen (Hides all UI for 1 clean 9:16 recording loop)"
              className="h-9 px-2.5 rounded-full border border-[#D4AF37]/40 bg-white/5 hover:bg-white/10 text-[#F8DF95] text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Clapperboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clean Fullscreen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sharedSoundtrackPreview.stop();
                onClose();
              }}
              aria-label="Close personalisation wizard"
              className="w-9 h-9 rounded-full border border-[#D4AF37]/35 bg-white/5 hover:bg-white/10 text-[#F3D06B] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 6-Step Clickable Progress Bar */}
        <div className="shrink-0 px-4 sm:px-6 py-2.5 border-b border-[#D4AF37]/15 bg-black/25">
          <div className="grid grid-cols-6 gap-1.5">
            {STEP_LABELS.map((item) => {
              const isActive = item.step === currentStep;
              const isCompleted = item.step < currentStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setCurrentStep(item.step)}
                  className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-semibold transition-all cursor-pointer truncate border ${
                    isActive
                      ? 'bg-[#D4AF37] border-[#F8DF95] text-[#22060A]'
                      : isCompleted
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37]/40 text-[#F8DF95]'
                        : 'bg-white/[0.04] border-white/10 text-[#BBA68F] hover:text-[#FAF5EB]'
                  }`}
                >
                  {item.step}. {item.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Step Form Content */}
        <div className="flex-1 overflow-y-auto thin-scrollbar px-4 sm:px-6 py-5 pb-48 sm:pb-12 sm:pr-48 space-y-4">
          {/* STEP 1: BRIDE NAME (SCENE 2 PREVIEW) */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <p className="text-xs text-[#D8C5AE] leading-relaxed">
                Enter the Bride&apos;s name below. Watch the live floating preview jump to{' '}
                <span className="text-[#F8DF95] font-semibold">Scene 2</span> and update in real time over the 9:16 artwork.
              </p>
              <div>
                <label
                  htmlFor="wiz-bride"
                  className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                >
                  Bride Name
                </label>
                <input
                  id="wiz-bride"
                  type="text"
                  value={data.brideName}
                  onChange={(e) => setData((p) => ({ ...p, brideName: e.target.value }))}
                  placeholder="e.g. Vaidehi"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/45 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                />
              </div>
              <div className="text-[11px] text-[#C8B39C]">
                Tip: First names look most regal in animated gold serif calligraphy (e.g. “Vaidehi”, “Meera”, “Ananya”).
              </div>
            </div>
          )}

          {/* STEP 2: GROOM NAME (SCENE 3 PREVIEW) */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <p className="text-xs text-[#D8C5AE] leading-relaxed">
                Enter the Groom&apos;s name below. Your floating preview jumps straight to{' '}
                <span className="text-[#F8DF95] font-semibold">Scene 3</span> as you type.
              </p>
              <div>
                <label
                  htmlFor="wiz-groom"
                  className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                >
                  Groom Name
                </label>
                <input
                  id="wiz-groom"
                  type="text"
                  value={data.groomName}
                  onChange={(e) => setData((p) => ({ ...p, groomName: e.target.value }))}
                  placeholder="e.g. Raghav"
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/45 text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                />
              </div>
              <div className="text-[11px] text-[#C8B39C]">
                Live monogram automatically generated:{' '}
                <span className="font-serif text-sm text-[#F8DF95] font-semibold">
                  {(data.brideName.trim()[0] || 'V').toUpperCase()} &amp;{' '}
                  {(data.groomName.trim()[0] || 'R').toUpperCase()}
                </span>
              </div>
            </div>
          )}

          {/* STEP 3: CEREMONY TYPE & DATE/TIME */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#F3D06B] mb-1.5">
                  Hindu Ceremony Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2.5">
                  {CEREMONY_TYPE_OPTIONS.map((option) => {
                    const active = data.ceremonyType === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setData((p) => ({ ...p, ceremonyType: option }))}
                        className={`min-h-[40px] px-3 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D4AF37]/25 border-[#F8DF95] text-[#FFF8EB]'
                            : 'bg-white/[0.04] border-[#D4AF37]/25 text-[#DECBB4] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={data.ceremonyType}
                  onChange={(e) => setData((p) => ({ ...p, ceremonyType: e.target.value }))}
                  placeholder="Or type custom ceremony title..."
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-xs sm:text-sm text-[#FFF9EE] focus:outline-none focus:border-[#F8DF95]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="wiz-date"
                    className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                  >
                    Ceremony Date
                  </label>
                  <input
                    id="wiz-date"
                    type="text"
                    value={data.dateStr}
                    onChange={(e) => setData((p) => ({ ...p, dateStr: e.target.value }))}
                    placeholder="e.g. 25 DEC 2026"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-sm text-[#FFF9EE] focus:outline-none focus:border-[#F8DF95]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wiz-time"
                    className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                  >
                    Muhurat / Ceremony Time
                  </label>
                  <input
                    id="wiz-time"
                    type="text"
                    value={data.timeStr}
                    onChange={(e) => setData((p) => ({ ...p, timeStr: e.target.value }))}
                    placeholder="e.g. 09:45 AM (Dhanur Lagna)"
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-sm text-[#FFF9EE] focus:outline-none focus:border-[#F8DF95]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: VENUE & CITY + FAMILY BLESSINGS LINE */}
          {currentStep === 4 && (
            <div className="space-y-3.5">
              <p className="text-xs text-[#D8C5AE]">
                Add the wedding hall, city, and family blessing line shown in the{' '}
                <span className="text-[#F8DF95] font-semibold">Scene 4 Finale</span>.
              </p>

              <div>
                <label
                  htmlFor="wiz-venue"
                  className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                >
                  Venue / Temple / Convention Hall
                </label>
                <input
                  id="wiz-venue"
                  type="text"
                  value={data.venue}
                  onChange={(e) => setData((p) => ({ ...p, venue: e.target.value }))}
                  placeholder="e.g. TMA Pai Convention Hall"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-sm text-[#FFF9EE] focus:outline-none focus:border-[#F8DF95]"
                />
              </div>

              <div>
                <label
                  htmlFor="wiz-city"
                  className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                >
                  City / Location
                </label>
                <input
                  id="wiz-city"
                  type="text"
                  value={data.city}
                  onChange={(e) => setData((p) => ({ ...p, city: e.target.value }))}
                  placeholder="e.g. Mangaluru, Karnataka"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-sm text-[#FFF9EE] focus:outline-none focus:border-[#F8DF95]"
                />
              </div>

              <div>
                <label
                  htmlFor="wiz-blessing"
                  className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                >
                  Family Blessings Line
                </label>
                <input
                  id="wiz-blessing"
                  type="text"
                  value={data.familyBlessing}
                  onChange={(e) => setData((p) => ({ ...p, familyBlessing: e.target.value }))}
                  placeholder="e.g. With Blessings of Both Families"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-sm text-[#FFF9EE] focus:outline-none focus:border-[#F8DF95]"
                />
              </div>

              <div>
                <label
                  htmlFor="wiz-lang"
                  className="block text-xs font-semibold text-[#F3D06B] mb-1.5"
                >
                  Final HD Video Language
                </label>
                <select
                  id="wiz-lang"
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value as LanguageCode)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#2A0D13] border border-[#D4AF37]/40 text-sm text-[#FAF5EB] focus:outline-none focus:border-[#F8DF95]"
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
          )}

          {/* STEP 5: 7-TRACK WEDDING SOUNDTRACK SELECTOR + CUSTOM SONG REQUEST BOX */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <p className="text-xs text-[#D8C5AE]">
                Tap the <span className="text-[#F8DF95] font-semibold">▶</span> button to listen to any wedding track before selecting it, or request your favourite custom song below.
              </p>

              <SoundtrackSelector
                selectedTrackId={data.musicTrack}
                onSelectTrack={(track) => setData((p) => ({ ...p, musicTrack: track.id }))}
                variant="dark"
              />

              {/* Custom Song Request Field */}
              <div className="pt-2 border-t border-[#D4AF37]/20 space-y-1.5">
                <label
                  htmlFor="wiz-custom-song"
                  className="block text-xs font-semibold text-[#F3D06B]"
                >
                  Custom Song Request (Any Bollywood / Kannada / Tamil / Telugu song for your final MP4)
                </label>
                <input
                  id="wiz-custom-song"
                  type="text"
                  value={data.customSongRequest}
                  onChange={(e) =>
                    setData((p) => ({ ...p, customSongRequest: e.target.value }))
                  }
                  placeholder="e.g. Kudmayi / Kesariya / Mugulu Nage / Inkem Inkem (Optional)"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-xs sm:text-sm text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
                />
                <p className="text-[11px] text-[#C8B39C]">
                  Leave blank to use the selected built-in MP3 soundtrack above, or type a song name to include in your WhatsApp order.
                </p>
              </div>
            </div>
          )}

          {/* STEP 6: REVIEW & ORDER SUMMARY */}
          {currentStep === 6 && (
            <div className="space-y-4">
              {/* Itemized Summary Card */}
              <div className="rounded-xl border border-[#D4AF37]/40 bg-white/[0.04] p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D4AF37]/20">
                  <div>
                    <p className="text-sm font-serif font-semibold text-[#FFF8EB]">{video.title}</p>
                    <p className="text-[11px] text-[#CEB89D]">
                      {video.duration} Vertical 9:16 WhatsApp Ready MP4 • Instant Download in My Invite
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono tabular-nums text-lg font-bold text-[#F9DF92]">
                      ₹{video.price}
                    </span>
                    <span className="block font-mono tabular-nums text-[10.5px] text-[#B39E84] line-through">
                      ₹{video.anchorPrice}
                    </span>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[11.5px]">
                  <div>
                    <dt className="text-[#BDA68E]">Bride &amp; Groom</dt>
                    <dd className="font-semibold text-[#FFF8EB]">
                      {data.brideName} &amp; {data.groomName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#BDA68E]">Ceremony</dt>
                    <dd className="font-semibold text-[#FFF8EB]">{data.ceremonyType}</dd>
                  </div>
                  <div>
                    <dt className="text-[#BDA68E]">Date &amp; Time</dt>
                    <dd className="font-semibold text-[#FFF8EB]">
                      {data.dateStr} · {data.timeStr}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#BDA68E]">Venue &amp; City</dt>
                    <dd className="font-semibold text-[#FFF8EB]">
                      {data.venue}, {data.city}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#BDA68E]">MP3 Soundtrack</dt>
                    <dd className="font-semibold text-[#F8DF95] inline-flex items-center gap-1">
                      <Music2 className="w-3 h-3 shrink-0" />
                      <span>{activeTrackMeta.name}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#BDA68E]">Language</dt>
                    <dd className="font-semibold text-[#FFF8EB]">{langLabel}</dd>
                  </div>
                  {data.customSongRequest.trim() && (
                    <div className="sm:col-span-2 pt-1 border-t border-[#D4AF37]/15">
                      <dt className="text-[#BDA68E]">Custom Song Request</dt>
                      <dd className="font-semibold text-[#F8DF95]">
                        {data.customSongRequest.trim()}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Mandatory Spelling Verification Checkbox */}
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmedSpellings}
                  onChange={(e) => setConfirmedSpellings(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#D4AF37] rounded cursor-pointer shrink-0"
                />
                <span className="text-xs text-[#FFF6E4] font-medium leading-snug">
                  I&apos;ve checked the names, dates and spellings
                </span>
              </label>

              {/* Primary In-App UPI Checkout CTA */}
              <button
                type="button"
                disabled={!confirmedSpellings}
                onClick={handleProceedToPayment}
                className={`w-full min-h-[48px] px-5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all ${
                  confirmedSpellings
                    ? 'bg-gradient-to-r from-[#F3D06B] via-[#E5BE52] to-[#D4AF37] hover:brightness-105 text-[#22060A] shadow-[0_10px_26px_-6px_rgba(243,208,107,0.48)] cursor-pointer'
                    : 'bg-[#D4AF37]/25 border border-[#D4AF37]/30 text-[#D4C0A6] cursor-not-allowed'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                {confirmedSpellings
                  ? `Proceed to Payment · ₹${video.price}`
                  : 'Tick checkbox above to Proceed to Payment'}
                {confirmedSpellings && <ArrowRight className="w-4 h-4" />}
              </button>

              {/* Secondary Utility: Copy Order Details */}
              <button
                type="button"
                onClick={handleCopyOrder}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#D4AF37]/35 bg-white/[0.05] hover:bg-white/[0.09] text-xs font-medium text-[#F5E6C9] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedSummary ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Order Summary Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#E8C56C]" />
                    Copy Personalization Summary
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Sticky Bottom Navigation Bar (Previous / Next Step) */}
        <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-[#D4AF37]/25 bg-[#160508]/95 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (currentStep === 1) {
                onClose();
              } else {
                setCurrentStep((s) => Math.max(1, s - 1));
              }
            }}
            className="min-h-[42px] px-4 rounded-full border border-[#D4AF37]/35 text-xs font-medium text-[#EFE1CB] hover:bg-white/10 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {currentStep === 1 ? t.storefront.backShort : 'Previous'}
          </button>

          <div className="text-[11px] font-mono tabular-nums text-[#D8C4AA]">
            {currentStep} / 6
          </div>

          {currentStep < 6 ? (
            <button
              type="button"
              onClick={() => setCurrentStep((s) => Math.min(6, s + 1))}
              className="min-h-[42px] px-5 rounded-full bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#22060A] text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              Next Step
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sharedSoundtrackPreview.stop();
                onOpenFullscreen(data, 'fullscreen');
              }}
              className="min-h-[42px] px-4 rounded-full border border-[#F3D06B]/60 text-xs font-semibold text-[#F8DF95] hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              Watch Fullscreen
            </button>
          )}
        </div>
      </div>

      {/* DRAGGABLE / PINNED FLOATING PiP LIVE MINI VIDEO PLAYER (STEPS 1–6) */}
      <div
        onPointerDown={handlePipPointerDown}
        onPointerMove={handlePipPointerMove}
        onPointerUp={handlePipPointerUp}
        style={{
          transform: `translate3d(${pipOffset.x}px, ${pipOffset.y}px, 0)`,
          touchAction: 'none',
        }}
        aria-label="Live Picture-in-Picture Video Preview (Drag to move)"
        className="fixed bottom-16 right-3 sm:bottom-8 sm:right-6 z-[82] w-[124px] sm:w-[156px] rounded-[20px] p-[4px] bg-gradient-to-b from-[#3A2B20] via-[#1B130F] to-[#2B1F18] border border-[#F3D06B]/70 shadow-[0_18px_46px_-8px_rgba(0,0,0,0.9)] cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center justify-between px-1.5 pb-1 text-[9px] text-[#F5D98E]">
          <span className="inline-flex items-center gap-0.5 font-semibold tracking-wider uppercase">
            <GripHorizontal className="w-3 h-3 text-[#D4AF37]" />
            Live PiP
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPipAutoLoop((v) => !v);
              }}
              title={pipAutoLoop ? 'Lock to active step scene' : 'Auto-loop all 4 scenes'}
              className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              {pipAutoLoop ? (
                <Unlock className="w-2.5 h-2.5 text-[#F8DF95]" />
              ) : (
                <Lock className="w-2.5 h-2.5 text-[#F8DF95]" />
              )}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sharedSoundtrackPreview.stop();
                onOpenFullscreen(data, 'fullscreen');
              }}
              title="Expand fullscreen preview"
              className="w-5 h-5 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <Maximize2 className="w-2.5 h-2.5 text-[#F8DF95]" />
            </button>
          </div>
        </div>

        <HinduVideoPlayer
          video={video}
          customData={data}
          forcedScene={stepTargetScene}
          compact={true}
          showControls={true}
        />
      </div>
    </div>
  );
};
