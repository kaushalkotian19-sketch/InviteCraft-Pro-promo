import QRCode from 'qrcode';
import { StudioConfig, THEMES, ThemeId, clamp } from './types';

export interface StudioAssets {
  images: {
    mandapHero: HTMLImageElement | null;
    sindoorSeal: HTMLImageElement | null;
    verdantBg: HTMLImageElement | null;
    verdantDress: HTMLImageElement | null;
    verdantEnv: HTMLImageElement | null;
    paperTex: HTMLImageElement | null;
    eventHaldi: HTMLImageElement | null;
    eventMehendi: HTMLImageElement | null;
    eventSangeet: HTMLImageElement | null;
    eventWedding: HTMLImageElement | null;
    eventReception: HTMLImageElement | null;
    slotHero: HTMLImageElement | null;
    slotScroll: HTMLImageElement | null;
    slotRsvp: HTMLImageElement | null;
  };
  qrCanvas: HTMLCanvasElement;
  qrUrl: string;
  dispose: () => void;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 5000);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawFallbackQr(canvas: HTMLCanvasElement, url: string) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);
  const cells = 21;
  const pad = Math.round(size * 0.08);
  const cell = (size - pad * 2) / cells;
  ctx.fillStyle = '#1E0A10';

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        if (edge || inner) {
          ctx.fillRect(pad + (c0 + c) * cell, pad + (r0 + r) * cell, cell + 0.4, cell + 0.4);
        }
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, cells - 7);
  drawFinder(cells - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < url.length; i++) {
    hash ^= url.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= cells - 8;
      const inBL = r >= cells - 8 && c < 8;
      if (inTL || inTR || inBL) continue;
      hash = (hash * 1664525 + 1013904223) >>> 0;
      if ((hash >>> 24) % 100 < 52) {
        ctx.fillRect(pad + c * cell, pad + r * cell, cell + 0.3, cell + 0.3);
      }
    }
  }
}

export async function buildQrCanvas(url: string, size = 320): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const fullUrl = url.startsWith('http') ? url : `https://${url}`;
  try {
    await QRCode.toCanvas(canvas, fullUrl, {
      width: size,
      margin: 2,
      color: { dark: '#23090F', light: '#FFFBF5' },
      errorCorrectionLevel: 'M',
    });
  } catch {
    drawFallbackQr(canvas, fullUrl);
  }
  return canvas;
}

export async function preloadStudioAssets(config: StudioConfig): Promise<StudioAssets> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 4000)),
      ]);
    } catch {
      // ignore font loading timeout
    }
  }

  const [
    mandapHero,
    sindoorSeal,
    verdantBg,
    verdantDress,
    verdantEnv,
    paperTex,
    eventHaldi,
    eventMehendi,
    eventSangeet,
    eventWedding,
    eventReception,
    slotHero,
    slotScroll,
    slotRsvp,
    qrCanvas,
  ] = await Promise.all([
    loadImage('/art/sindoor/mandap-hero.png'),
    loadImage('/art/sindoor/wax-seal.png'),
    loadImage('/art/verdant/botanical-bg.jpg'),
    loadImage('/art/verdant/dress-code.png'),
    loadImage('/art/verdant/envelope-art.jpg'),
    loadImage('/art/sindoor/paper-texture.png'),
    loadImage('/art/sindoor/event-haldi.png'),
    loadImage('/art/sindoor/event-mehendi.png'),
    loadImage('/art/sindoor/event-sangeet.png'),
    loadImage('/art/sindoor/event-wedding.png'),
    loadImage('/art/sindoor/event-reception.png'),
    config.screenshots.hero ? loadImage(config.screenshots.hero) : Promise.resolve(null),
    config.screenshots.scroll ? loadImage(config.screenshots.scroll) : Promise.resolve(null),
    config.screenshots.rsvp ? loadImage(config.screenshots.rsvp) : Promise.resolve(null),
    buildQrCanvas(config.copy.urlText, 320),
  ]);

  return {
    images: {
      mandapHero,
      sindoorSeal,
      verdantBg,
      verdantDress,
      verdantEnv,
      paperTex,
      eventHaldi,
      eventMehendi,
      eventSangeet,
      eventWedding,
      eventReception,
      slotHero,
      slotScroll,
      slotRsvp,
    },
    qrCanvas,
    qrUrl: config.copy.urlText,
    dispose: () => {
      // HTMLImageElement & offscreen canvas are GC-eligible; explicit zero-size clears GPU cache
      qrCanvas.width = 0;
      qrCanvas.height = 0;
    },
  };
}

// ---------- Cover-Fit Image Helper ----------

export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 1
) {
  if (!img.naturalWidth || !img.naturalHeight) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) * 0.5;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// ---------- Procedural Mandap / Floral Fallback Illustration ----------

function drawProceduralMandap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  darkInk: string
) {
  ctx.save();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#FBE9D2');
  sky.addColorStop(0.58, '#F2CEAA');
  sky.addColorStop(1, '#E2B48D');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Soft sunset glow
  const sun = ctx.createRadialGradient(x + w * 0.5, y + h * 0.55, 8, x + w * 0.5, y + h * 0.55, w * 0.55);
  sun.addColorStop(0, 'rgba(255, 244, 214, 0.92)');
  sun.addColorStop(1, 'rgba(255, 244, 214, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(x, y, w, h);

  // Arch / Mandap silhouette
  const cx = x + w * 0.5;
  const base = y + h * 0.92;
  ctx.fillStyle = darkInk;
  ctx.globalAlpha = 0.85;
  // Columns
  ctx.fillRect(cx - w * 0.34, base - h * 0.54, w * 0.055, h * 0.54);
  ctx.fillRect(cx + w * 0.285, base - h * 0.54, w * 0.055, h * 0.54);
  // Inner columns
  ctx.fillRect(cx - w * 0.19, base - h * 0.44, w * 0.032, h * 0.44);
  ctx.fillRect(cx + w * 0.158, base - h * 0.44, w * 0.032, h * 0.44);
  // Dome roof
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.39, base - h * 0.54);
  ctx.quadraticCurveTo(cx, base - h * 0.88, cx + w * 0.39, base - h * 0.54);
  ctx.closePath();
  ctx.fill();
  // Kalash spire
  ctx.fillRect(cx - w * 0.014, base - h * 0.78, w * 0.028, h * 0.08);
  ctx.beginPath();
  ctx.arc(cx, base - h * 0.8, w * 0.025, 0, Math.PI * 2);
  ctx.fill();

  // Garland drape
  ctx.globalAlpha = 0.95;
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(3, w * 0.018);
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.31, base - h * 0.52);
  ctx.quadraticCurveTo(cx, base - h * 0.34, cx + w * 0.31, base - h * 0.52);
  ctx.stroke();

  // Marigold dots along garland
  ctx.fillStyle = '#F59E0B';
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const gx = (1 - t) * (1 - t) * (cx - w * 0.31) + 2 * (1 - t) * t * cx + t * t * (cx + w * 0.31);
    const gy = (1 - t) * (1 - t) * (base - h * 0.52) + 2 * (1 - t) * t * (base - h * 0.34) + t * t * (base - h * 0.52);
    ctx.beginPath();
    ctx.arc(gx, gy, w * 0.018, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- Phone Screen Texture Painter (Live CanvasTexture) ----------

export interface PhoneScreenOptions {
  themeId: ThemeId;
  config: StudioConfig;
  assets: StudioAssets;
  mode: 'hero' | 'typing' | 'scroll' | 'ribbon' | 'dress' | 'rsvp';
  progress?: number; // 0..1
  time?: number;
}

export function paintPhoneScreen(canvas: HTMLCanvasElement, opts: PhoneScreenOptions) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const theme = THEMES[opts.themeId];
  const isLight = opts.themeId === 'evermore' || opts.themeId === 'verdant' || opts.themeId === 'sindoor' || opts.themeId === 'mangalya';
  const p = clamp(opts.progress ?? 1);
  const t = opts.time ?? 0;

  // Base surface
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  if (opts.themeId === 'gilded') {
    bg.addColorStop(0, '#1D1A22');
    bg.addColorStop(1, '#0C0A10');
  } else if (opts.themeId === 'evermore') {
    bg.addColorStop(0, '#FFFBF9');
    bg.addColorStop(1, '#F1DFD9');
  } else if (opts.themeId === 'verdant') {
    bg.addColorStop(0, '#F5F2EB');
    bg.addColorStop(1, '#E3E9DE');
  } else if (opts.themeId === 'mangalya') {
    bg.addColorStop(0, '#FFF5E1');
    bg.addColorStop(1, '#F0D6A8');
  } else {
    bg.addColorStop(0, '#FBF3E8');
    bg.addColorStop(1, '#F1DFC7');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle paper texture overlay on light themes
  if (isLight && opts.assets.images.paperTex) {
    drawCoverImage(ctx, opts.assets.images.paperTex, 0, 0, W, H, 0.16);
  }

  // Ornate inner hairline border
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, 20, 20, W - 40, H - 40, 28);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Notch / status bar
  ctx.fillStyle = opts.themeId === 'gilded' ? 'rgba(255,255,255,0.75)' : 'rgba(40,20,18,0.65)';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('9:41', 42, 58);
  roundRectPath(ctx, W * 0.5 - 56, 36, 112, 26, 13);
  ctx.fillStyle = '#0E0D11';
  ctx.fill();

  const textDark = opts.themeId === 'gilded' ? '#F8F3E8' : '#2C1414';
  const textSub = opts.themeId === 'gilded' ? '#CFC1A2' : '#6A4742';

  if (opts.mode === 'typing') {
    // Live editor preview showing "Just type"
    ctx.fillStyle = opts.themeId === 'gilded' ? '#25212B' : '#FFFFFF';
    roundRectPath(ctx, 38, 100, W - 76, 175, 22);
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    const namesFull = opts.config.copy.coupleNames;
    const dateFull = opts.config.copy.dateText;
    const namesChars = Math.ceil(clamp(p * 1.45) * namesFull.length);
    const dateChars = Math.ceil(clamp((p - 0.38) * 1.8) * dateFull.length);
    const cursorOn = Math.floor(t * 2.5) % 2 === 0;

    ctx.textAlign = 'left';
    ctx.font = '600 15px "DM Sans", sans-serif';
    ctx.fillStyle = theme.accent;
    ctx.fillText('COUPLE NAMES', 60, 134);
    ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = textDark;
    ctx.fillText(namesFull.slice(0, namesChars) + (p < 0.7 && cursorOn ? '|' : ''), 60, 168);

    ctx.font = '600 15px "DM Sans", sans-serif';
    ctx.fillStyle = theme.accent;
    ctx.fillText('WEDDING DATE', 60, 210);
    ctx.font = '500 24px "DM Sans", sans-serif';
    ctx.fillStyle = textDark;
    ctx.fillText(dateFull.slice(0, dateChars) + (p >= 0.38 && cursorOn ? '|' : ''), 60, 244);

    // Live generated card preview below
    roundRectPath(ctx, 38, 305, W - 76, H - 355, 28);
    ctx.save();
    ctx.clip();
    if (opts.assets.images.mandapHero && opts.themeId === 'sindoor') {
      drawCoverImage(ctx, opts.assets.images.mandapHero, 38, 305, W - 76, (H - 355) * 0.56);
    } else if (opts.assets.images.verdantBg && opts.themeId === 'verdant') {
      drawCoverImage(ctx, opts.assets.images.verdantBg, 38, 305, W - 76, (H - 355) * 0.56);
    } else {
      drawProceduralMandap(ctx, 38, 305, W - 76, (H - 355) * 0.56, theme.accent, theme.bandColor);
    }
    ctx.fillStyle = opts.themeId === 'gilded' ? '#17151C' : '#FFF9F0';
    ctx.fillRect(38, 305 + (H - 355) * 0.54, W - 76, (H - 355) * 0.48);
    ctx.restore();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, 38, 305, W - 76, H - 355, 28);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 16px "DM Sans", sans-serif';
    ctx.fillText('LIVE 3D PREVIEW', W * 0.5, 678);
    ctx.fillStyle = textDark;
    ctx.font = '400 52px "Great Vibes", "Cormorant Garamond", serif';
    ctx.fillText(namesFull.slice(0, Math.max(1, namesChars)), W * 0.5, 742);
    ctx.fillStyle = textSub;
    ctx.font = '500 22px "DM Sans", sans-serif';
    ctx.fillText(dateFull.slice(0, Math.max(0, dateChars)) || 'Select Date', W * 0.5, 788);
    return;
  }

  if (opts.mode === 'scroll') {
    // Timeline scroll view with uploaded screenshot 2 or event cards
    if (opts.assets.images.slotScroll) {
      roundRectPath(ctx, 28, 86, W - 56, H - 122, 24);
      ctx.save();
      ctx.clip();
      drawCoverImage(ctx, opts.assets.images.slotScroll, 28, 86, W - 56, H - 122);
      ctx.restore();
      return;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 16px "DM Sans", sans-serif';
    ctx.fillText('WEDDING ITINERARY', W * 0.5, 118);
    ctx.fillStyle = textDark;
    ctx.font = '700 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(opts.config.copy.coupleNames, W * 0.5, 158);

    const events = [
      { title: 'Haldi Morning', time: '10:00 AM', img: opts.assets.images.eventHaldi, color: '#F5B041' },
      { title: 'Mehendi & Beats', time: '4:30 PM', img: opts.assets.images.eventMehendi, color: '#52A36F' },
      { title: 'Royal Sangeet', time: '7:30 PM', img: opts.assets.images.eventSangeet, color: '#7D3C98' },
      { title: 'Muhurtham', time: '7:00 PM', img: opts.assets.images.eventWedding, color: '#A93226' },
      { title: 'Grand Reception', time: '8:30 PM', img: opts.assets.images.eventReception, color: '#D4A84F' },
    ];
    const scrollOffset = p * 180;
    ctx.save();
    roundRectPath(ctx, 30, 180, W - 60, H - 230, 20);
    ctx.clip();
    events.forEach((ev, idx) => {
      const cy = 192 + idx * 148 - scrollOffset;
      roundRectPath(ctx, 42, cy, W - 84, 128, 20);
      ctx.fillStyle = opts.themeId === 'gilded' ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.88)';
      ctx.fill();
      ctx.strokeStyle = theme.accent;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Thumbnail
      roundRectPath(ctx, 56, cy + 16, 96, 96, 14);
      ctx.save();
      ctx.clip();
      if (ev.img) {
        drawCoverImage(ctx, ev.img, 56, cy + 16, 96, 96);
      } else {
        ctx.fillStyle = ev.color;
        ctx.fillRect(56, cy + 16, 96, 96);
      }
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = textDark;
      ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(ev.title, 170, cy + 58);
      ctx.fillStyle = textSub;
      ctx.font = '500 20px "DM Sans", sans-serif';
      ctx.fillText(ev.time, 170, cy + 92);
    });
    ctx.restore();
    return;
  }

  if (opts.mode === 'ribbon') {
    // Save-the-Date peel ribbon
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 18px "DM Sans", sans-serif';
    ctx.fillText('PEEL TO REVEAL', W * 0.5, 195);
    ctx.fillStyle = textDark;
    ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Save the Date', W * 0.5, 250);

    // Date tile underneath
    roundRectPath(ctx, 64, 340, W - 128, 220, 26);
    ctx.fillStyle = opts.themeId === 'gilded' ? '#25212B' : '#FFF9F1';
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = theme.sealColor;
    ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(opts.config.copy.dateText, W * 0.5, 442);
    ctx.fillStyle = textSub;
    ctx.font = '500 21px "DM Sans", sans-serif';
    ctx.fillText(opts.config.copy.venueText, W * 0.5, 492);

    // Sliding crimson ribbon
    const slide = p * (W - 40);
    ctx.save();
    roundRectPath(ctx, 64, 340, W - 128, 220, 26);
    ctx.clip();
    ctx.fillStyle = theme.sealColor;
    ctx.fillRect(64 + slide, 340, W - 128, 220);
    ctx.fillStyle = theme.accentSoft;
    ctx.font = '700 22px "DM Sans", sans-serif';
    ctx.fillText('SLIDE RIBBON →', 64 + slide + (W - 128) * 0.5, 458);
    ctx.restore();

    // Countdown row
    const labels = ['DAYS', 'HRS', 'MIN', 'SEC'];
    const vals = ['14', '08', '42', String(19 - (Math.floor(t) % 19)).padStart(2, '0')];
    for (let i = 0; i < 4; i++) {
      const bx = 56 + i * 102;
      roundRectPath(ctx, bx, 628, 90, 96, 18);
      ctx.fillStyle = opts.themeId === 'gilded' ? 'rgba(255,255,255,0.08)' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = textDark;
      ctx.font = '700 32px "DM Sans", sans-serif';
      ctx.fillText(vals[i], bx + 45, 678);
      ctx.fillStyle = theme.accent;
      ctx.font = '600 13px "DM Sans", sans-serif';
      ctx.fillText(labels[i], bx + 45, 706);
    }
    return;
  }

  if (opts.mode === 'dress' || opts.mode === 'rsvp') {
    if (opts.assets.images.slotRsvp) {
      roundRectPath(ctx, 28, 86, W - 56, H - 122, 24);
      ctx.save();
      ctx.clip();
      drawCoverImage(ctx, opts.assets.images.slotRsvp, 28, 86, W - 56, H - 122);
      ctx.restore();
      return;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.accent;
    ctx.font = '600 17px "DM Sans", sans-serif';
    ctx.fillText(opts.mode === 'dress' ? 'DRESS CODE PALETTE' : 'LIVE RSVP TRACKER', W * 0.5, 160);
    ctx.fillStyle = textDark;
    ctx.font = '700 40px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(opts.mode === 'dress' ? 'Royal Festive Attire' : 'Will You Join Us?', W * 0.5, 212);

    if (opts.mode === 'dress') {
      const swatches = ['#7A1525', '#D4A84F', '#2E5B44', '#F5E6CC', '#9B6B63'];
      swatches.forEach((hex, idx) => {
        const cx = 92 + idx * 80;
        ctx.beginPath();
        ctx.arc(cx, 330, 34, 0, Math.PI * 2);
        ctx.fillStyle = hex;
        ctx.fill();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });
      if (opts.assets.images.verdantDress) {
        roundRectPath(ctx, 56, 410, W - 112, 340, 24);
        ctx.save();
        ctx.clip();
        drawCoverImage(ctx, opts.assets.images.verdantDress, 56, 410, W - 112, 340);
        ctx.restore();
      }
    } else {
      roundRectPath(ctx, 56, 290, W - 112, 160, 24);
      ctx.fillStyle = theme.sealColor;
      ctx.fill();
      ctx.fillStyle = '#FFF9F2';
      ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('142 ✓', W * 0.5, 378);
      ctx.font = '500 20px "DM Sans", sans-serif';
      ctx.fillText('Guests Attending', W * 0.5, 420);

      roundRectPath(ctx, 56, 495, W - 112, 74, 37);
      ctx.fillStyle = theme.accent;
      ctx.fill();
      ctx.fillStyle = '#1E080C';
      ctx.font = '700 22px "DM Sans", sans-serif';
      ctx.fillText('Confirm Attendance', W * 0.5, 540);
    }
    return;
  }

  // Default: 'hero' mode
  roundRectPath(ctx, 36, 92, W - 72, H * 0.52, 28);
  ctx.save();
  ctx.clip();
  if (opts.assets.images.slotHero && opts.themeId === opts.config.themeId) {
    drawCoverImage(ctx, opts.assets.images.slotHero, 36, 92, W - 72, H * 0.52);
  } else if (opts.themeId === 'sindoor' && opts.assets.images.mandapHero) {
    drawCoverImage(ctx, opts.assets.images.mandapHero, 36, 92, W - 72, H * 0.52);
  } else if (opts.themeId === 'verdant' && opts.assets.images.verdantBg) {
    drawCoverImage(ctx, opts.assets.images.verdantBg, 36, 92, W - 72, H * 0.52);
  } else if (opts.themeId === 'mangalya' && opts.assets.images.eventWedding) {
    drawCoverImage(ctx, opts.assets.images.eventWedding, 36, 92, W - 72, H * 0.52);
  } else if (opts.themeId === 'gilded' && opts.assets.images.eventReception) {
    drawCoverImage(ctx, opts.assets.images.eventReception, 36, 92, W - 72, H * 0.52);
  } else {
    drawProceduralMandap(ctx, 36, 92, W - 72, H * 0.52, theme.accent, theme.bandColor);
  }
  ctx.restore();
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 3;
  roundRectPath(ctx, 36, 92, W - 72, H * 0.52, 28);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.accent;
  ctx.font = '600 17px "DM Sans", sans-serif';
  ctx.fillText(theme.name.toUpperCase(), W * 0.5, H * 0.68);

  ctx.fillStyle = textDark;
  ctx.font = '400 56px "Great Vibes", "Cormorant Garamond", serif';
  ctx.fillText(opts.config.copy.coupleNames, W * 0.5, H * 0.75);

  ctx.fillStyle = textSub;
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText(opts.config.copy.dateText, W * 0.5, H * 0.805);
  ctx.font = '500 19px "DM Sans", sans-serif';
  ctx.fillText(opts.config.copy.venueText, W * 0.5, H * 0.84);

  roundRectPath(ctx, W * 0.5 - 120, H * 0.88, 240, 54, 27);
  ctx.fillStyle = theme.sealColor;
  ctx.fill();
  ctx.fillStyle = '#FFF8EE';
  ctx.font = '700 18px "DM Sans", sans-serif';
  ctx.fillText('OPEN INVITATION', W * 0.5, H * 0.88 + 34);
}

// ---------- Conveyor / Envelope Inner Card Texture ----------

export function createInviteCardCanvas(config: StudioConfig, assets: StudioAssets): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  if (assets.images.slotHero) {
    drawCoverImage(ctx, assets.images.slotHero, 0, 0, 512, 700);
    return canvas;
  }

  const grad = ctx.createLinearGradient(0, 0, 0, 700);
  grad.addColorStop(0, '#FFF8EE');
  grad.addColorStop(1, '#F2DFC5');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 700);

  if (assets.images.paperTex) {
    drawCoverImage(ctx, assets.images.paperTex, 0, 0, 512, 700, 0.22);
  }

  ctx.strokeStyle = '#C99A40';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 20, 20, 472, 660, 18);
  ctx.stroke();

  roundRectPath(ctx, 42, 42, 428, 320, 14);
  ctx.save();
  ctx.clip();
  if (assets.images.mandapHero) {
    drawCoverImage(ctx, assets.images.mandapHero, 42, 42, 428, 320);
  } else {
    drawProceduralMandap(ctx, 42, 42, 428, 320, '#D4A84F', '#6E111E');
  }
  ctx.restore();
  ctx.strokeStyle = '#D4A84F';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, 42, 42, 428, 320, 14);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8B1522';
  ctx.font = '600 16px "DM Sans", sans-serif';
  ctx.fillText('TOGETHER WITH THEIR FAMILIES', 256, 412);

  ctx.fillStyle = '#3B0E17';
  ctx.font = '400 58px "Great Vibes", "Cormorant Garamond", serif';
  ctx.fillText(config.copy.coupleNames, 256, 488);

  ctx.strokeStyle = '#D4A84F';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(156, 516);
  ctx.lineTo(356, 516);
  ctx.stroke();

  ctx.fillStyle = '#6B242F';
  ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(config.copy.dateText, 256, 566);

  ctx.fillStyle = '#70514A';
  ctx.font = '500 21px "DM Sans", sans-serif';
  ctx.fillText(config.copy.venueText, 256, 610);

  ctx.fillStyle = '#9C7330';
  ctx.font = '600 15px "DM Sans", sans-serif';
  ctx.fillText('INVITECRAFT PRO • 3D EDITION', 256, 656);

  return canvas;
}

export function createWaxSealTexture(assets: StudioAssets): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const rad = ctx.createRadialGradient(110, 96, 12, 128, 128, 128);
  rad.addColorStop(0, '#B52432');
  rad.addColorStop(0.65, '#8A1420');
  rad.addColorStop(1, '#580B12');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 256, 256);

  if (assets.images.sindoorSeal) {
    drawCoverImage(ctx, assets.images.sindoorSeal, 0, 0, 256, 256, 0.72);
  }

  ctx.strokeStyle = '#E6C267';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 86, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#F3D792';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('IC', 128, 132);

  return canvas;
}
