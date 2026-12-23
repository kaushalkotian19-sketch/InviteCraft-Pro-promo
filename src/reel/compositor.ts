import {
  StudioAssets,
  drawCoverImage,
  drawEditorialMandapFallback,
  drawPhoneScreenContent,
  drawWaxSealBadge,
  getThemePaletteSafe,
  roundRectPath,
} from './textures';
import { getActiveScene, getThemeFlipSegment } from './timeline';
import {
  StudioConfig,
  ThemeId,
  Timeline,
  clamp,
  dampedSpring,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  lerp,
  sceneLocal,
  seededRand,
} from './types';

// ---------- Soft Blurred Golden Bokeh Dust Motes (zero flat ovals) ----------

interface DustMote {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  brightness: number;
}

const DUST_MOTES: DustMote[] = (() => {
  const rnd = seededRand(8821);
  const list: DustMote[] = [];
  for (let i = 0; i < 34; i++) {
    list.push({
      x: rnd(),
      y: rnd(),
      radius: 0.008 + rnd() * 0.032,
      speedY: 0.012 + rnd() * 0.024,
      driftX: 0.006 + rnd() * 0.016,
      phase: rnd() * Math.PI * 2,
      brightness: 0.16 + rnd() * 0.42,
    });
  }
  return list;
})();

const EXACT_PRICING = 'Express Card ₹99 • 3D Video ₹399 • Websites from ₹799 • Combo ₹1,199';

function drawSpotlightBackdrop(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  innerColor: string,
  outerColor: string,
  spotYFrac: number,
  t: number,
  warmGlowColor = 'rgba(224,186,99,0.12)'
) {
  const base = ctx.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, innerColor);
  base.addColorStop(1, outerColor);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);

  const sx = W * (0.5 + Math.sin(t * 0.22) * 0.035);
  const sy = H * spotYFrac;
  const r = Math.max(W, H) * 0.64;
  const rad = ctx.createRadialGradient(sx, sy, r * 0.03, sx, sy, r);
  rad.addColorStop(0, warmGlowColor);
  rad.addColorStop(0.45, 'rgba(0,0,0,0.0)');
  rad.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);
}

function drawBokehDust(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  rgb = '243,215,146',
  globalOpacity = 0.45
) {
  const minDim = Math.min(W, H);
  ctx.save();
  for (const m of DUST_MOTES) {
    const px = ((m.x + Math.sin(t * 0.38 + m.phase) * m.driftX + 1) % 1) * W;
    const py = ((m.y - t * m.speedY) % 1 + 1) % 1 * H;
    const r = m.radius * minDim;
    const pulse = 0.65 + 0.35 * Math.sin(t * 1.15 + m.phase);
    const alpha = m.brightness * pulse * globalOpacity;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, r);
    grad.addColorStop(0, `rgba(255,248,225,${alpha})`);
    grad.addColorStop(0.35, `rgba(${rgb},${alpha * 0.52})`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFilmGrain(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  assets: StudioAssets,
  t: number,
  alpha = 0.025
) {
  if (!assets.grainCanvas.width) return;
  const pat = ctx.createPattern(assets.grainCanvas, 'repeat');
  if (!pat) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const ox = Math.floor((t * 37) % 192);
  const oy = Math.floor((t * 23) % 192);
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pat;
  ctx.fillRect(ox, oy, W + 192, H + 192);
  ctx.restore();
}

function drawGoldHairline(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  maxWidth: number,
  progress: number,
  color = '#E0BA63'
) {
  const p = easeOutExpo(clamp(progress));
  if (p <= 0.01) return;
  const w = maxWidth * p;
  ctx.save();
  const g = ctx.createLinearGradient(cx - w / 2, y, cx + w / 2, y);
  g.addColorStop(0, 'rgba(224,186,99,0)');
  g.addColorStop(0.2, color);
  g.addColorStop(0.5, '#FFF3CC');
  g.addColorStop(0.8, color);
  g.addColorStop(1, 'rgba(224,186,99,0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - w / 2, y, w, Math.max(1.2, maxWidth * 0.0045));
  ctx.restore();
}

function drawMaskedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  progress: number,
  boxH: number,
  align: CanvasTextAlign = 'center'
) {
  const p = easeOutExpo(clamp(progress));
  if (p <= 0.005) return;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.beginPath();
  ctx.rect(0, y - boxH * 0.92, ctx.canvas.width, boxH * 1.24);
  ctx.clip();
  ctx.globalAlpha = clamp(p * 1.45);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + (1 - p) * boxH * 0.52);
  ctx.restore();
}

function drawHeaderZone(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  title: string,
  subtitle: string,
  progress: number,
  darkBg: boolean,
  accentColor = '#E0BA63'
) {
  const unit = Math.min(W, H);
  const titleY = H * 0.098;
  const subY = H * 0.148;
  const lineY = H * 0.114;

  // Strictly confined inside top 0%–20% safe zone
  drawMaskedText(
    ctx,
    title,
    W * 0.5,
    titleY,
    `700 ${Math.round(unit * (W > H ? 0.068 : 0.068))}px "Cormorant Garamond", Georgia, serif`,
    darkBg ? '#FAF3E7' : '#2C0E14',
    progress,
    unit * 0.11
  );
  drawGoldHairline(ctx, W * 0.5, lineY, unit * 0.26, progress - 0.08, accentColor);
  drawMaskedText(
    ctx,
    subtitle,
    W * 0.5,
    subY,
    `500 ${Math.round(unit * (W > H ? 0.028 : 0.027))}px "DM Sans", sans-serif`,
    darkBg ? '#E8CF96' : '#7D192B',
    progress - 0.1,
    unit * 0.05
  );
}

function drawGlassPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  label: string,
  borderColor: string,
  darkBg = true,
  fontSize = 18,
  textColor?: string
) {
  ctx.save();
  roundRectPath(ctx, cx - w / 2, cy - h / 2, w, h, h * 0.5);
  ctx.fillStyle = darkBg ? 'rgba(34, 9, 15, 0.86)' : 'rgba(255, 252, 247, 0.92)';
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(1, h * 0.028);
  ctx.globalAlpha = 0.85;
  ctx.stroke();

  // Subtle top highlight sheen
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.36, cy - h * 0.48);
  ctx.lineTo(cx + w * 0.36, cy - h * 0.48);
  ctx.strokeStyle = darkBg ? 'rgba(255,244,214,0.28)' : 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = textColor ?? (darkBg ? '#FAF3E7' : '#2C0E14');
  ctx.font = `600 ${fontSize}px "DM Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 1);
  ctx.restore();
}

function drawDiagonalSheen(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  progress: number,
  alpha = 0.28
) {
  const sx = x - w * 0.65 + progress * (w * 2.3);
  const g = ctx.createLinearGradient(sx - w * 0.25, y, sx + w * 0.25, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, `rgba(255,250,235,${alpha})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// ---------- Sleek Titanium / Glass Smartphone Renderer (Zero Z-Fighting) ----------

interface PhoneDrawOpts {
  cx: number;
  cy: number;
  height: number;
  themeId: ThemeId;
  config: StudioConfig;
  assets: StudioAssets;
  mode: 'hero' | 'typing' | 'scroll' | 'ribbon' | 'dress' | 'rsvp';
  progress?: number;
  time?: number;
  yaw?: number; // subtle horizontal tilt in radians (-0.55..0.55)
  roll?: number; // slight rotation in radians
  alpha?: number;
  sheenProgress?: number;
}

function drawGlassPhone(ctx: CanvasRenderingContext2D, opts: PhoneDrawOpts) {
  const ph = opts.height;
  const pw = ph * 0.485;
  const yaw = opts.yaw ?? 0;
  const scaleX = Math.max(0.08, Math.abs(Math.cos(yaw)));
  const edgeThickness = Math.sin(yaw) * ph * 0.026;
  const outerR = pw * 0.135;
  const bezelPad = pw * 0.036;
  const innerR = outerR - bezelPad * 0.6;

  ctx.save();
  ctx.globalAlpha *= opts.alpha ?? 1;
  ctx.translate(opts.cx, opts.cy);
  if (opts.roll) ctx.rotate(opts.roll);

  // Soft studio ambient drop shadow beneath floating phone
  ctx.save();
  const shGrad = ctx.createRadialGradient(0, ph * 0.56, pw * 0.05, 0, ph * 0.56, pw * 0.72);
  shGrad.addColorStop(0, 'rgba(0,0,0,0.48)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(0, ph * 0.55, pw * 0.62, ph * 0.045, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle brushed-gold metallic side edge when tilted
  if (Math.abs(edgeThickness) > 1.2) {
    ctx.save();
    roundRectPath(
      ctx,
      (-pw * 0.5) * scaleX - (edgeThickness > 0 ? edgeThickness : 0),
      -ph * 0.5,
      pw * scaleX + Math.abs(edgeThickness),
      ph,
      outerR * scaleX
    );
    const edgeGrad = ctx.createLinearGradient(0, -ph * 0.5, 0, ph * 0.5);
    edgeGrad.addColorStop(0, '#9B7531');
    edgeGrad.addColorStop(0.35, '#F3D892');
    edgeGrad.addColorStop(0.65, '#B68A39');
    edgeGrad.addColorStop(1, '#75541C');
    ctx.fillStyle = edgeGrad;
    ctx.fill();
    ctx.restore();
  }

  // Front face horizontally foreshortened for crisp glass tilt
  ctx.save();
  ctx.scale(scaleX, 1);

  // Outer sleek metallic frame
  roundRectPath(ctx, -pw * 0.5, -ph * 0.5, pw, ph, outerR);
  const frameGrad = ctx.createLinearGradient(-pw * 0.5, -ph * 0.5, pw * 0.5, ph * 0.5);
  frameGrad.addColorStop(0, '#2B2420');
  frameGrad.addColorStop(0.5, '#131012');
  frameGrad.addColorStop(1, '#261F1C');
  ctx.fillStyle = frameGrad;
  ctx.fill();

  // Ultra-thin 1.5–2px brushed gold hairline rim
  ctx.strokeStyle = 'rgba(232,196,112,0.78)';
  ctx.lineWidth = Math.max(1.4, pw * 0.0085);
  ctx.stroke();

  // Clipped inner screen content
  const sx = -pw * 0.5 + bezelPad;
  const sy = -ph * 0.5 + bezelPad;
  const sw = pw - bezelPad * 2;
  const sh = ph - bezelPad * 2;
  ctx.save();
  roundRectPath(ctx, sx, sy, sw, sh, innerR);
  ctx.clip();

  drawPhoneScreenContent(ctx, sx, sy, sw, sh, {
    themeId: opts.themeId,
    config: opts.config,
    assets: opts.assets,
    mode: opts.mode,
    progress: opts.progress,
    time: opts.time,
  });

  // Moving diagonal specular glass glare sheen
  const sheenP = opts.sheenProgress ?? ((opts.time ?? 0) * 0.28) % 1.35;
  drawDiagonalSheen(ctx, sx, sy, sw, sh, sheenP, 0.2);

  // Delicate inner glass lip shadow
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = Math.max(1.5, pw * 0.008);
  roundRectPath(ctx, sx, sy, sw, sh, innerR);
  ctx.stroke();
  ctx.restore();

  // Dynamic Island notch
  const diW = pw * 0.24;
  const diH = ph * 0.025;
  const diY = sy + ph * 0.018;
  roundRectPath(ctx, -diW * 0.5, diY, diW, diH, diH * 0.5);
  ctx.fillStyle = '#09090B';
  ctx.fill();

  // Tiny camera lens glint inside Dynamic Island
  ctx.beginPath();
  ctx.arc(diW * 0.27, diY + diH * 0.5, diH * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#1D293B';
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

// ---------- Scene 5: Editorial Luxury 2.5D Architectural Map Card ----------

function drawEditorialVenueMap(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cardW: number,
  cardH: number,
  p: number,
  t: number,
  venueText: string
) {
  const x = cx - cardW * 0.5;
  const y = cy - cardH * 0.5;
  const r = Math.min(cardW, cardH) * 0.065;

  ctx.save();
  // Soft ambient shadow beneath tilted map card
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = Math.min(cardW, cardH) * 0.1;
  ctx.shadowOffsetY = Math.min(cardW, cardH) * 0.032;
  roundRectPath(ctx, x, y, cardW, cardH, r);
  ctx.fillStyle = '#F7F1E6';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, x, y, cardW, cardH, r);
  ctx.clip();

  // Parchment ivory architectural map base
  const mapBg = ctx.createLinearGradient(x, y, x + cardW, y + cardH);
  mapBg.addColorStop(0, '#FBF7F0');
  mapBg.addColorStop(1, '#EFE6D7');
  ctx.fillStyle = mapBg;
  ctx.fillRect(x, y, cardW, cardH);

  // Subtle pastel park polygons (luxury Apple Maps aesthetic)
  ctx.fillStyle = '#DCE8D9';
  roundRectPath(ctx, x + cardW * 0.06, y + cardH * 0.1, cardW * 0.3, cardH * 0.28, 22);
  ctx.fill();
  roundRectPath(ctx, x + cardW * 0.68, y + cardH * 0.58, cardW * 0.28, cardH * 0.34, 24);
  ctx.fill();

  // Soft water canal accent
  ctx.strokeStyle = '#CBE0E8';
  ctx.lineWidth = cardH * 0.055;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - cardW * 0.05, y + cardH * 0.78);
  ctx.bezierCurveTo(
    x + cardW * 0.22,
    y + cardH * 0.62,
    x + cardW * 0.42,
    y + cardH * 0.9,
    x + cardW * 1.05,
    y + cardH * 0.72
  );
  ctx.stroke();

  // Clean flat architectural building footprints with tiny 2px shadow
  const blocks = [
    [0.12, 0.45, 0.16, 0.13],
    [0.34, 0.16, 0.18, 0.14],
    [0.44, 0.46, 0.14, 0.16],
    [0.72, 0.12, 0.18, 0.18],
    [0.16, 0.76, 0.15, 0.12],
    [0.62, 0.38, 0.12, 0.1],
  ];
  for (const [bx, by, bw, bh] of blocks) {
    ctx.fillStyle = 'rgba(130,115,96,0.12)';
    roundRectPath(ctx, x + cardW * bx + 2, y + cardH * by + 3, cardW * bw, cardH * bh, 7);
    ctx.fill();
    ctx.fillStyle = '#EAE0CE';
    roundRectPath(ctx, x + cardW * bx, y + cardH * by, cardW * bw, cardH * bh, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(170,150,120,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Crisp architectural street grid lines
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(4, cardH * 0.022);
  ctx.beginPath();
  ctx.moveTo(x, y + cardH * 0.38);
  ctx.lineTo(x + cardW, y + cardH * 0.28);
  ctx.moveTo(x, y + cardH * 0.66);
  ctx.lineTo(x + cardW, y + cardH * 0.54);
  ctx.moveTo(x + cardW * 0.28, y);
  ctx.lineTo(x + cardW * 0.34, y + cardH);
  ctx.moveTo(x + cardW * 0.64, y);
  ctx.lineTo(x + cardW * 0.58, y + cardH);
  ctx.stroke();

  // Animated glowing crimson-and-gold route curve
  const p0 = { x: x + cardW * 0.16, y: y + cardH * 0.72 };
  const p1 = { x: x + cardW * 0.36, y: y + cardH * 0.62 };
  const p2 = { x: x + cardW * 0.54, y: y + cardH * 0.38 };
  const p3 = { x: x + cardW * 0.72, y: y + cardH * 0.28 };
  const drawProg = easeInOutCubic(clamp((p - 0.08) / 0.65));

  // Route outer gold halo
  ctx.save();
  ctx.strokeStyle = 'rgba(212,168,79,0.55)';
  ctx.lineWidth = Math.max(8, cardH * 0.032);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.setLineDash([cardW * 1.2 * drawProg, cardW * 2]);
  ctx.stroke();
  ctx.restore();

  // Inner crimson dashed route pulse
  ctx.save();
  ctx.strokeStyle = '#8B1528';
  ctx.lineWidth = Math.max(3.5, cardH * 0.015);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
  ctx.setLineDash([cardW * 0.03, cardW * 0.022]);
  ctx.lineDashOffset = -t * 48;
  ctx.globalAlpha = drawProg > 0.02 ? 1 : 0;
  ctx.stroke();
  ctx.restore();

  // Origin subtle dot
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(p0.x, p0.y, cardH * 0.018, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8B1528';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Expanding radar rings at destination
  const pinPop = easeOutBack(clamp((p - 0.25) / 0.3), 1.4);
  for (let i = 0; i < 2; i++) {
    const rp = ((t * 0.85 + i * 0.5) % 1);
    ctx.strokeStyle = `rgba(139,21,40,${(1 - rp) * 0.55 * pinPop})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p3.x, p3.y, cardH * (0.02 + rp * 0.14), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Clean vector teardrop map pin (zero shiny sphere lollipop!)
  if (pinPop > 0.02) {
    ctx.save();
    ctx.translate(p3.x, p3.y);
    ctx.scale(pinPop, pinPop);
    const pr = Math.max(14, cardH * 0.055);
    ctx.fillStyle = '#8B1528';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-pr * 0.9, -pr * 0.9, -pr * 0.95, -pr * 2.1, 0, -pr * 2.1);
    ctx.bezierCurveTo(pr * 0.95, -pr * 2.1, pr * 0.9, -pr * 0.9, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#F3D792';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFF9EE';
    ctx.beginPath();
    ctx.arc(0, -pr * 1.38, pr * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle venue map label chip
  ctx.save();
  const labelW = Math.min(cardW * 0.44, 240);
  const labelH = Math.max(28, cardH * 0.088);
  const lx = clamp(p3.x - labelW * 0.58, x + 16, x + cardW - labelW - 16);
  const ly = y + cardH * 0.08;
  roundRectPath(ctx, lx, ly, labelW, labelH, labelH * 0.5);
  ctx.fillStyle = 'rgba(255,253,249,0.95)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,154,64,0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#2C0E14';
  ctx.font = `700 ${Math.round(labelH * 0.42)}px "DM Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(venueText.slice(0, 22), lx + labelW * 0.5, ly + labelH * 0.5 + 1);
  ctx.restore();

  ctx.restore(); // end clip

  // Outer antique gold hairline rim
  ctx.strokeStyle = 'rgba(224,186,99,0.75)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, cardW, cardH, r);
  ctx.stroke();
  ctx.restore();
}

// ---------- Scene 6: Pure 2D Painter's-Order Luxury Envelope Unbox ----------

function drawLuxuryEnvelopeUnbox(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  subP: number,
  config: StudioConfig,
  assets: StudioAssets
) {
  const unit = Math.min(W, H);
  // Strict center hero bounds: 21%–80% Y so risen card NEVER crosses top 20% header
  const heroTop = H * 0.22;
  const envW = Math.min(W * 0.72, H * 0.56);
  const envH = envW * 0.65;
  const envCX = W * 0.5;
  const envBottom = H * 0.78;
  const envTop = envBottom - envH;
  const envLeft = envCX - envW * 0.5;
  const envRight = envCX + envW * 0.5;

  // Animation beats
  const sealLift = easeOutExpo(clamp((subP - 0.12) / 0.22));
  const flapP = easeInOutCubic(clamp((subP - 0.28) / 0.3));
  const flapAngleDeg = flapP * 165; // 0 = closed down, >90 = opened behind card
  const flapOpen = flapAngleDeg > 90;
  const cardRiseP = easeOutCubic(clamp((subP - 0.48) / 0.4));

  // Invitation card bounds (strictly clamped below heroTop when fully risen)
  const cardW = envW * 0.84;
  const maxCardH = Math.min(envH * 1.18, envBottom - heroTop - envH * 0.12);
  const cardH = Math.max(envH * 0.9, maxCardH);
  const cardTuckedY = envTop + (envH - cardH * 0.82) * 0.5; // strictly inside envelope
  const cardRisenY = Math.max(heroTop + unit * 0.015, envBottom - cardH - envH * 0.28);
  const cardX = envCX - cardW * 0.5;
  const cardY = flapOpen ? lerp(envTop + envH * 0.06, cardRisenY, cardRiseP) : cardTuckedY;

  const drawCardFace = () => {
    ctx.save();
    // Clip strictly to envelope bounds before opening so zero edge pokes out bottom!
    if (!flapOpen) {
      ctx.beginPath();
      ctx.rect(envLeft + 4, envTop + 4, envW - 8, envH - 8);
      ctx.clip();
    } else {
      // Even when rising, clip bottom edge strictly inside the envelope pocket interior
      ctx.beginPath();
      ctx.rect(envLeft - 60, heroTop - 40, envW + 120, envBottom - (heroTop - 40) - 6);
      ctx.clip();
    }

    ctx.save();
    ctx.shadowColor = 'rgba(42,10,16,0.28)';
    ctx.shadowBlur = unit * 0.032;
    ctx.shadowOffsetY = unit * 0.012;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 14);
    ctx.clip();

    if (assets.images.slotHero) {
      drawCoverImage(ctx, assets.images.slotHero, cardX, cardY, cardW, cardH);
    } else {
      const cg = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH);
      cg.addColorStop(0, '#FFFDF9');
      cg.addColorStop(1, '#F3E4CC');
      ctx.fillStyle = cg;
      ctx.fillRect(cardX, cardY, cardW, cardH);

      const artH = cardH * 0.52;
      if (assets.images.mandapHero) {
        drawCoverImage(ctx, assets.images.mandapHero, cardX, cardY, cardW, artH);
      } else {
        drawEditorialMandapFallback(ctx, cardX, cardY, cardW, artH, '#C99A40', false);
      }

      // Soft ivory bottom panel for crisp couple name & date
      ctx.fillStyle = '#FFFBF4';
      ctx.fillRect(cardX, cardY + artH - 2, cardW, cardH - artH + 4);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#8B1528';
      ctx.font = `700 ${Math.round(cardW * 0.032)}px "DM Sans", sans-serif`;
      ctx.fillText('TOGETHER WITH THEIR FAMILIES', envCX, cardY + artH + cardH * 0.11);

      ctx.fillStyle = '#2B0B12';
      ctx.font = `400 ${Math.round(cardW * 0.135)}px "Great Vibes", "Cormorant Garamond", serif`;
      ctx.fillText(config.copy.coupleNames, envCX, cardY + artH + cardH * 0.27);

      ctx.fillStyle = '#6B423E';
      ctx.font = `600 ${Math.round(cardW * 0.044)}px "DM Sans", sans-serif`;
      ctx.fillText(config.copy.dateText, envCX, cardY + artH + cardH * 0.37);

      ctx.fillStyle = '#8C6B5F';
      ctx.font = `500 ${Math.round(cardW * 0.036)}px "DM Sans", sans-serif`;
      ctx.fillText(config.copy.venueText, envCX, cardY + artH + cardH * 0.44);
    }

    ctx.strokeStyle = '#D4A84F';
    ctx.lineWidth = 2;
    roundRectPath(ctx, cardX + 8, cardY + 8, cardW - 16, cardH - 16, 10);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  const drawTopFlap = () => {
    const tipY = envTop + Math.cos((flapAngleDeg * Math.PI) / 180) * (envH * 0.58);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(envLeft, envTop);
    ctx.lineTo(envRight, envTop);
    ctx.lineTo(envCX, tipY);
    ctx.closePath();

    const fg = ctx.createLinearGradient(envCX, envTop, envCX, tipY);
    if (flapOpen) {
      fg.addColorStop(0, '#5E0C18');
      fg.addColorStop(1, '#7A1322');
    } else {
      fg.addColorStop(0, '#991A2B');
      fg.addColorStop(1, '#75101E');
    }
    ctx.fillStyle = fg;
    ctx.fill();

    // Subtle antique gold hairline trim on flap edge
    ctx.strokeStyle = 'rgba(224,186,99,0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  };

  const drawFrontPocket = () => {
    // Left folded side triangle
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(envLeft, envTop);
    ctx.lineTo(envCX, envTop + envH * 0.56);
    ctx.lineTo(envLeft, envBottom);
    ctx.closePath();
    const lg = ctx.createLinearGradient(envLeft, envTop, envCX, envBottom);
    lg.addColorStop(0, '#851424');
    lg.addColorStop(1, '#680E1B');
    ctx.fillStyle = lg;
    ctx.fill();

    // Right folded side triangle
    ctx.beginPath();
    ctx.moveTo(envRight, envTop);
    ctx.lineTo(envCX, envTop + envH * 0.56);
    ctx.lineTo(envRight, envBottom);
    ctx.closePath();
    const rg = ctx.createLinearGradient(envRight, envTop, envCX, envBottom);
    rg.addColorStop(0, '#7E1221');
    rg.addColorStop(1, '#5F0C18');
    ctx.fillStyle = rg;
    ctx.fill();

    // Lower V-pocket front panel (stays neatly low so risen card's text & mandap are 100% clear)
    ctx.beginPath();
    ctx.moveTo(envLeft, envBottom);
    ctx.lineTo(envLeft, envTop + envH * 0.66);
    ctx.lineTo(envCX, envTop + envH * 0.48);
    ctx.lineTo(envRight, envTop + envH * 0.66);
    ctx.lineTo(envRight, envBottom);
    ctx.closePath();
    const bg = ctx.createLinearGradient(envCX, envTop + envH * 0.48, envCX, envBottom);
    bg.addColorStop(0, '#911727');
    bg.addColorStop(1, '#6D0F1C');
    ctx.fillStyle = bg;
    ctx.fill();

    // Crisp hairline gold V-seam
    ctx.strokeStyle = 'rgba(224,186,99,0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(envLeft, envTop + envH * 0.66);
    ctx.lineTo(envCX, envTop + envH * 0.48);
    ctx.lineTo(envRight, envTop + envH * 0.66);
    ctx.stroke();

    // Outer subtle rounded rim
    ctx.strokeStyle = 'rgba(224,186,99,0.38)';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, envLeft, envTop, envW, envH, 12);
    ctx.stroke();
    ctx.restore();
  };

  // Ambient realistic ground shadow beneath envelope
  ctx.save();
  const sh = ctx.createRadialGradient(envCX, envBottom + envH * 0.08, envW * 0.08, envCX, envBottom + envH * 0.08, envW * 0.56);
  sh.addColorStop(0, 'rgba(65,30,22,0.28)');
  sh.addColorStop(1, 'rgba(65,30,22,0)');
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(envCX, envBottom + envH * 0.08, envW * 0.54, envH * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Strict Painter's Order switch at flapAngleDeg === 90°!
  if (flapOpen) {
    // 1. Opened Top Flap behind card
    drawTopFlap();
  }

  // Envelope Back Panel + brushed gold interior liner
  ctx.save();
  roundRectPath(ctx, envLeft, envTop, envW, envH, 12);
  ctx.fillStyle = '#550B16';
  ctx.fill();
  ctx.strokeStyle = 'rgba(224,186,99,0.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // 2. Invitation Card (tucked strictly inside before opening; rising cleanly above flap after opening)
  drawCardFace();

  // 3. Folded Side & Bottom V-Pocket stays in FRONT of lower card edge
  drawFrontPocket();

  if (!flapOpen) {
    // 4. Closed Top Flap in front before hinge crosses 90°
    drawTopFlap();
  }

  // 5. Upright Crimson Wax Seal ("IC" properly oriented right-side up!)
  if (sealLift < 0.99) {
    const sealR = Math.min(envW, envH) * 0.16;
    const sealY = envTop + envH * 0.53 - sealLift * envH * 0.34;
    drawWaxSealBadge(ctx, envCX, sealY, sealR * (1 + sealLift * 0.12), 1 - sealLift);
  }
}

// ---------- Main Pure Deterministic Frame Renderer ----------

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  config: StudioConfig,
  timeline: Timeline,
  assets: StudioAssets
) {
  const active = getActiveScene(timeline, t);
  const { p, raw } = sceneLocal(active, t);
  const isWide = W > H;
  const unit = Math.min(W, H);

  // Subtle top-left watermark for non-hero brand scenes
  const showWatermark = active.id !== 'intro' && active.id !== 'outro';

  switch (active.id) {
    // =========================================================================
    // 1. INTRO — Deep velvet maroon spotlight + serif reveal + sleek glass phone
    // =========================================================================
    case 'intro': {
      drawSpotlightBackdrop(ctx, W, H, '#4A0F1D', '#170409', 0.52, t, 'rgba(224,186,99,0.16)');
      drawBokehDust(ctx, W, H, t, '243,215,146', 0.42);

      const tx = isWide ? W * 0.32 : W * 0.5;
      const ty = isWide ? H * 0.46 : H * 0.125;
      const titleSize = Math.round(unit * (isWide ? 0.095 : 0.092));

      drawMaskedText(
        ctx,
        config.copy.brand,
        tx,
        ty,
        `700 ${titleSize}px "Cormorant Garamond", Georgia, serif`,
        '#FAF3E7',
        clamp(p * 2.4),
        unit * 0.14
      );
      drawGoldHairline(ctx, tx, ty + unit * 0.022, unit * 0.36, clamp((p - 0.12) * 2.2), '#E0BA63');
      drawMaskedText(
        ctx,
        '3D Wedding Invitation Websites',
        tx,
        ty + unit * 0.072,
        `500 ${Math.round(unit * 0.031)}px "DM Sans", sans-serif`,
        '#E8CF96',
        clamp((p - 0.2) * 2.2),
        unit * 0.06
      );

      // Sleek tilted glass smartphone springs into the center safe zone (21%–80% Y)
      const phoneSpring = dampedSpring(Math.max(0, raw - 0.22), 7.5, 5.2);
      if (phoneSpring > 0.01) {
        const phoneH = isWide ? H * 0.72 : H * 0.54;
        const phoneCX = isWide ? W * 0.72 : W * 0.5;
        const phoneCY = isWide ? H * 0.52 : lerp(H * 0.64, H * 0.515, phoneSpring);
        drawGlassPhone(ctx, {
          cx: phoneCX,
          cy: phoneCY,
          height: phoneH * lerp(0.84, 1.0, phoneSpring),
          themeId: config.themeId,
          config,
          assets,
          mode: 'hero',
          time: t,
          yaw: lerp(-0.32, -0.1, easeOutCubic(clamp((p - 0.15) * 1.4))),
          roll: lerp(-0.04, 0.0, easeOutCubic(clamp(p * 1.5))),
          alpha: clamp(phoneSpring * 1.2),
          sheenProgress: (p * 1.15) % 1.35,
        });
      }

      // Bottom safe zone pricing pill
      const pillP = easeOutBack(clamp((p - 0.34) * 2.4), 1.3);
      if (pillP > 0.02) {
        const pillCX = isWide ? W * 0.32 : W * 0.5;
        const pillCY = isWide ? H * 0.68 : H * 0.895;
        ctx.save();
        ctx.translate(pillCX, pillCY);
        ctx.scale(pillP, pillP);
        drawGlassPill(
          ctx,
          0,
          0,
          unit * (isWide ? 0.54 : 0.68),
          unit * 0.064,
          'From ₹799  •  Live RSVP & Maps',
          '#E0BA63',
          true,
          Math.round(unit * 0.027),
          '#F3D792'
        );
        ctx.restore();
      }
      break;
    }

    // =========================================================================
    // 2. FLOATING STYLES — Bold dark typing UI + 3 lower-corner glass artwork cards
    // =========================================================================
    case 'floatingStyles': {
      drawSpotlightBackdrop(ctx, W, H, '#44101B', '#160408', 0.54, t, 'rgba(224,186,99,0.14)');
      drawBokehDust(ctx, W, H, t, '243,215,146', 0.36);

      drawHeaderZone(
        ctx,
        W,
        H,
        'Every style. Just type.',
        `${config.copy.coupleNames}  •  ${config.copy.dateText}`,
        clamp(p * 3.0),
        true
      );

      // 3 sleek tilted glass polaroid/artwork cards positioned strictly behind phone's LOWER corners
      const polaroids: Array<{
        img: HTMLImageElement | null;
        cx: number;
        cy: number;
        rot: number;
        delay: number;
      }> = [
        {
          img: assets.images.slotHero || assets.images.eventHaldi || assets.images.mandapHero,
          cx: isWide ? W * 0.24 : W * 0.2,
          cy: isWide ? H * 0.62 : H * 0.65 + Math.sin(t * 0.9) * 10,
          rot: -0.14,
          delay: 0.06,
        },
        {
          img: assets.images.slotScroll || assets.images.eventMehendi || assets.images.verdantBg,
          cx: isWide ? W * 0.76 : W * 0.8,
          cy: isWide ? H * 0.6 : H * 0.63 + Math.cos(t * 0.85) * 10,
          rot: 0.13,
          delay: 0.14,
        },
        {
          img: assets.images.eventSangeet || assets.images.eventReception,
          cx: isWide ? W * 0.83 : W * 0.76,
          cy: isWide ? H * 0.42 : H * 0.48 + Math.sin(t * 0.75 + 1) * 8,
          rot: 0.07,
          delay: 0.22,
        },
      ];

      polaroids.forEach((card) => {
        const sp = easeOutBack(clamp((p - card.delay) * 2.8), 1.25);
        if (sp <= 0.02) return;
        const cw = unit * (isWide ? 0.22 : 0.28);
        const ch = cw * 1.22;
        ctx.save();
        ctx.translate(card.cx, card.cy);
        ctx.rotate(card.rot);
        ctx.scale(sp, sp);

        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 14;
        roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 16);
        ctx.fillStyle = 'rgba(252,246,238,0.96)';
        ctx.fill();
        ctx.shadowColor = 'transparent';

        ctx.save();
        roundRectPath(ctx, -cw / 2 + 8, -ch / 2 + 8, cw - 16, ch - cw * 0.24, 10);
        ctx.clip();
        if (card.img) {
          drawCoverImage(ctx, card.img, -cw / 2 + 8, -ch / 2 + 8, cw - 16, ch - cw * 0.24);
        } else {
          drawEditorialMandapFallback(ctx, -cw / 2 + 8, -ch / 2 + 8, cw - 16, ch - cw * 0.24, '#C99A40', false);
        }
        ctx.restore();

        ctx.strokeStyle = 'rgba(224,186,99,0.55)';
        ctx.lineWidth = 1.4;
        roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 16);
        ctx.stroke();
        ctx.restore();
      });

      // Center sleek glass phone strictly inside 21%–80% Y safe zone
      drawGlassPhone(ctx, {
        cx: W * 0.5,
        cy: H * 0.505,
        height: H * (isWide ? 0.56 : 0.555),
        themeId: 'sindoor',
        config,
        assets,
        mode: 'typing',
        progress: p,
        time: t,
        yaw: Math.sin(t * 0.55) * 0.08,
        sheenProgress: (p * 1.4) % 1.4,
      });

      // Bottom safe zone subtle caption
      drawGlassPill(
        ctx,
        W * 0.5,
        H * 0.895,
        unit * 0.64,
        unit * 0.058,
        'Edit names, dates & photos instantly',
        '#E0BA63',
        true,
        Math.round(unit * 0.024),
        '#FAF3E7'
      );
      break;
    }

    // =========================================================================
    // 3. THEME FLIP — Smooth band wipe + authentic per-theme interior screens
    // =========================================================================
    case 'themeFlip': {
      const seg = getThemeFlipSegment(timeline.presetId, p);
      const tPal = getThemePaletteSafe(seg.themeId as ThemeId);
      const isDark = seg.themeId !== 'evermore';

      drawSpotlightBackdrop(
        ctx,
        W,
        H,
        tPal.bgTop,
        tPal.bgBottom,
        0.52,
        t,
        isDark ? 'rgba(224,186,99,0.16)' : 'rgba(155,107,99,0.12)'
      );
      drawBokehDust(ctx, W, H, t, isDark ? '243,215,146' : '185,142,134', isDark ? 0.34 : 0.25);

      // Soft luxury color band sweep right on theme transition cut
      if (seg.localP < 0.2) {
        const s = seg.localP / 0.2;
        ctx.save();
        ctx.fillStyle = tPal.bandColor;
        ctx.globalAlpha = 0.42 * (1 - s);
        const bw = W * 0.55;
        ctx.fillRect(lerp(-bw, W, easeOutCubic(s)), 0, bw, H);
        ctx.restore();
      }

      drawHeaderZone(
        ctx,
        W,
        H,
        'One tap. Every theme.',
        `${tPal.name}  •  ${tPal.featurePill}`,
        clamp(p * 4),
        isDark,
        tPal.accent
      );

      // Subtle Y-axis tilt flip during theme switch (never blurry or glitchy)
      const flipPhase = easeInOutCubic(clamp(seg.localP * 3.0));
      const yaw =
        flipPhase < 0.5
          ? lerp(0, Math.PI * 0.46, flipPhase * 2)
          : lerp(-Math.PI * 0.46, -0.06, (flipPhase - 0.5) * 2);

      drawGlassPhone(ctx, {
        cx: W * 0.5,
        cy: H * 0.505,
        height: H * (isWide ? 0.57 : 0.555),
        themeId: seg.themeId,
        config,
        assets,
        mode: 'hero',
        time: t,
        yaw: seg.index === 0 && seg.localP < 0.2 ? -0.1 : yaw,
        sheenProgress: (seg.localP * 1.6) % 1.4,
      });

      // Bottom theme indicator pill + dots strictly inside bottom 16% zone
      drawGlassPill(
        ctx,
        W * 0.5,
        H * 0.875,
        unit * 0.46,
        unit * 0.056,
        tPal.name,
        tPal.accent,
        isDark,
        Math.round(unit * 0.025)
      );

      const dotY = H * 0.935;
      const gap = unit * 0.036;
      const dStart = W * 0.5 - ((seg.count - 1) * gap) * 0.5;
      for (let i = 0; i < seg.count; i++) {
        ctx.beginPath();
        ctx.arc(
          dStart + i * gap,
          dotY,
          i === seg.index ? unit * 0.0095 : unit * 0.006,
          0,
          Math.PI * 2
        );
        ctx.fillStyle =
          i === seg.index
            ? tPal.accent
            : isDark
            ? 'rgba(255,255,255,0.28)'
            : 'rgba(60,30,30,0.24)';
        ctx.fill();
      }
      break;
    }

    // =========================================================================
    // 4. CONVEYOR TRACK — Apple-style horizontal floating card carousel + gold scanline
    // =========================================================================
    case 'conveyorTrack': {
      drawSpotlightBackdrop(ctx, W, H, '#3A0E18', '#150408', 0.5, t, 'rgba(224,186,99,0.16)');
      drawBokehDust(ctx, W, H, t, '243,215,146', 0.34);

      drawHeaderZone(
        ctx,
        W,
        H,
        'Live in minutes.',
        'Share once. Guests get everything.',
        clamp(p * 3.2),
        true
      );

      // Vertical shimmering gold light-beam scanline at exact center
      const beamYTop = H * 0.23;
      const beamH = H * 0.54;
      const beamGrad = ctx.createLinearGradient(0, beamYTop, 0, beamYTop + beamH);
      beamGrad.addColorStop(0, 'rgba(224,186,99,0)');
      beamGrad.addColorStop(0.5, 'rgba(243,215,146,0.42)');
      beamGrad.addColorStop(1, 'rgba(224,186,99,0)');
      ctx.save();
      const beamHalo = ctx.createRadialGradient(W * 0.5, H * 0.5, 4, W * 0.5, H * 0.5, unit * 0.16);
      beamHalo.addColorStop(0, 'rgba(243,215,146,0.26)');
      beamHalo.addColorStop(1, 'rgba(243,215,146,0)');
      ctx.fillStyle = beamHalo;
      ctx.fillRect(W * 0.5 - unit * 0.18, beamYTop, unit * 0.36, beamH);
      ctx.fillStyle = beamGrad;
      ctx.fillRect(W * 0.5 - 1.5, beamYTop, 3, beamH);
      ctx.restore();

      const steps = [
        { title: 'Music Added', sub: 'Ambient wedding flute', badge: '✓ Music Added', img: assets.images.mandapHero },
        { title: 'Maps Linked', sub: 'One-tap Google Maps', badge: '✓ Maps Linked', img: assets.images.eventWedding },
        { title: 'Countdown Set', sub: 'Live days, hrs & mins', badge: '✓ Countdown Set', img: assets.images.verdantBg },
        { title: 'Sealed & Ready', sub: config.copy.coupleNames, badge: '✓ Ready to Share', img: assets.images.eventReception, sealed: true },
      ];

      // Smooth carousel position sweeping cards through exact center beam
      const railPos = easeInOutCubic(clamp(p * 1.05)) * (steps.length - 1);
      const activeIdx = Math.round(railPos);
      const cardW = isWide ? unit * 0.4 : unit * 0.46;
      const cardH = cardW * 1.24;
      const spacing = isWide ? cardW * 1.15 : cardW * 1.12;

      // Sort back-to-front so centered card always draws sharply on top
      const indices = steps.map((_, i) => i).sort((a, b) => Math.abs(b - railPos) - Math.abs(a - railPos));

      for (const i of indices) {
        const dist = i - railPos;
        const absD = Math.abs(dist);
        if (absD > 1.9) continue;

        const scale = lerp(1.0, 0.82, clamp(absD));
        const alpha = lerp(1.0, 0.42, clamp(absD * 0.78));
        const cx = W * 0.5 + dist * spacing;
        const cy = H * 0.505;
        const item = steps[i];

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);

        ctx.shadowColor = 'rgba(0,0,0,0.48)';
        ctx.shadowBlur = absD < 0.35 ? 36 : 16;
        ctx.shadowOffsetY = 18;
        roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22);
        ctx.fillStyle = item.sealed ? '#68101E' : '#FAF5EC';
        ctx.fill();
        ctx.shadowColor = 'transparent';

        if (item.sealed) {
          drawWaxSealBadge(ctx, 0, -cardH * 0.08, cardW * 0.2, 1);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#F3D792';
          ctx.font = `700 ${Math.round(cardW * 0.09)}px "Cormorant Garamond", Georgia, serif`;
          ctx.fillText(item.title, 0, cardH * 0.24);
          ctx.fillStyle = '#FAF3E7';
          ctx.font = `500 ${Math.round(cardW * 0.056)}px "DM Sans", sans-serif`;
          ctx.fillText(item.sub, 0, cardH * 0.34);
        } else {
          ctx.save();
          roundRectPath(ctx, -cardW / 2 + 12, -cardH / 2 + 12, cardW - 24, cardH * 0.62, 14);
          ctx.clip();
          if (item.img) {
            drawCoverImage(ctx, item.img, -cardW / 2 + 12, -cardH / 2 + 12, cardW - 24, cardH * 0.62);
          } else {
            drawEditorialMandapFallback(ctx, -cardW / 2 + 12, -cardH / 2 + 12, cardW - 24, cardH * 0.62, '#C99A40', false);
          }
          ctx.restore();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#2B0C13';
          ctx.font = `700 ${Math.round(cardW * 0.095)}px "Cormorant Garamond", Georgia, serif`;
          ctx.fillText(item.title, 0, cardH * 0.28);
          ctx.fillStyle = '#6B4641';
          ctx.font = `500 ${Math.round(cardW * 0.054)}px "DM Sans", sans-serif`;
          ctx.fillText(item.sub, 0, cardH * 0.38);
        }

        // Crisp hairline gold border on center card
        ctx.strokeStyle = absD < 0.35 ? '#E0BA63' : 'rgba(224,186,99,0.35)';
        ctx.lineWidth = absD < 0.35 ? 2.2 : 1.2;
        roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 22);
        ctx.stroke();
        ctx.restore();
      }

      // Crisp check pill cleanly in bottom safe zone right beneath center card
      const activeStep = steps[activeIdx];
      drawGlassPill(
        ctx,
        W * 0.5,
        H * 0.895,
        unit * 0.5,
        unit * 0.064,
        activeStep.badge,
        '#E0BA63',
        true,
        Math.round(unit * 0.026),
        '#F3D792'
      );
      break;
    }

    // =========================================================================
    // 5. VENUE MAP — High-res luxury architectural map card + teardrop pin
    // =========================================================================
    case 'venueMap': {
      drawSpotlightBackdrop(ctx, W, H, '#340E17', '#140407', 0.48, t, 'rgba(224,186,99,0.14)');
      drawBokehDust(ctx, W, H, t, '243,215,146', 0.3);

      drawHeaderZone(
        ctx,
        W,
        H,
        'One-Tap Venue Directions',
        'Custom Apple & Google Maps integration',
        clamp(p * 3.0),
        true
      );

      const enter = easeOutBack(clamp(p * 2.8), 1.2);
      const mapW = isWide ? W * 0.64 : W * 0.86;
      const mapH = isWide ? H * 0.44 : H * 0.42;
      const mapCY = H * 0.46;
      ctx.save();
      ctx.translate(W * 0.5, mapCY);
      ctx.scale(enter, enter);
      drawEditorialVenueMap(ctx, 0, 0, mapW, mapH, p, t, config.copy.venueText);
      ctx.restore();

      // Frosted bottom info card neatly beneath map card (inside lower 60% / above bottom margin)
      const infoPop = easeOutBack(clamp((p - 0.16) * 2.8), 1.2);
      if (infoPop > 0.02) {
        const iw = mapW;
        const ih = isWide ? H * 0.15 : H * 0.135;
        const iy = H * 0.775;
        ctx.save();
        ctx.translate(W * 0.5, iy);
        ctx.scale(infoPop, infoPop);

        roundRectPath(ctx, -iw / 2, -ih / 2, iw, ih, 20);
        ctx.fillStyle = 'rgba(252,248,242,0.95)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(224,186,99,0.72)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#8B1528';
        ctx.font = `700 ${Math.round(unit * 0.022)}px "DM Sans", sans-serif`;
        ctx.fillText('MUHURTHAM  •  7:00 PM', -iw / 2 + unit * 0.04, -ih * 0.2);

        ctx.fillStyle = '#2B0C13';
        ctx.font = `700 ${Math.round(unit * 0.039)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(config.copy.venueText, -iw / 2 + unit * 0.04, ih * 0.12);

        ctx.fillStyle = '#6A4742';
        ctx.font = `500 ${Math.round(unit * 0.021)}px "DM Sans", sans-serif`;
        ctx.fillText('Interactive turn-by-turn navigation', -iw / 2 + unit * 0.04, ih * 0.34);

        const bw = unit * 0.2;
        const bh = ih * 0.42;
        roundRectPath(ctx, iw / 2 - bw - unit * 0.035, -bh / 2, bw, bh, bh / 2);
        ctx.fillStyle = '#8B1528';
        ctx.fill();
        ctx.fillStyle = '#FFF9EE';
        ctx.font = `700 ${Math.round(unit * 0.022)}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('OPEN MAP →', iw / 2 - bw / 2 - unit * 0.035, 1);
        ctx.restore();
      }
      break;
    }

    // =========================================================================
    // 6. ENVELOPE UNBOX — Pure layered 2D painter's-order (ZERO Z-fighting!)
    // =========================================================================
    case 'envelopeUnbox': {
      const isExtendedPhone = timeline.presetId === '2m' && p >= 0.46;

      if (!isExtendedPhone) {
        drawSpotlightBackdrop(ctx, W, H, '#FAF7F2', '#EAE0D0', 0.5, t, 'rgba(224,186,99,0.12)');
        drawBokehDust(ctx, W, H, t, '201,154,64', 0.22);

        drawHeaderZone(
          ctx,
          W,
          H,
          'Unbox the Invite',
          `${config.copy.coupleNames}  •  ${config.copy.dateText}`,
          clamp(p * 3.0),
          false,
          '#B8872E'
        );

        const subP = timeline.presetId === '2m' ? clamp(p / 0.46) : p;
        drawLuxuryEnvelopeUnbox(ctx, W, H, subP, config, assets);

        drawGlassPill(
          ctx,
          W * 0.5,
          H * 0.895,
          unit * 0.64,
          unit * 0.06,
          'Wax Seal Lift  •  Silk Flap  •  Invitation Reveal',
          '#B8872E',
          false,
          Math.round(unit * 0.023),
          '#3A0B14'
        );
      } else {
        drawSpotlightBackdrop(ctx, W, H, '#3F0E19', '#160408', 0.5, t, 'rgba(224,186,99,0.15)');
        drawBokehDust(ctx, W, H, t, '243,215,146', 0.34);

        const tourP = clamp((p - 0.46) / 0.54);
        const mode: 'ribbon' | 'scroll' | 'dress' | 'rsvp' =
          tourP < 0.28 ? 'ribbon' : tourP < 0.58 ? 'scroll' : tourP < 0.8 ? 'dress' : 'rsvp';
        const modeP =
          mode === 'ribbon'
            ? clamp(tourP / 0.28)
            : mode === 'scroll'
            ? clamp((tourP - 0.28) / 0.3)
            : mode === 'dress'
            ? clamp((tourP - 0.58) / 0.22)
            : clamp((tourP - 0.8) / 0.2);

        const titleMap = {
          ribbon: 'Peel-to-Reveal Date',
          scroll: 'Event Timeline Scroll',
          dress: 'Dress Code Swatches',
          rsvp: 'Instant Live RSVP',
        };
        drawHeaderZone(ctx, W, H, titleMap[mode], 'Interactive inside every link', clamp(modeP * 4 + 0.3), true);

        drawGlassPhone(ctx, {
          cx: W * 0.5,
          cy: H * 0.505,
          height: H * (isWide ? 0.57 : 0.555),
          themeId: config.themeId,
          config,
          assets,
          mode,
          progress: modeP,
          time: t,
          yaw: Math.sin(t * 0.5) * 0.07,
        });
      }
      break;
    }

    // =========================================================================
    // 7. BENTO GRID — ZERO leftover phone! Luxury dark burgundy frosted glass grid
    // =========================================================================
    case 'bentoGrid': {
      drawSpotlightBackdrop(ctx, W, H, '#3A0B15', '#130408', 0.5, t, 'rgba(224,186,99,0.14)');
      drawBokehDust(ctx, W, H, t, '243,215,146', 0.32);

      drawHeaderZone(
        ctx,
        W,
        H,
        'All in one link.',
        'Everything guests need — beautifully organized',
        clamp(p * 3.5),
        true
      );

      const gridW = isWide ? W * 0.64 : W * 0.88;
      const gx = (W - gridW) * 0.5;
      const gy = H * 0.225;
      const gap = unit * 0.024;
      const tileW = (gridW - gap) * 0.5;
      const tileH = isWide ? H * 0.225 : H * 0.215;

      const drawTile = (idx: number, col: number, row: number, body: () => void) => {
        const sp = easeOutBack(clamp((p - idx * 0.09) * 3.4), 1.35);
        if (sp <= 0.02) return;
        const tx = gx + col * (tileW + gap);
        const ty = gy + row * (tileH + gap);
        ctx.save();
        ctx.translate(tx + tileW * 0.5, ty + tileH * 0.5);
        ctx.scale(sp, sp);

        // Rich dark burgundy frosted glass tile
        roundRectPath(ctx, -tileW * 0.5, -tileH * 0.5, tileW, tileH, 22);
        ctx.fillStyle = 'rgba(42,10,18,0.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(224,186,99,0.62)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Subtle top-edge light highlight
        ctx.beginPath();
        ctx.moveTo(-tileW * 0.42, -tileH * 0.5 + 1);
        ctx.lineTo(tileW * 0.42, -tileH * 0.5 + 1);
        ctx.strokeStyle = 'rgba(255,244,214,0.34)';
        ctx.lineWidth = 1;
        ctx.stroke();

        body();
        ctx.restore();
      };

      // Top-left: Live Countdown
      drawTile(0, 0, 0, () => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#E8CF96';
        ctx.font = `700 ${Math.round(unit * 0.021)}px "DM Sans", sans-serif`;
        ctx.fillText('LIVE COUNTDOWN', 0, -tileH * 0.25);

        const sec = String(17 - (Math.floor(t) % 17)).padStart(2, '0');
        ctx.fillStyle = '#FAF3E7';
        ctx.font = `700 ${Math.round(unit * 0.046)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(`14 : 08 : 42 : ${sec}`, 0, tileH * 0.05);

        ctx.fillStyle = '#C9B28A';
        ctx.font = `600 ${Math.round(unit * 0.017)}px "DM Sans", sans-serif`;
        ctx.fillText('DAYS    HRS    MIN    SEC', 0, tileH * 0.29);
      });

      // Top-right: Dress Code (4 neat velvet swatches with soft rim)
      drawTile(1, 1, 0, () => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#E8CF96';
        ctx.font = `700 ${Math.round(unit * 0.021)}px "DM Sans", sans-serif`;
        ctx.fillText('DRESS CODE', 0, -tileH * 0.25);

        const swatches = ['#7D1525', '#D4A84F', '#174530', '#EDE0CC'];
        swatches.forEach((hex, i) => {
          const sx = (i - 1.5) * (tileW * 0.19);
          ctx.beginPath();
          ctx.arc(sx, tileH * 0.03, Math.min(tileW, tileH) * 0.125, 0, Math.PI * 2);
          ctx.fillStyle = hex;
          ctx.fill();
          ctx.strokeStyle = 'rgba(243,215,146,0.75)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        });

        ctx.fillStyle = '#C9B28A';
        ctx.font = `500 ${Math.round(unit * 0.019)}px "DM Sans", sans-serif`;
        ctx.fillText('Royal Festive Palette', 0, tileH * 0.31);
      });

      // Bottom-left: RSVP Counter
      drawTile(2, 0, 1, () => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#E8CF96';
        ctx.font = `700 ${Math.round(unit * 0.021)}px "DM Sans", sans-serif`;
        ctx.fillText('LIVE RSVP TRACKER', 0, -tileH * 0.25);

        const num = Math.round(lerp(124, 142, easeOutCubic(clamp((p - 0.18) * 2.2))));
        ctx.fillStyle = '#7CE5C5';
        ctx.font = `700 ${Math.round(unit * 0.052)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(`${num} Attending ✓`, 0, tileH * 0.06);

        ctx.fillStyle = '#C9B28A';
        ctx.font = `500 ${Math.round(unit * 0.019)}px "DM Sans", sans-serif`;
        ctx.fillText('Instant WhatsApp Share', 0, tileH * 0.31);
      });

      // Bottom-right: Compact crisp QR card inside generous dark burgundy margin
      drawTile(3, 1, 1, () => {
        const qs = Math.min(tileW, tileH) * 0.5;
        roundRectPath(ctx, -qs * 0.5 - 7, -qs * 0.5 - tileH * 0.08 - 7, qs + 14, qs + 14, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.drawImage(assets.qrCanvas, -qs * 0.5, -qs * 0.5 - tileH * 0.08, qs, qs);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#E8CF96';
        ctx.font = `700 ${Math.round(unit * 0.018)}px "DM Sans", sans-serif`;
        ctx.fillText('SCAN LIVE PREVIEW', 0, tileH * 0.35);
      });

      // Full-width bottom pricing bar with EXACT requested string
      const barP = easeOutBack(clamp((p - 0.36) * 2.8), 1.25);
      if (barP > 0.02) {
        const barY = gy + tileH * 2 + gap * 2;
        const barH = isWide ? H * 0.115 : H * 0.085;
        ctx.save();
        ctx.translate(W * 0.5, barY + barH * 0.5);
        ctx.scale(barP, barP);

        roundRectPath(ctx, -gridW * 0.5, -barH * 0.5, gridW, barH, 18);
        ctx.fillStyle = 'rgba(42,10,18,0.92)';
        ctx.fill();
        ctx.strokeStyle = '#E0BA63';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#F3D792';
        ctx.font = `600 ${Math.round(unit * (isWide ? 0.025 : 0.0205))}px "DM Sans", sans-serif`;
        ctx.fillText(EXACT_PRICING, 0, 1);
        ctx.restore();
      }
      break;
    }

    // =========================================================================
    // 8. OUTRO — Completely clean luxury end card (NO phone, NO leftover props)
    // =========================================================================
    case 'outro': {
      drawSpotlightBackdrop(ctx, W, H, '#4A0F1D', '#170409', 0.48, t, 'rgba(224,186,99,0.18)');
      drawBokehDust(ctx, W, H, t, '243,215,146', 0.48);

      const cx = W * 0.5;
      const baseY = H * 0.42;

      drawMaskedText(
        ctx,
        config.copy.brand,
        cx,
        baseY,
        `700 ${Math.round(unit * (isWide ? 0.105 : 0.1))}px "Cormorant Garamond", Georgia, serif`,
        '#FAF3E7',
        clamp(p * 2.5),
        unit * 0.16
      );
      drawGoldHairline(ctx, cx, baseY + unit * 0.026, unit * 0.44, clamp((p - 0.1) * 2.2), '#E0BA63');

      drawMaskedText(
        ctx,
        'From Save-the-Date, to your big day.',
        cx,
        baseY + unit * 0.095,
        `italic 400 ${Math.round(unit * (isWide ? 0.044 : 0.043))}px "Cormorant Garamond", Georgia, serif`,
        '#F3D792',
        clamp((p - 0.18) * 2.4),
        unit * 0.08
      );

      // Exact pricing row
      ctx.save();
      ctx.globalAlpha = clamp((p - 0.28) * 2.6);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E6D4B8';
      ctx.font = `600 ${Math.round(unit * (isWide ? 0.025 : 0.022))}px "DM Sans", sans-serif`;
      if (isWide) {
        ctx.fillText(config.copy.pricingLine, cx, baseY + unit * 0.17);
      } else {
        ctx.fillText('Express Card ₹99  •  3D Video ₹399', cx, baseY + unit * 0.165);
        ctx.fillText('Websites from ₹799  •  Combo ₹1,199', cx, baseY + unit * 0.205);
      }
      ctx.restore();

      // Glowing antique-gold pill CTA with smooth diagonal light sweep
      const btnP = easeOutBack(clamp((p - 0.36) * 2.5), 1.3);
      if (btnP > 0.02) {
        const bw = unit * (isWide ? 0.56 : 0.78);
        const bh = unit * 0.082;
        const by = baseY + unit * (isWide ? 0.275 : 0.305);
        ctx.save();
        ctx.translate(cx, by);
        ctx.scale(btnP, btnP);
        ctx.shadowColor = 'rgba(224,186,99,0.34)';
        ctx.shadowBlur = 32;
        roundRectPath(ctx, -bw * 0.5, -bh * 0.5, bw, bh, bh * 0.5);

        ctx.save();
        ctx.clip();
        const btnGrad = ctx.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
        btnGrad.addColorStop(0, '#C59337');
        btnGrad.addColorStop(0.5, '#F3DA92');
        btnGrad.addColorStop(1, '#C59337');
        ctx.fillStyle = btnGrad;
        ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
        drawDiagonalSheen(ctx, -bw * 0.5, -bh * 0.5, bw, bh, (p * 1.45) % 1.3, 0.48);
        ctx.restore();

        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#22090F';
        ctx.font = `700 ${Math.round(unit * (isWide ? 0.028 : 0.03))}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(config.copy.urlText, 0, 1);
        ctx.restore();
      }

      drawMaskedText(
        ctx,
        'Preview all 5 live designs — link in bio',
        cx,
        H * 0.905,
        `500 ${Math.round(unit * 0.026)}px "DM Sans", sans-serif`,
        '#D9C3A3',
        clamp((p - 0.44) * 2.5),
        unit * 0.05
      );
      break;
    }
  }

  // Ultra-subtle film grain (~2.5% opacity) for luxury cinema finish
  drawFilmGrain(ctx, W, H, assets, t, 0.025);

  // Subtle brand mark tucked into top-left edge on interior scenes
  if (showWatermark) {
    const isLightEnv = active.id === 'envelopeUnbox' && !(timeline.presetId === '2m' && p >= 0.46);
    ctx.save();
    ctx.globalAlpha = isLightEnv ? 0.55 : 0.58;
    ctx.font = `600 ${Math.round(unit * 0.018)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillStyle = isLightEnv ? '#6B1226' : '#F3D792';
    ctx.fillText(config.copy.brand.toUpperCase(), W * 0.048, H * 0.038);
    ctx.restore();
  }
}
