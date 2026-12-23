import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
  StreamTarget,
  WebMOutputFormat,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
} from 'mediabunny';
import type { StreamTargetChunk } from 'mediabunny';
import { renderSoundtrack } from './audio';
import { renderFrame } from './compositor';
import { StudioScene3D } from './scene3d';
import { preloadStudioAssets } from './textures';
import { buildTimeline } from './timeline';
import {
  ExportProgress,
  ExportResult,
  StudioConfig,
  getOutputDimensions,
} from './types';

interface SaveFilePickerWindow extends Window {
  showSaveFilePicker?: (opts?: {
    suggestedName?: string;
    types?: Array<{ description: string; accept: Record<string, string[]> }>;
  }) => Promise<{
    createWritable: () => Promise<FileSystemWritableFileStream>;
  }>;
}

const yieldFrame = () =>
  new Promise<void>((resolve) => {
    window.setTimeout(resolve, 0);
  });

export async function exportStudioVideo(
  config: StudioConfig,
  options: {
    onProgress?: (p: ExportProgress) => void;
    cancelRef?: { current: boolean };
    useDiskStream?: boolean;
  } = {}
): Promise<ExportResult> {
  const { onProgress, cancelRef, useDiskStream = true } = options;
  const { width, height, bitrate } = getOutputDimensions(config.aspectRatio, config.resolution);
  const timeline = buildTimeline(config.presetId);
  const fps = config.fps;
  const totalFrames = Math.round(timeline.totalDuration * fps);

  const report = (p: ExportProgress) => onProgress?.(p);

  report({
    phase: 'preparing',
    progress: 0.02,
    frame: 0,
    totalFrames,
    etaSeconds: null,
    message: 'Loading fonts, artwork & 3D scene…',
  });

  // 1. Detect best encodable video/audio codecs via mediabunny
  const videoQuality = new Quality({ bitrate });
  const audioQuality = new Quality({ bitrate: 128_000 });

  let container: 'mp4' | 'webm' = 'mp4';
  let videoCodec = await getFirstEncodableVideoCodec(['avc', 'hevc'], {
    width,
    height,
    quality: videoQuality,
    frameRate: fps,
  });

  let notice: string | null = null;
  if (!videoCodec) {
    videoCodec = await getFirstEncodableVideoCodec(['vp9', 'vp8'], {
      width,
      height,
      quality: videoQuality,
      frameRate: fps,
    });
    if (!videoCodec) {
      throw new Error(
        'This browser does not support WebCodecs video export. Please try Chrome, Edge, or Safari 17+.'
      );
    }
    container = 'webm';
    notice = 'H.264 MP4 encoding is unavailable in this browser — exported as WebM instead.';
  }

  const audioCodec =
    container === 'mp4'
      ? await getFirstEncodableAudioCodec(['aac', 'opus'], {
          numberOfChannels: 2,
          sampleRate: 48_000,
          quality: audioQuality,
        })
      : await getFirstEncodableAudioCodec(['opus'], {
          numberOfChannels: 2,
          sampleRate: 48_000,
          quality: audioQuality,
        });

  if (!audioCodec && !notice) {
    notice = 'Audio encoding is unavailable in this browser — exported as video-only MP4.';
  }

  const safePreset = config.presetId;
  const ratioSlug = config.aspectRatio === '9:16' ? '9x16' : '16x9';
  const fileName = `invitecraft-3d-${safePreset}-${ratioSlug}-${config.resolution}.${container}`;
  const mimeType = container === 'mp4' ? 'video/mp4' : 'video/webm';

  // 2. Choose memory-safe StreamTarget on desktop Chrome/Edge if supported, else BufferTarget
  let writableStream: FileSystemWritableFileStream | null = null;
  let usedStreamTarget = false;
  const w = window as SaveFilePickerWindow;
  if (useDiskStream && typeof w.showSaveFilePicker === 'function') {
    try {
      const handle = await w.showSaveFilePicker({
        suggestedName: fileName,
        types: [
          {
            description: container === 'mp4' ? 'MP4 Video' : 'WebM Video',
            accept: { [mimeType]: [`.${container}`] },
          },
        ],
      });
      writableStream = await handle.createWritable();
      usedStreamTarget = true;
    } catch (err) {
      // User cancelled picker or iframe blocked showSaveFilePicker -> gracefully fall back to BufferTarget
      const errName = (err as { name?: string })?.name;
      if (errName === 'AbortError') {
        throw new Error('Export cancelled before saving file.');
      }
      writableStream = null;
      usedStreamTarget = false;
    }
  }

  const bufferTarget = usedStreamTarget ? null : new BufferTarget();
  const target = writableStream
    ? new StreamTarget(writableStream as unknown as WritableStream<StreamTargetChunk>, {
        chunked: true,
        chunkSize: 8 * 1024 * 1024,
      })
    : bufferTarget!;

  const format =
    container === 'mp4' ? new Mp4OutputFormat({ fastStart: false }) : new WebMOutputFormat();

  const output = new Output({ format, target });

  // 3. Preload assets + create offscreen compositor & reusable Three.js WebGL engine
  const assets = await preloadStudioAssets(config);
  const compCanvas = document.createElement('canvas');
  compCanvas.width = width;
  compCanvas.height = height;
  const compCtx = compCanvas.getContext('2d', { alpha: false });
  if (!compCtx) {
    assets.dispose();
    throw new Error('Could not initialize 2D compositor canvas.');
  }

  const scene3d = new StudioScene3D(width, height, config, assets);

  try {
    const videoSource = new CanvasSource(compCanvas, {
      codec: videoCodec,
      quality: videoQuality,
      keyFrameInterval: 2,
    });
    output.addVideoTrack(videoSource, { frameRate: fps });

    let audioSource: AudioBufferSource | null = null;
    if (audioCodec) {
      audioSource = new AudioBufferSource({
        codec: audioCodec,
        quality: audioQuality,
      });
      output.addAudioTrack(audioSource);
    }

    await output.start();

    // 4. Synthesize soundtrack first, encode it, and close immediately to free RAM
    if (audioSource) {
      report({
        phase: 'audio',
        progress: 0.06,
        frame: 0,
        totalFrames,
        etaSeconds: null,
        notice,
        message: 'Synthesizing synced soundtrack…',
      });
      const audioBuffer = await renderSoundtrack(timeline, config);
      if (cancelRef?.current) {
        await output.cancel();
        return {
          blob: null,
          fileName,
          mimeType,
          sizeBytes: 0,
          usedStreamTarget,
          notice: 'Export cancelled.',
          durationSec: timeline.totalDuration,
          frameCount: 0,
          container,
        };
      }
      await audioSource.add(audioBuffer);
      audioSource.close();
    }

    // 5. Deterministic frame-by-frame render + encode loop (timestamps in SECONDS)
    const startMs = performance.now();
    const frameDur = 1 / fps;
    const keyEvery = fps * 2;

    for (let i = 0; i < totalFrames; i++) {
      if (cancelRef?.current) {
        await output.cancel();
        report({
          phase: 'cancelled',
          progress: i / totalFrames,
          frame: i,
          totalFrames,
          etaSeconds: null,
          notice,
          message: 'Export cancelled.',
        });
        return {
          blob: null,
          fileName,
          mimeType,
          sizeBytes: 0,
          usedStreamTarget,
          notice: 'Export cancelled.',
          durationSec: timeline.totalDuration,
          frameCount: i,
          container,
        };
      }

      const t = i * frameDur;
      renderFrame(compCtx, width, height, t, config, timeline, assets, scene3d);
      await videoSource.add(t, frameDur, { keyFrame: i % keyEvery === 0 });

      if (i % 3 === 0 || i === totalFrames - 1) {
        const elapsed = (performance.now() - startMs) / 1000;
        const rate = (i + 1) / Math.max(0.05, elapsed);
        const etaSeconds = Math.max(0, Math.round((totalFrames - i - 1) / rate));
        const pct = 0.1 + 0.86 * ((i + 1) / totalFrames);
        report({
          phase: 'encoding',
          progress: pct,
          frame: i + 1,
          totalFrames,
          etaSeconds,
          notice,
          message: `Encoding frame ${i + 1} / ${totalFrames}`,
        });
        await yieldFrame();
      }
    }

    videoSource.close();

    report({
      phase: 'finalizing',
      progress: 0.98,
      frame: totalFrames,
      totalFrames,
      etaSeconds: 0,
      notice,
      message: usedStreamTarget ? 'Finishing file on disk…' : 'Finalizing MP4 container…',
    });

    await output.finalize();

    const blob = bufferTarget?.buffer ? new Blob([bufferTarget.buffer], { type: mimeType }) : null;
    const sizeBytes = blob ? blob.size : 0;

    report({
      phase: 'done',
      progress: 1,
      frame: totalFrames,
      totalFrames,
      etaSeconds: 0,
      notice,
      message: usedStreamTarget
        ? `Saved ${fileName} directly to disk.`
        : `Ready: ${fileName} (${Math.max(1, Math.round(sizeBytes / (1024 * 1024)))} MB)`,
    });

    return {
      blob,
      fileName,
      mimeType,
      sizeBytes,
      usedStreamTarget,
      notice,
      durationSec: timeline.totalDuration,
      frameCount: totalFrames,
      container,
    };
  } catch (err) {
    try {
      await output.cancel();
    } catch {
      // ignore
    }
    throw err;
  } finally {
    scene3d.dispose();
    assets.dispose();
    compCanvas.width = 0;
    compCanvas.height = 0;
  }
}
