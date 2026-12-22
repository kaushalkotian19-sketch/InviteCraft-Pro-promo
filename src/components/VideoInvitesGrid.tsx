import React, { useState } from 'react';
import { Maximize2, Music2, Sparkles } from 'lucide-react';
import {
  UpiCheckoutDraft,
  VideoInviteTemplate,
  VideoMusicTrackId,
  VideoPersonalizationData,
} from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { preloadVideoScenes } from '../data/videoInvites';
import { HinduVideoPlayer } from './HinduVideoPlayer';
import { VideoFullscreenOverlay } from './CleanExportOverlay';
import { VideoPersonalizeWizard } from './VideoPersonalizeWizard';

interface VideoPhoneAnimationStageProps {
  video: VideoInviteTemplate;
  coupleNames?: string;
  dateLabel?: string;
  venueLabel?: string;
  musicTrack?: VideoMusicTrackId;
  compact?: boolean;
}

/**
 * Preview wrapper used by the ₹1,199 Complete Hindu Wedding Combo modal.
 */
export const VideoPhoneAnimationStage: React.FC<VideoPhoneAnimationStageProps> = ({
  video,
  coupleNames,
  dateLabel,
  venueLabel,
  musicTrack,
  compact = false,
}) => {
  const parts = (coupleNames || video.defaultCouple).split(/&|and|\+/i).map((s) => s.trim());
  const customData: Partial<VideoPersonalizationData> = {
    brideName: parts[0] || video.defaultBride,
    groomName: parts[1] || video.defaultGroom,
    dateStr: dateLabel || video.defaultDate,
    venue: venueLabel || video.defaultVenue,
    ...(musicTrack ? { musicTrack } : {}),
  };

  return (
    <div className="relative mx-auto w-full max-w-[230px]">
      <div className="rounded-[24px] sm:rounded-[28px] p-[5px] sm:p-[6px] bg-gradient-to-b from-[#2E2622] via-[#171210] to-[#261E1A] shadow-[0_20px_42px_-16px_rgba(44,24,16,0.45)] ring-1 ring-[#D4AF37]/30">
        <HinduVideoPlayer
          video={video}
          customData={customData}
          compact={compact}
          showControls={true}
        />
      </div>
    </div>
  );
};

interface VideoInvitesGridProps {
  videos: VideoInviteTemplate[];
  onProceedToPayment?: (draft: UpiCheckoutDraft) => void;
}

export const VideoInvitesGrid: React.FC<VideoInvitesGridProps> = ({
  videos,
  onProceedToPayment,
}) => {
  const { t } = useLanguage();
  // Play only ONE preview at a time; start paused so only Scene 1 cover images fetch on load
  const [activeVideoPreviewId, setActiveVideoPreviewId] = useState<string | null>(null);
  const [wizardVideo, setWizardVideo] = useState<VideoInviteTemplate | null>(null);
  const [fullscreenState, setFullscreenState] = useState<{
    video: VideoInviteTemplate;
    customData?: Partial<VideoPersonalizationData>;
    mode: 'fullscreen' | 'clean-export';
  } | null>(null);

  if (videos.length === 0) return null;

  const handleTogglePreview = (video: VideoInviteTemplate) => {
    setActiveVideoPreviewId((prev) => {
      if (prev === video.id) return null;
      preloadVideoScenes(video);
      return video.id;
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E5E53]">
        <p className="inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#9A7228] shrink-0" />
          <span>{t.storefront.videoSectionNote}</span>
        </p>
        <span className="font-medium text-[#4A0E17]">{t.storefront.whatsappReadyTag}</span>
      </div>

      {/* 2-Column Grid (2 Cards Per Row on Mobile & Desktop) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 max-w-4xl mx-auto">
        {videos.map((video) => {
          const isActivePreview = activeVideoPreviewId === video.id;

          return (
            <article
              key={video.id}
              className={`group rounded-2xl border bg-gradient-to-br from-[#FFFDF9] via-[#FAF4E8] to-[#F3E7D4] p-2.5 sm:p-4 flex flex-col justify-between transition-all ${
                isActivePreview
                  ? 'border-[#B38632] shadow-[0_16px_36px_-14px_rgba(74,14,23,0.28)]'
                  : 'border-[#D4B475]/70 shadow-[0_12px_28px_-16px_rgba(74,14,23,0.18)] hover:border-[#B38632]'
              }`}
            >
              <div className="space-y-2.5 sm:space-y-3">
                {/* Compact 9:16 Vertical Preview Frame at the Top */}
                <div className="relative mx-auto w-full max-w-[168px] sm:max-w-[220px]">
                  <div className="rounded-[20px] sm:rounded-[26px] p-[3.5px] sm:p-[5px] bg-gradient-to-b from-[#2E2622] via-[#171210] to-[#261E1A] shadow-[0_14px_30px_-12px_rgba(44,24,16,0.42)] ring-1 ring-[#D4AF37]/40">
                    <HinduVideoPlayer
                      video={video}
                      compact={true}
                      showControls={true}
                      lazyScenes={true}
                      externalPlaying={isActivePreview}
                      onToggleExternalPlay={() => handleTogglePreview(video)}
                    />
                  </div>
                </div>

                {/* Short Category Badge & Template Title */}
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-1">
                    <span className="inline-block max-w-full px-2 py-0.5 rounded-full text-[8.5px] sm:text-[10px] font-semibold tracking-[0.06em] uppercase leading-tight whitespace-normal bg-[#2C1810] text-[#F2D68F] border border-[#D8B467]/45">
                      {video.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveVideoPreviewId(null);
                        preloadVideoScenes(video);
                        setFullscreenState({ video, mode: 'fullscreen' });
                      }}
                      title="Expand fullscreen preview"
                      aria-label={`Fullscreen preview for ${video.title}`}
                      className="hidden sm:inline-flex w-6 h-6 rounded-full border border-[#D8CBB9] bg-white/80 hover:border-[#4A0E17] text-[#4A0E17] items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Maximize2 className="w-3 h-3" />
                    </button>
                  </div>

                  <h3 className="font-serif text-[15px] sm:text-xl font-medium text-[#2C1810] leading-tight line-clamp-2">
                    {video.title}
                  </h3>
                </div>

                {/* Compact Soundtrack & Duration Line */}
                <div className="space-y-0.5 text-[10px] sm:text-xs text-[#6B5A4E]">
                  <p className="inline-flex items-center gap-1 text-[#4A0E17] font-medium w-full min-w-0">
                    <Music2 className="w-3 h-3 text-[#9A7228] shrink-0" />
                    <span className="truncate">{video.audioTag}</span>
                  </p>
                  <p className="font-mono tabular-nums text-[9.5px] sm:text-[11px] text-[#7A695C]">
                    {video.duration} • {video.scenes.length} Scenes
                  </p>
                </div>
              </div>

              {/* Price + Full-Width "Personalise" CTA Button */}
              <div className="pt-2.5 mt-2.5 border-t border-[#E4D6C1] space-y-2">
                <div className="flex items-baseline justify-between gap-1.5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono tabular-nums text-base sm:text-xl font-bold text-[#2C1810]">
                      ₹{video.price}
                    </span>
                    <span className="font-mono tabular-nums text-[10px] sm:text-xs text-[#9C8D80] line-through">
                      ₹{video.anchorPrice}
                    </span>
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-mono text-[#7C6B5E] hidden sm:inline">
                    WhatsApp MP4
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveVideoPreviewId(null);
                    preloadVideoScenes(video);
                    setWizardVideo(video);
                  }}
                  className="w-full min-h-[38px] sm:min-h-[42px] px-3 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] text-[#FAF7F2] text-[11.5px] sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                >
                  Personalise
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* 6-Step Video Personalization Wizard with Draggable Floating PiP Live Preview */}
      {wizardVideo && (
        <VideoPersonalizeWizard
          key={wizardVideo.id}
          video={wizardVideo}
          onClose={() => setWizardVideo(null)}
          onOpenFullscreen={(customData, mode) =>
            setFullscreenState({ video: wizardVideo, customData, mode })
          }
          onProceedToPayment={(draft) => {
            setWizardVideo(null);
            onProceedToPayment?.(draft);
          }}
        />
      )}

      {/* Fullscreen Preview & Clean Fullscreen Export Mode Overlay */}
      {fullscreenState && (
        <VideoFullscreenOverlay
          video={fullscreenState.video}
          customData={fullscreenState.customData}
          mode={fullscreenState.mode}
          onClose={() => setFullscreenState(null)}
          onSwitchMode={(nextMode) =>
            setFullscreenState((prev) => (prev ? { ...prev, mode: nextMode } : null))
          }
          onPersonalise={
            wizardVideo
              ? undefined
              : () => {
                  const target = fullscreenState.video;
                  setFullscreenState(null);
                  setWizardVideo(target);
                }
          }
        />
      )}
    </div>
  );
};
