import React, { useEffect, useState } from 'react';
import { Clapperboard, RotateCcw, Sparkles, X } from 'lucide-react';
import { VideoInviteTemplate, VideoPersonalizationData } from '../types';
import { HinduVideoPlayer } from './HinduVideoPlayer';
import { mp3AudioCoordinator } from '../utils/mp3AudioCoordinator';

export interface VideoFullscreenOverlayProps {
  video: VideoInviteTemplate;
  customData?: Partial<VideoPersonalizationData>;
  mode: 'fullscreen' | 'clean-export';
  onClose: () => void;
  onSwitchMode: (mode: 'fullscreen' | 'clean-export') => void;
  onPersonalise?: () => void;
}

/**
 * Fullscreen & Clean Fullscreen Export Mode Overlay
 * - 'fullscreen': Large 9:16 photo video stage with playback/audio controls + Clean Fullscreen trigger + Personalise CTA
 * - 'clean-export': Zero UI buttons, zero headers, zero borders — plays 1 full clean 4-scene loop
 *   with the selected real HTML5 <audio> MP3 playing so clean 9:16 screen recordings can be captured (ESC or tap exits).
 */
export const VideoFullscreenOverlay: React.FC<VideoFullscreenOverlayProps> = ({
  video,
  customData,
  mode,
  onClose,
  onSwitchMode,
  onPersonalise,
}) => {
  const [loopDone, setLoopDone] = useState(false);
  const [playbackKey, setPlaybackKey] = useState(0);

  // Escape key exits overlay
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        mp3AudioCoordinator.stopAll();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (mode === 'clean-export') {
      setLoopDone(false);
    }
  }, [mode, playbackKey]);

  const handleCleanLoopFinished = () => {
    setLoopDone(true);
  };

  const handleReplayClean = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoopDone(false);
    setPlaybackKey((k) => k + 1);
  };

  // =========================================================================
  // CLEAN FULLSCREEN EXPORT MODE (ZERO UI CHROME FOR 1 CLEAN RECORDING LOOP)
  // =========================================================================
  if (mode === 'clean-export') {
    return (
      <div
        className="fixed inset-0 z-[90] bg-black flex items-center justify-center overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Clean Fullscreen 9:16 Recording Preview"
        onClick={() => {
          if (!loopDone) {
            mp3AudioCoordinator.stopAll();
            onClose();
          }
        }}
      >
        {/* Edge-to-Edge 9:16 Stage — Zero Borders, Zero Headers, Zero Buttons */}
        <div
          className="h-[100dvh] max-w-[100vw] aspect-[9/16] flex items-center justify-center"
          style={{ width: 'min(100vw, calc(100dvh * 9 / 16))' }}
        >
          <HinduVideoPlayer
            video={video}
            customData={customData}
            cleanExportMode={true}
            autoPlayAudio={true}
            showControls={false}
            playbackKey={playbackKey}
            onCleanLoopComplete={handleCleanLoopFinished}
          />
        </div>

        {/* Post-Loop Action Pill (appears ONLY after the 1 full clean recording loop finishes) */}
        {loopDone && (
          <div
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#19080B]/92 border border-[#D4AF37]/65 text-[#FAF5EB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs text-[#F3D06B] font-medium whitespace-nowrap">
              Clean loop complete
            </span>
            <button
              type="button"
              onClick={handleReplayClean}
              className="min-h-[36px] px-3.5 rounded-full bg-[#D4AF37] text-[#22060A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Replay Loop
            </button>
            <button
              type="button"
              onClick={() => {
                mp3AudioCoordinator.stopAll();
                onClose();
              }}
              className="min-h-[36px] px-3.5 rounded-full border border-[#D4AF37]/40 text-xs font-medium text-[#FAF5EB] hover:bg-white/10 cursor-pointer whitespace-nowrap"
            >
              Exit
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // STANDARD FULLSCREEN PREVIEW STAGE
  // =========================================================================
  return (
    <div
      className="fixed inset-0 z-[80] bg-black/88 backdrop-blur-md flex flex-col items-center justify-between p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${video.title} fullscreen video preview`}
    >
      {/* Top Bar */}
      <div className="w-full max-w-lg flex items-center justify-between gap-2 text-[#FAF5EB]">
        <div className="min-w-0">
          <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#F3D06B] font-semibold truncate">
            9:16 HD Video Preview · {video.duration}
          </p>
          <h2 className="font-serif text-lg sm:text-xl font-medium truncate">{video.title}</h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              mp3AudioCoordinator.stopAll();
              onSwitchMode('clean-export');
            }}
            title="Clean Fullscreen (Hides all UI for 1 clean 9:16 recording loop)"
            className="min-h-[38px] px-3 rounded-full border border-[#D4AF37]/50 bg-[#250A0E] hover:bg-[#3A1017] text-[#F8DF95] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Clapperboard className="w-3.5 h-3.5" />
            <span>Clean Fullscreen</span>
          </button>

          <button
            type="button"
            onClick={() => {
              mp3AudioCoordinator.stopAll();
              onClose();
            }}
            aria-label="Close fullscreen preview"
            className="w-9 h-9 rounded-full border border-[#D4AF37]/40 bg-white/10 hover:bg-white/20 text-[#FAF5EB] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Centered Large 9:16 Stage */}
      <div className="flex-1 w-full flex items-center justify-center py-3 min-h-0">
        <div
          className="rounded-[34px] p-[8px] bg-gradient-to-b from-[#332924] via-[#171210] to-[#261E1A] ring-1 ring-[#D4AF37]/40 shadow-[0_30px_80px_-14px_rgba(0,0,0,0.9)]"
          style={{ width: 'min(360px, 84vw, calc((100dvh - 170px) * 9 / 16))' }}
        >
          <HinduVideoPlayer
            video={video}
            customData={customData}
            showControls={true}
            onOpenCleanExport={() => {
              mp3AudioCoordinator.stopAll();
              onSwitchMode('clean-export');
            }}
          />
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="w-full max-w-lg flex items-center justify-between gap-3 pt-1">
        <div className="text-[#E8D7BE] text-xs">
          <span className="font-mono tabular-nums text-base font-bold text-[#F9DF92]">
            ₹{video.price}
          </span>
          <span className="font-mono tabular-nums text-[11px] text-[#B39E84] line-through ml-1.5">
            ₹{video.anchorPrice}
          </span>
          <span className="hidden sm:inline ml-2 text-[#D6C2A7]">
            · WhatsApp Ready MP4 • Instant Download in My Invite
          </span>
        </div>

        {onPersonalise && (
          <button
            type="button"
            onClick={() => {
              mp3AudioCoordinator.stopAll();
              onPersonalise();
            }}
            className="min-h-[42px] px-5 rounded-full bg-gradient-to-r from-[#F3D06B] via-[#E5BE52] to-[#D4AF37] text-[#22060A] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-lg"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Personalise Video
          </button>
        )}
      </div>
    </div>
  );
};
