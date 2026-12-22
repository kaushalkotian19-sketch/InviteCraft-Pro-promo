import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Unlock,
} from 'lucide-react';

interface HowItWorksWalkthroughProps {
  onStartDesigning: () => void;
}

type WalkthroughStep = 0 | 1 | 2;

const LOOP_DURATION_MS = 10000;
const STEP_BOUNDS: [number, number][] = [
  [0, 3500],
  [3500, 7500],
  [7500, 10000],
];

const STEP_PILLS: { id: WalkthroughStep; label: string }[] = [
  { id: 0, label: '01. Open Envelope' },
  { id: 1, label: '02. Fill Details' },
  { id: 2, label: '03. Click Publish' },
];

const SAMPLE_COUPLE = 'Kabir & Diya';
const SAMPLE_DATE = '28 Nov • 7:30 PM';
const SAMPLE_VENUE = 'The Oberoi Udaivilas';

function sliceTypewriter(text: string, elapsedMs: number, startMs: number, endMs: number): string {
  if (elapsedMs <= startMs) return '';
  if (elapsedMs >= endMs) return text;
  const ratio = (elapsedMs - startMs) / (endMs - startMs);
  return text.slice(0, Math.max(1, Math.round(ratio * text.length)));
}

export const HowItWorksWalkthrough: React.FC<HowItWorksWalkthroughProps> = ({
  onStartDesigning,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [manualPaused, setManualPaused] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);

  // Pause animation when scrolled off-screen to preserve mobile battery/60fps
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Respect prefers-reduced-motion on initial load
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsPlaying(false);
      setElapsedMs(2200);
    }
  }, []);

  // Smooth 60fps requestAnimationFrame clock for the 10-second loop
  useEffect(() => {
    if (!isPlaying || !isVisible || manualPaused) {
      lastFrameRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = Math.min(now - lastFrameRef.current, 100);
      lastFrameRef.current = now;

      setElapsedMs((prev) => (prev + delta) % LOOP_DURATION_MS);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [isPlaying, isVisible, manualPaused]);

  const activeStep: WalkthroughStep =
    elapsedMs < 3500 ? 0 : elapsedMs < 7500 ? 1 : 2;

  const handleSelectStepPill = (step: WalkthroughStep) => {
    setManualPaused(true);
    setIsPlaying(false);
    // Jump directly to the showcase visual moment of each scene when manually selected
    if (step === 0) setElapsedMs(2150);
    if (step === 1) setElapsedMs(7250);
    if (step === 2) setElapsedMs(9100);
  };

  const handleReplay = () => {
    setManualPaused(false);
    setElapsedMs(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (isPlaying && !manualPaused) {
      setManualPaused(true);
      setIsPlaying(false);
    } else {
      setManualPaused(false);
      setIsPlaying(true);
    }
  };

  // --- Scene 1 (0–3.5s) animation phases ---
  const sealTapped = elapsedMs >= 950;
  const flapOpen = elapsedMs >= 1150;
  const cardRisen = elapsedMs >= 1550;
  const showScene1Touch = elapsedMs >= 250 && elapsedMs < 1350;
  const scene1TouchPressed = elapsedMs >= 900 && elapsedMs < 1200;

  // --- Scene 2 (3.5–7.5s) typewriter values ---
  const typedCouple = sliceTypewriter(SAMPLE_COUPLE, elapsedMs, 3700, 4850);
  const typedDate = sliceTypewriter(SAMPLE_DATE, elapsedMs, 4950, 6050);
  const typedVenue = sliceTypewriter(SAMPLE_VENUE, elapsedMs, 6150, 7300);
  const activeField: 0 | 1 | 2 =
    elapsedMs < 4950 ? 0 : elapsedMs < 6150 ? 1 : 2;

  // --- Scene 3 (7.5–10s) publish click -> unlocked card ---
  const publishPressed = elapsedMs >= 8050 && elapsedMs < 8400;
  const showUnlockedCard = elapsedMs >= 8400;
  const showScene3Touch = elapsedMs >= 7600 && elapsedMs < 8400;

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      aria-labelledby="how-it-works-heading"
      className="mt-12 sm:mt-16 pt-10 sm:pt-14 pb-4 border-t border-[#E8DFD3] scroll-mt-16"
    >
      <div className="max-w-3xl mx-auto flex flex-col items-center text-center space-y-6 sm:space-y-7">
        {/* Clean Editorial Header */}
        <div className="space-y-2 max-w-xl">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#9A7228]">
            How It Works · 10-Second Walkthrough
          </p>
          <h2
            id="how-it-works-heading"
            className="font-serif text-[28px] sm:text-[38px] font-medium text-[#2C1810] leading-[1.1] tracking-[-0.015em]"
          >
            From blank card to shareable link in 60 seconds
          </h2>
          <p className="text-xs sm:text-sm text-[#736459] leading-relaxed">
            Tap any step below to inspect, or watch the live preview run automatically.
          </p>
        </div>

        {/* 3 Clickable Step Indicator Pills + Replay / Play Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {STEP_PILLS.map((pill) => {
            const isActive = activeStep === pill.id;
            const [start, end] = STEP_BOUNDS[pill.id];
            const fillPct = isActive
              ? Math.max(0, Math.min(100, ((elapsedMs - start) / (end - start)) * 100))
              : elapsedMs >= end
                ? 100
                : 0;

            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => handleSelectStepPill(pill.id)}
                aria-pressed={isActive}
                className={`relative overflow-hidden h-8 sm:h-9 px-3.5 rounded-full text-[11px] sm:text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#4A0E17] border-[#4A0E17] text-[#FAF7F2]'
                    : 'bg-white/75 border-[#E2D8CA] text-[#5F5047] hover:border-[#B38632] hover:text-[#2C1810]'
                }`}
              >
                {isActive && (
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 bg-white/15"
                    style={{
                      width: '100%',
                      transform: `scaleX(${fillPct / 100})`,
                      transformOrigin: 'left center',
                    }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{pill.label}</span>
              </button>
            );
          })}

          <div className="inline-flex items-center gap-1.5 ml-0.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying && !manualPaused ? 'Pause walkthrough' : 'Resume walkthrough'}
              title={isPlaying && !manualPaused ? 'Pause' : 'Play'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#DFD5C7] bg-white/80 hover:border-[#4A0E17] text-[#4A0E17] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying && !manualPaused ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay 10-second walkthrough"
              title="Replay walkthrough"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#DFD5C7] bg-white/80 hover:border-[#4A0E17] text-[#4A0E17] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Centered Realistic Mobile Phone Mockup */}
        <div className="w-full flex justify-center pt-1">
          <div className="w-full max-w-[304px] sm:max-w-[328px] rounded-[40px] p-[9px] bg-gradient-to-b from-[#2B2420] via-[#1B1613] to-[#26201C] shadow-[0_30px_70px_-18px_rgba(44,24,16,0.34)] ring-1 ring-black/15">
            <div className="relative rounded-[31px] overflow-hidden bg-[#0B132B] h-[492px] sm:h-[520px] flex flex-col">
              {/* Top Speaker Notch */}
              <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-40 w-20 h-4 rounded-full bg-black/85 border border-white/10" />

              {/* ============================================================
                  SCENE 1 (0–3.5s): GILDED NIGHT ENVELOPE TAP & FLAP OPEN
                 ============================================================ */}
              <div
                aria-hidden={activeStep !== 0}
                className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center transition-all duration-500 ease-out"
                style={{
                  background: 'radial-gradient(ellipse at 50% 28%, #132046 0%, #070C1D 76%)',
                  opacity: activeStep === 0 ? 1 : 0,
                  transform: activeStep === 0 ? 'scale(1)' : 'scale(0.97)',
                  pointerEvents: activeStep === 0 ? 'auto' : 'none',
                }}
              >
                {/* Twinkling Lantern Dots */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                  <span className="absolute top-12 left-7 w-2 h-2.5 rounded-full bg-[#FFCE72]/75 blur-[1px]" />
                  <span className="absolute top-20 right-9 w-2.5 h-3 rounded-full bg-[#FFE2A2]/70 blur-[1px]" />
                  <span className="absolute bottom-20 left-9 w-2 h-2.5 rounded-full bg-[#F5B756]/65 blur-[1px]" />
                  <span className="absolute top-28 left-16 w-1 h-1 rounded-full bg-[#FFF2CE]/90" />
                  <span className="absolute bottom-28 right-12 w-1 h-1 rounded-full bg-[#FFF2CE]/80" />
                </div>

                {/* Envelope Stage Caption */}
                <p className="text-[9.5px] uppercase tracking-[0.24em] text-[#E5C88B]/85 mb-2">
                  Gilded Night Edition
                </p>
                <p className="font-serif text-xl text-[#FAF4E8] mb-7">
                  Kabir &amp; Diya
                </p>

                {/* 3D Animated Wax-Sealed Envelope */}
                <div
                  className="relative w-full max-w-[238px] aspect-[4/2.95]"
                  style={{ perspective: '900px' }}
                >
                  {/* Rising Invitation Card inside Pocket */}
                  <div
                    className="absolute inset-x-3 top-2 bottom-2 rounded-lg bg-[#FAF7F2] border border-[#E5C88B]/70 shadow-xl px-3.5 py-3 flex flex-col items-center justify-center text-center transition-transform duration-700 ease-out"
                    style={{
                      transform: cardRisen ? 'translateY(-44%)' : 'translateY(4%)',
                      zIndex: cardRisen ? 22 : 8,
                    }}
                  >
                    <p className="font-serif text-[8.5px] text-[#9A7835] tracking-wider">
                      ॥ शुभ विवाह ॥
                    </p>
                    <p className="font-serif text-[19px] font-medium text-[#0B132B] leading-tight mt-0.5">
                      Kabir &amp; Diya
                    </p>
                    <span className="w-8 h-[1px] bg-[#D4AF37]/60 my-1.5" />
                    <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-[#635C54]">
                      28 NOV • 7:30 PM
                    </p>
                    <p className="text-[8px] text-[#9A7835] mt-0.5">Udaipur, Rajasthan</p>
                  </div>

                  {/* Envelope Body Back */}
                  <div
                    className="absolute inset-0 rounded-lg border border-[#E5C88B]/35 bg-[#0D1633] shadow-2xl overflow-hidden"
                    style={{ zIndex: 10 }}
                  >
                    {/* Bottom Pocket Fold Lines */}
                    <svg
                      viewBox="0 0 240 176"
                      preserveAspectRatio="none"
                      className="absolute inset-0 w-full h-full"
                      aria-hidden="true"
                    >
                      <path
                        d="M0,176 L120,86 L240,176 Z"
                        fill="#0A1128"
                        stroke="#E5C88B"
                        strokeOpacity="0.34"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M0,0 L94,88 L0,176 Z"
                        fill="#0E1838"
                        stroke="#E5C88B"
                        strokeOpacity="0.22"
                        strokeWidth="1"
                      />
                      <path
                        d="M240,0 L146,88 L240,176 Z"
                        fill="#0E1838"
                        stroke="#E5C88B"
                        strokeOpacity="0.22"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>

                  {/* Animated Top Envelope Flap */}
                  <div
                    className="absolute inset-x-0 top-0 h-[56%] origin-top transition-transform duration-700 ease-out"
                    style={{
                      transform: flapOpen ? 'rotateX(-168deg)' : 'rotateX(0deg)',
                      transformStyle: 'preserve-3d',
                      zIndex: flapOpen ? 6 : 24,
                    }}
                  >
                    <svg
                      viewBox="0 0 240 100"
                      preserveAspectRatio="none"
                      className="w-full h-full drop-shadow-md"
                      aria-hidden="true"
                    >
                      <path
                        d="M0,0 L240,0 L120,96 Z"
                        fill="#14214A"
                        stroke="#E5C88B"
                        strokeOpacity="0.58"
                        strokeWidth="1.3"
                      />
                    </svg>
                  </div>

                  {/* Gold KD Wax Seal */}
                  <div
                    className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border border-[#FBF0CC] transition-all duration-300"
                    style={{
                      background: 'radial-gradient(circle at 35% 30%, #FAF0C8, #C9A24D 72%, #8F6C24)',
                      opacity: flapOpen ? 0 : 1,
                      transform: sealTapped
                        ? 'translate(-50%, -50%) scale(0.86)'
                        : 'translate(-50%, -50%) scale(1)',
                      zIndex: 28,
                    }}
                  >
                    <span className="font-serif text-sm font-bold text-[#1A1108] tracking-wider">
                      KD
                    </span>
                  </div>

                  {/* Pulsing Touch Indicator Tapping the Gold Wax Seal */}
                  {showScene1Touch && (
                    <div
                      className="pointer-events-none absolute left-1/2 top-[54%] z-30 transition-transform duration-300"
                      style={{
                        transform: scene1TouchPressed
                          ? 'translate(-50%, -50%) scale(0.82)'
                          : 'translate(-50%, -50%) scale(1)',
                      }}
                      aria-hidden="true"
                    >
                      <span className="tap-pulse-ring absolute -inset-2 rounded-full border-2 border-[#F5D77F]" />
                      <span className="block w-8 h-8 rounded-full bg-white/30 border-2 border-white shadow-lg backdrop-blur-[2px]" />
                    </div>
                  )}
                </div>

                <p className="mt-7 text-[10px] uppercase tracking-[0.2em] text-[#B8C4DC]">
                  {cardRisen ? 'Opening Interactive Invitation' : 'Tap gold seal to unseal'}
                </p>
              </div>

              {/* ============================================================
                  SCENE 2 (3.5–7.5s): SPLIT MINI-BUILDER + LIVE TYPEWRITER
                 ============================================================ */}
              <div
                aria-hidden={activeStep !== 1}
                className="absolute inset-0 bg-[#FAF7F2] text-[#2C1810] flex flex-col pt-7 px-3.5 pb-3.5 transition-all duration-500 ease-out"
                style={{
                  opacity: activeStep === 1 ? 1 : 0,
                  transform: activeStep === 1 ? 'translateY(0)' : 'translateY(8px)',
                  pointerEvents: activeStep === 1 ? 'auto' : 'none',
                }}
              >
                {/* Mini Builder Header */}
                <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-[#E8DFD3]">
                  <span className="font-serif text-sm font-medium text-[#4A0E17]">
                    Live Builder
                  </span>
                  <span className="text-[9.5px] font-medium text-[#8C7B6E] inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#B38632]" />
                    Instant Sync
                  </span>
                </div>

                {/* Top Half: Real-Time Updating Invite Card Preview */}
                <div className="rounded-xl overflow-hidden border border-[#E2D8CA] shadow-sm mb-3 shrink-0">
                  <div className="bg-[#0B132B] px-3.5 py-3.5 text-center space-y-1">
                    <p className="font-serif text-[9px] text-[#E5C88B]">॥ शुभ विवाह ॥</p>
                    <p className="font-serif text-[21px] font-medium text-[#FAF7F2] leading-tight min-h-[26px]">
                      {typedCouple || (
                        <span className="text-[#FAF7F2]/30">Couple Names</span>
                      )}
                    </p>
                    <div className="w-8 h-[1px] bg-[#E5C88B]/55 mx-auto" />
                    <p className="font-mono text-[9px] tracking-[0.16em] text-[#E5C88B] uppercase min-h-[14px]">
                      {typedDate || (
                        <span className="text-[#E5C88B]/35">DATE • TIME</span>
                      )}
                    </p>
                  </div>
                  <div className="bg-[#FAF7F2] px-3 py-2 text-center">
                    <p className="text-[10px] text-[#4E4138] inline-flex items-center justify-center gap-1 min-h-[15px]">
                      <MapPin className="w-3 h-3 text-[#9A7228] shrink-0" />
                      <span>
                        {typedVenue || (
                          <span className="text-[#9A8C7F]">Venue Name</span>
                        )}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Bottom Half: Mini Form Inputs with Typewriter Simulation */}
                <div className="flex-1 flex flex-col justify-center space-y-2.5 text-left">
                  <div>
                    <p className="text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#7D6E63] mb-1">
                      Couple Names
                    </p>
                    <div
                      className={`h-9 rounded-lg px-3 flex items-center text-xs font-medium bg-white border transition-colors ${
                        activeField === 0
                          ? 'border-[#4A0E17] ring-1 ring-[#4A0E17]/15'
                          : 'border-[#E2D8CA]'
                      }`}
                    >
                      <span className="text-[#2C1810]">{typedCouple}</span>
                      {activeField === 0 && (
                        <span className="w-[1.5px] h-3.5 bg-[#4A0E17] ml-0.5 animate-pulse" />
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#7D6E63] mb-1">
                      Ceremony Date &amp; Time
                    </p>
                    <div
                      className={`h-9 rounded-lg px-3 flex items-center text-xs font-mono bg-white border transition-colors ${
                        activeField === 1
                          ? 'border-[#4A0E17] ring-1 ring-[#4A0E17]/15'
                          : 'border-[#E2D8CA]'
                      }`}
                    >
                      <span className="text-[#2C1810]">{typedDate}</span>
                      {activeField === 1 && (
                        <span className="w-[1.5px] h-3.5 bg-[#4A0E17] ml-0.5 animate-pulse" />
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#7D6E63] mb-1">
                      Venue Location
                    </p>
                    <div
                      className={`h-9 rounded-lg px-3 flex items-center text-xs bg-white border transition-colors ${
                        activeField === 2
                          ? 'border-[#4A0E17] ring-1 ring-[#4A0E17]/15'
                          : 'border-[#E2D8CA]'
                      }`}
                    >
                      <span className="text-[#2C1810]">{typedVenue}</span>
                      {activeField === 2 && (
                        <span className="w-[1.5px] h-3.5 bg-[#4A0E17] ml-0.5 animate-pulse" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ============================================================
                  SCENE 3 (7.5–10s): PUBLISH CLICK -> UNLOCKED SUCCESS CARD
                 ============================================================ */}
              <div
                aria-hidden={activeStep !== 2}
                className="absolute inset-0 bg-[#FAF7F2] text-[#2C1810] flex flex-col pt-8 px-4 pb-5 transition-all duration-500 ease-out"
                style={{
                  opacity: activeStep === 2 ? 1 : 0,
                  transform: activeStep === 2 ? 'translateY(0)' : 'translateY(8px)',
                  pointerEvents: activeStep === 2 ? 'auto' : 'none',
                }}
              >
                {/* Pre-Click Publish Moment (7.5s–8.4s) */}
                <div
                  className="absolute inset-0 pt-9 px-4 pb-5 flex flex-col justify-between transition-all duration-300"
                  style={{
                    opacity: showUnlockedCard ? 0 : 1,
                    transform: showUnlockedCard ? 'scale(0.96)' : 'scale(1)',
                    pointerEvents: showUnlockedCard ? 'none' : 'auto',
                  }}
                >
                  <div className="space-y-2 text-center pt-2">
                    <p className="text-[9.5px] uppercase tracking-[0.2em] text-[#9A7228]">
                      Final Step · Ready to Publish
                    </p>
                    <p className="font-serif text-2xl text-[#4A0E17]">Kabir &amp; Diya</p>
                    <p className="text-[11px] text-[#736459]">
                      28 Nov • 7:30 PM · The Oberoi Udaivilas
                    </p>
                  </div>

                  <div className="rounded-xl bg-white border border-[#E5DBD0] p-3.5 space-y-2 text-left text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#7D6E63]">Edition</span>
                      <span className="font-medium text-[#2C1810]">Gilded Night</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#7D6E63]">Custom Link</span>
                      <span className="font-mono text-[#4A0E17]">kabir-weds-diya</span>
                    </div>
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#EFE7DC]">
                      <span className="text-[#7D6E63]">One-Time Unlock</span>
                      <span className="font-mono font-semibold text-[#4A0E17]">₹799</span>
                    </div>
                  </div>

                  {/* Publish & Unlock Button with Animated Touch Tap */}
                  <div className="relative">
                    <div
                      className="w-full h-11 rounded-full bg-[#4A0E17] text-[#FAF7F2] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md transition-transform duration-150"
                      style={{
                        transform: publishPressed ? 'scale(0.94)' : 'scale(1)',
                      }}
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      Publish &amp; Unlock
                    </div>

                    {showScene3Touch && (
                      <div
                        className="pointer-events-none absolute left-1/2 top-1/2 z-30 transition-transform duration-200"
                        style={{
                          transform: publishPressed
                            ? 'translate(-50%, -50%) scale(0.8)'
                            : 'translate(-50%, -50%) scale(1)',
                        }}
                        aria-hidden="true"
                      >
                        <span className="tap-pulse-ring absolute -inset-2 rounded-full border-2 border-[#E5C88B]" />
                        <span className="block w-7 h-7 rounded-full bg-white/35 border-2 border-white shadow-md" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Post-Click Unlocked Success Card (8.4s–10s) */}
                <div
                  className="flex-1 flex flex-col items-center justify-center text-center space-y-4 transition-all duration-500 ease-out"
                  style={{
                    opacity: showUnlockedCard ? 1 : 0,
                    transform: showUnlockedCard ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.97)',
                  }}
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>

                  <div className="space-y-1">
                    <p className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700">
                      <Check className="w-3.5 h-3.5" />
                      Unlocked • Shareable Link Ready
                    </p>
                    <p className="font-serif text-2xl font-medium text-[#4A0E17] leading-tight">
                      Kabir &amp; Diya
                    </p>
                    <p className="text-[11px] text-[#736459]">
                      Watermark removed &amp; live RSVP active
                    </p>
                  </div>

                  {/* Clean Monospace Link Box */}
                  <div className="w-full rounded-xl bg-white border border-[#E2D8CA] px-3 py-2.5 text-left space-y-0.5">
                    <p className="text-[9px] uppercase tracking-[0.14em] text-[#8E7F72]">
                      Live Guest Link
                    </p>
                    <p className="font-mono text-[11px] font-medium text-[#4A0E17] truncate">
                      ?invite=kabir-weds-diya
                    </p>
                  </div>

                  {/* WhatsApp Share Preview Button */}
                  <div className="w-full space-y-2 pt-1">
                    <div className="w-full h-10 rounded-full bg-[#4A0E17] text-[#FAF7F2] text-xs font-medium flex items-center justify-center gap-1.5 shadow-sm">
                      <Share2 className="w-3.5 h-3.5" />
                      Share on WhatsApp
                    </div>
                    <p className="text-[10px] text-[#8B7B6E]">
                      Includes QR Poster · Maps · Blessings Wall
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Direct Deep Burgundy Conversion CTA */}
        <div className="pt-1">
          <button
            type="button"
            onClick={onStartDesigning}
            className="min-h-[46px] px-7 py-2.5 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] text-[#FAF7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer whitespace-nowrap"
          >
            Start Designing Free →
          </button>
        </div>
      </div>
    </section>
  );
};
