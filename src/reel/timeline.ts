import {
  DurationPresetId,
  SceneId,
  THEME_ORDER_3,
  THEME_ORDER_5,
  ThemeId,
  Timeline,
  TimelineScene,
} from './types';

interface SceneSpec {
  id: SceneId;
  duration: number;
  beatOffsets: number[];
}

const PRESET_SPECS: Record<DurationPresetId, SceneSpec[]> = {
  '15s': [
    { id: 'intro', duration: 2.0, beatOffsets: [0.0, 0.55, 1.35] },
    { id: 'themeFlip', duration: 3.5, beatOffsets: [0.0, 1.15, 2.3] },
    { id: 'envelopeUnbox', duration: 4.5, beatOffsets: [0.0, 0.75, 1.65, 2.75] },
    { id: 'bentoGrid', duration: 2.5, beatOffsets: [0.0, 0.35, 0.7, 1.05, 1.4, 1.8] },
    { id: 'outro', duration: 2.5, beatOffsets: [0.0, 0.65, 1.45] },
  ],
  '45s': [
    { id: 'intro', duration: 4.5, beatOffsets: [0.0, 0.85, 2.0, 3.2] },
    { id: 'floatingStyles', duration: 6.0, beatOffsets: [0.0, 0.9, 1.8, 2.7, 3.6, 4.7] },
    { id: 'themeFlip', duration: 7.0, beatOffsets: [0.0, 1.75, 3.5, 5.25] },
    { id: 'conveyorTrack', duration: 6.5, beatOffsets: [0.0, 1.5, 2.95, 4.4, 5.5] },
    { id: 'venueMap', duration: 7.5, beatOffsets: [0.0, 1.2, 2.8, 4.6, 6.0] },
    { id: 'envelopeUnbox', duration: 5.5, beatOffsets: [0.0, 0.95, 2.0, 3.25, 4.35] },
    { id: 'bentoGrid', duration: 4.5, beatOffsets: [0.0, 0.45, 0.9, 1.35, 1.8, 2.25, 3.0] },
    { id: 'outro', duration: 3.5, beatOffsets: [0.0, 0.85, 1.9] },
  ],
  '60s': [
    { id: 'intro', duration: 5.0, beatOffsets: [0.0, 0.9, 2.2, 3.5] },
    { id: 'floatingStyles', duration: 7.0, beatOffsets: [0.0, 1.0, 2.1, 3.2, 4.3, 5.5] },
    { id: 'themeFlip', duration: 12.0, beatOffsets: [0.0, 2.4, 4.8, 7.2, 9.6] },
    { id: 'conveyorTrack', duration: 8.0, beatOffsets: [0.0, 1.8, 3.6, 5.4, 6.8] },
    { id: 'venueMap', duration: 9.0, beatOffsets: [0.0, 1.4, 3.4, 5.5, 7.2] },
    { id: 'envelopeUnbox', duration: 7.0, beatOffsets: [0.0, 1.15, 2.4, 3.9, 5.4] },
    { id: 'bentoGrid', duration: 7.0, beatOffsets: [0.0, 0.65, 1.3, 1.95, 2.6, 3.3, 4.2, 5.2] },
    { id: 'outro', duration: 5.0, beatOffsets: [0.0, 1.1, 2.5, 3.7] },
  ],
  '2m': [
    { id: 'intro', duration: 8.0, beatOffsets: [0.0, 1.4, 3.2, 5.4] },
    { id: 'floatingStyles', duration: 14.0, beatOffsets: [0.0, 2.0, 4.0, 6.0, 8.2, 10.6] },
    { id: 'themeFlip', duration: 26.0, beatOffsets: [0.0, 5.2, 10.4, 15.6, 20.8] },
    { id: 'conveyorTrack', duration: 16.0, beatOffsets: [0.0, 3.6, 7.2, 10.8, 13.8] },
    { id: 'venueMap', duration: 18.0, beatOffsets: [0.0, 2.8, 6.6, 10.8, 14.6] },
    {
      id: 'envelopeUnbox',
      duration: 16.0,
      beatOffsets: [0.0, 1.6, 3.6, 6.5, 9.5, 12.6, 14.4],
    },
    {
      id: 'bentoGrid',
      duration: 12.0,
      beatOffsets: [0.0, 1.0, 2.0, 3.0, 4.0, 5.2, 6.8, 8.6, 10.2],
    },
    { id: 'outro', duration: 10.0, beatOffsets: [0.0, 2.0, 4.4, 6.8] },
  ],
};

export function buildTimeline(presetId: DurationPresetId): Timeline {
  const specs = PRESET_SPECS[presetId] ?? PRESET_SPECS['45s'];
  let cursor = 0;
  const scenes: TimelineScene[] = [];
  const sceneMap: Partial<Record<SceneId, TimelineScene>> = {};

  for (const spec of specs) {
    const start = cursor;
    const end = cursor + spec.duration;
    const beats = spec.beatOffsets
      .filter((off) => off >= 0 && off < spec.duration)
      .map((off) => start + off);
    const scene: TimelineScene = {
      id: spec.id,
      start,
      end,
      duration: spec.duration,
      beats,
    };
    scenes.push(scene);
    sceneMap[spec.id] = scene;
    cursor = end;
  }

  return {
    presetId,
    totalDuration: cursor,
    scenes,
    sceneMap,
  };
}

export function getActiveScene(timeline: Timeline, t: number): TimelineScene {
  const clampedT = Math.max(0, Math.min(t, timeline.totalDuration - 0.0001));
  for (const scene of timeline.scenes) {
    if (clampedT >= scene.start && clampedT < scene.end) return scene;
  }
  return timeline.scenes[timeline.scenes.length - 1];
}

export function getThemeOrderForPreset(presetId: DurationPresetId): ThemeId[] {
  if (presetId === '60s' || presetId === '2m') return THEME_ORDER_5;
  return presetId === '45s'
    ? ['sindoor', 'mangalya', 'verdant', 'gilded']
    : THEME_ORDER_3;
}

export function getThemeFlipSegment(
  presetId: DurationPresetId,
  localProgress: number
): { index: number; count: number; themeId: ThemeId; localP: number } {
  const order = getThemeOrderForPreset(presetId);
  const count = order.length;
  const scaled = Math.max(0, Math.min(0.9999, localProgress)) * count;
  const index = Math.floor(scaled);
  const localP = scaled - index;
  return { index, count, themeId: order[index], localP };
}
