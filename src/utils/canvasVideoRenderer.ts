import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { CustomerOrder, VideoInviteTemplate } from '../types';
import {
  VIDEO_MUSIC_TRACKS,
  getVideoInviteTemplate,
  getVideoMusicTrack,
} from '../data/videoInvites';
import {
  buildSynthesizedWeddingAudioStream,
  renderSynthesizedWeddingAudioBuffer,
} from './weddingAudioFallback';

export interface RenderedVideoResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  filename: string;
  audioMixed: boolean;
}

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1920;
const TOTAL_DURATION_MS = 30000;
const TOTAL_DURATION_SEC = TOTAL_DURATION_MS / 1000;
const SCENE_DURATION_MS = 7500;
const CROSSFADE_MS = 850;
const TARGET_FPS = 30;
const TOTAL_FRAMES = TOTAL_DURATION_SEC * TARGET_FPS; // 900 deterministic frames
const VIDEO_BITRATE = 6_000_000;
const AUDIO_BITRATE = 128_000;

interface DustParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  alpha: number;
}

function createDustParticles(count: number): DustParticle[] {
  const list: DustParticle[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random distribution so every render looks refined
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = seed - Math.floor(seed);
    const seed2 = Math.sin((i + 17) * 78.233) * 24634.6345;
    const r2 = seed2 - Math.floor(seed2);
    const seed3 = Math.sin((i + 41) * 39.425) * 19384.2123;
    const r3 = seed3 - Math.floor(seed3);

    list.push({
      x: r1 * CANVAS_WIDTH,
      y: r2 * CANVAS_HEIGHT,
      radius: 2 + r3 * 4.5,
      speedY: 18 + r2 * 36,
      driftX: (r1 - 0.5) * 24,
      phase: r3 * Math.PI * 2,
      alpha: 0.28 + r1 * 0.45,
    });
  }
  return list;
}

function sanitizeFileSegment(raw: string): string {
  return (
    raw
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'Invite'
  );
}

function loadSceneImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function pickSupportedRecorderMime(): { mimeType: string; extension: 'mp4' | 'webm' } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'video/webm', extension: 'webm' };
  }

  // Prefer MP4 when natively supported by MediaRecorder (Safari / modern Chromium)
  if (MediaRecorder.isTypeSupported('video/mp4')) {
    if (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.42E01E,mp4a.40.2')) {
      return { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' };
    }
    return { mimeType: 'video/mp4', extension: 'mp4' };
  }

  const webmCandidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  for (const candidate of webmCandidates) {
    if (MediaRecorder.isTypeSupported(candidate)) {
      return { mimeType: candidate, extension: 'webm' };
    }
  }

  return { mimeType: '', extension: 'webm' };
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

function drawCoverKenBurns(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  fallbackColors: [string, string, string],
  sceneIndex: number,
  sceneProgress: number
) {
  if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) {
    const grad = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    grad.addColorStop(0, fallbackColors[0]);
    grad.addColorStop(0.55, fallbackColors[1]);
    grad.addColorStop(1, fallbackColors[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    return;
  }

  const baseScale = Math.max(
    CANVAS_WIDTH / img.naturalWidth,
    CANVAS_HEIGHT / img.naturalHeight
  );
  // Smooth Ken Burns zoom 1.0 -> 1.13
  const kbScale = 1.0 + 0.13 * sceneProgress;
  const drawW = img.naturalWidth * baseScale * kbScale;
  const drawH = img.naturalHeight * baseScale * kbScale;

  // Directional subtle pan tailored per scene
  let panX = 0;
  let panY = 0;
  if (sceneIndex === 0) {
    panY = (0.5 - sceneProgress) * 54;
  } else if (sceneIndex === 1) {
    panX = (0.5 - sceneProgress) * 48;
    panY = (sceneProgress - 0.5) * 20;
  } else if (sceneIndex === 2) {
    panX = (sceneProgress - 0.5) * 48;
    panY = (0.5 - sceneProgress) * 20;
  } else {
    panY = (sceneProgress - 0.5) * 52;
  }

  const x = (CANVAS_WIDTH - drawW) / 2 + panX;
  const y = (CANVAS_HEIGHT - drawH) / 2 + panY;

  ctx.drawImage(img, x, y, drawW, drawH);
}

function drawWrappedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  let y = startY;
  for (const line of lines) {
    ctx.fillText(line, centerX, y);
    y += lineHeight;
  }
  return y;
}

function drawGoldDivider(ctx: CanvasRenderingContext2D, centerX: number, y: number, halfWidth: number) {
  const grad = ctx.createLinearGradient(centerX - halfWidth, y, centerX + halfWidth, y);
  grad.addColorStop(0, 'rgba(212, 175, 55, 0)');
  grad.addColorStop(0.5, 'rgba(248, 223, 149, 0.95)');
  grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(centerX - halfWidth, y);
  ctx.lineTo(centerX + halfWidth, y);
  ctx.stroke();

  // Center diamond ornament
  ctx.fillStyle = '#F8DF95';
  ctx.save();
  ctx.translate(centerX, y);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-6, -6, 12, 12);
  ctx.restore();
}

function drawSceneOverlay(
  ctx: CanvasRenderingContext2D,
  sceneIndex: number,
  sceneProgress: number,
  order: CustomerOrder,
  brideName: string,
  groomName: string
) {
  const fadeIn = easeOutCubic(Math.min(1, sceneProgress / 0.18));
  const fadeOut =
    sceneProgress > 0.86 ? Math.max(0, 1 - (sceneProgress - 0.86) / 0.14) : 1;
  const textAlpha = fadeIn * fadeOut;
  const liftY = (1 - fadeIn) * 34;

  // Warm luxury radial + bottom gradient scrim for crystal-clear gold typography
  const bottomScrim = ctx.createLinearGradient(0, CANVAS_HEIGHT * 0.48, 0, CANVAS_HEIGHT);
  bottomScrim.addColorStop(0, 'rgba(20, 4, 7, 0.05)');
  bottomScrim.addColorStop(0.52, 'rgba(24, 5, 9, 0.56)');
  bottomScrim.addColorStop(1, 'rgba(14, 3, 5, 0.90)');
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const topScrim = ctx.createLinearGradient(0, 0, 0, 360);
  topScrim.addColorStop(0, 'rgba(16, 3, 6, 0.72)');
  topScrim.addColorStop(1, 'rgba(16, 3, 6, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 360);

  // Subtle royal double gold frame border
  ctx.save();
  ctx.strokeStyle = 'rgba(243, 208, 107, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, CANVAS_WIDTH - 88, CANVAS_HEIGHT - 88);
  ctx.strokeStyle = 'rgba(243, 208, 107, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, CANVAS_WIDTH - 116, CANVAS_HEIGHT - 116);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = textAlpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;

  const cx = CANVAS_WIDTH / 2;

  if (sceneIndex === 0) {
    // SCENE 1: Lord Ganesha Temple Courtyard + Blessing & Ceremony Title
    ctx.fillStyle = '#F8DF95';
    ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('॥ श्री गणेशाय नमः ॥', cx, 168 + liftY * 0.4);

    ctx.fillStyle = '#EED48A';
    ctx.font = '500 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('OM SRI GANESHAYA NAMAH', cx, 224 + liftY * 0.4);

    drawGoldDivider(ctx, cx, 1345 + liftY, 180);

    const goldGrad = ctx.createLinearGradient(cx - 320, 1410, cx + 320, 1520);
    goldGrad.addColorStop(0, '#FFF1C1');
    goldGrad.addColorStop(0.5, '#F3D06B');
    goldGrad.addColorStop(1, '#D4AF37');
    ctx.fillStyle = goldGrad;
    ctx.font = '700 74px "Cormorant Garamond", Georgia, serif';
    drawWrappedCenteredText(
      ctx,
      order.ceremonyType || 'Wedding Invitation',
      cx,
      1435 + liftY,
      880,
      86
    );

    ctx.fillStyle = '#FFF8EB';
    ctx.font = '600 60px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${brideName}  &  ${groomName}`, cx, 1615 + liftY);

    ctx.fillStyle = '#E5CFA5';
    ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(order.weddingDate || '', cx, 1705 + liftY);
  } else if (sceneIndex === 1) {
    // SCENE 2: The Bride Spotlight
    ctx.fillStyle = '#F3D06B';
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('T H E   B R I D E', cx, 1385 + liftY);

    drawGoldDivider(ctx, cx, 1445 + liftY, 155);

    const goldGrad = ctx.createLinearGradient(cx - 280, 1500, cx + 280, 1610);
    goldGrad.addColorStop(0, '#FFF3CC');
    goldGrad.addColorStop(0.5, '#F5D376');
    goldGrad.addColorStop(1, '#D4AF37');
    ctx.fillStyle = goldGrad;
    ctx.font = '700 108px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(brideName, cx, 1560 + liftY);

    ctx.fillStyle = '#F5E7CE';
    ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('With Grace, Love & Blessings', cx, 1675 + liftY);
  } else if (sceneIndex === 2) {
    // SCENE 3: The Groom Spotlight
    ctx.fillStyle = '#F3D06B';
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('T H E   G R O O M', cx, 1385 + liftY);

    drawGoldDivider(ctx, cx, 1445 + liftY, 155);

    const goldGrad = ctx.createLinearGradient(cx - 280, 1500, cx + 280, 1610);
    goldGrad.addColorStop(0, '#FFF3CC');
    goldGrad.addColorStop(0.5, '#F5D376');
    goldGrad.addColorStop(1, '#D4AF37');
    ctx.fillStyle = goldGrad;
    ctx.font = '700 108px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(groomName, cx, 1560 + liftY);

    ctx.fillStyle = '#F5E7CE';
    ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('United in Sacred Vows', cx, 1675 + liftY);
  } else {
    // SCENE 4: Monogram Finale, Wedding Date, Venue & Family Blessings
    const monoY = 1130 + liftY;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, monoY, 96, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38, 7, 12, 0.72)';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#F3D06B';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, monoY, 84, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(243, 208, 107, 0.55)';
    ctx.stroke();

    const initials = `${(brideName[0] || 'V').toUpperCase()} & ${(groomName[0] || 'R').toUpperCase()}`;
    ctx.fillStyle = '#FFF0BE';
    ctx.font = '700 58px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(initials, cx, monoY + 3);
    ctx.restore();

    const goldGrad = ctx.createLinearGradient(cx - 320, 1270, cx + 320, 1360);
    goldGrad.addColorStop(0, '#FFF3CC');
    goldGrad.addColorStop(0.5, '#F3D06B');
    goldGrad.addColorStop(1, '#D4AF37');
    ctx.fillStyle = goldGrad;
    ctx.font = '700 76px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`${brideName}  &  ${groomName}`, cx, 1315 + liftY);

    drawGoldDivider(ctx, cx, 1390 + liftY, 200);

    ctx.fillStyle = '#FFF8EB';
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
    const dateLine = order.weddingTime
      ? `${order.weddingDate}  •  ${order.weddingTime}`
      : order.weddingDate;
    drawWrappedCenteredText(ctx, dateLine, cx, 1465 + liftY, 880, 48);

    ctx.fillStyle = '#F8DF95';
    ctx.font = '600 36px "Cormorant Garamond", Georgia, serif';
    const venueLine = order.city ? `${order.venue}, ${order.city}` : order.venue;
    drawWrappedCenteredText(ctx, venueLine, cx, 1580 + liftY, 880, 46);

    if (order.familyBlessing) {
      ctx.fillStyle = '#E6D4B8';
      ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
      drawWrappedCenteredText(ctx, order.familyBlessing, cx, 1715 + liftY, 860, 40);
    }
  }

  ctx.restore();
}

function drawFloatingGoldenDust(
  ctx: CanvasRenderingContext2D,
  particles: DustParticle[],
  elapsedSec: number
) {
  ctx.save();
  for (const p of particles) {
    const y = (p.y - elapsedSec * p.speedY + CANVAS_HEIGHT * 10) % CANVAS_HEIGHT;
    const x =
      (p.x + Math.sin(elapsedSec * 0.9 + p.phase) * p.driftX + CANVAS_WIDTH) %
      CANVAS_WIDTH;
    const twinkle = 0.55 + 0.45 * Math.sin(elapsedSec * 2.4 + p.phase);

    const glow = ctx.createRadialGradient(x, y, 0, x, y, p.radius * 3.2);
    glow.addColorStop(0, `rgba(255, 238, 173, ${p.alpha * twinkle})`);
    glow.addColorStop(0.45, `rgba(212, 175, 55, ${p.alpha * 0.45 * twinkle})`);
    glow.addColorStop(1, 'rgba(212, 175, 55, 0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, p.radius * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawInvitationVideoFrame(
  ctx: CanvasRenderingContext2D,
  elapsedMs: number,
  loadedImages: (HTMLImageElement | null)[],
  fallbackPalettes: [string, string, string][],
  bgEnd: string,
  particles: DustParticle[],
  order: CustomerOrder,
  brideName: string,
  groomName: string
): number {
  const clampedElapsed = Math.max(0, Math.min(TOTAL_DURATION_MS, elapsedMs));
  const elapsedSec = clampedElapsed / 1000;
  const sceneIndex = Math.min(3, Math.floor(clampedElapsed / SCENE_DURATION_MS));
  const sceneLocalMs = clampedElapsed - sceneIndex * SCENE_DURATION_MS;
  const sceneProgress = Math.min(1, sceneLocalMs / SCENE_DURATION_MS);

  // Clear background
  ctx.fillStyle = bgEnd || '#120305';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Draw current scene with smooth Ken Burns zoom/pan
  drawCoverKenBurns(
    ctx,
    loadedImages[sceneIndex],
    fallbackPalettes[sceneIndex],
    sceneIndex,
    sceneProgress
  );

  // Crossfade seamlessly from previous scene during first CROSSFADE_MS
  if (sceneIndex > 0 && sceneLocalMs < CROSSFADE_MS) {
    const prevAlpha = 1 - easeOutCubic(sceneLocalMs / CROSSFADE_MS);
    ctx.save();
    ctx.globalAlpha = prevAlpha;
    drawCoverKenBurns(
      ctx,
      loadedImages[sceneIndex - 1],
      fallbackPalettes[sceneIndex - 1],
      sceneIndex - 1,
      1
    );
    ctx.restore();
  }

  // Draw floating golden dust particles + luxury scene calligraphy
  drawFloatingGoldenDust(ctx, particles, elapsedSec);
  drawSceneOverlay(ctx, sceneIndex, sceneProgress, order, brideName, groomName);

  return sceneIndex;
}

async function waitForEncoderSlot(
  getQueueSize: () => number,
  hasFailed: () => boolean,
  maxQueue = 6
): Promise<void> {
  while (getQueueSize() > maxQueue && !hasFailed()) {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 6));
  }
}

async function selectSupportedVideoConfig(): Promise<VideoEncoderConfig | null> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined' ||
    typeof EncodedVideoChunk === 'undefined'
  ) {
    return null;
  }

  const candidates: VideoEncoderConfig[] = [
    {
      codec: 'avc1.420028',
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      bitrate: VIDEO_BITRATE,
      framerate: TARGET_FPS,
    },
    {
      codec: 'avc1.42002a',
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      bitrate: VIDEO_BITRATE,
      framerate: TARGET_FPS,
    },
    {
      codec: 'avc1.4d0028',
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      bitrate: VIDEO_BITRATE,
      framerate: TARGET_FPS,
    },
    {
      codec: 'avc1.4d002a',
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      bitrate: VIDEO_BITRATE,
      framerate: TARGET_FPS,
    },
    {
      codec: 'avc1.640028',
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      bitrate: VIDEO_BITRATE,
      framerate: TARGET_FPS,
    },
  ];

  for (const cfg of candidates) {
    try {
      const support = await VideoEncoder.isConfigSupported(cfg);
      if (support.supported) {
        return cfg;
      }
    } catch {
      // Try next H.264 profile/level
    }
  }

  return null;
}

async function selectSupportedAudioConfig(): Promise<AudioEncoderConfig | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }

  for (const sampleRate of [48000, 44100]) {
    const cfg: AudioEncoderConfig = {
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels: 2,
      bitrate: AUDIO_BITRATE,
    };
    try {
      const support = await AudioEncoder.isConfigSupported(cfg);
      if (support.supported) {
        return cfg;
      }
    } catch {
      // Try next sample rate
    }
  }

  return null;
}

async function prepareOfflineStereoAudioBuffer(
  trackSrc: string,
  trackIndex: number,
  sampleRate: number
): Promise<AudioBuffer | null> {
  if (typeof OfflineAudioContext === 'undefined') return null;

  // 1. Fetch & decode real /music/track-X.mp3, then loop + fade into exact 30.000s stereo buffer
  try {
    const resp = await fetch(trackSrc);
    if (resp.ok) {
      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('text/html')) {
        const arrayBuffer = await resp.arrayBuffer();
        const totalSamples = Math.round(TOTAL_DURATION_SEC * sampleRate);
        const offline = new OfflineAudioContext(2, totalSamples, sampleRate);
        const decoded = await offline.decodeAudioData(arrayBuffer.slice(0));

        const source = offline.createBufferSource();
        source.buffer = decoded;
        source.loop = true;

        const gainNode = offline.createGain();
        gainNode.gain.setValueAtTime(0.001, 0);
        gainNode.gain.linearRampToValueAtTime(0.88, 1.4);
        gainNode.gain.setValueAtTime(0.88, Math.max(1.5, TOTAL_DURATION_SEC - 2.0));
        gainNode.gain.linearRampToValueAtTime(0.001, TOTAL_DURATION_SEC);

        source.connect(gainNode);
        gainNode.connect(offline.destination);
        source.start(0);
        source.stop(TOTAL_DURATION_SEC);

        return await offline.startRendering();
      }
    }
  } catch {
    // Fall through to synthesized tanpura & bell fallback
  }

  // 2. Offline synthesized fallback so MP4 always carries clean AAC audio
  return renderSynthesizedWeddingAudioBuffer(sampleRate, TOTAL_DURATION_SEC, trackIndex);
}

async function renderWithWebCodecsMp4(
  order: CustomerOrder,
  template: VideoInviteTemplate,
  brideName: string,
  groomName: string,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  loadedImages: (HTMLImageElement | null)[],
  fallbackPalettes: [string, string, string][],
  particles: DustParticle[],
  videoConfig: VideoEncoderConfig,
  trackSrc: string,
  trackIndex: number,
  filename: string,
  onProgress: (pct: number, stageLabel: string) => void
): Promise<RenderedVideoResult> {
  onProgress(8, 'Preparing soundtrack for H.264 / AAC MP4 export...');

  const audioConfig = await selectSupportedAudioConfig();
  const audioBuffer = audioConfig
    ? await prepareOfflineStereoAudioBuffer(trackSrc, trackIndex, audioConfig.sampleRate)
    : null;
  const includeAudio = Boolean(audioConfig && audioBuffer);

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
    video: {
      codec: 'avc',
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      frameRate: TARGET_FPS,
    },
    ...(includeAudio && audioConfig
      ? {
          audio: {
            codec: 'aac',
            numberOfChannels: audioConfig.numberOfChannels,
            sampleRate: audioConfig.sampleRate,
          },
        }
      : {}),
  });

  let fatalEncoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => {
      muxer.addVideoChunk(chunk, meta);
    },
    error: (err) => {
      fatalEncoderError =
        err instanceof Error ? err : new Error('H.264 VideoEncoder encountered an error.');
    },
  });
  videoEncoder.configure(videoConfig);

  let audioEncoder: AudioEncoder | null = null;
  if (includeAudio && audioConfig) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => {
        muxer.addAudioChunk(chunk, meta);
      },
      error: (err) => {
        fatalEncoderError =
          err instanceof Error ? err : new Error('AAC AudioEncoder encountered an error.');
      },
    });
    audioEncoder.configure(audioConfig);
  }

  try {
    // 1. Deterministic 900-frame video pass (0s -> 30s at 30 fps)
    let lastReportedPct = 8;
    for (let frameIndex = 0; frameIndex < TOTAL_FRAMES; frameIndex++) {
      if (fatalEncoderError) {
        throw fatalEncoderError;
      }

      const elapsedMs = (frameIndex * 1000) / TARGET_FPS;
      const sceneIndex = drawInvitationVideoFrame(
        ctx,
        elapsedMs,
        loadedImages,
        fallbackPalettes,
        template.bgEnd || '#120305',
        particles,
        order,
        brideName,
        groomName
      );

      const timestampUs = Math.round((frameIndex * 1_000_000) / TARGET_FPS);
      const nextTimestampUs = Math.round(((frameIndex + 1) * 1_000_000) / TARGET_FPS);
      const durationUs = nextTimestampUs - timestampUs;

      const frame = new VideoFrame(canvas, {
        timestamp: timestampUs,
        duration: durationUs,
      });

      try {
        videoEncoder.encode(frame, {
          keyFrame: frameIndex % (TARGET_FPS * 2) === 0,
        });
      } finally {
        frame.close();
      }

      const pct = Math.min(88, Math.round(10 + ((frameIndex + 1) / TOTAL_FRAMES) * 78));
      if (pct !== lastReportedPct) {
        lastReportedPct = pct;
        onProgress(
          pct,
          `Encoding Scene ${sceneIndex + 1} of 4 (${frameIndex + 1}/${TOTAL_FRAMES} frames)...`
        );
      }

      if (videoEncoder.encodeQueueSize > 6) {
        await waitForEncoderSlot(
          () => videoEncoder.encodeQueueSize,
          () => Boolean(fatalEncoderError),
          6
        );
      } else if (frameIndex % 8 === 0) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
      }
    }

    // 2. Encode stereo AAC audio chunks aligned from t=0 to t=30.000s
    if (audioEncoder && audioBuffer && audioConfig) {
      onProgress(90, 'Encoding AAC wedding soundtrack...');
      const sampleRate = audioConfig.sampleRate;
      const totalSamples = audioBuffer.length;
      const ch0 = audioBuffer.getChannelData(0);
      const ch1 =
        audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : ch0;
      const chunkSize = 4096;

      for (let offset = 0; offset < totalSamples; offset += chunkSize) {
        if (fatalEncoderError) {
          throw fatalEncoderError;
        }
        const framesInChunk = Math.min(chunkSize, totalSamples - offset);
        const planar = new Float32Array(framesInChunk * 2);
        planar.set(ch0.subarray(offset, offset + framesInChunk), 0);
        planar.set(ch1.subarray(offset, offset + framesInChunk), framesInChunk);

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate,
          numberOfFrames: framesInChunk,
          numberOfChannels: 2,
          timestamp: Math.round((offset / sampleRate) * 1_000_000),
          data: planar,
        });

        try {
          audioEncoder.encode(audioData);
        } finally {
          audioData.close();
        }

        if (audioEncoder.encodeQueueSize > 8) {
          await waitForEncoderSlot(
            () => audioEncoder?.encodeQueueSize ?? 0,
            () => Boolean(fatalEncoderError),
            8
          );
        }
      }
    }

    onProgress(96, 'Writing MP4 seeking headers (moov atom)...');
    await videoEncoder.flush();
    if (audioEncoder) {
      await audioEncoder.flush();
    }
    if (fatalEncoderError) {
      throw fatalEncoderError;
    }

    muxer.finalize();
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    onProgress(100, 'MP4 video ready!');

    return {
      blob,
      mimeType: 'video/mp4',
      extension: 'mp4',
      filename,
      audioMixed: includeAudio,
    };
  } finally {
    if (videoEncoder.state !== 'closed') {
      try {
        videoEncoder.close();
      } catch {
        // Ignore
      }
    }
    if (audioEncoder && audioEncoder.state !== 'closed') {
      try {
        audioEncoder.close();
      } catch {
        // Ignore
      }
    }
  }
}

async function renderWithMediaRecorderFallback(
  order: CustomerOrder,
  template: VideoInviteTemplate,
  brideName: string,
  groomName: string,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  loadedImages: (HTMLImageElement | null)[],
  fallbackPalettes: [string, string, string][],
  particles: DustParticle[],
  trackSrc: string,
  trackIndex: number,
  cleanOrderId: string,
  onProgress: (pct: number, stageLabel: string) => void
): Promise<RenderedVideoResult> {
  // Web Audio API soundtrack mixing: real /music/track-X.mp3 with automatic soft tanpura & bell fallback
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let synthFallback: { stream: MediaStream; start: () => void; stop: () => void } | null = null;
  let audioMixed = false;
  let audioTracks: MediaStreamTrack[] = [];

  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (AudioCtxCtor) {
    try {
      audioCtx = new AudioCtxCtor();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
    } catch {
      audioCtx = null;
    }
  }

  if (audioCtx) {
    try {
      const resp = await fetch(trackSrc);
      if (resp.ok) {
        const contentType = resp.headers.get('content-type') || '';
        if (!contentType.includes('text/html')) {
          const arrayBuffer = await resp.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
          const dest = audioCtx.createMediaStreamDestination();
          const gainNode = audioCtx.createGain();
          const now = audioCtx.currentTime;
          gainNode.gain.setValueAtTime(0.001, now);
          gainNode.gain.linearRampToValueAtTime(0.88, now + 1.4);
          gainNode.gain.setValueAtTime(0.88, now + TOTAL_DURATION_SEC - 2.0);
          gainNode.gain.linearRampToValueAtTime(0.001, now + TOTAL_DURATION_SEC);

          audioSource = audioCtx.createBufferSource();
          audioSource.buffer = decoded;
          audioSource.loop = true;
          audioSource.connect(gainNode);
          gainNode.connect(dest);

          audioTracks = dest.stream.getAudioTracks();
          audioMixed = audioTracks.length > 0;
        }
      }
    } catch {
      audioMixed = false;
    }

    if (!audioMixed) {
      try {
        synthFallback = buildSynthesizedWeddingAudioStream(
          audioCtx,
          TOTAL_DURATION_SEC,
          trackIndex
        );
        audioTracks = synthFallback.stream.getAudioTracks();
        audioMixed = audioTracks.length > 0;
      } catch {
        audioMixed = false;
      }
    }
  }

  const canvasStream = canvas.captureStream(TARGET_FPS);
  const combinedStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...audioTracks,
  ]);

  const { mimeType, extension } = pickSupportedRecorderMime();
  const recorderOptions: MediaRecorderOptions = {
    videoBitsPerSecond: VIDEO_BITRATE,
    ...(audioMixed ? { audioBitsPerSecond: AUDIO_BITRATE } : {}),
    ...(mimeType ? { mimeType } : {}),
  };

  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(combinedStream, recorderOptions);
  } catch {
    recorder = new MediaRecorder(combinedStream);
  }

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev: BlobEvent) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  const recordingDone = new Promise<Blob>((resolve, reject) => {
    recorder.onerror = () => reject(new Error('MediaRecorder encountered an error while encoding.'));
    recorder.onstop = () => {
      const finalMime =
        recorder.mimeType || mimeType || (extension === 'mp4' ? 'video/mp4' : 'video/webm');
      resolve(new Blob(chunks, { type: finalMime }));
    };
  });

  recorder.start(500);
  if (audioSource) {
    try {
      audioSource.start(0);
    } catch {
      // Ignore if already started
    }
  } else if (synthFallback) {
    try {
      synthFallback.start();
    } catch {
      // Ignore
    }
  }

  const startTime = performance.now();
  let lastReportedPct = 6;

  await new Promise<void>((resolve) => {
    const drawFrame = (now: number) => {
      const elapsed = Math.min(TOTAL_DURATION_MS, now - startTime);
      const sceneIndex = drawInvitationVideoFrame(
        ctx,
        elapsed,
        loadedImages,
        fallbackPalettes,
        template.bgEnd || '#120305',
        particles,
        order,
        brideName,
        groomName
      );

      const pct = Math.min(96, Math.round(8 + (elapsed / TOTAL_DURATION_MS) * 88));
      if (pct !== lastReportedPct) {
        lastReportedPct = pct;
        onProgress(
          pct,
          `Rendering Scene ${sceneIndex + 1} of 4 (${Math.ceil((TOTAL_DURATION_MS - elapsed) / 1000)}s left)...`
        );
      }

      if (elapsed < TOTAL_DURATION_MS) {
        requestAnimationFrame(drawFrame);
      } else {
        resolve();
      }
    };

    requestAnimationFrame(drawFrame);
  });

  onProgress(98, 'Finalizing HD video file...');

  if (audioSource) {
    try {
      audioSource.stop();
    } catch {
      // Ignore
    }
  }
  if (synthFallback) {
    try {
      synthFallback.stop();
    } catch {
      // Ignore
    }
  }
  if (recorder.state !== 'inactive') {
    recorder.stop();
  }

  const blob = await recordingDone;

  combinedStream.getTracks().forEach((t) => t.stop());
  if (audioCtx) {
    try {
      await audioCtx.close();
    } catch {
      // Ignore
    }
  }

  const resolvedMime = blob.type || mimeType || 'video/webm';
  const resolvedExt: 'mp4' | 'webm' = resolvedMime.includes('mp4') ? 'mp4' : 'webm';
  const filename = `InviteCraft-${cleanOrderId}.${resolvedExt}`;

  onProgress(100, 'Video ready!');

  return {
    blob,
    mimeType: resolvedMime,
    extension: resolvedExt,
    filename,
    audioMixed,
  };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/**
 * Renders the customer's exact 30-second 4-scene vertical invitation (1080×1920)
 * onto an offscreen HTML5 <canvas>, encodes H.264 + AAC audio deterministically at 30 fps
 * (900 frames) using WebCodecs + mp4-muxer (fastStart: 'in-memory') for Instagram Reels & WhatsApp,
 * and falls back cleanly to MediaRecorder if VideoEncoder is unavailable.
 */
export async function renderOrderVideoToBlob(
  order: CustomerOrder,
  onProgress: (pct: number, stageLabel: string) => void
): Promise<RenderedVideoResult> {
  if (typeof window === 'undefined') {
    throw new Error('Video rendering is only available in a browser environment.');
  }

  const template = getVideoInviteTemplate(order.templateId);
  const coupleParts = order.coupleNames.split(/&|and|\+/i).map((s) => s.trim());
  const brideName = order.brideName?.trim() || coupleParts[0] || template.defaultBride;
  const groomName = order.groomName?.trim() || coupleParts[1] || template.defaultGroom;

  onProgress(2, `Loading 4 HD ${template.title} scenes...`);

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback serif fonts
    }
  }

  const sceneSources = template.scenes.map((scene) => scene.imageSrc);

  const fallbackPalettesByTemplate: Record<string, [string, string, string][]> = {
    'rajwada-palace': [
      ['#541410', '#2C0806', '#140303'],
      ['#631819', '#340A0D', '#190406'],
      ['#4B190B', '#270C05', '#130502'],
      ['#4B1116', '#25070A', '#120305'],
    ],
    'vrindavan-lotus': [
      ['#4B1228', '#260815', '#13030A'],
      ['#5A1630', '#2D0917', '#17040B'],
      ['#43182B', '#210A15', '#11040A'],
      ['#3C1124', '#1E0712', '#0F0308'],
    ],
    'utsav-celebration': [
      ['#5B3507', '#2E1803', '#170B01'],
      ['#62280D', '#321205', '#180802'],
      ['#4E270A', '#281204', '#130802'],
      ['#3B1822', '#1D0B11', '#0E0508'],
    ],
  };

  const fallbackPalettes: [string, string, string][] =
    fallbackPalettesByTemplate[template.id] ?? [
      ['#4A080C', '#240406', '#120203'],
      ['#560C16', '#2C060B', '#160306'],
      ['#3D1209', '#210904', '#120402'],
      ['#401014', '#200609', '#110305'],
    ];

  const loadedImages = await Promise.all(sceneSources.map((src) => loadSceneImage(src)));
  onProgress(6, 'Preparing soundtrack & 1080×1920 studio canvas...');

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for video rendering.');
  }

  const trackMeta = getVideoMusicTrack(order.musicTrackId || template.defaultMusicTrack);
  const trackIndex = Math.max(
    0,
    VIDEO_MUSIC_TRACKS.findIndex((tr) => tr.id === trackMeta.id)
  );
  const particles = createDustParticles(34);
  const cleanOrderId = sanitizeFileSegment(order.orderId || 'Order');

  // Primary path: WebCodecs (H.264 + AAC) + mp4-muxer with fastStart: 'in-memory'
  const videoConfig = await selectSupportedVideoConfig();
  if (videoConfig) {
    try {
      return await renderWithWebCodecsMp4(
        order,
        template,
        brideName,
        groomName,
        canvas,
        ctx,
        loadedImages,
        fallbackPalettes,
        particles,
        videoConfig,
        trackMeta.src,
        trackIndex,
        `InviteCraft-${cleanOrderId}.mp4`,
        onProgress
      );
    } catch (err) {
      if (typeof MediaRecorder === 'undefined') {
        throw err;
      }
      // Fall through to MediaRecorder only if WebCodecs fails unexpectedly on this device
      onProgress(8, 'Switching to compatibility video encoder...');
    }
  }

  if (typeof MediaRecorder === 'undefined') {
    throw new Error(
      'This browser does not support WebCodecs or MediaRecorder video rendering. Please try Chrome or Safari.'
    );
  }

  return renderWithMediaRecorderFallback(
    order,
    template,
    brideName,
    groomName,
    canvas,
    ctx,
    loadedImages,
    fallbackPalettes,
    particles,
    trackMeta.src,
    trackIndex,
    cleanOrderId,
    onProgress
  );
}
