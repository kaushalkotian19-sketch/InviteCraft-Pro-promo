export type DurationPresetId = '15s' | '45s' | '60s' | '2m';

export type AspectRatioId = '9:16' | '16:9';

export type ResolutionPresetId = '1080p' | '720p';

export type FpsPreset = 30 | 24;

export type AudioMode = 'sfx' | 'sfx_pad';

export type SceneId =
  | 'intro'
  | 'floatingStyles'
  | 'themeFlip'
  | 'conveyorTrack'
  | 'venueMap'
  | 'envelopeUnbox'
  | 'bentoGrid'
  | 'outro';

export type ThemeId =
  | 'sindoor'
  | 'mangalya'
  | 'verdant'
  | 'gilded'
  | 'evermore';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  shortName: string;
  tagline: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  accentSoft: string;
  ink: string;
  inkMuted: string;
  cardBg: string;
  cardBorder: string;
  sealColor: string;
  bandColor: string;
  featurePill: string;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  sindoor: {
    id: 'sindoor',
    name: 'Sindoor & Marigold',
    shortName: 'Sindoor',
    tagline: 'Crimson Wax Seal • Watercolor Mandap',
    bgTop: '#3A0B14',
    bgBottom: '#1E050A',
    accent: '#D4A84F',
    accentSoft: '#F3D792',
    ink: '#FAF3E7',
    inkMuted: '#D9C3A3',
    cardBg: '#FAF3E7',
    cardBorder: '#D4A84F',
    sealColor: '#8B1522',
    bandColor: '#6E111E',
    featurePill: 'Wax Seal Opener • Marigold Art',
  },
  mangalya: {
    id: 'mangalya',
    name: 'Mangalya',
    shortName: 'Mangalya',
    tagline: 'Sacred Temple Doors • Mysore Silk',
    bgTop: '#2E0F12',
    bgBottom: '#140507',
    accent: '#E2B455',
    accentSoft: '#F7DFAA',
    ink: '#FFF6E8',
    inkMuted: '#D9BF96',
    cardBg: '#FFF4DE',
    cardBorder: '#C7922E',
    sealColor: '#A3331A',
    bandColor: '#7C2812',
    featurePill: '3D Temple Doors • Brass Glow',
  },
  verdant: {
    id: 'verdant',
    name: 'Verdant Heirloom',
    shortName: 'Verdant',
    tagline: 'Botanical Olive • Pressed Linen',
    bgTop: '#162A21',
    bgBottom: '#0B1611',
    accent: '#CBB279',
    accentSoft: '#EAE0C8',
    ink: '#F6F3EC',
    inkMuted: '#B9C7B9',
    cardBg: '#F4F1EA',
    cardBorder: '#5D7A62',
    sealColor: '#3B5E44',
    bandColor: '#234232',
    featurePill: 'Botanical Art • Dress Swatches',
  },
  gilded: {
    id: 'gilded',
    name: 'Gilded Night',
    shortName: 'Gilded',
    tagline: 'Obsidian Velvet • Liquid Gold Foil',
    bgTop: '#16141A',
    bgBottom: '#08070B',
    accent: '#E6C267',
    accentSoft: '#FCE8A6',
    ink: '#F8F4EC',
    inkMuted: '#BDB4A1',
    cardBg: '#19171E',
    cardBorder: '#E6C267',
    sealColor: '#C99B3B',
    bandColor: '#2B2418',
    featurePill: 'Gold Foil • Midnight Gala',
  },
  evermore: {
    id: 'evermore',
    name: 'Evermore',
    shortName: 'Evermore',
    tagline: 'Soft Blush Ivory • Rose Bronze',
    bgTop: '#F6ECE8',
    bgBottom: '#E6D2CB',
    accent: '#9B6B63',
    accentSoft: '#C99C94',
    ink: '#3C2624',
    inkMuted: '#785752',
    cardBg: '#FFFBF9',
    cardBorder: '#B98E86',
    sealColor: '#9B6B63',
    bandColor: '#CFA8A0',
    featurePill: 'Soft Blush • Rose Bronze',
  },
};

export const THEME_ORDER_3: ThemeId[] = ['sindoor', 'mangalya', 'verdant'];
export const THEME_ORDER_5: ThemeId[] = ['sindoor', 'mangalya', 'verdant', 'gilded', 'evermore'];

export interface TimelineScene {
  id: SceneId;
  start: number;
  end: number;
  duration: number;
  beats: number[];
}

export interface Timeline {
  presetId: DurationPresetId;
  totalDuration: number;
  scenes: TimelineScene[];
  sceneMap: Partial<Record<SceneId, TimelineScene>>;
}

export interface DurationPresetMeta {
  id: DurationPresetId;
  label: string;
  shortLabel: string;
  durationSec: number;
  defaultFps: FpsPreset;
  defaultResolution: ResolutionPresetId;
  defaultAudioMode: AudioMode;
  description: string;
}

export const DURATION_PRESETS: Record<DurationPresetId, DurationPresetMeta> = {
  '15s': {
    id: '15s',
    label: '15s Reel',
    shortLabel: '15s',
    durationSec: 15,
    defaultFps: 30,
    defaultResolution: '1080p',
    defaultAudioMode: 'sfx',
    description: 'Fast IG Reel cut — Intro, Theme Flip, Envelope, Bento, Outro.',
  },
  '45s': {
    id: '45s',
    label: '45s Story',
    shortLabel: '45s',
    durationSec: 45,
    defaultFps: 30,
    defaultResolution: '1080p',
    defaultAudioMode: 'sfx_pad',
    description: 'Full 8-scene WhatsApp & IG story showcase with 3D venue map.',
  },
  '60s': {
    id: '60s',
    label: '60s Tour',
    shortLabel: '60s',
    durationSec: 60,
    defaultFps: 24,
    defaultResolution: '720p',
    defaultAudioMode: 'sfx_pad',
    description: 'Studio tour across all 5 wedding themes including Evermore.',
  },
  '2m': {
    id: '2m',
    label: '2m Demo',
    shortLabel: '2m',
    durationSec: 120,
    defaultFps: 24,
    defaultResolution: '720p',
    defaultAudioMode: 'sfx_pad',
    description: 'Complete walkthrough with ribbon peel, event scroll & pricing.',
  },
};

export interface StudioCopy {
  brand: string;
  coupleNames: string;
  dateText: string;
  venueText: string;
  urlText: string;
  pricingLine: string;
}

export const DEFAULT_COPY: StudioCopy = {
  brand: 'InviteCraft Pro',
  coupleNames: 'Rohan & Meera',
  dateText: 'Dec 18, 2027',
  venueText: 'Royal Garden Mandap',
  urlText: 'custom-digital-wedding.vercel.app',
  pricingLine: 'Express Card ₹99  •  3D Video ₹399  •  3D Websites from ₹799  •  Combo ₹1,199',
};

export interface ScreenshotSlots {
  hero: string | null;
  scroll: string | null;
  rsvp: string | null;
}

export interface StudioConfig {
  presetId: DurationPresetId;
  aspectRatio: AspectRatioId;
  resolution: ResolutionPresetId;
  fps: FpsPreset;
  audioMode: AudioMode;
  themeId: ThemeId;
  copy: StudioCopy;
  screenshots: ScreenshotSlots;
}

export const DEFAULT_CONFIG: StudioConfig = {
  presetId: '45s',
  aspectRatio: '9:16',
  resolution: '1080p',
  fps: 30,
  audioMode: 'sfx_pad',
  themeId: 'sindoor',
  copy: { ...DEFAULT_COPY },
  screenshots: {
    hero: null,
    scroll: null,
    rsvp: null,
  },
};

export function getOutputDimensions(
  aspectRatio: AspectRatioId,
  resolution: ResolutionPresetId
): { width: number; height: number; bitrate: number } {
  const shortSide = resolution === '1080p' ? 1080 : 720;
  const longSide = resolution === '1080p' ? 1920 : 1280;
  const bitrate = resolution === '1080p' ? 4_000_000 : 2_200_000;
  if (aspectRatio === '9:16') {
    return { width: shortSide, height: longSide, bitrate };
  }
  return { width: longSide, height: shortSide, bitrate };
}

export function estimateFileSizeMB(config: StudioConfig): number {
  const meta = DURATION_PRESETS[config.presetId];
  const { bitrate } = getOutputDimensions(config.aspectRatio, config.resolution);
  const audioBitrate = 128_000;
  const totalBytes = ((bitrate + audioBitrate) / 8) * meta.durationSec;
  return Math.max(1, Math.round(totalBytes / (1024 * 1024)));
}

export interface ExportResult {
  blob: Blob | null;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  usedStreamTarget: boolean;
  notice: string | null;
  durationSec: number;
  frameCount: number;
  container: 'mp4' | 'webm';
}

export interface ExportProgress {
  phase: 'preparing' | 'audio' | 'encoding' | 'finalizing' | 'done' | 'cancelled' | 'error';
  progress: number; // 0..1
  frame: number;
  totalFrames: number;
  etaSeconds: number | null;
  notice?: string | null;
  message: string;
}

// ---------- Deterministic Math & Easing Helpers ----------

export const clamp = (v: number, lo = 0, hi = 1): number =>
  v < lo ? lo : v > hi ? hi : v;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
};

export const easeOutCubic = (t: number): number => {
  const u = clamp(t);
  return 1 - Math.pow(1 - u, 3);
};

export const easeInOutCubic = (t: number): number => {
  const u = clamp(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};

export const easeOutExpo = (t: number): number => {
  const u = clamp(t);
  return u === 1 ? 1 : 1 - Math.pow(2, -10 * u);
};

export const easeInOutQuart = (t: number): number => {
  const u = clamp(t);
  return u < 0.5 ? 8 * u * u * u * u : 1 - Math.pow(-2 * u + 2, 4) / 2;
};

export const easeOutBack = (t: number, overshoot = 1.70158): number => {
  const u = clamp(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + overshoot * Math.pow(u - 1, 2);
};

export const dampedSpring = (t: number, freq = 9, decay = 6): number => {
  const u = clamp(t, 0, 10);
  if (u <= 0) return 0;
  return 1 - Math.exp(-decay * u) * Math.cos(freq * u);
};

export function sceneLocal(scene: TimelineScene, t: number): {
  raw: number;
  p: number;
  active: boolean;
} {
  const raw = t - scene.start;
  const p = clamp(raw / (scene.duration || 1));
  return { raw, p, active: t >= scene.start && t < scene.end };
}

export function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
