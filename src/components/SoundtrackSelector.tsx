import React, { useEffect, useMemo, useState } from 'react';
import { Check, Music2, Pause, Play } from 'lucide-react';
import {
  SOUNDTRACKS,
  SoundtrackCategory,
  VideoMusicTrackMeta,
} from '../data/videoInvites';
import { VideoMusicTrackId } from '../types';
import { sharedSoundtrackPreview } from '../utils/soundtrackPreviewPlayer';

type FilterOption = 'All' | SoundtrackCategory;

interface SoundtrackSelectorProps {
  selectedTrackId: VideoMusicTrackId;
  onSelectTrack: (track: VideoMusicTrackMeta) => void;
  variant?: 'dark' | 'light';
  compact?: boolean;
  maxListHeightClass?: string;
}

export const SoundtrackSelector: React.FC<SoundtrackSelectorProps> = ({
  selectedTrackId,
  onSelectTrack,
  variant = 'dark',
  compact = false,
  maxListHeightClass,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [playingTrackId, setPlayingTrackId] = useState<VideoMusicTrackId | null>(() =>
    sharedSoundtrackPreview.getPlayingTrackId()
  );

  useEffect(() => {
    const unsub = sharedSoundtrackPreview.subscribe((playingId) => {
      setPlayingTrackId(playingId);
    });
    return () => {
      unsub();
      sharedSoundtrackPreview.stop();
    };
  }, []);

  const filteredTracks = useMemo(() => {
    if (activeFilter === 'All') return SOUNDTRACKS;
    return SOUNDTRACKS.filter((tr) => tr.category === activeFilter);
  }, [activeFilter]);

  const filterOptions: { id: FilterOption; label: string }[] = [
    { id: 'All', label: `All (${SOUNDTRACKS.length})` },
    { id: 'South & Temple', label: 'South & Temple' },
    { id: 'North & Festive', label: 'North & Festive' },
  ];

  const isDark = variant === 'dark';

  const handleSelectRow = (track: VideoMusicTrackMeta) => {
    if (playingTrackId && playingTrackId !== track.id) {
      sharedSoundtrackPreview.stop();
    }
    onSelectTrack(track);
  };

  const handleTogglePlay = (e: React.MouseEvent, track: VideoMusicTrackMeta) => {
    e.stopPropagation();
    void sharedSoundtrackPreview.toggle(track);
  };

  return (
    <div className="space-y-2">
      {/* Compact Category Filter Pills */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto thin-scrollbar pb-0.5"
        role="tablist"
        aria-label="Filter wedding soundtracks"
      >
        {filterOptions.map((pill) => {
          const isActive = activeFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(pill.id)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                isDark
                  ? isActive
                    ? 'bg-[#F3D06B] border-[#F3D06B] text-[#22060A]'
                    : 'bg-black/35 border-[#D4AF37]/30 text-[#DEC9AA] hover:border-[#F3D06B]/60 hover:text-[#FFF8EB]'
                  : isActive
                    ? 'bg-[#4A0E17] border-[#4A0E17] text-[#FAF7F2]'
                    : 'bg-white border-[#E2D8CA] text-[#66584E] hover:border-[#B38632] hover:text-[#2C1810]'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Soundtrack Track List with Circular 1-Tap Play/Pause Sample Buttons */}
      <div
        className={`space-y-1.5 ${
          maxListHeightClass ? `${maxListHeightClass} overflow-y-auto thin-scrollbar pr-0.5` : ''
        }`}
      >
        {filteredTracks.map((track) => {
          const selected = selectedTrackId === track.id;
          const isPlaying = playingTrackId === track.id;

          return (
            <div
              key={track.id}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectRow(track)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectRow(track);
                }
              }}
              aria-pressed={selected}
              className={`rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                compact ? 'px-2.5 py-1.5' : 'px-3 py-2.5'
              } ${
                isDark
                  ? selected
                    ? 'bg-gradient-to-r from-[#D4AF37]/24 to-[#8C6218]/15 border-[#F8DF95]'
                    : 'bg-black/30 border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                  : selected
                    ? 'bg-[#FAF4EA] border-[#4A0E17] shadow-xs'
                    : 'bg-white/80 border-[#E5DBD0] hover:border-[#B38632]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {/* Circular 1-Tap Play / Pause Sample Preview Button */}
                <button
                  type="button"
                  onClick={(e) => handleTogglePlay(e, track)}
                  aria-label={isPlaying ? `Pause ${track.name}` : `Play sample of ${track.name}`}
                  title={isPlaying ? 'Pause sample' : 'Listen to sample'}
                  className={`${
                    compact ? 'w-7 h-7' : 'w-8 h-8'
                  } rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer border ${
                    isDark
                      ? isPlaying
                        ? 'bg-[#F3D06B] border-[#FFF1BE] text-[#22060A] shadow-[0_0_12px_rgba(243,208,107,0.45)]'
                        : 'bg-white/10 border-[#D4AF37]/45 text-[#F8DF95] hover:bg-white/20'
                      : isPlaying
                        ? 'bg-[#4A0E17] border-[#4A0E17] text-[#F8DF95] shadow-sm'
                        : 'bg-[#FAF4EA] border-[#D8C7AE] text-[#4A0E17] hover:border-[#4A0E17]'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  )}
                </button>

                <div className="min-w-0">
                  <p
                    className={`font-semibold truncate leading-snug ${
                      compact ? 'text-[11px]' : 'text-xs sm:text-sm'
                    } ${isDark ? 'text-[#FFF8EB]' : 'text-[#2C1810]'}`}
                  >
                    {track.name}
                  </p>
                  <p
                    className={`truncate leading-tight ${
                      compact ? 'text-[9.5px]' : 'text-[11px]'
                    } ${isDark ? 'text-[#CFB99F]' : 'text-[#75675C]'}`}
                  >
                    {track.category} · {track.instrument}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isPlaying && (
                  <span
                    className={`hidden sm:inline-flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-wider ${
                      isDark ? 'text-[#F8DF95]' : 'text-[#4A0E17]'
                    }`}
                  >
                    <Music2 className="w-2.5 h-2.5 animate-pulse" />
                    Playing
                  </span>
                )}
                <span
                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                    isDark
                      ? selected
                        ? 'bg-[#F3D06B] border-[#F3D06B] text-[#22060A]'
                        : 'border-[#D4AF37]/45'
                      : selected
                        ? 'bg-[#4A0E17] border-[#4A0E17] text-[#FAF7F2]'
                        : 'border-[#CFC4B6]'
                  }`}
                >
                  {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
