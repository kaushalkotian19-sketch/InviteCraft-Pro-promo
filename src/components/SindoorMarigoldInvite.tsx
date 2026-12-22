import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from 'motion/react';
import {
  ArrowDown,
  CalendarPlus,
  Check,
  Loader2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { CeremonyEvent, InvitationData } from '../types';
import {
  SINDOOR_ASSET_BASE,
  SINDOOR_AUDIO_SRC,
  SINDOOR_SAMPLE_STORY_PHOTOS,
  SINDOOR_WARDROBE_DEFAULTS,
  inferSindoorEventKey,
} from '../data/sindoorDefaults';
import {
  EventIllustrationArt,
  MandapHeroArt,
  MarigoldGarlandArt,
  SindoorWaxSeal,
  WardrobeRackArt,
} from './SindoorArtwork';
import { buildGoogleCalendarUrl, downloadCalendarIcs } from '../utils/inviteTools';
import { submitGuestRsvp } from '../services/db';

interface SindoorMarigoldInviteProps {
  invite: InvitationData;
  isEmbeddedPreview?: boolean;
}

const FONT_SERIF = '"Cormorant Garamond", Georgia, serif';
const FONT_SCRIPT = '"Great Vibes", "Cormorant Garamond", cursive';
const FONT_SANS = '"DM Sans", "Plus Jakarta Sans", sans-serif';

const PAPER_BG_STYLE: React.CSSProperties = {
  backgroundColor: '#FAF7F2',
  backgroundImage: `url("${SINDOOR_ASSET_BASE}/paper-texture.jpg"), radial-gradient(rgba(158, 27, 50, 0.032) 1px, transparent 0), radial-gradient(rgba(197, 155, 67, 0.04) 1px, transparent 0)`,
  backgroundSize: '360px auto, 28px 28px, 42px 42px',
  backgroundPosition: 'top center, 0 0, 14px 18px',
};

function splitNames(raw: string): { first: string; second: string } {
  const parts = raw
    .split(/\s*(?:&|\+|and|weds)\s*/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) return { first: parts[0], second: parts[1] };
  return { first: raw.trim() || 'Rohan', second: 'Meera' };
}

function getInitials(first: string, second: string): string {
  const a = first.trim().charAt(0).toUpperCase() || 'R';
  const b = second.trim().charAt(0).toUpperCase() || 'M';
  return `${a}${b}`;
}

function formatEditorialDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '08 DEC 2026';
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${day} ${month} ${d.getFullYear()}`;
}

function formatShortDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getCountdownParts(targetIso: string) {
  const target = new Date(targetIso).getTime();
  const safeTarget = Number.isNaN(target) ? Date.now() + 40 * 86400000 : target;
  const diff = Math.max(0, safeTarget - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
  };
}

/** Gentle Web Audio flute-like pentatonic fallback if /audio/sindoor-flute.mp3 is unavailable */
class GentleFluteSynth {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private active = false;
  private step = 0;
  private readonly notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];

  start() {
    if (this.active || typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = this.ctx ?? new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.active = true;
      this.playNote();
      this.timer = window.setInterval(() => this.playNote(), 1800);
    } catch {
      this.active = false;
    }
  }

  private playNote() {
    if (!this.ctx || !this.active) return;
    const now = this.ctx.currentTime;
    const freq = this.notes[this.step % this.notes.length];
    this.step += 1;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.7);
  }

  stop() {
    this.active = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export const SindoorMarigoldInvite: React.FC<SindoorMarigoldInviteProps> = ({
  invite,
  isEmbeddedPreview = false,
}) => {
  const { first: groomName, second: brideName } = useMemo(
    () => splitNames(invite.coupleNames),
    [invite.coupleNames]
  );
  const monogram = useMemo(() => getInitials(groomName, brideName), [groomName, brideName]);

  // 1. Envelope opening state
  const [envelopePhase, setEnvelopePhase] = useState<'closed' | 'opening' | 'opened'>('closed');
  const [specksBurst, setSpecksBurst] = useState(false);

  // Audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<GentleFluteSynth | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [useSynthFallback, setUseSynthFallback] = useState(false);

  // 4. Peel-to-reveal Save The Date state (MotionValue driven: 0 = covered, 1 = fully revealed)
  const peelTrackRef = useRef<HTMLDivElement | null>(null);
  const peelWidthRef = useRef<number>(320);
  const peelMv = useMotionValue(0);
  const [peelRevealed, setPeelRevealed] = useState(false);
  const peelDraggingRef = useRef(false);
  const peelMovedRef = useRef(false);
  const peelStartXRef = useRef(0);
  const peelStartProgressRef = useRef(0);
  const peelLastXRef = useRef(0);
  const peelLastTimeRef = useRef(0);
  const peelVelocityRef = useRef(0);
  const peelAnimRef = useRef<ReturnType<typeof animate> | null>(null);

  const ribbonClipPath = useTransform(
    peelMv,
    (p) => `inset(0 ${Math.max(0, (1 - p) * 100).toFixed(2)}% 0 0)`
  );
  const coverTransform = useTransform(
    peelMv,
    (p) => `translate3d(${(p * 104).toFixed(2)}%, 0, 0)`
  );
  const coverOpacity = useTransform(peelMv, [0, 0.9, 1], [1, 0.96, 0]);
  const curlTransform = useTransform(peelMv, (p) => {
    const w = peelWidthRef.current || 320;
    return `translate3d(${(p * w - 14).toFixed(1)}px, 0, 0)`;
  });
  const curlOpacity = useTransform(peelMv, [0, 0.03, 0.88, 1], [0, 1, 0.72, 0]);
  const curlShadowOpacity = useTransform(peelMv, [0, 0.14, 0.75, 1], [0, 0.95, 0.65, 0]);

  // 5. Countdown timer
  const [countdown, setCountdown] = useState(() => getCountdownParts(invite.mainDateTime));

  // 7. Wardrobe Carousel active slide
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // 8. RSVP modal
  const [showRsvpModal, setShowRsvpModal] = useState(false);
  const [rsvpCardLifting, setRsvpCardLifting] = useState(false);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'unable'>('attending');
  const [rsvpGuests, setRsvpGuests] = useState(2);
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const isPreviewDemo = Boolean(isEmbeddedPreview || !invite.isUnlocked);

  useEffect(() => {
    if (!showRsvpModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowRsvpModal(false);
        setRsvpCardLifting(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showRsvpModal]);

  // 9. Polaroid story deck order (prefers storyPhotos, falls back safely to photos then 3 samples)
  const storyPhotos = useMemo(() => {
    if (invite.storyPhotos && invite.storyPhotos.length > 0) {
      return invite.storyPhotos.slice(0, 6).map((item, idx) => ({
        id: item.id || `story-custom-${idx}`,
        src: item.src,
        caption: item.caption?.trim() || `${groomName} & ${brideName}`,
        dateLabel: '',
        fallbackGradient:
          SINDOOR_SAMPLE_STORY_PHOTOS[idx % SINDOOR_SAMPLE_STORY_PHOTOS.length].fallbackGradient,
      }));
    }
    if (invite.photos && invite.photos.length > 0) {
      return invite.photos.slice(0, 6).map((src, idx) => ({
        id: `uploaded-${idx}`,
        src,
        caption: idx === 0 ? `${groomName} & ${brideName}` : `Memory ${idx + 1}`,
        dateLabel: '',
        fallbackGradient:
          SINDOOR_SAMPLE_STORY_PHOTOS[idx % SINDOOR_SAMPLE_STORY_PHOTOS.length].fallbackGradient,
      }));
    }
    return SINDOOR_SAMPLE_STORY_PHOTOS;
  }, [invite.storyPhotos, invite.photos, groomName, brideName]);

  const [deckOrder, setDeckOrder] = useState<number[]>(() =>
    storyPhotos.map((_, idx) => idx)
  );
  const polaroidDragX = useMotionValue(0);
  const polaroidTransform = useTransform(
    polaroidDragX,
    (dx) =>
      `translate3d(${dx.toFixed(1)}px, ${(Math.abs(dx) * 0.06).toFixed(1)}px, 0) rotate(${(dx * 0.045).toFixed(2)}deg)`
  );
  const polaroidOpacity = useTransform(
    polaroidDragX,
    [-340, -190, 0, 190, 340],
    [0.05, 0.86, 1, 0.86, 0.05]
  );
  const polaroidDraggingRef = useRef(false);
  const polaroidMovedRef = useRef(false);
  const polaroidAnimatingRef = useRef(false);
  const polaroidStartXRef = useRef(0);
  const polaroidLastXRef = useRef(0);
  const polaroidLastTimeRef = useRef(0);
  const polaroidVelocityRef = useRef(0);
  const polaroidAnimRef = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => {
    setDeckOrder(storyPhotos.map((_, idx) => idx));
  }, [storyPhotos.length]);

  // Reset drag MotionValue synchronously before paint whenever the top card changes so there is zero flicker.
  useLayoutEffect(() => {
    polaroidDragX.set(0);
    polaroidAnimatingRef.current = false;
  }, [deckOrder, polaroidDragX]);

  useEffect(() => {
    const updateWidth = () => {
      if (peelTrackRef.current) {
        peelWidthRef.current = peelTrackRef.current.clientWidth || 320;
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownParts(invite.mainDateTime));
    }, 15000);
    setCountdown(getCountdownParts(invite.mainDateTime));
    return () => window.clearInterval(id);
  }, [invite.mainDateTime]);

  useEffect(() => {
    return () => {
      peelAnimRef.current?.stop();
      polaroidAnimRef.current?.stop();
      synthRef.current?.stop();
      audioRef.current?.pause();
    };
  }, []);

  const enabledEvents = useMemo<CeremonyEvent[]>(() => {
    return (invite.ceremonies || []).filter((ev) => ev.enabled !== false).slice(0, 5);
  }, [invite.ceremonies]);

  const wardrobeSlides = useMemo(() => {
    if (enabledEvents.length === 0) {
      return Object.values(SINDOOR_WARDROBE_DEFAULTS)
        .slice(0, 4)
        .map((base) => {
          const override = invite.dressCodes?.[base.eventKey];
          return {
            ...base,
            subtitle: override?.note || base.subtitle,
            palette:
              override?.palette && override.palette.length > 0 ? override.palette : base.palette,
            menAttire: override?.menAttire || base.menAttire,
            womenAttire: override?.womenAttire || base.womenAttire,
            note: override?.note || base.note,
          };
        });
    }
    return enabledEvents.map((ev, idx) => {
      const eventKey = inferSindoorEventKey(ev, idx);
      const base = SINDOOR_WARDROBE_DEFAULTS[eventKey];
      const override = invite.dressCodes?.[eventKey];
      return {
        eventKey,
        title: ev.title || base.title,
        subtitle: override?.note || ev.dressCodeNote || base.subtitle,
        rackImage: base.rackImage,
        palette:
          override?.palette && override.palette.length > 0
            ? override.palette
            : ev.dressPalette && ev.dressPalette.length > 0
              ? ev.dressPalette
              : base.palette,
        menAttire: override?.menAttire || ev.menAttire || base.menAttire,
        womenAttire: override?.womenAttire || ev.womenAttire || base.womenAttire,
        note: override?.note || ev.dressCodeNote || base.note,
      };
    });
  }, [enabledEvents, invite.dressCodes]);

  const googleCalendarUrl = useMemo(() => buildGoogleCalendarUrl(invite), [invite]);

  const startMusic = async () => {
    if (!audioRef.current) {
      const el = new Audio(SINDOOR_AUDIO_SRC);
      el.loop = true;
      el.volume = 0.45;
      el.addEventListener('error', () => {
        setUseSynthFallback(true);
      });
      audioRef.current = el;
    }

    if (useSynthFallback) {
      if (!synthRef.current) synthRef.current = new GentleFluteSynth();
      synthRef.current.start();
      setIsPlaying(true);
      return;
    }

    try {
      await audioRef.current.play();
      setIsPlaying(true);
    } catch {
      setUseSynthFallback(true);
      if (!synthRef.current) synthRef.current = new GentleFluteSynth();
      synthRef.current.start();
      setIsPlaying(true);
    }
  };

  const toggleMusic = async () => {
    if (isPlaying) {
      audioRef.current?.pause();
      synthRef.current?.stop();
      setIsPlaying(false);
    } else {
      await startMusic();
    }
  };

  const handleOpenEnvelope = () => {
    if (envelopePhase !== 'closed') return;
    setSpecksBurst(true);
    setEnvelopePhase('opening');
    startMusic().catch(() => {});
    window.setTimeout(() => {
      setEnvelopePhase('opened');
    }, 920);
    window.setTimeout(() => {
      setSpecksBurst(false);
    }, 1500);
  };

  // Save-the-Date unified pointer drag handlers (GPU MotionValue driven)
  const commitPeelOpen = () => {
    peelAnimRef.current?.stop();
    setPeelRevealed(true);
    peelAnimRef.current = animate(peelMv, 1, {
      type: 'spring',
      stiffness: 260,
      damping: 26,
    });
  };

  const snapPeelClosed = () => {
    peelAnimRef.current?.stop();
    peelAnimRef.current = animate(peelMv, 0, {
      type: 'spring',
      stiffness: 320,
      damping: 20,
    });
  };

  const handlePeelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (peelRevealed) return;
    if (peelTrackRef.current) {
      peelWidthRef.current = peelTrackRef.current.clientWidth || 320;
    }
    peelAnimRef.current?.stop();
    peelDraggingRef.current = true;
    peelMovedRef.current = false;
    peelStartXRef.current = e.clientX;
    peelStartProgressRef.current = peelMv.get();
    peelLastXRef.current = e.clientX;
    peelLastTimeRef.current = performance.now();
    peelVelocityRef.current = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on older WebViews
    }
  };

  const handlePeelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!peelDraggingRef.current || peelRevealed) return;
    const width = peelWidthRef.current || 320;
    const delta = e.clientX - peelStartXRef.current;
    if (Math.abs(delta) > 6) {
      peelMovedRef.current = true;
    }
    const now = performance.now();
    const dt = Math.max(1, now - peelLastTimeRef.current);
    const instVel = (e.clientX - peelLastXRef.current) / dt;
    // Slight smoothing to avoid noisy flick velocity on touchscreens
    peelVelocityRef.current = peelVelocityRef.current * 0.4 + instVel * 0.6;
    peelLastXRef.current = e.clientX;
    peelLastTimeRef.current = now;

    const next = Math.max(0, Math.min(1, peelStartProgressRef.current + delta / width));
    peelMv.set(next);
  };

  const finishPeelDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (!peelDraggingRef.current) return;
    peelDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore releasePointerCapture errors on older WebViews
    }
    const currentP = peelMv.get();
    const vel = peelVelocityRef.current;
    if (!cancelled && (currentP >= 0.52 || (vel > 0.35 && currentP > 0.08))) {
      commitPeelOpen();
    } else if (!peelRevealed) {
      snapPeelClosed();
    }
  };

  const handlePeelPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    finishPeelDrag(e, false);
  };

  const handlePeelPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    finishPeelDrag(e, true);
  };

  const handlePeelTapFallback = () => {
    if (peelRevealed || peelMovedRef.current) {
      peelMovedRef.current = false;
      return;
    }
    commitPeelOpen();
  };

  // Wardrobe scroll dot tracking
  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const cardW = el.clientWidth * 0.78;
    const idx = Math.round(el.scrollLeft / Math.max(1, cardW));
    setActiveSlideIdx(Math.max(0, Math.min(wardrobeSlides.length - 1, idx)));
  };

  const scrollToWardrobeSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const cardW = el.clientWidth * 0.78;
    el.scrollTo({ left: idx * cardW, behavior: 'smooth' });
    setActiveSlideIdx(idx);
  };

  // Polaroid swipe throw-to-back (GPU MotionValue driven, zero z-index flicker)
  const throwTopCard = (dir: 1 | -1) => {
    if (polaroidAnimatingRef.current || deckOrder.length <= 1) return;
    polaroidAnimatingRef.current = true;
    polaroidAnimRef.current?.stop();
    polaroidAnimRef.current = animate(polaroidDragX, dir * 340, {
      duration: 0.24,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        setDeckOrder((prev) => {
          if (prev.length <= 1) return prev;
          const [first, ...rest] = prev;
          return [...rest, first];
        });
      },
    });
  };

  const handlePolaroidPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (polaroidAnimatingRef.current || deckOrder.length <= 1) return;
    polaroidAnimRef.current?.stop();
    polaroidDraggingRef.current = true;
    polaroidMovedRef.current = false;
    polaroidStartXRef.current = e.clientX;
    polaroidLastXRef.current = e.clientX;
    polaroidLastTimeRef.current = performance.now();
    polaroidVelocityRef.current = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on older WebViews
    }
  };

  const handlePolaroidPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!polaroidDraggingRef.current || polaroidAnimatingRef.current) return;
    const dx = e.clientX - polaroidStartXRef.current;
    if (Math.abs(dx) > 6) {
      polaroidMovedRef.current = true;
    }
    const now = performance.now();
    const dt = Math.max(1, now - polaroidLastTimeRef.current);
    const instVel = (e.clientX - polaroidLastXRef.current) / dt;
    polaroidVelocityRef.current = polaroidVelocityRef.current * 0.4 + instVel * 0.6;
    polaroidLastXRef.current = e.clientX;
    polaroidLastTimeRef.current = now;

    polaroidDragX.set(dx);
  };

  const finishPolaroidDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (!polaroidDraggingRef.current) return;
    polaroidDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore releasePointerCapture errors on older WebViews
    }
    const dx = polaroidDragX.get();
    const vx = polaroidVelocityRef.current;
    if (!cancelled && (Math.abs(dx) >= 80 || (Math.abs(vx) > 0.35 && Math.abs(dx) >= 20))) {
      const dir: 1 | -1 = Math.abs(dx) > 8 ? (dx >= 0 ? 1 : -1) : vx >= 0 ? 1 : -1;
      throwTopCard(dir);
    } else {
      polaroidAnimRef.current?.stop();
      polaroidAnimRef.current = animate(polaroidDragX, 0, {
        type: 'spring',
        stiffness: 340,
        damping: 26,
      });
    }
  };

  const handlePolaroidPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    finishPolaroidDrag(e, false);
  };

  const handlePolaroidPointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    finishPolaroidDrag(e, true);
  };

  const handleOpenRsvp = () => {
    setRsvpSubmitted(false);
    setRsvpError(null);
    setRsvpCardLifting(true);
    setShowRsvpModal(true);
  };

  const handleCloseRsvp = () => {
    setShowRsvpModal(false);
    setRsvpCardLifting(false);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpError(null);
    const trimmedName = rsvpName.trim();
    if (trimmedName.length < 2) {
      setRsvpError('Please enter your name so we can note your response.');
      return;
    }

    const payload = {
      guestName: trimmedName,
      status: rsvpStatus,
      guestCount: rsvpStatus === 'attending' ? Math.max(1, rsvpGuests) : 0,
      message:
        rsvpNote.trim() ||
        (rsvpStatus === 'attending'
          ? 'Joyfully accepting! Looking forward to celebrating with you.'
          : 'Sending our warmest wishes from afar.'),
    };

    if (isPreviewDemo) {
      setRsvpSubmitted(true);
      setRsvpName('');
      setRsvpNote('');
      return;
    }

    setRsvpSubmitting(true);
    try {
      await submitGuestRsvp(invite.slug, payload);
      setRsvpSubmitted(true);
      setRsvpName('');
      setRsvpNote('');
    } catch {
      setRsvpError('Could not save your RSVP right now. Please try again.');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const containerHeightClass = isEmbeddedPreview
    ? 'h-full overflow-y-auto overflow-x-hidden'
    : 'min-h-screen overflow-x-hidden';

  const outerBackdropClass = isEmbeddedPreview
    ? 'w-full h-full bg-[#EFE9DD]'
    : 'w-full min-h-screen bg-[#EDE6D8]';

  const activeDateFormatted = formatEditorialDate(invite.mainDateTime);
  const welcomeSubhead =
    invite.blessingLine?.trim() || invite.eventLabel?.trim() || 'A bond blessed for seven lifetimes';

  return (
    <MotionConfig reducedMotion="user">
      <div className={outerBackdropClass} style={{ fontFamily: FONT_SANS }}>
        {/* SVG clip path for jagged torn crimson Save-the-Date ribbon */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <clipPath id="sm-torn-ribbon" clipPathUnits="objectBoundingBox">
              <path d="M0,0.08 L0.03,0.02 L0.07,0.09 L0.12,0.01 L0.17,0.08 L0.22,0.02 L0.28,0.09 L0.34,0.02 L0.4,0.08 L0.46,0.01 L0.52,0.08 L0.58,0.02 L0.64,0.09 L0.7,0.01 L0.76,0.08 L0.82,0.02 L0.88,0.09 L0.94,0.02 L1,0.07 L1,0.92 L0.95,0.98 L0.89,0.91 L0.83,0.98 L0.77,0.91 L0.71,0.99 L0.65,0.92 L0.59,0.98 L0.53,0.91 L0.47,0.98 L0.41,0.92 L0.35,0.99 L0.29,0.91 L0.23,0.98 L0.17,0.92 L0.11,0.99 L0.05,0.91 L0,0.96 Z" />
            </clipPath>
          </defs>
        </svg>

        {/* Centered editorial column */}
        <div
          className={`relative max-w-[440px] mx-auto w-full shadow-[0_0_60px_-20px_rgba(45,37,34,0.22)] ${containerHeightClass}`}
          style={PAPER_BG_STYLE}
        >
          {/* SECTION 1: HANDMADE ENVELOPE & CRIMSON WAX-SEAL OPENER */}
          <AnimatePresence>
            {envelopePhase !== 'opened' && (
              <motion.div
                key="sm-envelope"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
                className={`${
                  isEmbeddedPreview ? 'absolute inset-0' : 'fixed inset-0 max-w-[440px] mx-auto'
                } z-40 flex flex-col items-center justify-center px-5 overflow-hidden`}
                style={{
                  ...PAPER_BG_STYLE,
                  minHeight: isEmbeddedPreview ? '100%' : '100dvh',
                  perspective: 1200,
                }}
              >
                {/* Red / gold confetti specks burst */}
                {specksBurst && (
                  <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
                    {Array.from({ length: 18 }).map((_, i) => {
                      const angle = (i / 18) * Math.PI * 2;
                      const dist = 75 + (i % 4) * 32;
                      return (
                        <motion.span
                          key={i}
                          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                          animate={{
                            x: Math.cos(angle) * dist,
                            y: Math.sin(angle) * dist - 14,
                            opacity: 0,
                            scale: 0.35,
                          }}
                          transition={{ duration: 0.9, ease: 'easeOut' }}
                          className="absolute w-2 h-2 rounded-full"
                          style={{
                            backgroundColor:
                              i % 3 === 0 ? '#9E1B32' : i % 3 === 1 ? '#C59B43' : '#E59224',
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                <p
                  className="text-[11px] uppercase tracking-[0.26em] text-[#851226] mb-5 text-center"
                  style={{ fontFamily: FONT_SANS }}
                >
                  {invite.invocation || '॥ श्री गणेशाय नमः ॥'}
                </p>

                {/* Handmade Envelope */}
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  aria-label="Tap crimson wax seal to open invitation"
                  className="relative w-full max-w-[330px] aspect-[4/3.05] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1B32] rounded-md"
                  style={{ perspective: 1100 }}
                >
                  {/* Envelope inner cream sheet */}
                  <div className="absolute inset-2 bg-[#FFFDF8] border border-[#E6DAC8] shadow-inner flex flex-col items-center justify-center px-4 text-center">
                    <p
                      className="text-[10px] tracking-[0.24em] uppercase text-[#8A7665]"
                      style={{ fontFamily: FONT_SANS }}
                    >
                      You are invited
                    </p>
                    <p
                      className="text-2xl text-[#2D2522] mt-1"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {groomName} &amp; {brideName}
                    </p>
                  </div>

                  {/* Envelope body pockets */}
                  <div
                    className="absolute inset-0 rounded-[4px] border border-[#DED2BF] shadow-[0_24px_45px_-16px_rgba(45,37,34,0.34)]"
                    style={{
                      background:
                        'linear-gradient(155deg, #FBF8F2 0%, #EFE5D5 56%, #E8DAC5 100%)',
                      clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)',
                    }}
                  />
                  {/* Diagonal fold crease lines */}
                  <svg
                    viewBox="0 0 330 250"
                    className="pointer-events-none absolute inset-0 w-full h-full"
                    aria-hidden="true"
                  >
                    <line x1="0" y1="250" x2="165" y2="128" stroke="#D2C2A8" strokeWidth="1" />
                    <line x1="330" y1="250" x2="165" y2="128" stroke="#D2C2A8" strokeWidth="1" />
                  </svg>

                  {/* Top 3D V-Flap */}
                  <motion.div
                    initial={{ rotateX: 0 }}
                    animate={
                      envelopePhase === 'opening'
                        ? { rotateX: -168, y: -4 }
                        : { rotateX: 0, y: 0 }
                    }
                    transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: 'top center',
                      transformStyle: 'preserve-3d',
                      background:
                        'linear-gradient(180deg, #F5EFE4 0%, #EFE5D5 65%, #E3D4BD 100%)',
                      clipPath: 'polygon(0 0, 100% 0, 50% 56%)',
                    }}
                    className="absolute inset-0 z-10 border-t border-[#DED2BF] shadow-[0_8px_18px_-10px_rgba(45,37,34,0.35)]"
                  />

                  {/* Soft white braided cord */}
                  <svg
                    viewBox="0 0 330 250"
                    className="pointer-events-none absolute inset-0 w-full h-full z-20"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 132 Q86 146 165 138 Q244 130 330 142"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                      opacity="0.92"
                    />
                    <path
                      d="M0 132 Q86 146 165 138 Q244 130 330 142"
                      fill="none"
                      stroke="#D8C9B2"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                  </svg>

                  {/* Stamped Crimson Wax Seal */}
                  <motion.div
                    animate={
                      envelopePhase === 'opening'
                        ? { scale: 1.12, opacity: 0, y: -22 }
                        : { scale: [1, 1.03, 1], opacity: 1, y: 0 }
                    }
                    transition={
                      envelopePhase === 'opening'
                        ? { duration: 0.45 }
                        : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-30"
                  >
                    <SindoorWaxSeal initials={monogram} size={86} />
                  </motion.div>
                </button>

                <p className="mt-7 text-[11px] uppercase tracking-[0.22em] text-[#6B5A4D]">
                  Tap the crimson seal to open
                </p>
                <p
                  className="mt-1 text-2xl text-[#9E1B32]"
                  style={{ fontFamily: FONT_SCRIPT }}
                >
                  {groomName} &amp; {brideName}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SECTION 2: HERO & WATERCOLOR MANDAP */}
          <section className="pt-14 pb-6 px-5 text-center space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#851226] font-medium">
              The Wedding Of
            </p>
            <h1
              className="text-[46px] sm:text-[52px] leading-[0.98] font-medium text-[#2D2522] tracking-[0.02em]"
              style={{ fontFamily: FONT_SERIF }}
            >
              {groomName}
            </h1>
            <p
              className="text-[36px] leading-none text-[#9E1B32] my-1"
              style={{ fontFamily: FONT_SCRIPT }}
            >
              weds
            </p>
            <h2
              className="text-[46px] sm:text-[52px] leading-[0.98] font-medium text-[#2D2522] tracking-[0.02em]"
              style={{ fontFamily: FONT_SERIF }}
            >
              {brideName}
            </h2>

            <div className="pt-4 inline-flex flex-col items-center gap-1 text-[#8A7665]">
              <span className="text-[10px] uppercase tracking-[0.26em]">Scroll Down</span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#9E1B32]" />
            </div>

            <div className="pt-2 -mx-2">
              <MandapHeroArt />
            </div>
          </section>

          {/* SECTION 3: EDITORIAL WELCOME SECTION */}
          <section className="py-10 px-6 text-center space-y-4">
            <div className="w-10 h-[1px] bg-[#C59B43] mx-auto" />
            <h2
              className="text-[28px] sm:text-[31px] leading-tight uppercase tracking-[0.12em] text-[#9E1B32] font-medium"
              style={{ fontFamily: FONT_SERIF }}
            >
              Two Souls, One Destiny
            </h2>
            <p
              className="text-[21px] italic text-[#5E4E45]"
              style={{ fontFamily: FONT_SERIF }}
            >
              &ldquo;{welcomeSubhead}&rdquo;
            </p>
            <p className="text-[13.5px] leading-[1.82] text-[#4A3F3A] max-w-[340px] mx-auto">
              {invite.tagline}
            </p>
            {invite.parentsNames && (
              <p className="pt-1 text-[11.5px] leading-relaxed text-[#7A6758] max-w-[340px] mx-auto">
                {invite.parentsNames}
              </p>
            )}
          </section>

          {/* SECTION 4: INTERACTIVE PEEL-TO-REVEAL "SAVE THE DATE" */}
          <section className="pt-8 pb-2 px-5 text-center space-y-4">
            <div className="space-y-1">
              <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#8A7665]">
                Mark Your Calendar
              </p>
              <h2
                className="text-[32px] tracking-[0.1em] uppercase text-[#2D2522] font-medium leading-none"
                style={{ fontFamily: FONT_SERIF }}
              >
                Save The Date
              </h2>
            </div>

            {/* Peel Strip Container */}
            <div
              ref={peelTrackRef}
              onPointerDown={handlePeelPointerDown}
              onPointerMove={handlePeelPointerMove}
              onPointerUp={handlePeelPointerUp}
              onPointerCancel={handlePeelPointerCancel}
              onClick={handlePeelTapFallback}
              className="relative w-full h-[132px] rounded-lg overflow-hidden cursor-pointer mx-auto"
              style={{
                touchAction: 'pan-y',
                userSelect: 'none',
                WebkitUserSelect: 'none',
              }}
            >
              {/* Underneath: Torn-edge deep crimson ribbon revealed via GPU clip-path */}
              <motion.div
                className="absolute inset-0"
                style={{
                  clipPath: ribbonClipPath,
                  willChange: 'clip-path',
                }}
              >
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center"
                  style={{
                    backgroundColor: '#8B1225',
                    clipPath: 'url(#sm-torn-ribbon)',
                    backgroundImage:
                      'radial-gradient(circle at 30% 25%, rgba(197,155,67,0.22), transparent 55%)',
                  }}
                >
                  <p
                    className="text-[28px] sm:text-[31px] tracking-[0.08em] text-[#FAF7F2] font-semibold leading-none"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {activeDateFormatted}
                  </p>
                  <p
                    className="text-[15px] italic text-[#F2D69A] leading-tight mt-1 max-w-[290px] truncate"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {invite.saveTheDateTagline?.trim() || welcomeSubhead}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadCalendarIcs(invite);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF7F2] text-[#851226] text-[10px] font-semibold tracking-[0.03em] hover:bg-[#F5E8CE] transition-colors cursor-pointer"
                    >
                      <CalendarPlus className="w-3 h-3" />
                      Add to Calendar
                    </button>
                    <a
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#F2D69A]/70 bg-black/20 text-[#FAF7F2] text-[10px] font-semibold tracking-[0.03em] hover:bg-black/35 transition-colors"
                    >
                      Google Calendar
                    </a>
                  </div>
                </div>
              </motion.div>

              {/* Top draggable cream paper layer */}
              <motion.div
                className="absolute inset-0 z-10 flex items-center justify-center rounded-md border border-[#DED2BF] shadow-[0_6px_18px_-8px_rgba(45,37,34,0.25)]"
                style={{
                  ...PAPER_BG_STYLE,
                  transform: coverTransform,
                  opacity: coverOpacity,
                  willChange: 'transform, opacity',
                  pointerEvents: peelRevealed ? 'none' : 'auto',
                }}
              >
                <span className="px-4 py-1.5 rounded-full bg-[#FAF7F2] border border-[#C59B43]/65 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#851226] shadow-xs pointer-events-none">
                  Swipe to Reveal &rarr;
                </span>
              </motion.div>

              {/* 3D curled white paper roll cylinder with GPU translate3d and fading shadow */}
              <motion.div
                className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-7"
                style={{
                  transform: curlTransform,
                  opacity: curlOpacity,
                  willChange: 'transform, opacity',
                }}
              >
                <motion.div
                  className="absolute inset-0 rounded-[1px]"
                  style={{
                    opacity: curlShadowOpacity,
                    boxShadow: '-8px 0 18px rgba(45,37,34,0.34), 6px 0 14px rgba(45,37,34,0.2)',
                  }}
                />
                <div
                  className="relative w-full h-full"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(45,37,34,0.24) 0%, #FFFFFF 36%, #EFE7D9 68%, rgba(45,37,34,0.16) 100%)',
                  }}
                />
              </motion.div>
            </div>

            {peelRevealed ? (
              <p className="text-[11px] text-[#8A7665]">
                Date revealed · Tap &ldquo;Add to Calendar&rdquo; to save reminder
              </p>
            ) : (
              <button
                type="button"
                onClick={commitPeelOpen}
                className="inline-flex items-center justify-center px-3.5 py-1 rounded-full border border-[#DED2BF] bg-[#FFFDF9] text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#851226] hover:border-[#9E1B32] hover:bg-[#FAF1E4] transition-colors cursor-pointer"
              >
                Tap to open
              </button>
            )}

            <div className="pt-3 -mx-5">
              <MarigoldGarlandArt />
            </div>
          </section>

          {/* SECTION 5: COUNTDOWN TIMER */}
          <section className="pt-8 pb-2 px-5 text-center space-y-5">
            <div>
              <p
                className="text-[24px] text-[#9E1B32] leading-tight"
                style={{ fontFamily: FONT_SCRIPT }}
              >
                Counting down to
              </p>
              <h2
                className="text-[28px] uppercase tracking-[0.14em] text-[#2D2522] font-medium mt-0.5"
                style={{ fontFamily: FONT_SERIF }}
              >
                Our Special Day
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3 max-w-[340px] mx-auto">
              {[
                { label: 'Days', val: countdown.days },
                { label: 'Hours', val: countdown.hours },
                { label: 'Minutes', val: countdown.minutes },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl bg-[#FFFDF9] border border-[#EAE0D0] py-4 px-2 shadow-[0_12px_28px_-14px_rgba(45,37,34,0.24)]"
                >
                  <p
                    className="text-[36px] leading-none font-semibold text-[#9E1B32] tabular-nums"
                    style={{ fontFamily: FONT_SERIF }}
                  >
                    {String(unit.val).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#7D6C5F] mt-1.5 font-medium">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 -mx-5">
              <MarigoldGarlandArt />
            </div>
          </section>

          {/* SECTION 6: ALTERNATING "CELEBRATIONS" EVENT TIMELINE */}
          <section className="py-10 px-5 space-y-7">
            <div className="text-center">
              <p
                className="text-[24px] text-[#9E1B32] leading-tight"
                style={{ fontFamily: FONT_SCRIPT }}
              >
                You are invited to the
              </p>
              <h2
                className="text-[31px] uppercase tracking-[0.14em] text-[#2D2522] font-medium"
                style={{ fontFamily: FONT_SERIF }}
              >
                Celebrations
              </h2>
            </div>

            <div className="space-y-8">
              {enabledEvents.map((ev, idx) => {
                const eventKey = inferSindoorEventKey(ev, idx);
                const textLeft = idx % 2 === 0;
                const mapHref =
                  ev.mapsUrl && /^https?:\/\//i.test(ev.mapsUrl)
                    ? ev.mapsUrl
                    : `https://maps.google.com/?q=${encodeURIComponent(
                        `${ev.venueName} ${ev.venueAddress || invite.mainCity}`
                      )}`;

                return (
                  <motion.div
                    key={ev.id || idx}
                    initial={{ opacity: 0.92, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.4 }}
                    className="grid grid-cols-12 items-center gap-3"
                  >
                    <div
                      className={`col-span-7 space-y-1.5 ${
                        textLeft ? 'order-1 text-left pr-1' : 'order-2 text-right pl-1'
                      }`}
                    >
                      <h3
                        className="text-[25px] leading-tight text-[#9E1B32] font-medium"
                        style={{ fontFamily: FONT_SERIF }}
                      >
                        {ev.title}
                      </h3>
                      <p className="text-[11.5px] font-semibold text-[#2D2522]">
                        {formatShortDate(ev.date)}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </p>
                      <p className="text-[12px] text-[#5C4E45] leading-snug">
                        {ev.venueName}
                        {ev.venueAddress ? `, ${ev.venueAddress}` : ''}
                      </p>
                      <div className={`pt-1 ${textLeft ? '' : 'flex justify-end'}`}>
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#9E1B32]/45 bg-[#FFFDF9] hover:bg-[#9E1B32] hover:text-[#FAF7F2] text-[10.5px] font-semibold text-[#9E1B32] transition-colors"
                        >
                          <MapPin className="w-3 h-3" />
                          View Map
                        </a>
                      </div>
                    </div>

                    <div
                      className={`col-span-5 aspect-square max-w-[140px] mx-auto w-full ${
                        textLeft ? 'order-2' : 'order-1'
                      }`}
                    >
                      <EventIllustrationArt eventKey={eventKey} title={ev.title} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          {/* SECTION 7: SWIPEABLE "DRESS CODE" WARDROBE RACK CAROUSEL */}
          <section className="py-10 space-y-5 overflow-hidden">
            <div className="text-center px-5 space-y-1">
              <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#8A7665]">
                What To Wear
              </p>
              <h2
                className="text-[32px] tracking-[0.06em] text-[#2D2522] font-medium leading-none"
                style={{ fontFamily: FONT_SERIF }}
              >
                Dress Code
              </h2>
              <p
                className="text-[20px] text-[#9E1B32]"
                style={{ fontFamily: FONT_SCRIPT }}
              >
                {wardrobeSlides[activeSlideIdx]?.title || 'Wedding Attire'}
              </p>
            </div>

            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-[11%] pb-2 no-scrollbar"
            >
              {wardrobeSlides.map((slide, idx) => (
                <div
                  key={`${slide.eventKey}-${idx}`}
                  className="snap-center shrink-0 w-[86%] rounded-2xl bg-[#FFFDF9] border border-[#E7DAC6] p-4 shadow-[0_14px_30px_-18px_rgba(45,37,34,0.28)] space-y-3 text-center"
                >
                  <div className="h-[132px] w-full flex items-center justify-center">
                    <WardrobeRackArt
                      eventKey={slide.eventKey}
                      palette={slide.palette}
                      title={slide.title}
                    />
                  </div>
                  <div className="space-y-0.5">
                    <h3
                      className="text-[22px] text-[#9E1B32] font-medium leading-tight"
                      style={{ fontFamily: FONT_SERIF }}
                    >
                      {slide.title}
                    </h3>
                    <p className="text-[11px] text-[#7A6758]">{slide.subtitle}</p>
                  </div>
                  {/* Color swatches */}
                  <div className="flex items-center justify-center gap-2 pt-0.5">
                    {slide.palette.map((hex, sIdx) => (
                      <span
                        key={`${hex}-${sIdx}`}
                        title={hex}
                        className="w-6 h-6 rounded-full border border-black/10 shadow-xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="text-[11.5px] leading-relaxed text-[#4A3F3A] space-y-1 pt-1 border-t border-[#EFE5D6]">
                    <p>
                      <strong className="text-[#2D2522]">Men:</strong> {slide.menAttire}
                    </p>
                    <p>
                      <strong className="text-[#2D2522]">Women:</strong> {slide.womenAttire}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination dots */}
            <div className="flex items-center justify-center gap-1.5">
              {wardrobeSlides.map((slide, idx) => (
                <button
                  key={`dot-${slide.eventKey}-${idx}`}
                  type="button"
                  onClick={() => scrollToWardrobeSlide(idx)}
                  aria-label={`View dress code for ${slide.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeSlideIdx === idx ? 'w-5 bg-[#9E1B32]' : 'w-1.5 bg-[#D4C3AA]'
                  }`}
                />
              ))}
            </div>
          </section>

          {/* SECTION 8: CRIMSON "RSVP" ENVELOPE */}
          <section className="relative z-20 py-14 px-5 text-center space-y-5">
            <button
              type="button"
              onClick={handleOpenRsvp}
              style={{
                touchAction: 'manipulation',
                WebkitTapHighlightColor: 'transparent',
              }}
              className="group relative z-20 block w-full max-w-[300px] mx-auto pt-[84px] cursor-pointer active:scale-[0.98] transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1B32] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2] rounded-xl"
              aria-label="Open RSVP form"
            >
              {/* Peeking ivory RSVP card — sits comfortably clear above the crimson seam */}
              <div
                className={`pointer-events-none absolute left-5 right-5 top-0 h-[138px] rounded-t-xl bg-[#FFFDF8] border border-[#E5D7C2] shadow-[0_-6px_18px_-10px_rgba(45,37,34,0.22)] flex flex-col items-center pt-4 px-3 transition-transform duration-300 ease-out ${
                  rsvpCardLifting || showRsvpModal
                    ? '-translate-y-4'
                    : 'group-hover:-translate-y-2.5'
                }`}
              >
                <p
                  className="pointer-events-none text-[32px] tracking-[0.2em] text-[#9E1B32] font-semibold leading-none"
                  style={{ fontFamily: FONT_SERIF }}
                >
                  RSVP
                </p>
                <p className="pointer-events-none text-[10.5px] uppercase tracking-[0.16em] text-[#7D6B5D] mt-1.5">
                  {invite.rsvpDeadline
                    ? `Kindly reply by ${formatShortDate(invite.rsvpDeadline)}`
                    : 'Tap to confirm attendance'}
                </p>
              </div>

              {/* Crisp crimson folded envelope pocket */}
              <div
                className="pointer-events-none relative z-10 h-[146px] rounded-b-xl rounded-t-[4px] bg-[#B01028] shadow-[0_22px_38px_-16px_rgba(105,12,28,0.52)] overflow-hidden"
                style={{
                  background:
                    'linear-gradient(155deg, #BD1730 0%, #B01028 52%, #860D20 100%)',
                }}
              >
                <svg
                  viewBox="0 0 300 146"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  aria-hidden="true"
                >
                  <polygon points="0,0 150,76 300,0" fill="#9A0E23" opacity="0.58" />
                  <line x1="0" y1="0" x2="150" y2="76" stroke="#E0B660" strokeOpacity="0.28" strokeWidth="1" />
                  <line x1="300" y1="0" x2="150" y2="76" stroke="#E0B660" strokeOpacity="0.28" strokeWidth="1" />
                  <line x1="0" y1="146" x2="150" y2="72" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1" />
                  <line x1="300" y1="146" x2="150" y2="72" stroke="#FFFFFF" strokeOpacity="0.1" strokeWidth="1" />
                </svg>
                <div className="pointer-events-none absolute left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2">
                  <SindoorWaxSeal initials={monogram} size={58} />
                </div>
                <span className="pointer-events-none absolute bottom-3 left-0 right-0 text-[10.5px] uppercase tracking-[0.22em] text-[#FCECD2] font-semibold">
                  Respond Now
                </span>
              </div>
            </button>
          </section>

          {/* SECTION 9: SWIPEABLE POLAROID PHOTO STACK */}
          <section className="relative z-10 pt-8 pb-24 px-5 text-center space-y-5 overflow-hidden">
            <div className="space-y-1">
              <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#8A7665]">
                Our Story
              </p>
              <h2
                className="text-[31px] text-[#2D2522] font-medium leading-tight"
                style={{ fontFamily: FONT_SERIF }}
              >
                Moments to treasure
              </h2>
              <p className="text-[11.5px] text-[#7A6758]">
                Swipe left or right to turn the photo
              </p>
            </div>

            <div className="relative flex flex-col items-center pt-5">
              {/* Small wax seal pinning the stack */}
              <div className="relative z-30 -mb-6">
                <SindoorWaxSeal size={44} />
              </div>

              <div className="relative w-[264px] h-[312px]">
                {deckOrder
                  .slice(0, 4)
                  .reverse()
                  .map((photoIdx, stackPos, arr) => {
                    const photo = storyPhotos[photoIdx];
                    if (!photo) return null;
                    const isTop = stackPos === arr.length - 1;
                    const depthFromTop = arr.length - 1 - stackPos;
                    const tilt =
                      depthFromTop === 0 ? -1.5 : depthFromTop === 1 ? 4.5 : depthFromTop === 2 ? -5 : 2.5;

                    return (
                      <motion.div
                        key={photo.id}
                        initial={false}
                        animate={{
                          x: depthFromTop * 3,
                          y: depthFromTop * 5,
                          rotate: tilt,
                          scale: 1 - depthFromTop * 0.035,
                          opacity: 1,
                        }}
                        transition={{ type: 'spring', stiffness: 290, damping: 26 }}
                        style={{
                          zIndex: 20 - depthFromTop,
                        }}
                        className="absolute inset-0"
                      >
                        <motion.div
                          onPointerDown={isTop ? handlePolaroidPointerDown : undefined}
                          onPointerMove={isTop ? handlePolaroidPointerMove : undefined}
                          onPointerUp={isTop ? handlePolaroidPointerUp : undefined}
                          onPointerCancel={isTop ? handlePolaroidPointerCancel : undefined}
                          onClick={
                            isTop
                              ? () => {
                                  if (polaroidMovedRef.current) {
                                    polaroidMovedRef.current = false;
                                    return;
                                  }
                                  throwTopCard(1);
                                }
                              : undefined
                          }
                          style={
                            isTop
                              ? {
                                  touchAction: 'pan-y',
                                  userSelect: 'none',
                                  WebkitUserSelect: 'none',
                                  transform: polaroidTransform,
                                  opacity: polaroidOpacity,
                                  willChange: 'transform, opacity',
                                }
                              : {
                                  userSelect: 'none',
                                  WebkitUserSelect: 'none',
                                }
                          }
                          className={`w-full h-full rounded-[4px] bg-white p-3 pb-9 shadow-[0_18px_36px_-14px_rgba(45,37,34,0.34)] border border-[#E6DAC8] ${
                            isTop ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
                          }`}
                        >
                          <div
                            className="w-full h-[228px] overflow-hidden rounded-[2px] flex items-center justify-center"
                            style={{ background: photo.fallbackGradient }}
                          >
                            <img
                              src={photo.src}
                              alt={photo.caption}
                              draggable={false}
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                              className="w-full h-full object-cover pointer-events-none"
                            />
                          </div>
                          <div className="pt-2.5 flex items-center justify-between px-1">
                            <span
                              className="text-[19px] text-[#2D2522] leading-none truncate"
                              style={{ fontFamily: FONT_SCRIPT }}
                            >
                              {photo.caption}
                            </span>
                            {photo.dateLabel && (
                              <span className="text-[10px] font-mono text-[#8A7665]">
                                {photo.dateLabel}
                              </span>
                            )}
                          </div>
                        </motion.div>
                      </motion.div>
                    );
                  })}
              </div>

              {deckOrder.length > 1 && (
                <button
                  type="button"
                  onClick={() => throwTopCard(1)}
                  className="mt-5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#DED2BF] text-[11px] font-medium text-[#6B5A4D] hover:border-[#9E1B32] hover:text-[#9E1B32] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Next Photo
                </button>
              )}
            </div>

            <div className="pt-10 space-y-1 text-[#7D6C5F]">
              <p
                className="text-[24px] text-[#9E1B32]"
                style={{ fontFamily: FONT_SCRIPT }}
              >
                With love &amp; gratitude
              </p>
              <p className="text-[11px] uppercase tracking-[0.22em]">
                {groomName} &amp; {brideName}
              </p>
            </div>
          </section>

          {/* Floating Crimson Play/Pause Music Toggle */}
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlaying ? 'Pause wedding music' : 'Play wedding music'}
            className={`${
              isEmbeddedPreview ? 'sticky bottom-4 float-right mr-4 -mt-14' : 'fixed bottom-5 right-5'
            } z-40 w-12 h-12 rounded-full bg-[#9E1B32] hover:bg-[#851226] text-[#FAF7F2] border border-[#E0B660]/70 shadow-[0_12px_28px_-8px_rgba(133,18,38,0.65)] inline-flex items-center justify-center transition-transform active:scale-95 cursor-pointer`}
          >
            {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 ml-0.5" />}
          </button>

          {/* RSVP MODAL (Portaled to document.body so preview frames never clip or offset it) */}
          {typeof document !== 'undefined' &&
            createPortal(
              <AnimatePresence>
                {showRsvpModal && (
                  <div
                    className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
                    style={{
                      fontFamily: FONT_SANS,
                      paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
                      paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
                    }}
                    role="dialog"
                    aria-modal="true"
                    aria-label="RSVP Confirmation"
                  >
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onClick={handleCloseRsvp}
                      className="fixed inset-0 bg-[#2D181C]/65 backdrop-blur-[2px]"
                    />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, y: 18 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 14 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                      className="relative z-10 w-full max-w-[380px] max-h-[min(90dvh,640px)] overflow-y-auto my-auto rounded-3xl bg-[#FAF7F2] border border-[#E2D4C0] p-5 sm:p-6 shadow-2xl space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {isPreviewDemo && (
                            <p className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#9E1B32]/10 text-[#851226] text-[10px] font-semibold uppercase tracking-[0.12em] mb-1.5">
                              Preview Demo
                            </p>
                          )}
                          <h3
                            className="text-2xl text-[#9E1B32] font-semibold leading-tight"
                            style={{ fontFamily: FONT_SERIF }}
                          >
                            Kindly Confirm
                          </h3>
                          <p className="text-xs text-[#6E5E52] mt-0.5">
                            {invite.rsvpDeadline
                              ? `Please respond before ${formatShortDate(invite.rsvpDeadline)}`
                              : `For ${groomName} & ${brideName}'s celebration`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCloseRsvp}
                          aria-label="Close RSVP modal"
                          className="shrink-0 w-9 h-9 rounded-full bg-white border border-[#DED2BF] text-[#5C4E45] hover:border-[#9E1B32] hover:text-[#9E1B32] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {rsvpSubmitted ? (
                        <div className="py-5 text-center space-y-3">
                          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 mx-auto flex items-center justify-center">
                            <Check className="w-6 h-6" />
                          </div>
                          <p
                            className="text-2xl text-[#2D2522]"
                            style={{ fontFamily: FONT_SERIF }}
                          >
                            Thank you for replying!
                          </p>
                          <p className="text-xs text-[#6E5E52] leading-relaxed">
                            {isPreviewDemo
                              ? 'Preview mode: Your test RSVP looks great. Live guest responses save to your RSVP list automatically once published.'
                              : `Your response has been saved for ${groomName} & ${brideName}.`}
                          </p>
                          <button
                            type="button"
                            onClick={handleCloseRsvp}
                            className="mt-2 h-10 px-6 rounded-full bg-[#9E1B32] hover:bg-[#851226] text-[#FAF7F2] text-xs font-semibold cursor-pointer transition-colors"
                          >
                            Back to Invitation
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleRsvpSubmit} className="space-y-3.5 text-left">
                          {rsvpError && (
                            <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                              {rsvpError}
                            </p>
                          )}
                          <div>
                            <label
                              htmlFor="sm-rsvp-name"
                              className="block text-xs font-semibold text-[#4E4138] mb-1"
                            >
                              Your Full Name *
                            </label>
                            <input
                              id="sm-rsvp-name"
                              type="text"
                              value={rsvpName}
                              onChange={(e) => setRsvpName(e.target.value)}
                              placeholder="e.g. Rohan & Priya"
                              required
                              autoComplete="name"
                              className="w-full h-11 rounded-xl bg-white border border-[#DED2BF] focus:border-[#9E1B32] px-3 text-sm text-[#2D2522] outline-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('attending')}
                              className={`h-10 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                                rsvpStatus === 'attending'
                                  ? 'bg-[#9E1B32] border-[#9E1B32] text-[#FAF7F2]'
                                  : 'bg-white border-[#DED2BF] text-[#5C4E45]'
                              }`}
                            >
                              Joyfully Attending
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('unable')}
                              className={`h-10 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                                rsvpStatus === 'unable'
                                  ? 'bg-[#2D2522] border-[#2D2522] text-[#FAF7F2]'
                                  : 'bg-white border-[#DED2BF] text-[#5C4E45]'
                              }`}
                            >
                              Sending Wishes
                            </button>
                          </div>

                          {rsvpStatus === 'attending' && (
                            <div>
                              <label
                                htmlFor="sm-rsvp-guests"
                                className="block text-xs font-semibold text-[#4E4138] mb-1"
                              >
                                Number of Guests
                              </label>
                              <select
                                id="sm-rsvp-guests"
                                value={rsvpGuests}
                                onChange={(e) => setRsvpGuests(Number(e.target.value))}
                                className="w-full h-11 rounded-xl bg-white border border-[#DED2BF] px-3 text-sm text-[#2D2522] outline-none"
                              >
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                  <option key={n} value={n}>
                                    {n} {n === 1 ? 'Guest' : 'Guests'}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}

                          <div>
                            <label
                              htmlFor="sm-rsvp-note"
                              className="block text-xs font-semibold text-[#4E4138] mb-1"
                            >
                              Blessing / Note (Optional)
                            </label>
                            <textarea
                              id="sm-rsvp-note"
                              rows={2}
                              value={rsvpNote}
                              onChange={(e) => setRsvpNote(e.target.value)}
                              placeholder="Share a warm wish for the couple..."
                              className="w-full rounded-xl bg-white border border-[#DED2BF] focus:border-[#9E1B32] p-3 text-xs text-[#2D2522] outline-none resize-none"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={rsvpSubmitting}
                            className="w-full h-11 rounded-full bg-[#9E1B32] hover:bg-[#851226] disabled:opacity-60 text-[#FAF7F2] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                          >
                            {rsvpSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                            {rsvpSubmitting
                              ? 'Submitting...'
                              : isPreviewDemo
                                ? 'Test RSVP Submit'
                                : 'Confirm RSVP'}
                          </button>
                          {isPreviewDemo && (
                            <p className="text-[10.5px] text-center text-[#7D6B5D]">
                              Unsaved preview — publishes live with Firebase RSVP tracking.
                            </p>
                          )}
                        </form>
                      )}
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>,
              document.body
            )}
        </div>
      </div>
    </MotionConfig>
  );
};
