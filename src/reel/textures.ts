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
  grainCanvas: HTMLCanvasElement;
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

function buildGrainCanvas(): HTMLCanvasElement {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  let s = 13379;
  for (let i = 0; i < data.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = (s >>> 24) & 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

export async function buildQrCanvas(url: string, size = 320): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const fullUrl = url.startsWith('http') ? url : `https://${url}`;
  try {
    await QRCode.toCanvas(canvas, fullUrl, {
      width: size,
      margin: 1,
      color: { dark: '#240A10', light: '#FFFFFF' },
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

  const grainCanvas = buildGrainCanvas();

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
    grainCanvas,
    qrUrl: config.copy.urlText,
    dispose: () => {
      qrCanvas.width = 0;
      qrCanvas.height = 0;
      grainCanvas.width = 0;
      grainCanvas.height = 0;
    },
  };
}

// ---------- Vector & Image Helpers ----------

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
  ctx.globalAlpha *= alpha;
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

// ---------- Elegant Editorial Mandap Arch Fallback ----------

export function drawEditorialMandapFallback(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  darkBg: boolean
) {
  ctx.save();
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  if (darkBg) {
    bg.addColorStop(0, '#161B2B');
    bg.addColorStop(1, '#0A0D16');
  } else {
    bg.addColorStop(0, '#FBF1E3');
    bg.addColorStop(0.6, '#F0D8B8');
    bg.addColorStop(1, '#DEC09A');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  const glow = ctx.createRadialGradient(
    x + w * 0.5,
    y + h * 0.45,
    4,
    x + w * 0.5,
    y + h * 0.45,
    w * 0.55
  );
  glow.addColorStop(0, darkBg ? 'rgba(224,186,99,0.22)' : 'rgba(255,248,232,0.85)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);

  // Delicate architectural pointed arch linework
  const cx = x + w * 0.5;
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.5, w * 0.006);
  ctx.globalAlpha = darkBg ? 0.72 : 0.6;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.16, y + h * 0.92);
  ctx.lineTo(x + w * 0.16, y + h * 0.46);
  ctx.quadraticCurveTo(x + w * 0.16, y + h * 0.18, cx, y + h * 0.12);
  ctx.quadraticCurveTo(x + w * 0.84, y + h * 0.18, x + w * 0.84, y + h * 0.46);
  ctx.lineTo(x + w * 0.84, y + h * 0.92);
  ctx.stroke();

  ctx.globalAlpha = darkBg ? 0.35 : 0.35;
  ctx.lineWidth = Math.max(1, w * 0.003);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.21, y + h * 0.92);
  ctx.lineTo(x + w * 0.21, y + h * 0.48);
  ctx.quadraticCurveTo(x + w * 0.21, y + h * 0.24, cx, y + h * 0.19);
  ctx.quadraticCurveTo(x + w * 0.79, y + h * 0.24, x + w * 0.79, y + h * 0.48);
  ctx.lineTo(x + w * 0.79, y + h * 0.92);
  ctx.stroke();

  // Lotus / star finial
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, y + h * 0.12, Math.max(3, w * 0.012), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------- Theme-Authentic Phone Screen Renderer ----------

export interface ThemeScreenSpec {
  screenBgTop: string;
  screenBgBottom: string;
  isDark: boolean;
  headerBg: string;
  headerText: string;
  primaryText: string;
  secondaryText: string;
  accent: string;
  buttonBg: string;
  buttonText: string;
  border: string;
  eyebrow: string;
}

export function getThemeScreenSpec(themeId: ThemeId): ThemeScreenSpec {
  switch (themeId) {
    case 'gilded':
      return {
        screenBgTop: '#0C101B',
        screenBgBottom: '#07090F',
        isDark: true,
        headerBg: '#121828',
        headerText: '#E0BA63',
        primaryText: '#F8F1DF',
        secondaryText: '#B7AB90',
        accent: '#E0BA63',
        buttonBg: '#E0BA63',
        buttonText: '#0C101B',
        border: 'rgba(224,186,99,0.52)',
        eyebrow: 'MIDNIGHT GALA EDITION',
      };
    case 'verdant':
      return {
        screenBgTop: '#F3F5EF',
        screenBgBottom: '#E4EBE0',
        isDark: false,
        headerBg: '#174530',
        headerText: '#ECE5D3',
        primaryText: '#143324',
        secondaryText: '#496354',
        accent: '#174530',
        buttonBg: '#174530',
        buttonText: '#F5F2EA',
        border: 'rgba(23,69,48,0.42)',
        eyebrow: 'BOTANICAL HEIRLOOM',
      };
    case 'mangalya':
      return {
        screenBgTop: '#FFF6E6',
        screenBgBottom: '#F1DCBA',
        isDark: false,
        headerBg: '#5C1120',
        headerText: '#F3D28B',
        primaryText: '#3A0E17',
        secondaryText: '#6F483B',
        accent: '#B58129',
        buttonBg: '#6B1226',
        buttonText: '#FFF3DC',
        border: 'rgba(181,129,41,0.58)',
        eyebrow: 'SACRED TEMPLE EDITION',
      };
    case 'evermore':
      return {
        screenBgTop: '#F7EDE9',
        screenBgBottom: '#EBDBD4',
        isDark: false,
        headerBg: '#EFE0DA',
        headerText: '#7D514B',
        primaryText: '#3D2522',
        secondaryText: '#7B5B55',
        accent: '#9B6B63',
        buttonBg: '#9B6B63',
        buttonText: '#FFFBF9',
        border: 'rgba(155,107,99,0.42)',
        eyebrow: 'BLUSH & ROSE BRONZE',
      };
    case 'sindoor':
    default:
      return {
        screenBgTop: '#FAF7F2',
        screenBgBottom: '#EFE4D3',
        isDark: false,
        headerBg: '#FAF7F2',
        headerText: '#8B1528',
        primaryText: '#2F0D14',
        secondaryText: '#6C4742',
        accent: '#C4953B',
        buttonBg: '#8B1528',
        buttonText: '#FFF8F0',
        border: 'rgba(196,149,59,0.5)',
        eyebrow: 'SINDOOR & MARIGOLD',
      };
  }
}

export interface PhoneScreenRenderOpts {
  themeId: ThemeId;
  config: StudioConfig;
  assets: StudioAssets;
  mode: 'hero' | 'typing' | 'scroll' | 'ribbon' | 'dress' | 'rsvp';
  progress?: number;
  time?: number;
}

export function drawPhoneScreenContent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  W: number,
  H: number,
  opts: PhoneScreenRenderOpts
) {
  const spec = getThemeScreenSpec(opts.themeId);
  const p = clamp(opts.progress ?? 1);
  const t = opts.time ?? 0;
  const u = W / 500; // normalized design unit

  // Background fill
  const bg = ctx.createLinearGradient(x, y, x, y + H);
  bg.addColorStop(0, spec.screenBgTop);
  bg.addColorStop(1, spec.screenBgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, W, H);

  // Subtle paper texture only on light editorial themes (never wash out Verdant or Gilded)
  if (!spec.isDark && opts.themeId !== 'verdant' && opts.assets.images.paperTex) {
    drawCoverImage(ctx, opts.assets.images.paperTex, x, y, W, H, 0.14);
  }

  // Hairline ornamental frame
  ctx.strokeStyle = spec.border;
  ctx.lineWidth = Math.max(1, 1.5 * u);
  roundRectPath(ctx, x + 16 * u, y + 16 * u, W - 32 * u, H - 32 * u, 26 * u);
  ctx.stroke();

  // Status bar time
  ctx.fillStyle = spec.isDark ? 'rgba(248,241,223,0.78)' : 'rgba(42,20,20,0.68)';
  ctx.font = `600 ${Math.round(16 * u)}px "DM Sans", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', x + 36 * u, y + 40 * u);

  // Mode: High-contrast live typing editor
  if (opts.mode === 'typing') {
    const pad = 32 * u;
    const cardW = W - pad * 2;
    const namesFull = opts.config.copy.coupleNames;
    const dateFull = opts.config.copy.dateText;
    const venueFull = opts.config.copy.venueText;
    const namesCount = Math.ceil(clamp(p * 1.45) * namesFull.length);
    const dateCount = Math.ceil(clamp((p - 0.35) * 1.8) * dateFull.length);
    const cursorOn = Math.floor(t * 2.4) % 2 === 0;

    // Input card with ultra-crisp dark ink contrast
    roundRectPath(ctx, x + pad, y + 84 * u, cardW, 206 * u, 22 * u);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#C99A40';
    ctx.lineWidth = 1.6 * u;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#8B1528';
    ctx.font = `700 ${Math.round(14 * u)}px "DM Sans", sans-serif`;
    ctx.fillText('COUPLE NAMES', x + pad + 22 * u, y + 118 * u);
    ctx.fillStyle = '#1E080D';
    ctx.font = `700 ${Math.round(33 * u)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(
      namesFull.slice(0, namesCount) + (p < 0.55 && cursorOn ? '|' : ''),
      x + pad + 22 * u,
      y + 158 * u
    );

    ctx.strokeStyle = 'rgba(139,21,40,0.14)';
    ctx.lineWidth = 1 * u;
    ctx.beginPath();
    ctx.moveTo(x + pad + 22 * u, y + 178 * u);
    ctx.lineTo(x + pad + cardW - 22 * u, y + 178 * u);
    ctx.stroke();

    ctx.fillStyle = '#8B1528';
    ctx.font = `700 ${Math.round(14 * u)}px "DM Sans", sans-serif`;
    ctx.fillText('WEDDING DATE  •  VENUE', x + pad + 22 * u, y + 208 * u);
    ctx.fillStyle = '#1E080D';
    ctx.font = `600 ${Math.round(23 * u)}px "DM Sans", sans-serif`;
    ctx.fillText(
      dateFull.slice(0, dateCount) + (p >= 0.35 && p < 0.9 && cursorOn ? '|' : ''),
      x + pad + 22 * u,
      y + 240 * u
    );
    ctx.fillStyle = '#4B2A2C';
    ctx.font = `500 ${Math.round(17 * u)}px "DM Sans", sans-serif`;
    ctx.fillText(venueFull, x + pad + 22 * u, y + 269 * u);

    // Live generated card preview below input
    const pvY = y + 320 * u;
    const pvH = H - 356 * u;
    ctx.save();
    roundRectPath(ctx, x + pad, pvY, cardW, pvH, 24 * u);
    ctx.clip();

    const imgH = pvH * 0.58;
    const img =
      opts.assets.images.slotHero ||
      opts.assets.images.mandapHero ||
      opts.assets.images.eventWedding;
    if (img) {
      drawCoverImage(ctx, img, x + pad, pvY, cardW, imgH);
    } else {
      drawEditorialMandapFallback(ctx, x + pad, pvY, cardW, imgH, '#C99A40', false);
    }
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(x + pad, pvY + imgH - 2, cardW, pvH - imgH + 4);
    ctx.restore();

    ctx.strokeStyle = '#C99A40';
    ctx.lineWidth = 1.6 * u;
    roundRectPath(ctx, x + pad, pvY, cardW, pvH, 24 * u);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#8B1528';
    ctx.font = `700 ${Math.round(13 * u)}px "DM Sans", sans-serif`;
    ctx.fillText('LIVE INVITATION PREVIEW', x + W * 0.5, pvY + pvH * 0.67);

    ctx.fillStyle = '#24090F';
    ctx.font = `400 ${Math.round(52 * u)}px "Great Vibes", "Cormorant Garamond", serif`;
    ctx.fillText(namesFull.slice(0, Math.max(1, namesCount)), x + W * 0.5, pvY + pvH * 0.79);

    ctx.fillStyle = '#5D393B';
    ctx.font = `600 ${Math.round(21 * u)}px "DM Sans", sans-serif`;
    ctx.fillText(
      dateFull.slice(0, Math.max(0, dateCount)) || opts.config.copy.dateText,
      x + W * 0.5,
      pvY + pvH * 0.88
    );
    return;
  }

  // Mode: Event Timeline Scroll
  if (opts.mode === 'scroll') {
    if (opts.assets.images.slotScroll) {
      roundRectPath(ctx, x + 22 * u, y + 72 * u, W - 44 * u, H - 102 * u, 22 * u);
      ctx.save();
      ctx.clip();
      drawCoverImage(ctx, opts.assets.images.slotScroll, x + 22 * u, y + 72 * u, W - 44 * u, H - 102 * u);
      ctx.restore();
      return;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = spec.accent;
    ctx.font = `700 ${Math.round(14 * u)}px "DM Sans", sans-serif`;
    ctx.fillText('WEDDING ITINERARY', x + W * 0.5, y + 106 * u);
    ctx.fillStyle = spec.primaryText;
    ctx.font = `700 ${Math.round(36 * u)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(opts.config.copy.coupleNames, x + W * 0.5, y + 148 * u);

    const events = [
      { title: 'Haldi Morning', time: '10:00 AM', img: opts.assets.images.eventHaldi, dot: '#E2A02E' },
      { title: 'Mehendi & Beats', time: '4:30 PM', img: opts.assets.images.eventMehendi, dot: '#3E8E5A' },
      { title: 'Royal Sangeet', time: '7:30 PM', img: opts.assets.images.eventSangeet, dot: '#7B3C8D' },
      { title: 'Muhurtham', time: '7:00 PM', img: opts.assets.images.eventWedding, dot: '#8B1528' },
      { title: 'Grand Reception', time: '8:30 PM', img: opts.assets.images.eventReception, dot: '#C99A40' },
    ];
    const scrollOff = p * 140 * u;
    ctx.save();
    roundRectPath(ctx, x + 22 * u, y + 170 * u, W - 44 * u, H - 204 * u, 18 * u);
    ctx.clip();
    events.forEach((ev, idx) => {
      const cy = y + 186 * u + idx * 142 * u - scrollOff;
      roundRectPath(ctx, x + 34 * u, cy, W - 68 * u, 122 * u, 18 * u);
      ctx.fillStyle = spec.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.92)';
      ctx.fill();
      ctx.strokeStyle = spec.border;
      ctx.lineWidth = 1.2 * u;
      ctx.stroke();

      roundRectPath(ctx, x + 48 * u, cy + 14 * u, 94 * u, 94 * u, 14 * u);
      ctx.save();
      ctx.clip();
      if (ev.img) {
        drawCoverImage(ctx, ev.img, x + 48 * u, cy + 14 * u, 94 * u, 94 * u);
      } else {
        ctx.fillStyle = ev.dot;
        ctx.fillRect(x + 48 * u, cy + 14 * u, 94 * u, 94 * u);
      }
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = spec.primaryText;
      ctx.font = `700 ${Math.round(28 * u)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(ev.title, x + 160 * u, cy + 56 * u);
      ctx.fillStyle = spec.secondaryText;
      ctx.font = `500 ${Math.round(19 * u)}px "DM Sans", sans-serif`;
      ctx.fillText(ev.time, x + 160 * u, cy + 88 * u);
    });
    ctx.restore();
    return;
  }

  // Mode: Save-the-Date Ribbon Peel
  if (opts.mode === 'ribbon') {
    ctx.textAlign = 'center';
    ctx.fillStyle = spec.accent;
    ctx.font = `700 ${Math.round(15 * u)}px "DM Sans", sans-serif`;
    ctx.fillText('PEEL TO REVEAL', x + W * 0.5, y + 175 * u);
    ctx.fillStyle = spec.primaryText;
    ctx.font = `700 ${Math.round(46 * u)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText('Save the Date', x + W * 0.5, y + 232 * u);

    const bx = x + 52 * u;
    const bw = W - 104 * u;
    const by = y + 318 * u;
    const bh = 210 * u;
    roundRectPath(ctx, bx, by, bw, bh, 24 * u);
    ctx.fillStyle = spec.isDark ? '#141B2B' : '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 2 * u;
    ctx.stroke();

    ctx.fillStyle = spec.primaryText;
    ctx.font = `700 ${Math.round(44 * u)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(opts.config.copy.dateText, x + W * 0.5, by + 98 * u);
    ctx.fillStyle = spec.secondaryText;
    ctx.font = `500 ${Math.round(20 * u)}px "DM Sans", sans-serif`;
    ctx.fillText(opts.config.copy.venueText, x + W * 0.5, by + 145 * u);

    const slide = p * bw * 1.1;
    ctx.save();
    roundRectPath(ctx, bx, by, bw, bh, 24 * u);
    ctx.clip();
    ctx.fillStyle = '#8B1528';
    ctx.fillRect(bx + slide, by, bw, bh);
    ctx.fillStyle = '#F3D792';
    ctx.font = `700 ${Math.round(20 * u)}px "DM Sans", sans-serif`;
    ctx.fillText('PEEL RIBBON →', bx + slide + bw * 0.5, by + bh * 0.52);
    ctx.restore();

    const labels = ['DAYS', 'HRS', 'MIN', 'SEC'];
    const vals = ['14', '08', '42', String(17 - (Math.floor(t) % 17)).padStart(2, '0')];
    for (let i = 0; i < 4; i++) {
      const tx = x + 46 * u + i * 105 * u;
      roundRectPath(ctx, tx, y + 604 * u, 92 * u, 98 * u, 16 * u);
      ctx.fillStyle = spec.isDark ? 'rgba(255,255,255,0.06)' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = spec.border;
      ctx.lineWidth = 1.4 * u;
      ctx.stroke();
      ctx.fillStyle = spec.primaryText;
      ctx.font = `700 ${Math.round(30 * u)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(vals[i], tx + 46 * u, y + 650 * u);
      ctx.fillStyle = spec.accent;
      ctx.font = `600 ${Math.round(12 * u)}px "DM Sans", sans-serif`;
      ctx.fillText(labels[i], tx + 46 * u, y + 682 * u);
    }
    return;
  }

  // Mode: Dress Code / RSVP
  if (opts.mode === 'dress' || opts.mode === 'rsvp') {
    if (opts.assets.images.slotRsvp) {
      roundRectPath(ctx, x + 22 * u, y + 72 * u, W - 44 * u, H - 102 * u, 22 * u);
      ctx.save();
      ctx.clip();
      drawCoverImage(ctx, opts.assets.images.slotRsvp, x + 22 * u, y + 72 * u, W - 44 * u, H - 102 * u);
      ctx.restore();
      return;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = spec.accent;
    ctx.font = `700 ${Math.round(15 * u)}px "DM Sans", sans-serif`;
    ctx.fillText(
      opts.mode === 'dress' ? 'DRESS CODE PALETTE' : 'LIVE RSVP TRACKER',
      x + W * 0.5,
      y + 150 * u
    );
    ctx.fillStyle = spec.primaryText;
    ctx.font = `700 ${Math.round(38 * u)}px "Cormorant Garamond", Georgia, serif`;
    ctx.fillText(
      opts.mode === 'dress' ? 'Royal Festive Attire' : 'Will You Join Us?',
      x + W * 0.5,
      y + 204 * u
    );

    if (opts.mode === 'dress') {
      const swatches = ['#7A1525', '#D4A84F', '#174530', '#EFE2CC'];
      swatches.forEach((hex, idx) => {
        const cx = x + W * 0.5 + (idx - 1.5) * 86 * u;
        ctx.beginPath();
        ctx.arc(cx, y + 322 * u, 34 * u, 0, Math.PI * 2);
        ctx.fillStyle = hex;
        ctx.fill();
        ctx.strokeStyle = spec.accent;
        ctx.lineWidth = 2 * u;
        ctx.stroke();
      });
      if (opts.assets.images.verdantDress) {
        roundRectPath(ctx, x + 48 * u, y + 402 * u, W - 96 * u, 340 * u, 22 * u);
        ctx.save();
        ctx.clip();
        drawCoverImage(ctx, opts.assets.images.verdantDress, x + 48 * u, y + 402 * u, W - 96 * u, 340 * u);
        ctx.restore();
      }
    } else {
      roundRectPath(ctx, x + 52 * u, y + 290 * u, W - 104 * u, 165 * u, 24 * u);
      ctx.fillStyle = spec.buttonBg;
      ctx.fill();
      ctx.fillStyle = spec.buttonText;
      ctx.font = `700 ${Math.round(58 * u)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText('142 ✓', x + W * 0.5, y + 374 * u);
      ctx.font = `600 ${Math.round(18 * u)}px "DM Sans", sans-serif`;
      ctx.fillText('Guests Attending', x + W * 0.5, y + 422 * u);
    }
    return;
  }

  // Default: Theme-Authentic Hero Cover
  // Mangalya & Verdant get distinct architectural top headers; Gilded Night stays true obsidian
  const hasTopBand = opts.themeId === 'mangalya' || opts.themeId === 'verdant';
  if (hasTopBand) {
    ctx.save();
    roundRectPath(ctx, x + 26 * u, y + 66 * u, W - 52 * u, 60 * u, 14 * u);
    ctx.fillStyle = spec.headerBg;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = spec.headerText;
    ctx.font = `700 ${Math.round(15 * u)}px "DM Sans", sans-serif`;
    ctx.fillText(spec.eyebrow, x + W * 0.5, y + 96 * u);
    ctx.restore();
  }

  const artX = x + 30 * u;
  const artY = hasTopBand ? y + 140 * u : y + 76 * u;
  const artW = W - 60 * u;
  const artH = hasTopBand ? H * 0.44 : H * 0.51;

  ctx.save();
  roundRectPath(ctx, artX, artY, artW, artH, 24 * u);
  ctx.clip();

  if (opts.assets.images.slotHero && opts.themeId === opts.config.themeId) {
    drawCoverImage(ctx, opts.assets.images.slotHero, artX, artY, artW, artH);
  } else if (opts.themeId === 'sindoor' && opts.assets.images.mandapHero) {
    drawCoverImage(ctx, opts.assets.images.mandapHero, artX, artY, artW, artH);
  } else if (opts.themeId === 'verdant' && opts.assets.images.verdantBg) {
    drawCoverImage(ctx, opts.assets.images.verdantBg, artX, artY, artW, artH);
  } else if (opts.themeId === 'mangalya' && opts.assets.images.eventWedding) {
    drawCoverImage(ctx, opts.assets.images.eventWedding, artX, artY, artW, artH);
  } else if (opts.themeId === 'gilded' && opts.assets.images.eventReception) {
    drawCoverImage(ctx, opts.assets.images.eventReception, artX, artY, artW, artH);
  } else {
    drawEditorialMandapFallback(ctx, artX, artY, artW, artH, spec.accent, spec.isDark);
  }

  // Soft vignette mask on Gilded Night so reception art blends seamlessly into obsidian screen
  if (opts.themeId === 'gilded') {
    const vig = ctx.createRadialGradient(
      artX + artW * 0.5,
      artY + artH * 0.42,
      artW * 0.14,
      artX + artW * 0.5,
      artY + artH * 0.5,
      artW * 0.72
    );
    vig.addColorStop(0, 'rgba(12,16,27,0.0)');
    vig.addColorStop(0.75, 'rgba(12,16,27,0.48)');
    vig.addColorStop(1, 'rgba(12,16,27,0.92)');
    ctx.fillStyle = vig;
    ctx.fillRect(artX, artY, artW, artH);
  }
  ctx.restore();

  ctx.strokeStyle = spec.border;
  ctx.lineWidth = Math.max(1.2, 1.8 * u);
  roundRectPath(ctx, artX, artY, artW, artH, 24 * u);
  ctx.stroke();

  // Bottom editorial lockup inside phone
  const lockY = artY + artH;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  if (!hasTopBand) {
    ctx.fillStyle = spec.accent;
    ctx.font = `700 ${Math.round(14 * u)}px "DM Sans", sans-serif`;
    ctx.fillText(spec.eyebrow, x + W * 0.5, lockY + 42 * u);
  }

  ctx.fillStyle = spec.primaryText;
  ctx.font = `400 ${Math.round(54 * u)}px "Great Vibes", "Cormorant Garamond", serif`;
  ctx.fillText(opts.config.copy.coupleNames, x + W * 0.5, lockY + (hasTopBand ? 66 : 96) * u);

  ctx.fillStyle = spec.secondaryText;
  ctx.font = `600 ${Math.round(20 * u)}px "DM Sans", sans-serif`;
  ctx.fillText(opts.config.copy.dateText, x + W * 0.5, lockY + (hasTopBand ? 106 : 138) * u);

  ctx.font = `500 ${Math.round(17 * u)}px "DM Sans", sans-serif`;
  ctx.fillText(opts.config.copy.venueText, x + W * 0.5, lockY + (hasTopBand ? 134 : 168) * u);

  const btnW = 248 * u;
  const btnH = 52 * u;
  const btnY = y + H - 88 * u;
  roundRectPath(ctx, x + W * 0.5 - btnW * 0.5, btnY, btnW, btnH, btnH * 0.5);
  ctx.fillStyle = spec.buttonBg;
  ctx.fill();
  ctx.fillStyle = spec.buttonText;
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(16 * u)}px "DM Sans", sans-serif`;
  ctx.fillText('OPEN INVITATION', x + W * 0.5, btnY + btnH * 0.5 + 1);
}

// ---------- Upright Wax Seal Helper (for Envelope Unbox) ----------

export function drawWaxSealBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);

  // Drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(30,6,10,0.42)';
  ctx.shadowBlur = radius * 0.55;
  ctx.shadowOffsetY = radius * 0.16;

  // Gently scalloped organic wax rim
  ctx.beginPath();
  const lobes = 16;
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = radius * (1 + Math.sin(a * lobes) * 0.045);
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const sealGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.28, radius * 0.1, 0, 0, radius * 1.1);
  sealGrad.addColorStop(0, '#B52438');
  sealGrad.addColorStop(0.6, '#841222');
  sealGrad.addColorStop(1, '#520912');
  ctx.fillStyle = sealGrad;
  ctx.fill();
  ctx.restore();

  // Inner embossed gold ring
  ctx.strokeStyle = 'rgba(232,196,112,0.82)';
  ctx.lineWidth = Math.max(1.5, radius * 0.065);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp upright "IC" monogram
  ctx.fillStyle = '#F6DC99';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(radius * 0.72)}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText('IC', 0, radius * 0.05);

  ctx.restore();
}

export function getThemePaletteSafe(themeId: ThemeId) {
  return THEMES[themeId] ?? THEMES.sindoor;
}
