import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Clapperboard,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  VideoInviteTemplate,
  VideoPersonalizationData,
  VideoSceneDefinition,
} from '../types';
import { VIDEO_MUSIC_TRACKS, getVideoMusicTrack } from '../data/videoInvites';
import { useLanguage } from '../i18n/LanguageContext';
import { mp3AudioCoordinator } from '../utils/mp3AudioCoordinator';
import {
  FallbackAudioHandle,
  startWeddingTanpuraFallback,
} from '../utils/weddingAudioFallback';

export interface HinduVideoPlayerProps {
  video: VideoInviteTemplate;
  customData?: Partial<VideoPersonalizationData>;
  /** Lock preview to a specific scene index (0-3). When null/undefined, loops all 4 scenes automatically. */
  forcedScene?: number | null;
  /** Compact typography mode for small floating PiP windows */
  compact?: boolean;
  /** Hide all UI chrome, buttons, and frame styling for 1 clean 9:16 recording loop */
  cleanExportMode?: boolean;
  /** Auto-start HTML5 <audio> MP3 playback (used in Clean Fullscreen Export Mode) */
  autoPlayAudio?: boolean;
  /** Show top/bottom interactive overlay controls (play/pause, mute/unmute, fullscreen, clean export) */
  showControls?: boolean;
  /** Incremented by parent to restart playback from Scene 0 */
  playbackKey?: number;
  /** Controlled play/pause state (when provided, only active player animates) */
  externalPlaying?: boolean;
  /** Render only Scene 1 cover image initially and load Scenes 2-4 only once activated */
  lazyScenes?: boolean;
  /** Callback when user taps the preview frame or play/pause button in controlled mode */
  onToggleExternalPlay?: () => void;
  onOpenFullscreen?: () => void;
  onOpenCleanExport?: () => void;
  onCleanLoopComplete?: () => void;
}

const GOLDEN_DUST_PARTICLES = [
  { left: '10%', bottom: '12%', size: 4, dur: '6.4s', delay: '0s', driftX: '14px', isPetal: false },
  { left: '22%', bottom: '20%', size: 6, dur: '7.2s', delay: '1.1s', driftX: '-12px', isPetal: true },
  { left: '34%', bottom: '8%', size: 3, dur: '5.8s', delay: '2.2s', driftX: '18px', isPetal: false },
  { left: '48%', bottom: '18%', size: 5, dur: '6.9s', delay: '0.6s', driftX: '-16px', isPetal: true },
  { left: '62%', bottom: '10%', size: 4, dur: '6.1s', delay: '1.8s', driftX: '12px', isPetal: false },
  { left: '76%', bottom: '22%', size: 6, dur: '7.6s', delay: '2.9s', driftX: '-14px', isPetal: true },
  { left: '86%', bottom: '14%', size: 3.5, dur: '5.9s', delay: '0.4s', driftX: '-10px', isPetal: false },
  { left: '16%', bottom: '46%', size: 3, dur: '6.7s', delay: '3.2s', driftX: '16px', isPetal: false },
  { left: '54%', bottom: '42%', size: 5, dur: '7.4s', delay: '1.5s', driftX: '-18px', isPetal: true },
  { left: '82%', bottom: '48%', size: 3.5, dur: '6.2s', delay: '2.6s', driftX: '-12px', isPetal: false },
  { left: '28%', bottom: '62%', size: 4, dur: '6.8s', delay: '3.8s', driftX: '10px', isPetal: false },
  { left: '68%', bottom: '60%', size: 5.5, dur: '7.1s', delay: '0.9s', driftX: '-15px', isPetal: true },
] as const;

const KEN_BURNS_CLASS: Record<VideoSceneDefinition['kenBurnsVariant'], string> = {
  'zoom-pan-up': 'kb-zoom-pan-up',
  'zoom-pan-down': 'kb-zoom-pan-down',
  'zoom-pan-left': 'kb-zoom-pan-left',
  'zoom-pan-right': 'kb-zoom-pan-right',
};

/**
 * Pure 9:16 Photo/Illustration Ken Burns Scene Video Player with real HTML5 <audio loop> MP3 playback.
 * Zero Canvas drawings, zero procedural SVG illustrations, zero Web Audio synthesis.
 */
export const HinduVideoPlayer: React.FC<HinduVideoPlayerProps> = ({
  video,
  customData,
  forcedScene = null,
  compact = false,
  cleanExportMode = false,
  autoPlayAudio = false,
  showControls = true,
  playbackKey = 0,
  externalPlaying,
  lazyScenes = false,
  onToggleExternalPlay,
  onOpenFullscreen,
  onOpenCleanExport,
  onCleanLoopComplete,
}) => {
  const { t, translatePreviewLabel } = useLanguage();
  const ownerId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fallbackAudioRef = useRef<FallbackAudioHandle | null>(null);
  const wantsAudioRef = useRef<boolean>(autoPlayAudio);

  const [isVisible, setIsVisible] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeScene, setActiveScene] = useState<number>(forcedScene ?? 0);
  const [sceneCycleCount, setSceneCycleCount] = useState<number>(0);
  const [isAudioActive, setIsAudioActive] = useState<boolean>(false);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [unlockedAllScenes, setUnlockedAllScenes] = useState<boolean>(
    () => !lazyScenes || Boolean(externalPlaying)
  );
  const [cleanDone, setCleanDone] = useState<boolean>(false);

  const isControlled = externalPlaying !== undefined;
  const effectiveIsPlaying = isControlled ? externalPlaying : isPlaying;

  const markImageLoaded = useCallback((src: string) => {
    setLoadedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }, []);

  const markImageFailed = useCallback((src: string) => {
    setFailedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }, []);

  const bride = (customData?.brideName ?? video.defaultBride).trim() || video.defaultBride;
  const groom = (customData?.groomName ?? video.defaultGroom).trim() || video.defaultGroom;
  const rawCeremony =
    (customData?.ceremonyType ?? video.defaultCeremonyType).trim() || video.defaultCeremonyType;
  const ceremonyTitle = translatePreviewLabel(rawCeremony);
  const dateStr = (customData?.dateStr ?? video.defaultDate).trim() || video.defaultDate;
  const timeStr = (customData?.timeStr ?? video.defaultTime).trim() || video.defaultTime;
  const venue = (customData?.venue ?? video.defaultVenue).trim() || video.defaultVenue;
  const city = (customData?.city ?? video.defaultCity).trim() || video.defaultCity;
  const familyBlessing =
    (customData?.familyBlessing ?? video.defaultFamilyBlessing).trim() ||
    video.defaultFamilyBlessing;
  const activeMusicTrackId = customData?.musicTrack ?? video.defaultMusicTrack;
  const activeTrack = useMemo(
    () => getVideoMusicTrack(activeMusicTrackId),
    [activeMusicTrackId]
  );
  const activeTrackIndex = useMemo(
    () => Math.max(0, VIDEO_MUSIC_TRACKS.findIndex((tr) => tr.id === activeTrack.id)),
    [activeTrack.id]
  );

  const monogram = `${bride.charAt(0).toUpperCase()} & ${groom.charAt(0).toUpperCase()}`;
  const sceneCount = video.scenes.length || 4;
  const sceneDurationMs = Math.max(4600, Math.round((video.durationSec * 1000) / sceneCount));

  // Sync speaker UI strictly with actual <audio> playback state (!audio.paused && !audio.muted) or active fallback synth
  const syncAudioPlaybackState = useCallback(() => {
    const el = audioRef.current;
    const htmlAudioPlaying = Boolean(el && !el.paused && !el.muted);
    const fallbackPlaying = Boolean(fallbackAudioRef.current);
    setIsAudioActive(htmlAudioPlaying || fallbackPlaying);
  }, []);

  const stopFallbackAudio = useCallback(() => {
    if (fallbackAudioRef.current) {
      fallbackAudioRef.current.stop();
      fallbackAudioRef.current = null;
    }
  }, []);

  const activateFallbackAudio = useCallback(() => {
    if (!wantsAudioRef.current) return;
    stopFallbackAudio();
    fallbackAudioRef.current = startWeddingTanpuraFallback(activeTrackIndex);
    syncAudioPlaybackState();
  }, [activeTrackIndex, stopFallbackAudio, syncAudioPlaybackState]);

  // Reset playback state when template or playbackKey changes
  useEffect(() => {
    setActiveScene(forcedScene ?? 0);
    setSceneCycleCount((c) => c + 1);
    setCleanDone(false);
    setIsPlaying(true);
    setUnlockedAllScenes(!lazyScenes || Boolean(externalPlaying));
  }, [video.id, playbackKey, forcedScene, lazyScenes, externalPlaying]);

  // Unlock Scenes 2, 3, and 4 as soon as this card is tapped to preview
  useEffect(() => {
    if (!lazyScenes || externalPlaying) {
      setUnlockedAllScenes(true);
    }
  }, [lazyScenes, externalPlaying]);

  // Pause offscreen animations & audio to save mobile battery/CPU
  useEffect(() => {
    if (cleanExportMode) {
      setIsVisible(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cleanExportMode]);

  const stopLocalAudio = useCallback(() => {
    wantsAudioRef.current = false;
    stopFallbackAudio();
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.muted = true;
    }
    setIsAudioActive(false);
    mp3AudioCoordinator.release(ownerId);
  }, [ownerId, stopFallbackAudio]);

  const startLocalAudio = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;

    wantsAudioRef.current = true;
    stopFallbackAudio();

    mp3AudioCoordinator.claim(ownerId, () => {
      wantsAudioRef.current = false;
      if (fallbackAudioRef.current) {
        fallbackAudioRef.current.stop();
        fallbackAudioRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.muted = true;
      }
      setIsAudioActive(false);
    });

    // Explicitly unmute and invoke play() inside the click/tap gesture for mobile Chrome & Safari
    el.muted = false;
    el.volume = 1;
    try {
      await el.play();
      syncAudioPlaybackState();
    } catch (err) {
      const errName = (err as { name?: string })?.name;
      // Ignore AbortError caused by rapid track switching or immediate pause
      if (errName === 'AbortError') {
        syncAudioPlaybackState();
        return;
      }
      // If autoplay was blocked on non-gesture autoPlayAudio, stay muted cleanly;
      // if network/media decode failed during a user tap, fall back to soft tanpura & bell melody.
      if (errName !== 'NotAllowedError' && wantsAudioRef.current) {
        activateFallbackAudio();
      } else {
        el.muted = true;
        wantsAudioRef.current = false;
        syncAudioPlaybackState();
      }
    }
  }, [ownerId, stopFallbackAudio, syncAudioPlaybackState, activateFallbackAudio]);

  // Sync track changes while user already unmuted & playing
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (wantsAudioRef.current && effectiveIsPlaying && isVisible && !cleanDone) {
      stopFallbackAudio();
      el.muted = false;
      el.volume = 1;
      void el.play().then(syncAudioPlaybackState).catch((err) => {
        const errName = (err as { name?: string })?.name;
        if (errName !== 'AbortError' && errName !== 'NotAllowedError' && wantsAudioRef.current) {
          activateFallbackAudio();
        } else {
          syncAudioPlaybackState();
        }
      });
    }
  }, [activeTrack.src, effectiveIsPlaying, isVisible, cleanDone, stopFallbackAudio, syncAudioPlaybackState, activateFallbackAudio]);

  // Reset to static hero cover frame & pause audio when externally paused
  useEffect(() => {
    if (externalPlaying === false) {
      setActiveScene(forcedScene ?? 0);
      stopLocalAudio();
    }
  }, [externalPlaying, forcedScene, stopLocalAudio]);

  // Auto-start audio in Clean Fullscreen Export Mode when requested
  useEffect(() => {
    if (autoPlayAudio && !cleanDone) {
      void startLocalAudio();
    }
    return () => {
      if (autoPlayAudio) {
        stopLocalAudio();
      }
    };
  }, [autoPlayAudio, cleanDone, playbackKey, startLocalAudio, stopLocalAudio]);

  // Pause audio if player scrolls out of view or unmounts
  useEffect(() => {
    if (!isVisible && isAudioActive && !cleanExportMode) {
      stopLocalAudio();
    }
  }, [isVisible, isAudioActive, cleanExportMode, stopLocalAudio]);

  useEffect(() => {
    return () => {
      stopLocalAudio();
    };
  }, [stopLocalAudio]);

  const currentScene = video.scenes[activeScene] ?? video.scenes[0];
  const isCurrentSceneReady = Boolean(
    loadedImages[currentScene.imageSrc] || failedImages[currentScene.imageSrc]
  );

  // Scene progression timer: wait until current scene fires onLoad before counting to next scene
  useEffect(() => {
    if (forcedScene !== null && forcedScene !== undefined) {
      setActiveScene(forcedScene);
      return;
    }
    if (!isVisible || !effectiveIsPlaying || cleanDone || !isCurrentSceneReady) return;

    const timer = window.setTimeout(() => {
      if (cleanExportMode && activeScene === sceneCount - 1) {
        setCleanDone(true);
        stopLocalAudio();
        onCleanLoopComplete?.();
        return;
      }
      setActiveScene((prev) => (prev + 1) % sceneCount);
      setSceneCycleCount((c) => c + 1);
    }, sceneDurationMs);

    return () => window.clearTimeout(timer);
  }, [
    activeScene,
    sceneCount,
    sceneDurationMs,
    forcedScene,
    isVisible,
    effectiveIsPlaying,
    isCurrentSceneReady,
    cleanExportMode,
    cleanDone,
    onCleanLoopComplete,
    stopLocalAudio,
  ]);

  const handleTogglePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isControlled && onToggleExternalPlay) {
      if (effectiveIsPlaying) {
        stopLocalAudio();
      }
      onToggleExternalPlay();
      return;
    }
    const el = audioRef.current;
    if (isPlaying) {
      setIsPlaying(false);
      stopFallbackAudio();
      if (el && !el.paused) {
        el.pause();
      }
      syncAudioPlaybackState();
    } else {
      setIsPlaying(true);
      if (wantsAudioRef.current && el) {
        await startLocalAudio();
      }
    }
  };

  const handleToggleAudio = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAudioActive) {
      stopLocalAudio();
    } else {
      if (isControlled && !effectiveIsPlaying && onToggleExternalPlay) {
        onToggleExternalPlay();
      } else if (!isPlaying) {
        setIsPlaying(true);
      }
      await startLocalAudio();
    }
  };

  const isRoyalPalaceStyle = video.visualStyle === 'royal-udaipur-palace';
  const motionRunning = effectiveIsPlaying && isVisible && !cleanDone && isCurrentSceneReady;

  // Render luxury serif / gold calligraphy text overlay tailored to each sceneRole
  const renderSceneTypography = () => {
    const role = currentScene.sceneRole;
    const displaySize = compact ? 'text-lg leading-tight' : 'text-2xl sm:text-[26px] leading-tight';
    const subLabelSize = compact ? 'text-[7.5px]' : 'text-[10px]';
    const bodySize = compact ? 'text-[8.5px]' : 'text-[11.5px]';

    if (role === 'ganesha-blessing' || role === 'engagement-opening' || role === 'palace-opening') {
      return (
        <div
          key={`txt-${currentScene.id}-${sceneCycleCount}`}
          className="calligraphy-reveal text-center space-y-2 px-3 pb-3"
        >
          <p
            className={`${subLabelSize} uppercase tracking-[0.22em] text-[#F7DC8C] font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]`}
          >
            Om Sri Ganeshaya Namah
          </p>
          <div className="mx-auto w-12 h-[1px] bg-gradient-to-r from-transparent via-[#F3D06B] to-transparent" />
          <h4
            className={`font-serif ${displaySize} font-semibold text-[#FFF8E8] drop-shadow-[0_3px_12px_rgba(0,0,0,0.92)]`}
          >
            {ceremonyTitle}
          </h4>
          <p
            className={`font-serif italic ${compact ? 'text-xs' : 'text-base'} text-[#F8DF95] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]`}
          >
            {bride} &amp; {groom}
          </p>
          <p className={`${subLabelSize} font-mono tracking-[0.16em] text-[#F1DEC0]`}>
            {dateStr}
          </p>
        </div>
      );
    }

    if (role === 'bride-spotlight' || role === 'groom-spotlight') {
      const isBride = role === 'bride-spotlight';
      return (
        <div
          key={`txt-${currentScene.id}-${sceneCycleCount}`}
          className="calligraphy-reveal text-center space-y-1.5 px-3 pb-3"
        >
          <p
            className={`${subLabelSize} uppercase tracking-[0.26em] text-[#F7DC8C] font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]`}
          >
            {isBride ? 'THE BRIDE' : 'THE GROOM'}
          </p>
          <div className="mx-auto w-10 h-[1px] bg-gradient-to-r from-transparent via-[#F3D06B] to-transparent" />
          <h4
            className={`font-serif italic ${compact ? 'text-2xl' : 'text-3xl sm:text-[34px]'} font-semibold text-[#FFF8EA] leading-none drop-shadow-[0_4px_14px_rgba(0,0,0,0.92)]`}
          >
            {isBride ? bride : groom}
          </h4>
          {!compact && (
            <p className="text-[10.5px] text-[#EAD8BC] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              {ceremonyTitle} · {dateStr}
            </p>
          )}
        </div>
      );
    }

    if (role === 'rings-bride' || role === 'rings-groom') {
      const isBride = role === 'rings-bride';
      return (
        <div
          key={`txt-${currentScene.id}-${sceneCycleCount}`}
          className="calligraphy-reveal text-center space-y-2 px-3 pb-3 flex flex-col items-center"
        >
          {/* Twin Interlocking Golden Rings (Pure CSS metallic foil rings) */}
          <div className="relative flex items-center justify-center h-9 w-16" aria-hidden="true">
            <span
              className="w-8 h-8 rounded-full border-[2.5px] border-[#F8DF95] shadow-[0_0_12px_rgba(243,208,107,0.65)] -mr-2.5"
              style={{ boxShadow: 'inset 0 0 6px rgba(255,244,205,0.5), 0 2px 10px rgba(0,0,0,0.55)' }}
            />
            <span
              className="w-8 h-8 rounded-full border-[2.5px] border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.65)] -ml-2.5"
              style={{ boxShadow: 'inset 0 0 6px rgba(255,244,205,0.45), 0 2px 10px rgba(0,0,0,0.55)' }}
            />
          </div>
          <p
            className={`${subLabelSize} uppercase tracking-[0.24em] text-[#F7DC8C] font-semibold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]`}
          >
            {isBride ? 'THE BRIDE' : 'THE GROOM'}
          </p>
          <h4
            className={`font-serif italic ${compact ? 'text-2xl' : 'text-3xl'} font-semibold text-[#FFF8EA] leading-none drop-shadow-[0_4px_14px_rgba(0,0,0,0.92)]`}
          >
            {isBride ? bride : groom}
          </h4>
        </div>
      );
    }

    if (role === 'wax-seal-finale') {
      return (
        <div
          key={`txt-${currentScene.id}-${sceneCycleCount}`}
          className="calligraphy-reveal text-center space-y-2 px-3 pb-2.5 flex flex-col items-center"
        >
          {/* Royal Crimson & Gold Wax-Seal Monogram */}
          <div
            className={`wax-seal-reveal ${compact ? 'w-12 h-12' : 'w-16 h-16'} rounded-full flex items-center justify-center border-2 border-[#F8DF95] shadow-[0_8px_24px_rgba(0,0,0,0.75)]`}
            style={{
              background:
                'radial-gradient(circle at 32% 28%, #9B1E2C 0%, #5B0B15 62%, #33050B 100%)',
              boxShadow:
                '0 0 0 3px rgba(243,208,107,0.3), inset 0 0 10px rgba(255,220,130,0.32), 0 8px 24px rgba(0,0,0,0.75)',
            }}
          >
            <span className={`font-serif font-bold text-[#F9E3A0] ${compact ? 'text-xs' : 'text-base'}`}>
              {monogram}
            </span>
          </div>
          <h4
            className={`font-serif ${compact ? 'text-base' : 'text-xl'} font-semibold text-[#FFF8E8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]`}
          >
            {bride} &amp; {groom}
          </h4>
          <p className={`font-mono ${compact ? 'text-[8px]' : 'text-[11px]'} font-semibold text-[#F8DF95]`}>
            {dateStr} · {timeStr}
          </p>
          <p className={`${bodySize} text-[#F3E5CE] leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]`}>
            {venue}, {city}
          </p>
          {!compact && (
            <p className="text-[9.5px] italic text-[#E7CFA6] opacity-90">{familyBlessing}</p>
          )}
        </div>
      );
    }

    if (role === 'monogram-finale' || role === 'engagement-finale') {
      return (
        <div
          key={`txt-${currentScene.id}-${sceneCycleCount}`}
          className="calligraphy-reveal text-center space-y-2 px-3 pb-2.5 flex flex-col items-center"
        >
          {role === 'engagement-finale' ? (
            <div className="relative flex items-center justify-center h-8 w-14" aria-hidden="true">
              <span className="w-7 h-7 rounded-full border-2 border-[#F8DF95] -mr-2" />
              <span className="w-7 h-7 rounded-full border-2 border-[#D4AF37] -ml-2" />
            </div>
          ) : (
            <div
              className={`wax-seal-reveal ${compact ? 'w-11 h-11' : 'w-14 h-14'} rounded-full border border-[#F8DF95] bg-[#24060A]/80 backdrop-blur-xs flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.7)]`}
            >
              <span className={`font-serif font-bold text-[#F9E3A0] ${compact ? 'text-xs' : 'text-sm'}`}>
                {monogram}
              </span>
            </div>
          )}
          <h4
            className={`font-serif ${compact ? 'text-base' : 'text-xl'} font-semibold text-[#FFF8E8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]`}
          >
            {bride} &amp; {groom}
          </h4>
          <p className={`font-mono ${compact ? 'text-[8px]' : 'text-[11px]'} font-semibold text-[#F8DF95]`}>
            {dateStr} · {timeStr}
          </p>
          <p className={`${bodySize} text-[#F3E5CE] leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]`}>
            {venue}, {city}
          </p>
          {!compact && (
            <p className="text-[9.5px] italic text-[#E7CFA6] opacity-90">{familyBlessing}</p>
          )}
        </div>
      );
    }

    // Grand 4-Function Wedding Film Chapters (Haldi, Mehendi, Sangeet, Muhurat / Reception)
    if (
      role === 'chapter-haldi' ||
      role === 'chapter-mehendi' ||
      role === 'chapter-sangeet' ||
      role === 'chapter-muhurat'
    ) {
      const chapterMeta =
        role === 'chapter-haldi'
          ? {
              num: '01',
              title: t.ceremonies.haldi,
              accent: '#FACC15',
              detail: `${bride} & ${groom}`,
              sub: ceremonyTitle,
            }
          : role === 'chapter-mehendi'
            ? {
                num: '02',
                title: t.ceremonies.mehendi,
                accent: '#6EE7B7',
                detail: `THE BRIDE · ${bride}`,
                sub: dateStr,
              }
            : role === 'chapter-sangeet'
              ? {
                  num: '03',
                  title: t.ceremonies.sangeet,
                  accent: '#F9A8D4',
                  detail: `THE GROOM · ${groom}`,
                  sub: timeStr,
                }
              : {
                  num: '04',
                  title: `${t.ceremonies.muhurat} & ${t.ceremonies.reception}`,
                  accent: '#F8DF95',
                  detail: `${bride} & ${groom}`,
                  sub: `${dateStr} · ${venue}, ${city}`,
                };

      return (
        <div
          key={`txt-${currentScene.id}-${sceneCycleCount}`}
          className="calligraphy-reveal text-center space-y-1.5 px-3 pb-2.5 flex flex-col items-center"
        >
          <p
            className={`${subLabelSize} font-mono uppercase tracking-[0.24em] font-semibold`}
            style={{ color: chapterMeta.accent }}
          >
            CHAPTER {chapterMeta.num}
          </p>
          <h4
            className={`font-serif ${compact ? 'text-lg' : 'text-2xl'} font-semibold text-[#FFF8E8] leading-tight drop-shadow-[0_3px_12px_rgba(0,0,0,0.95)]`}
          >
            {chapterMeta.title}
          </h4>
          <div className="mx-auto w-10 h-[1px] bg-gradient-to-r from-transparent via-[#F3D06B] to-transparent" />
          <p
            className={`font-serif italic ${compact ? 'text-xs' : 'text-base'} text-[#F9E3A0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.92)]`}
          >
            {chapterMeta.detail}
          </p>
          <p className={`${bodySize} text-[#F1E1C9] leading-snug drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]`}>
            {chapterMeta.sub}
          </p>
          {role === 'chapter-muhurat' && !compact && (
            <p className="text-[9.5px] italic text-[#E7CFA6] opacity-90">{familyBlessing}</p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div
      ref={containerRef}
      onClick={
        isControlled && onToggleExternalPlay && !cleanExportMode
          ? () => onToggleExternalPlay()
          : undefined
      }
      role={isControlled && onToggleExternalPlay && !cleanExportMode ? 'button' : undefined}
      tabIndex={isControlled && onToggleExternalPlay && !cleanExportMode ? 0 : undefined}
      onKeyDown={
        isControlled && onToggleExternalPlay && !cleanExportMode
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleExternalPlay();
              }
            }
          : undefined
      }
      aria-label={
        isControlled && !cleanExportMode
          ? `${video.title} preview (${effectiveIsPlaying ? 'Playing — tap to pause' : 'Paused — tap to preview'})`
          : undefined
      }
      className={`relative w-full aspect-[9/16] overflow-hidden select-none ${
        cleanExportMode ? 'rounded-none' : 'rounded-[18px] sm:rounded-[22px]'
      } ${isControlled && onToggleExternalPlay && !cleanExportMode ? 'cursor-pointer' : ''}`}
      style={{
        background: `linear-gradient(165deg, ${video.bgStart} 0%, ${video.bgEnd} 100%)`,
      }}
    >
      {/* Real HTML5 <audio loop> Element for /music/track-*.mp3 */}
      <audio
        ref={audioRef}
        src={activeTrack.src}
        loop
        playsInline
        preload="metadata"
        onPlay={syncAudioPlaybackState}
        onPause={syncAudioPlaybackState}
        onVolumeChange={syncAudioPlaybackState}
        onEnded={syncAudioPlaybackState}
        onError={() => {
          if (wantsAudioRef.current) {
            activateFallbackAudio();
          } else {
            syncAudioPlaybackState();
          }
        }}
      />

      {/* Full-Bleed 9:16 Photo Scene Stack with Cinematic Ken Burns Motion */}
      {video.scenes.map((scene, idx) => {
        if (lazyScenes && !unlockedAllScenes && idx > 0) {
          return null;
        }
        const isCurrent = idx === activeScene;
        const isSceneLoaded = Boolean(loadedImages[scene.imageSrc]);
        const imgFailed = Boolean(failedImages[scene.imageSrc]);
        const kbClass = KEN_BURNS_CLASS[scene.kenBurnsVariant];

        return (
          <div
            key={scene.id}
            aria-hidden={!isCurrent}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
            style={{ background: scene.fallbackGradient }}
          >
            {/* Subtle warm burgundy & antique-gold CSS pulse shimmer while cover/scene image loads */}
            {!isSceneLoaded && !imgFailed && (
              <div
                className="pointer-events-none absolute inset-0 animate-pulse"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(92,16,28,0.92) 0%, rgba(44,8,14,0.96) 52%, rgba(212,175,55,0.24) 100%)',
                }}
                aria-hidden="true"
              />
            )}

            {/* Automatic fallback glow if image file has not been uploaded yet */}
            {imgFailed && (
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 34%, rgba(243,208,107,0.22) 0%, rgba(212,175,55,0.06) 44%, transparent 72%)',
                }}
              />
            )}

            {/* High-Resolution 9:16 Scene Image with Ken Burns Scale 1.0 -> 1.12 + Subtle Pan */}
            {!imgFailed && (
              <img
                key={isCurrent ? `${scene.id}-${sceneCycleCount}` : scene.id}
                ref={(el) => {
                  if (el && el.complete && el.naturalWidth > 0) {
                    markImageLoaded(scene.imageSrc);
                  }
                }}
                src={scene.imageSrc}
                alt={scene.imageAlt}
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'low'}
                referrerPolicy="no-referrer"
                onLoad={() => markImageLoaded(scene.imageSrc)}
                onError={() => markImageFailed(scene.imageSrc)}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                  isSceneLoaded ? 'opacity-100' : 'opacity-0'
                } ${isCurrent ? kbClass : ''}`}
                style={{
                  animationDuration: `${Math.round(sceneDurationMs * 1.08)}ms`,
                  animationPlayState: motionRunning ? 'running' : 'paused',
                }}
              />
            )}
          </div>
        );
      })}

      {/* Soft Warm Vignette + Measured Contrast Scrim for Crisp Typography */}
      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          background:
            'radial-gradient(ellipse 86% 74% at 50% 42%, transparent 32%, rgba(20,6,8,0.52) 100%), linear-gradient(to bottom, rgba(18,5,7,0.48) 0%, rgba(18,5,7,0.06) 32%, rgba(18,5,7,0.26) 62%, rgba(15,4,6,0.88) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Royal Gold Foil Double Border Frame (Prominent on Royal Udaipur Palace, subtle luxury hairline on all templates) */}
      <div
        className={`pointer-events-none absolute z-20 rounded-[14px] ${
          cleanExportMode ? 'inset-3' : compact ? 'inset-2' : 'inset-2.5'
        } ${
          isRoyalPalaceStyle
            ? 'border border-[#F3D06B]/70 shadow-[inset_0_0_0_3px_rgba(18,5,7,0.35),inset_0_0_0_4px_rgba(232,197,108,0.4)]'
            : 'border border-[#F3D06B]/30'
        }`}
        aria-hidden="true"
      />

      {/* Subtle Floating Golden Dust & Petal Particles (Pure CSS — Zero Canvas / Zero SVG) */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
        {GOLDEN_DUST_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="golden-dust-particle absolute block"
            style={
              {
                left: p.left,
                bottom: p.bottom,
                width: `${p.size}px`,
                height: p.isPetal ? `${p.size * 1.45}px` : `${p.size}px`,
                borderRadius: p.isPetal ? '65% 35% 65% 35%' : '999px',
                background: p.isPetal
                  ? 'linear-gradient(145deg, #FBD36B 0%, #E08E2B 100%)'
                  : 'radial-gradient(circle, #FFF5CC 0%, #F3D06B 65%, transparent 100%)',
                boxShadow: p.isPetal
                  ? '0 0 6px rgba(245,158,11,0.45)'
                  : '0 0 8px rgba(248,223,149,0.75)',
                '--dust-dur': p.dur,
                '--dust-delay': p.delay,
                '--dust-x': p.driftX,
                animationPlayState: motionRunning ? 'running' : 'paused',
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Luxury Serif / Calligraphy Scene Overlay */}
      <div
        className={`relative z-30 h-full w-full flex flex-col justify-end ${
          compact ? 'px-2 pb-6 pt-7' : cleanExportMode ? 'px-6 pb-14 pt-12' : 'px-4 pb-12 pt-11'
        }`}
      >
        {renderSceneTypography()}
      </div>

      {/* Centered Glassmorphic "▶ Preview" Pill Overlay when Controlled Player is Paused */}
      {isControlled && !effectiveIsPlaying && !cleanExportMode && (
        <div
          className="pointer-events-none absolute inset-0 z-35 flex items-center justify-center bg-black/20 transition-opacity"
          aria-hidden="true"
        >
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-[#F3D06B]/70 text-[#FFF6DE] text-[11px] sm:text-xs font-semibold tracking-wide shadow-[0_10px_28px_rgba(0,0,0,0.7)]">
            <Play className="w-3 h-3 fill-[#F3D06B] text-[#F3D06B]" />
            <span>Preview</span>
          </span>
        </div>
      )}

      {/* Top Interactive Controls Bar (Hidden completely in Clean Fullscreen Export Mode) */}
      {showControls && !cleanExportMode && (
        <div
          className={`absolute top-2 left-2 right-2 z-40 flex items-center justify-between gap-1 ${
            compact ? 'px-0.5' : 'px-1'
          }`}
        >
          {/* 4-Scene Clickable Progress Bars */}
          <div className="flex-1 flex items-center gap-1 pr-1">
            {video.scenes.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                aria-label={`Jump to Scene ${idx + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isControlled && !effectiveIsPlaying && onToggleExternalPlay) {
                    onToggleExternalPlay();
                  }
                  setActiveScene(idx);
                  setSceneCycleCount((c) => c + 1);
                }}
                className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
              >
                <span
                  className={`block h-full rounded-full transition-all duration-300 ${
                    idx < activeScene
                      ? 'w-full bg-[#F3D06B]'
                      : idx === activeScene
                        ? 'w-full bg-[#FFF2C2]'
                        : 'w-0 bg-transparent'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Play/Pause, Mute/Unmute MP3, Clean Fullscreen, Expand Fullscreen */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={effectiveIsPlaying ? 'Pause video preview' : 'Play video preview'}
              title={effectiveIsPlaying ? 'Pause preview' : 'Play preview'}
              className={`${
                compact ? 'w-6 h-6' : 'w-7 h-7'
              } rounded-full bg-black/60 hover:bg-black/80 border border-[#F3D06B]/45 text-[#F8DF95] flex items-center justify-center transition-colors cursor-pointer`}
            >
              {effectiveIsPlaying ? (
                <Pause className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
              ) : (
                <Play className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} ml-0.5`} />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleAudio}
              aria-label={isAudioActive ? 'Mute soundtrack' : `Play ${activeTrack.name}`}
              title={
                isAudioActive
                  ? `Mute: ${activeTrack.name}`
                  : `Unmute: ${activeTrack.name}`
              }
              className={`${
                compact ? 'w-6 h-6' : 'w-7 h-7'
              } rounded-full bg-black/60 hover:bg-black/80 border border-[#F3D06B]/45 text-[#F8DF95] flex items-center justify-center transition-colors cursor-pointer`}
            >
              {isAudioActive ? (
                <Volume2 className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
              ) : (
                <VolumeX className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
              )}
            </button>

            {onOpenCleanExport && !compact && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stopLocalAudio();
                  onOpenCleanExport();
                }}
                aria-label="Clean Fullscreen Preview"
                title="Clean Fullscreen (1 clean loop for 9:16 recording)"
                className="w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 border border-[#F3D06B]/45 text-[#F8DF95] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Clapperboard className="w-3.5 h-3.5" />
              </button>
            )}

            {onOpenFullscreen && !compact && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stopLocalAudio();
                  onOpenFullscreen();
                }}
                aria-label="Expand fullscreen preview"
                title="Expand Fullscreen"
                className="w-7 h-7 rounded-full bg-black/60 hover:bg-black/80 border border-[#F3D06B]/45 text-[#F8DF95] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Subtle Bottom Scene Counter & Duration Strip (Hidden in Clean Export Mode) */}
      {showControls && !cleanExportMode && !compact && (
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-40 flex items-center justify-between text-[9.5px] font-mono tabular-nums text-[#F4E3C5]/85">
          <span>
            Scene {activeScene + 1}/{sceneCount}
          </span>
          <span>{video.duration}</span>
        </div>
      )}
    </div>
  );
};
