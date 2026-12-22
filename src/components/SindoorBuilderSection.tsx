import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  ChevronDown,
  ExternalLink,
  ImagePlus,
  Trash2,
} from 'lucide-react';
import {
  InvitationData,
  SindoorDressCode,
  SindoorEventKey,
  SindoorStoryPhoto,
} from '../types';
import { SINDOOR_WARDROBE_DEFAULTS } from '../data/sindoorDefaults';
import { buildGoogleCalendarUrl, compressCouplePhotoToBase64 } from '../utils/inviteTools';

interface SindoorBuilderSectionProps {
  invite: InvitationData;
  onChange: React.Dispatch<React.SetStateAction<InvitationData>>;
}

const DRESS_CODE_EVENTS: SindoorEventKey[] = ['mehendi', 'haldi', 'sangeet', 'wedding'];

const MAX_STORY_PHOTOS = 6;
const MAX_STORY_PHOTO_BYTES = 350 * 1024;

function formatRevealPreview(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Set date above';
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${day} ${month} ${d.getFullYear()}`;
}

function getEffectiveDressCode(invite: InvitationData, key: SindoorEventKey): SindoorDressCode {
  const stored = invite.dressCodes?.[key];
  const base = SINDOOR_WARDROBE_DEFAULTS[key];
  const matchedCeremony = (invite.ceremonies || []).find((c) => c.eventKey === key);

  const rawPalette = stored?.palette ?? matchedCeremony?.dressPalette ?? base.palette;
  const palette = [0, 1, 2, 3].map((i) => rawPalette[i] || base.palette[i] || '#9E1B32');

  return {
    eventKey: key,
    title: stored?.title ?? matchedCeremony?.title ?? base.title,
    menAttire: stored?.menAttire ?? matchedCeremony?.menAttire ?? base.menAttire,
    womenAttire: stored?.womenAttire ?? matchedCeremony?.womenAttire ?? base.womenAttire,
    palette,
    note: stored?.note ?? matchedCeremony?.dressCodeNote ?? base.note,
  };
}

export const SindoorBuilderSection: React.FC<SindoorBuilderSectionProps> = ({
  invite,
  onChange,
}) => {
  const [expandedKey, setExpandedKey] = useState<SindoorEventKey | null>('mehendi');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const storyPhotos: SindoorStoryPhoto[] = invite.storyPhotos ?? [];
  const googleCalendarUrl = buildGoogleCalendarUrl(invite);

  const handleStoryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadError(null);

    const remaining = MAX_STORY_PHOTOS - storyPhotos.length;
    if (remaining <= 0) {
      setUploadError(`You can add up to ${MAX_STORY_PHOTOS} Polaroid photos.`);
      return;
    }

    setUploading(true);
    try {
      const selected = Array.from(files).slice(0, remaining);
      const nextItems: SindoorStoryPhoto[] = [];
      for (const file of selected) {
        const { dataUrl } = await compressCouplePhotoToBase64(
          file,
          900,
          0.8,
          MAX_STORY_PHOTO_BYTES
        );
        nextItems.push({
          id: `sp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          src: dataUrl,
          caption: '',
        });
      }
      onChange((prev) => ({
        ...prev,
        storyPhotos: [...(prev.storyPhotos ?? []), ...nextItems].slice(0, MAX_STORY_PHOTOS),
      }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Photo compression failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleUpdateCaption = (idx: number, caption: string) => {
    onChange((prev) => {
      const list = [...(prev.storyPhotos ?? [])];
      if (!list[idx]) return prev;
      list[idx] = { ...list[idx], caption };
      return { ...prev, storyPhotos: list };
    });
  };

  const handleMovePhoto = (idx: number, dir: -1 | 1) => {
    onChange((prev) => {
      const list = [...(prev.storyPhotos ?? [])];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return prev;
      const [moved] = list.splice(idx, 1);
      list.splice(target, 0, moved);
      return { ...prev, storyPhotos: list };
    });
  };

  const handleRemoveStoryPhoto = (idx: number) => {
    onChange((prev) => ({
      ...prev,
      storyPhotos: (prev.storyPhotos ?? []).filter((_, i) => i !== idx),
    }));
  };

  const updateDressCode = (
    key: SindoorEventKey,
    patch: Partial<SindoorDressCode>
  ) => {
    onChange((prev) => {
      const current = getEffectiveDressCode(prev, key);
      const nextEntry: SindoorDressCode = {
        ...current,
        ...patch,
        eventKey: key,
      };
      const nextCeremonies = (prev.ceremonies || []).map((ev) =>
        ev.eventKey === key
          ? {
              ...ev,
              menAttire: nextEntry.menAttire,
              womenAttire: nextEntry.womenAttire,
              dressPalette: nextEntry.palette,
              dressCodeNote: nextEntry.note,
            }
          : ev
      );
      return {
        ...prev,
        dressCodes: {
          ...(prev.dressCodes ?? {}),
          [key]: nextEntry,
        },
        ceremonies: nextCeremonies,
      };
    });
  };

  const handlePaletteColor = (key: SindoorEventKey, swatchIdx: number, hex: string) => {
    const current = getEffectiveDressCode(invite, key);
    const nextPalette = [...current.palette];
    nextPalette[swatchIdx] = hex.toUpperCase();
    updateDressCode(key, { palette: nextPalette });
  };

  return (
    <div className="sm:col-span-2 rounded-2xl border border-[#DFC7B0] bg-[#FAF2EA] p-4 sm:p-5 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E7D4C0]">
        <div>
          <h3 className="text-sm font-semibold text-[#851226]">
            Sindoor &amp; Marigold Details
          </h3>
          <p className="text-[11px] text-[#6E5E52]">
            Polaroid story stack, wardrobe dress codes, Save-the-Date tagline &amp; calendar link
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-[#9E1B32]/10 border border-[#9E1B32]/25 text-[10.5px] font-semibold text-[#851226]">
          {storyPhotos.length}/{MAX_STORY_PHOTOS} photos
        </span>
      </div>

      {/* 3. Peeling Save-the-Date & Calendar Details */}
      <div className="rounded-xl bg-white/85 border border-[#E6D6C5] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#2D2522] flex items-center gap-1.5">
            <CalendarPlus className="w-3.5 h-3.5 text-[#9E1B32]" />
            Peeling Save-the-Date &amp; Calendar
          </p>
          <span className="px-2.5 py-0.5 rounded-full bg-[#8B1225] text-[#FAF7F2] font-mono text-[10.5px] font-semibold tracking-wider">
            {formatRevealPreview(invite.mainDateTime)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-[#5C4E44] mb-1">
              Short Italic Tagline (Optional)
            </label>
            <input
              type="text"
              value={invite.saveTheDateTagline ?? ''}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  saveTheDateTagline: e.target.value,
                }))
              }
              placeholder="A bond blessed for seven lifetimes"
              className="w-full min-h-[38px] rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] focus:border-[#9E1B32] px-3 text-xs italic text-[#2C1810] outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#5C4E44] mb-1">
              RSVP Deadline (Optional)
            </label>
            <input
              type="date"
              value={invite.rsvpDeadline || ''}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  rsvpDeadline: e.target.value || undefined,
                }))
              }
              className="w-full min-h-[38px] rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] focus:border-[#9E1B32] px-3 text-xs font-mono text-[#2C1810] outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E5E52]">
          <span>Reveal date auto-syncs from your Main Ceremony Date &amp; Time above.</span>
          <a
            href={googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#9E1B32] hover:underline"
          >
            Test Google Calendar
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* 1. Couple Story Photos (Polaroid Stack) */}
      <div className="rounded-xl bg-white/85 border border-[#E6D6C5] p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#2D2522]">
              Couple Story Photos (Polaroid Stack)
            </p>
            <p className="text-[11px] text-[#6E5E52]">
              Up to {MAX_STORY_PHOTOS} photos (~350KB cap each) · Empty deck falls back to 3 sample Polaroids
            </p>
          </div>
          <label
            className={`min-h-[36px] px-3 rounded-full border border-[#9E1B32]/40 bg-[#FAF2EA] hover:bg-[#9E1B32] hover:text-white text-[11.5px] font-semibold text-[#851226] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              uploading || storyPhotos.length >= MAX_STORY_PHOTOS
                ? 'opacity-50 pointer-events-none'
                : ''
            }`}
          >
            <ImagePlus className="w-3.5 h-3.5" />
            {uploading ? 'Compressing...' : `Add Photos (${storyPhotos.length}/${MAX_STORY_PHOTOS})`}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading || storyPhotos.length >= MAX_STORY_PHOTOS}
              onChange={handleStoryUpload}
              className="hidden"
            />
          </label>
        </div>

        {uploadError && (
          <p className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5">
            {uploadError}
          </p>
        )}

        {storyPhotos.length === 0 ? (
          <p className="text-[11px] text-[#7D6C5F] bg-[#FAF7F2] border border-dashed border-[#D8C7B4] rounded-xl px-3 py-3 text-center">
            No custom Polaroids uploaded yet — preview gracefully shows 3 sample story cards.
          </p>
        ) : (
          <div className="space-y-2">
            {storyPhotos.map((photo, idx) => (
              <div
                key={photo.id}
                className="flex items-center gap-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5D8C9] p-2"
              >
                <img
                  src={photo.src}
                  alt={photo.caption || `Story photo ${idx + 1}`}
                  className="w-12 h-12 rounded-lg object-cover border border-[#E0D2C2] shrink-0"
                />
                <input
                  type="text"
                  value={photo.caption || ''}
                  onChange={(e) => handleUpdateCaption(idx, e.target.value)}
                  maxLength={48}
                  placeholder={`Polaroid caption #${idx + 1} (optional)`}
                  className="flex-1 min-w-0 h-9 rounded-lg bg-white border border-[#DDD3C5] focus:border-[#9E1B32] px-2.5 text-xs text-[#2C1810] outline-none"
                />
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMovePhoto(idx, -1)}
                    aria-label="Move photo up"
                    title="Move Up"
                    className="w-7 h-7 rounded-md bg-white border border-[#DDD3C5] hover:border-[#9E1B32] disabled:opacity-35 flex items-center justify-center text-[#5C4E44] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === storyPhotos.length - 1}
                    onClick={() => handleMovePhoto(idx, 1)}
                    aria-label="Move photo down"
                    title="Move Down"
                    className="w-7 h-7 rounded-md bg-white border border-[#DDD3C5] hover:border-[#9E1B32] disabled:opacity-35 flex items-center justify-center text-[#5C4E44] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveStoryPhoto(idx)}
                    aria-label="Remove photo"
                    title="Remove"
                    className="w-7 h-7 rounded-md bg-white border border-[#DDD3C5] hover:border-rose-500 hover:text-rose-600 flex items-center justify-center text-[#6E5E52] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Per-Event Dress Code Carousel Editor */}
      <div className="space-y-2">
        <p className="text-xs font-semibold text-[#2D2522]">
          Per-Event Dress Code Carousel (Mehendi, Haldi, Sangeet, Wedding Ceremony)
        </p>

        <div className="space-y-2">
          {DRESS_CODE_EVENTS.map((key) => {
            const dc = getEffectiveDressCode(invite, key);
            const isOpen = expandedKey === key;
            const baseTitle = SINDOOR_WARDROBE_DEFAULTS[key].title;

            return (
              <div
                key={key}
                className="rounded-xl bg-white/90 border border-[#E6D6C5] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedKey((cur) => (cur === key ? null : key))}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#FAF7F2]/70 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-semibold text-[#851226] truncate">
                      {baseTitle}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {dc.palette.slice(0, 4).map((hex, i) => (
                        <span
                          key={`${key}-dot-${i}`}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#7D6C5F] transition-transform shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[#EFE5D6] space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-medium text-[#5C4E44] mb-1">
                          Men&rsquo;s Attire (1 line)
                        </label>
                        <input
                          type="text"
                          value={dc.menAttire}
                          onChange={(e) => updateDressCode(key, { menAttire: e.target.value })}
                          className="w-full h-9 rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] focus:border-[#9E1B32] px-2.5 text-xs text-[#2C1810] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[#5C4E44] mb-1">
                          Women&rsquo;s Attire (1 line)
                        </label>
                        <input
                          type="text"
                          value={dc.womenAttire}
                          onChange={(e) => updateDressCode(key, { womenAttire: e.target.value })}
                          className="w-full h-9 rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] focus:border-[#9E1B32] px-2.5 text-xs text-[#2C1810] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[#5C4E44] mb-1.5">
                        4 Wardrobe Palette Swatches
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {dc.palette.slice(0, 4).map((hex, idx) => (
                          <label
                            key={`${key}-sw-${idx}`}
                            className="flex items-center gap-2 rounded-lg bg-[#FAF7F2] border border-[#DDD3C5] px-2 py-1.5 cursor-pointer"
                          >
                            <input
                              type="color"
                              value={/^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#9E1B32'}
                              onChange={(e) => handlePaletteColor(key, idx, e.target.value)}
                              aria-label={`${baseTitle} swatch ${idx + 1}`}
                              className="w-6 h-6 rounded-full border-0 bg-transparent p-0 cursor-pointer shrink-0"
                            />
                            <span className="font-mono text-[10.5px] text-[#4A3F3A] uppercase">
                              {hex}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
