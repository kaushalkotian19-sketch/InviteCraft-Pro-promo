import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Film,
  ImagePlus,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { renderSoundtrack } from '../reel/audio';
import { renderFrame } from '../reel/compositor';
import { exportStudioVideo } from '../reel/exporter';
import { StudioScene3D } from '../reel/scene3d';
import { StudioAssets, preloadStudioAssets } from '../reel/textures';
import { buildTimeline, getActiveScene } from '../reel/timeline';
import {
  AspectRatioId,
  AudioMode,
  DEFAULT_CONFIG,
  DURATION_PRESETS,
  DurationPresetId,
  ExportProgress,
  ExportResult,
  FpsPreset,
  ResolutionPresetId,
  StudioConfig,
  THEME_ORDER_5,
  THEMES,
  ThemeId,
  estimateFileSizeMB,
  getOutputDimensions,
} from '../reel/types';

const SCENE_LABELS: Record<string, string> = {
  intro: 'Intro Reveal',
  floatingStyles: 'Floating Styles',
  themeFlip: 'Theme Flip',
  conveyorTrack: 'Conveyor Build',
  venueMap: '3D Venue Map',
  envelopeUnbox: 'Envelope Unbox',
  bentoGrid: 'Feature Bento',
  outro: 'Outro & Pricing',
};

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function isLikelyMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

export const PromoReelStudio: React.FC = () => {
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_CONFIG);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportResult, setExportResult] = useState<ExportResult | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [isPreparingAudio, setIsPreparingAudio] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scene3dRef = useRef<StudioScene3D | null>(null);
  const assetsRef = useRef<StudioAssets | null>(null);
  const configRef = useRef<StudioConfig>(config);
  const rafRef = useRef<number | null>(null);
  const playStartWallRef = useRef(0);
  const playStartMediaRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const audioCacheKeyRef = useRef('');
  const cancelExportRef = useRef({ current: false });

  configRef.current = config;

  const timeline = useMemo(() => buildTimeline(config.presetId), [config.presetId]);
  const estimatedMB = useMemo(() => estimateFileSizeMB(config), [config]);
  const activeScene = useMemo(() => getActiveScene(timeline, currentTime), [timeline, currentTime]);

  // Preview resolution keeps playback smooth even on mid-range mobile GPUs
  const previewDims = useMemo(() => {
    return config.aspectRatio === '9:16'
      ? { width: 540, height: 960 }
      : { width: 960, height: 540 };
  }, [config.aspectRatio]);

  const paintPreview = useCallback(
    (t: number) => {
      const canvas = previewCanvasRef.current;
      const assets = assetsRef.current;
      const scene3d = scene3dRef.current;
      if (!canvas || !assets || !scene3d) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      renderFrame(
        ctx,
        canvas.width,
        canvas.height,
        t,
        configRef.current,
        timeline,
        assets,
        scene3d
      );
    },
    [timeline]
  );

  // Stop active Web Audio preview cleanly
  const stopAudio = useCallback(() => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      } catch {
        // already stopped
      }
      audioSourceRef.current = null;
    }
  }, []);

  // Preload assets & initialize reusable Three.js WebGL scene
  useEffect(() => {
    let cancelled = false;
    setAssetsReady(false);

    (async () => {
      const freshAssets = await preloadStudioAssets(config);
      if (cancelled) {
        freshAssets.dispose();
        return;
      }

      if (assetsRef.current) {
        assetsRef.current.dispose();
      }
      assetsRef.current = freshAssets;

      if (!scene3dRef.current) {
        scene3dRef.current = new StudioScene3D(
          previewDims.width,
          previewDims.height,
          config,
          freshAssets
        );
      } else {
        scene3dRef.current.resize(previewDims.width, previewDims.height);
        scene3dRef.current.updateConfig(config, freshAssets);
      }

      setAssetsReady(true);
      paintPreview(Math.min(currentTime, timeline.totalDuration - 0.01));
    })();

    return () => {
      cancelled = true;
    };
    // Re-run only when visual inputs change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    config.themeId,
    config.copy.brand,
    config.copy.coupleNames,
    config.copy.dateText,
    config.copy.venueText,
    config.copy.urlText,
    config.copy.pricingLine,
    config.screenshots.hero,
    config.screenshots.scroll,
    config.screenshots.rsvp,
    previewDims.width,
    previewDims.height,
  ]);

  // Repaint on scrub / preset / time updates when paused
  useEffect(() => {
    if (assetsReady && !isPlaying) {
      paintPreview(currentTime);
    }
  }, [assetsReady, currentTime, isPlaying, paintPreview, timeline]);

  // Cleanup WebGL, AudioContext & Blob URLs on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      if (scene3dRef.current) {
        scene3dRef.current.dispose();
        scene3dRef.current = null;
      }
      if (assetsRef.current) {
        assetsRef.current.dispose();
        assetsRef.current = null;
      }
    };
  }, [stopAudio]);

  // Revoke previous download object URL when replaced or unmounted
  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  // Invalidate cached audio buffer when timeline or audio mode changes
  useEffect(() => {
    audioCacheKeyRef.current = '';
    audioBufferRef.current = null;
    if (isPlaying) {
      stopAudio();
      setIsPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.presetId, config.audioMode]);

  // Play / Pause loop synced to Web Audio
  useEffect(() => {
    if (!isPlaying || !assetsReady) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      stopAudio();
      return;
    }

    let active = true;
    const startOffset = currentTime >= timeline.totalDuration - 0.05 ? 0 : currentTime;

    const beginLoop = (buffer: AudioBuffer | null) => {
      if (!active) return;
      playStartWallRef.current = performance.now();
      playStartMediaRef.current = startOffset;

      if (buffer && !isMuted) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current && AudioCtx) {
          audioCtxRef.current = new AudioCtx();
        }
        const ac = audioCtxRef.current;
        if (ac) {
          if (ac.state === 'suspended') ac.resume().catch(() => {});
          const src = ac.createBufferSource();
          src.buffer = buffer;
          src.connect(ac.destination);
          src.start(0, Math.min(startOffset, Math.max(0, buffer.duration - 0.05)));
          audioSourceRef.current = src;
        }
      }

      const tick = () => {
        if (!active) return;
        const elapsed = (performance.now() - playStartWallRef.current) / 1000;
        const t = playStartMediaRef.current + elapsed;
        if (t >= timeline.totalDuration) {
          setCurrentTime(timeline.totalDuration);
          paintPreview(timeline.totalDuration - 0.01);
          stopAudio();
          setIsPlaying(false);
          return;
        }
        setCurrentTime(t);
        paintPreview(t);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    const cacheKey = `${config.presetId}|${config.audioMode}`;
    if (!isMuted && (audioCacheKeyRef.current !== cacheKey || !audioBufferRef.current)) {
      setIsPreparingAudio(true);
      renderSoundtrack(timeline, config)
        .then((buf) => {
          audioCacheKeyRef.current = cacheKey;
          audioBufferRef.current = buf;
          setIsPreparingAudio(false);
          beginLoop(buf);
        })
        .catch(() => {
          setIsPreparingAudio(false);
          beginLoop(null);
        });
    } else {
      beginLoop(isMuted ? null : audioBufferRef.current);
    }

    return () => {
      active = false;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, assetsReady, isMuted, timeline]);

  const handlePresetChange = (presetId: DurationPresetId) => {
    const meta = DURATION_PRESETS[presetId];
    const mobile = isLikelyMobile();
    setIsPlaying(false);
    setCurrentTime(0);
    setConfig((prev) => ({
      ...prev,
      presetId,
      fps: meta.defaultFps,
      resolution:
        mobile && (presetId === '60s' || presetId === '2m') ? '720p' : meta.defaultResolution,
      audioMode: meta.defaultAudioMode,
    }));
  };

  const handleCopyChange = (field: keyof StudioConfig['copy'], value: string) => {
    setConfig((prev) => ({
      ...prev,
      copy: { ...prev.copy, [field]: value },
    }));
  };

  const handleScreenshotUpload = (slot: keyof StudioConfig['screenshots'], file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      setConfig((prev) => ({
        ...prev,
        screenshots: { ...prev.screenshots, [slot]: dataUrl },
      }));
    };
    reader.readAsDataURL(file);
  };

  const clearScreenshot = (slot: keyof StudioConfig['screenshots']) => {
    setConfig((prev) => ({
      ...prev,
      screenshots: { ...prev.screenshots, [slot]: null },
    }));
  };

  const handleTogglePlay = () => {
    if (isExporting) return;
    if (!isPlaying && currentTime >= timeline.totalDuration - 0.05) {
      setCurrentTime(0);
    }
    setIsPlaying((p) => !p);
  };

  const handleRestart = () => {
    stopAudio();
    setIsPlaying(false);
    setCurrentTime(0);
    paintPreview(0);
  };

  const handleExport = async () => {
    if (isExporting) return;
    stopAudio();
    setIsPlaying(false);
    setExportError(null);
    setExportResult(null);
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }

    cancelExportRef.current.current = false;
    setIsExporting(true);
    setExportProgress({
      phase: 'preparing',
      progress: 0.02,
      frame: 0,
      totalFrames: Math.round(timeline.totalDuration * config.fps),
      etaSeconds: null,
      message: 'Preparing 3D export…',
    });

    try {
      const result = await exportStudioVideo(config, {
        cancelRef: cancelExportRef.current,
        useDiskStream: !isLikelyMobile(),
        onProgress: (p) => setExportProgress(p),
      });
      if (result.blob || result.usedStreamTarget) {
        setExportResult(result);
        if (result.blob) {
          const url = URL.createObjectURL(result.blob);
          setDownloadUrl(url);
          const a = document.createElement('a');
          a.href = url;
          a.download = result.fileName;
          a.click();
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Export failed unexpectedly.';
      setExportError(msg);
      setExportProgress(null);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCancelExport = () => {
    cancelExportRef.current.current = true;
  };

  const handleShare = async () => {
    if (!exportResult?.blob) return;
    const file = new File([exportResult.blob], exportResult.fileName, {
      type: exportResult.mimeType,
    });
    if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: `${config.copy.brand} — 3D Promo Video`,
          text: config.copy.urlText,
        });
      } catch {
        // user dismissed share sheet
      }
    } else if (downloadUrl) {
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = exportResult.fileName;
      a.click();
    }
  };

  const outDims = getOutputDimensions(config.aspectRatio, config.resolution);

  return (
    <div className="min-h-screen w-full bg-[#0E070A] text-[#FAF3E7] font-['DM_Sans',sans-serif]">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-20 border-b border-[#D4A84F]/20 bg-[#14090D]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4A84F]/50 bg-[#3A0B14]">
              <Sparkles className="h-4 w-4 text-[#F3D792]" />
            </div>
            <div>
              <h1 className="font-['Cormorant_Garamond',Georgia,serif] text-xl font-bold leading-tight text-[#FAF3E7]">
                InviteCraft Pro
              </h1>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#D4A84F]">
                3D Motion Design Studio
              </p>
            </div>
          </div>
          <div className="text-right text-[11px] text-[#D9C3A3]">
            <div>
              {outDims.width}×{outDims.height} • {config.fps}fps
            </div>
            <div className="font-semibold text-[#F3D792]">Est. ~{estimatedMB} MB</div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[minmax(0,440px)_1fr]">
        {/* Left Column: Live 3D Preview Stage + Playback Bar */}
        <section className="flex flex-col items-center gap-4">
          <div
            className={`relative w-full overflow-hidden rounded-2xl border border-[#D4A84F]/35 bg-[#1B070C] shadow-2xl shadow-black/60 ${
              config.aspectRatio === '9:16'
                ? 'mx-auto max-w-[380px] aspect-[9/16]'
                : 'aspect-[16/9] w-full'
            }`}
          >
            <canvas
              ref={previewCanvasRef}
              width={previewDims.width}
              height={previewDims.height}
              className="block h-full w-full"
            />
            {!assetsReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#18060A]/80 text-xs tracking-wider text-[#F3D792]">
                Loading 3D studio assets…
              </div>
            )}
          </div>

          {/* Playback & Scrub Controls Outside Stage */}
          <div className="w-full max-w-[440px] space-y-3 rounded-2xl border border-[#D4A84F]/25 bg-[#180B10] p-3.5">
            <div className="flex items-center justify-between text-[11px] text-[#D9C3A3]">
              <span className="font-semibold text-[#F3D792]">
                {SCENE_LABELS[activeScene.id] ?? activeScene.id}
              </span>
              <span className="font-mono">
                {formatTime(currentTime)} / {formatTime(timeline.totalDuration)}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={timeline.totalDuration}
              step={0.05}
              value={Math.min(currentTime, timeline.totalDuration)}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentTime(parseFloat(e.target.value));
              }}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#3A1620] accent-[#D4A84F]"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                disabled={!assetsReady || isExporting || isPreparingAudio}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4A84F] px-3 py-2.5 text-sm font-bold text-[#22090F] transition hover:bg-[#E7C26E] disabled:opacity-50"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {isPreparingAudio
                  ? 'Scoring…'
                  : isPlaying
                  ? 'Pause Preview'
                  : 'Play Preview (with Sound)'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                title="Restart preview"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4A84F]/35 bg-[#2A1017] text-[#F3D792] hover:bg-[#3A1721]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                title={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4A84F]/35 bg-[#2A1017] text-[#F3D792] hover:bg-[#3A1721]"
              >
                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Studio Controls & Export */}
        <section className="space-y-4">
          {/* Format, Duration & Quality */}
          <div className="space-y-4 rounded-2xl border border-[#D4A84F]/25 bg-[#180B10] p-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-[#D4A84F]">
                Duration Preset
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['15s', '45s', '60s', '2m'] as DurationPresetId[]).map((id) => {
                  const active = config.presetId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handlePresetChange(id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-[#D4A84F] bg-[#3A0B14] text-[#F3D792]'
                          : 'border-[#D4A84F]/20 bg-[#220F15] text-[#D9C3A3] hover:border-[#D4A84F]/45'
                      }`}
                    >
                      {DURATION_PRESETS[id].label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-[#C8B094]">
                {DURATION_PRESETS[config.presetId].description}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#D4A84F]">
                  Aspect Ratio
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['9:16', '16:9'] as AspectRatioId[]).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, aspectRatio: ratio }))}
                      className={`rounded-lg border py-1.5 text-xs font-semibold ${
                        config.aspectRatio === ratio
                          ? 'border-[#D4A84F] bg-[#3A0B14] text-[#F3D792]'
                          : 'border-[#D4A84F]/20 bg-[#220F15] text-[#D9C3A3]'
                      }`}
                    >
                      {ratio === '9:16' ? '9:16' : '16:9'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#D4A84F]">
                  Quality
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['1080p', '720p'] as ResolutionPresetId[]).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, resolution: res }))}
                      className={`rounded-lg border py-1.5 text-xs font-semibold ${
                        config.resolution === res
                          ? 'border-[#D4A84F] bg-[#3A0B14] text-[#F3D792]'
                          : 'border-[#D4A84F]/20 bg-[#220F15] text-[#D9C3A3]'
                      }`}
                    >
                      {res === '1080p' ? '1080p' : '720p Fast'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#D4A84F]">
                  Frame Rate
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {([30, 24] as FpsPreset[]).map((fps) => (
                    <button
                      key={fps}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, fps }))}
                      className={`rounded-lg border py-1.5 text-xs font-semibold ${
                        config.fps === fps
                          ? 'border-[#D4A84F] bg-[#3A0B14] text-[#F3D792]'
                          : 'border-[#D4A84F]/20 bg-[#220F15] text-[#D9C3A3]'
                      }`}
                    >
                      {fps} fps
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Lead Theme & Audio Mode */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#D4A84F]">
                  Primary Theme
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {THEME_ORDER_5.map((id: ThemeId) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, themeId: id }))}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                        config.themeId === id
                          ? 'border-[#D4A84F] bg-[#3A0B14] text-[#F3D792]'
                          : 'border-[#D4A84F]/20 bg-[#220F15] text-[#D9C3A3]'
                      }`}
                    >
                      {THEMES[id].shortName}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#D4A84F]">
                  Sound Design
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {(
                    [
                      ['sfx', 'SFX Only (Best for IG Reels Music)'],
                      ['sfx_pad', 'SFX + Warm Instrumental Pad'],
                    ] as Array<[AudioMode, string]>
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, audioMode: mode }))}
                      className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold ${
                        config.audioMode === mode
                          ? 'border-[#D4A84F] bg-[#3A0B14] text-[#F3D792]'
                          : 'border-[#D4A84F]/20 bg-[#220F15] text-[#D9C3A3]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Editable Copy */}
          <div className="space-y-3 rounded-2xl border border-[#D4A84F]/25 bg-[#180B10] p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4A84F]">
              Editable On-Screen Copy
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[11px] text-[#C8B094]">
                Brand Name
                <input
                  value={config.copy.brand}
                  onChange={(e) => handleCopyChange('brand', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4A84F]/25 bg-[#12070B] px-3 py-2 text-xs text-[#FAF3E7] outline-none focus:border-[#D4A84F]"
                />
              </label>
              <label className="block text-[11px] text-[#C8B094]">
                Couple Names
                <input
                  value={config.copy.coupleNames}
                  onChange={(e) => handleCopyChange('coupleNames', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4A84F]/25 bg-[#12070B] px-3 py-2 text-xs text-[#FAF3E7] outline-none focus:border-[#D4A84F]"
                />
              </label>
              <label className="block text-[11px] text-[#C8B094]">
                Wedding Date
                <input
                  value={config.copy.dateText}
                  onChange={(e) => handleCopyChange('dateText', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4A84F]/25 bg-[#12070B] px-3 py-2 text-xs text-[#FAF3E7] outline-none focus:border-[#D4A84F]"
                />
              </label>
              <label className="block text-[11px] text-[#C8B094]">
                Venue Name
                <input
                  value={config.copy.venueText}
                  onChange={(e) => handleCopyChange('venueText', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4A84F]/25 bg-[#12070B] px-3 py-2 text-xs text-[#FAF3E7] outline-none focus:border-[#D4A84F]"
                />
              </label>
              <label className="block text-[11px] text-[#C8B094] sm:col-span-2">
                Website URL (also encoded in QR card)
                <input
                  value={config.copy.urlText}
                  onChange={(e) => handleCopyChange('urlText', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4A84F]/25 bg-[#12070B] px-3 py-2 text-xs text-[#FAF3E7] outline-none focus:border-[#D4A84F]"
                />
              </label>
              <label className="block text-[11px] text-[#C8B094] sm:col-span-2">
                Pricing Line
                <input
                  value={config.copy.pricingLine}
                  onChange={(e) => handleCopyChange('pricingLine', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D4A84F]/25 bg-[#12070B] px-3 py-2 text-xs text-[#FAF3E7] outline-none focus:border-[#D4A84F]"
                />
              </label>
            </div>
          </div>

          {/* 3 Optional Screenshot Slots */}
          <div className="space-y-3 rounded-2xl border border-[#D4A84F]/25 bg-[#180B10] p-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D4A84F]">
              Optional Screenshot Uploads (3D Phone & Card)
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {(
                [
                  ['hero', 'Hero / Cover'],
                  ['scroll', 'Scroll / Countdown'],
                  ['rsvp', 'Dress Code / RSVP'],
                ] as Array<[keyof StudioConfig['screenshots'], string]>
              ).map(([slot, label]) => {
                const hasImg = Boolean(config.screenshots[slot]);
                return (
                  <div
                    key={slot}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-dashed border-[#D4A84F]/35 bg-[#12070B] p-2.5"
                  >
                    <div className="text-[11px] font-medium text-[#E6D4B8]">{label}</div>
                    <div className="flex items-center gap-1.5">
                      <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#2A1017] px-2 py-1.5 text-[11px] font-semibold text-[#F3D792] hover:bg-[#3A1721]">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {hasImg ? 'Replace' : 'Upload'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleScreenshotUpload(slot, e.target.files?.[0] ?? null)
                          }
                        />
                      </label>
                      {hasImg && (
                        <button
                          type="button"
                          onClick={() => clearScreenshot(slot)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#D4A84F]/25 text-[#D9C3A3] hover:text-rose-300"
                          title="Clear screenshot"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Export MP4 Panel */}
          <div className="space-y-3 rounded-2xl border border-[#D4A84F]/35 bg-gradient-to-br from-[#2B0C14] to-[#16080C] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-[#FAF3E7]">
                  <Film className="h-4 w-4 text-[#F3D792]" />
                  Export Downloadable MP4
                </h2>
                <p className="text-[11px] text-[#D9C3A3]">
                  Deterministic {config.fps}fps render • ~{estimatedMB} MB • No screen recording needed
                </p>
              </div>
              {isExporting ? (
                <button
                  type="button"
                  onClick={handleCancelExport}
                  className="flex items-center gap-1.5 rounded-xl border border-rose-400/50 bg-rose-950/70 px-4 py-2 text-xs font-bold text-rose-100 hover:bg-rose-900"
                >
                  <Square className="h-3.5 w-3.5" />
                  Cancel Export
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex items-center gap-2 rounded-xl bg-[#D4A84F] px-5 py-2.5 text-sm font-bold text-[#22090F] shadow-lg shadow-[#D4A84F]/20 transition hover:bg-[#E7C26E]"
                >
                  <Download className="h-4 w-4" />
                  Export MP4
                </button>
              )}
            </div>

            {exportProgress && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-[#F3D792]">
                  <span>{exportProgress.message}</span>
                  <span>
                    {Math.round(exportProgress.progress * 100)}%
                    {exportProgress.etaSeconds !== null && exportProgress.phase === 'encoding'
                      ? ` • ~${exportProgress.etaSeconds}s left`
                      : ''}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#12060A]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B88428] via-[#F3D792] to-[#D4A84F] transition-all duration-150"
                    style={{ width: `${Math.round(exportProgress.progress * 100)}%` }}
                  />
                </div>
                {exportProgress.notice && (
                  <p className="text-[11px] text-amber-300">{exportProgress.notice}</p>
                )}
              </div>
            )}

            {exportError && (
              <p className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                {exportError}
              </p>
            )}

            {exportResult && !isExporting && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {downloadUrl && (
                  <a
                    href={downloadUrl}
                    download={exportResult.fileName}
                    className="flex items-center gap-1.5 rounded-xl border border-[#D4A84F]/50 bg-[#3A0B14] px-3.5 py-2 text-xs font-semibold text-[#F3D792] hover:bg-[#4F101C]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Again
                  </a>
                )}
                {exportResult.blob && (
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex items-center gap-1.5 rounded-xl border border-[#D4A84F]/50 bg-[#220F15] px-3.5 py-2 text-xs font-semibold text-[#FAF3E7] hover:bg-[#3A1721]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share / Save
                  </button>
                )}
                <span className="text-[11px] text-[#D9C3A3]">
                  {exportResult.usedStreamTarget
                    ? `Saved directly to disk (${exportResult.fileName})`
                    : `${exportResult.fileName} (${Math.max(
                        1,
                        Math.round(exportResult.sizeBytes / (1024 * 1024))
                      )} MB)`}
                </span>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
