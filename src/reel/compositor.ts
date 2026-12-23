import { StudioScene3D } from './scene3d';
import { StudioAssets, roundRectPath } from './textures';
import { getActiveScene, getThemeFlipSegment } from './timeline';
import {
  StudioConfig,
  THEMES,
  ThemePalette,
  Timeline,
  clamp,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  lerp,
  sceneLocal,
  seededRand,
} from './types';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  drift: number;
  phase: number;
  rotSpeed: number;
  hue: string;
}

const PETALS: Petal[] = (() => {
  const rnd = seededRand(2027);
  const hues = ['#E8A236', '#F5BE52', '#D4A84F', '#C74B32', '#F7D896'];
  const list: Petal[] = [];
  for (let i = 0; i < 24; i++) {
    list.push({
      x: rnd(),
      y: rnd(),
      size: 0.008 + rnd() * 0.015,
      speedY: 0.028 + rnd() * 0.048,
      drift: 0.012 + rnd() * 0.022,
      phase: rnd() * Math.PI * 2,
      rotSpeed: (rnd() - 0.5) * 1.4,
      hue: hues[Math.floor(rnd() * hues.length)],
    });
  }
  return list;
})();

function drawGlassPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  darkMode = true
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, h * 0.5);
  ctx.fillStyle = darkMode ? 'rgba(24, 10, 14, 0.72)' : 'rgba(255, 251, 245, 0.86)';
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.72;
  ctx.stroke();
  ctx.restore();
}

function drawGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  borderColor: string,
  darkMode = true
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = darkMode ? 'rgba(30, 11, 16, 0.78)' : 'rgba(255, 252, 247, 0.9)';
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawMaskedLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  font: string,
  color: string,
  progress: number,
  align: CanvasTextAlign = 'center',
  boxH = 120
) {
  const p = easeOutExpo(clamp(progress));
  if (p <= 0.005) return;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.beginPath();
  ctx.rect(0, y - boxH * 0.85, ctx.canvas.width, boxH * 1.15);
  ctx.clip();
  ctx.globalAlpha = clamp(p * 1.35);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + (1 - p) * boxH * 0.55);
  ctx.restore();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  bgTop: string,
  bgBottom: string,
  glowColor: string,
  t: number
) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Radial studio vignette glow
  const gx = W * (0.5 + Math.sin(t * 0.3) * 0.06);
  const gy = H * (0.44 + Math.cos(t * 0.25) * 0.04);
  const rad = ctx.createRadialGradient(gx, gy, W * 0.04, gx, gy, Math.max(W, H) * 0.62);
  rad.addColorStop(0, glowColor);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);
}

function drawPetals(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  opacity = 0.28
) {
  ctx.save();
  const minDim = Math.min(W, H);
  for (const p of PETALS) {
    const px = ((p.x + Math.sin(t * 0.55 + p.phase) * p.drift + 1) % 1) * W;
    const py = ((p.y + t * p.speedY) % 1) * H;
    const r = p.size * minDim;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t * p.rotSpeed + p.phase);
    ctx.globalAlpha = opacity;
    ctx.fillStyle = p.hue;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.15, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawGoldSheen(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  progress: number
) {
  if (progress <= 0 || progress >= 1) return;
  const sx = x - w * 0.4 + progress * (w * 1.8);
  const grad = ctx.createLinearGradient(sx - w * 0.22, y, sx + w * 0.22, y + h);
  grad.addColorStop(0, 'rgba(255,255,255,0)');
  grad.addColorStop(0.5, 'rgba(255,248,220,0.48)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  config: StudioConfig,
  timeline: Timeline,
  assets: StudioAssets,
  scene3d: StudioScene3D
) {
  const active = getActiveScene(timeline, t);
  const { p } = sceneLocal(active, t);
  const isWide = W > H;
  const unit = Math.min(W, H);
  const baseTheme: ThemePalette = THEMES[config.themeId];

  // Determine backdrop colors per scene
  let bgTop = baseTheme.bgTop;
  let bgBottom = baseTheme.bgBottom;
  let glow = 'rgba(212, 168, 79, 0.16)';
  let darkBg = true;
  let activeTheme = baseTheme;

  if (active.id === 'themeFlip') {
    const seg = getThemeFlipSegment(timeline.presetId, p);
    activeTheme = THEMES[seg.themeId];
    bgTop = activeTheme.bgTop;
    bgBottom = activeTheme.bgBottom;
    darkBg = seg.themeId !== 'evermore';
    glow = darkBg ? 'rgba(226, 180, 85, 0.2)' : 'rgba(155, 107, 99, 0.15)';
  } else if (active.id === 'envelopeUnbox') {
    const isExtendedPhone = timeline.presetId === '2m' && p >= 0.44;
    if (!isExtendedPhone) {
      bgTop = '#FAF7F2';
      bgBottom = '#EDE2D3';
      darkBg = false;
      glow = 'rgba(212, 168, 79, 0.18)';
    }
  } else if (active.id === 'venueMap') {
    bgTop = '#2D1419';
    bgBottom = '#16080C';
    glow = 'rgba(212, 168, 79, 0.18)';
  }

  // Layer 1: Backdrop gradient + drifting bokeh petals
  drawBackdrop(ctx, W, H, bgTop, bgBottom, glow, t);
  drawPetals(ctx, W, H, t, darkBg ? 0.22 : 0.16);

  // Subtle corner brand watermark (top-left) on non-intro/outro scenes
  if (active.id !== 'intro' && active.id !== 'outro') {
    ctx.save();
    ctx.globalAlpha = darkBg ? 0.72 : 0.65;
    ctx.font = `600 ${Math.round(unit * 0.022)}px "DM Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillStyle = darkBg ? '#F3D792' : '#6E1E28';
    ctx.fillText(config.copy.brand.toUpperCase(), W * 0.055, H * 0.048);
    ctx.restore();
  }

  // Layer 2: Render & composite Three.js WebGL frame
  scene3d.resize(W, H);
  scene3d.renderAt(t, timeline);
  ctx.drawImage(scene3d.canvas, 0, 0, W, H);

  // Layer 3: Sharp 2D typography, whip-pan wipes, glass pills, bento tiles & outro
  const ink = darkBg ? '#FAF3E7' : '#2C1216';
  const inkMuted = darkBg ? '#DFC69C' : '#6D4542';
  const accent = activeTheme.accent;

  switch (active.id) {
    case 'intro': {
      const tx = isWide ? W * 0.34 : W * 0.5;
      const ty = isWide ? H * 0.44 : H * 0.18;
      drawMaskedLine(
        ctx,
        config.copy.brand,
        tx,
        ty,
        `700 ${Math.round(unit * (isWide ? 0.088 : 0.082))}px "Cormorant Garamond", Georgia, serif`,
        '#FAF3E7',
        clamp(p * 2.4),
        'center',
        unit * 0.13
      );

      // Gold underline wipe
      const ulP = easeOutExpo(clamp((p - 0.16) * 2.2));
      const ulW = unit * 0.34 * ulP;
      ctx.fillStyle = '#D4A84F';
      ctx.fillRect(tx - ulW / 2, ty + unit * 0.025, ulW, 3);

      drawMaskedLine(
        ctx,
        '3D Wedding Invitation Websites',
        tx,
        ty + unit * 0.085,
        `500 ${Math.round(unit * 0.036)}px "DM Sans", sans-serif`,
        '#F3D792',
        clamp((p - 0.22) * 2.2),
        'center',
        unit * 0.06
      );

      // Small pricing pill
      const pillP = easeOutBack(clamp((p - 0.34) * 2.2), 1.3);
      if (pillP > 0.02) {
        const pw = unit * 0.52;
        const ph = unit * 0.068;
        ctx.save();
        ctx.translate(tx, ty + unit * 0.165);
        ctx.scale(pillP, pillP);
        drawGlassPill(ctx, -pw / 2, -ph / 2, pw, ph, '#D4A84F', true);
        ctx.fillStyle = '#FCE8A6';
        ctx.font = `600 ${Math.round(unit * 0.028)}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('From ₹799  •  Live RSVP & Maps', 0, 1);
        ctx.restore();
      }
      break;
    }

    case 'floatingStyles': {
      drawMaskedLine(
        ctx,
        'Every style. Just type.',
        W * 0.5,
        isWide ? H * 0.12 : H * 0.115,
        `700 ${Math.round(unit * 0.07)}px "Cormorant Garamond", Georgia, serif`,
        ink,
        clamp(p * 3.0),
        'center',
        unit * 0.11
      );
      drawMaskedLine(
        ctx,
        `${config.copy.coupleNames}  •  ${config.copy.dateText}`,
        W * 0.5,
        isWide ? H * 0.18 : H * 0.16,
        `500 ${Math.round(unit * 0.03)}px "DM Sans", sans-serif`,
        accent,
        clamp((p - 0.12) * 2.8),
        'center',
        unit * 0.05
      );

      // Bottom glass caption pills
      const labels = ['Wax Seal', 'Temple Doors', 'Marigold Art', 'Live Preview'];
      const pillY = isWide ? H * 0.89 : H * 0.885;
      const pillW = unit * 0.21;
      const gap = unit * 0.02;
      const startX = W * 0.5 - ((pillW * 4 + gap * 3) / 2);
      labels.forEach((lbl, idx) => {
        const sp = easeOutBack(clamp((p - 0.18 - idx * 0.08) * 3.2), 1.4);
        if (sp <= 0.02) return;
        ctx.save();
        ctx.translate(startX + idx * (pillW + gap) + pillW / 2, pillY);
        ctx.scale(sp, sp);
        drawGlassPill(ctx, -pillW / 2, -unit * 0.028, pillW, unit * 0.056, '#D4A84F', true);
        ctx.fillStyle = '#FAF3E7';
        ctx.font = `600 ${Math.round(unit * 0.021)}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, 0, 1);
        ctx.restore();
      });
      break;
    }

    case 'themeFlip': {
      const seg = getThemeFlipSegment(timeline.presetId, p);
      // Whip-pan sweep band during transitions
      if (seg.localP < 0.18) {
        const sweep = seg.localP / 0.18;
        ctx.save();
        ctx.fillStyle = activeTheme.bandColor;
        ctx.globalAlpha = 0.85 * (1 - sweep);
        const bw = W * 0.48;
        ctx.fillRect(lerp(-bw, W, easeOutCubic(sweep)), 0, bw, H);
        ctx.restore();
      }

      const tx = isWide ? W * 0.27 : W * 0.5;
      drawMaskedLine(
        ctx,
        'One tap. Every theme.',
        tx,
        isWide ? H * 0.34 : H * 0.115,
        `700 ${Math.round(unit * 0.068)}px "Cormorant Garamond", Georgia, serif`,
        ink,
        clamp(p * 4),
        'center',
        unit * 0.1
      );

      drawMaskedLine(
        ctx,
        activeTheme.name,
        tx,
        isWide ? H * 0.48 : H * 0.175,
        `400 ${Math.round(unit * 0.066)}px "Great Vibes", "Cormorant Garamond", serif`,
        activeTheme.accent,
        clamp(seg.localP * 4.5),
        'center',
        unit * 0.11
      );

      const pillW = unit * (isWide ? 0.46 : 0.68);
      const pillH = unit * 0.062;
      const py = isWide ? H * 0.59 : H * 0.85;
      drawGlassPill(ctx, tx - pillW / 2, py - pillH / 2, pillW, pillH, activeTheme.accent, darkBg);
      ctx.fillStyle = ink;
      ctx.font = `600 ${Math.round(unit * 0.025)}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeTheme.featurePill, tx, py + 1);

      // Theme dot indicator
      const dotY = isWide ? H * 0.69 : H * 0.915;
      const spacing = unit * 0.045;
      const dStart = tx - ((seg.count - 1) * spacing) / 2;
      for (let i = 0; i < seg.count; i++) {
        ctx.beginPath();
        ctx.arc(dStart + i * spacing, dotY, i === seg.index ? unit * 0.011 : unit * 0.007, 0, Math.PI * 2);
        ctx.fillStyle = i === seg.index ? activeTheme.accent : (darkBg ? 'rgba(255,255,255,0.3)' : 'rgba(60,30,30,0.28)');
        ctx.fill();
      }
      break;
    }

    case 'conveyorTrack': {
      drawMaskedLine(
        ctx,
        'Live in minutes.',
        W * 0.5,
        isWide ? H * 0.14 : H * 0.14,
        `700 ${Math.round(unit * 0.075)}px "Cormorant Garamond", Georgia, serif`,
        '#FAF3E7',
        clamp(p * 3.0),
        'center',
        unit * 0.12
      );
      drawMaskedLine(
        ctx,
        'Share once. Guests get everything.',
        W * 0.5,
        isWide ? H * 0.21 : H * 0.19,
        `500 ${Math.round(unit * 0.032)}px "DM Sans", sans-serif`,
        '#F3D792',
        clamp((p - 0.12) * 3.0),
        'center',
        unit * 0.06
      );

      const badges = [
        { label: 'Music Added', t0: 0.18 },
        { label: 'Maps Linked', t0: 0.4 },
        { label: 'Countdown Set', t0: 0.62 },
      ];
      const bw = unit * 0.28;
      const bh = unit * 0.064;
      const gap = unit * 0.025;
      const sx = W * 0.5 - (bw * 3 + gap * 2) / 2;
      const by = isWide ? H * 0.86 : H * 0.82;
      badges.forEach((b, idx) => {
        const sp = easeOutBack(clamp((p - b.t0) * 4.0), 1.45);
        if (sp <= 0.02) return;
        ctx.save();
        ctx.translate(sx + idx * (bw + gap) + bw / 2, by);
        ctx.scale(sp, sp);
        drawGlassPill(ctx, -bw / 2, -bh / 2, bw, bh, '#D4A84F', true);
        ctx.fillStyle = '#FCE8A6';
        ctx.font = `600 ${Math.round(unit * 0.024)}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`✓  ${b.label}`, 0, 1);
        ctx.restore();
      });
      break;
    }

    case 'venueMap': {
      drawMaskedLine(
        ctx,
        'One-Tap Venue Directions',
        W * 0.5,
        isWide ? H * 0.13 : H * 0.13,
        `700 ${Math.round(unit * 0.064)}px "Cormorant Garamond", Georgia, serif`,
        '#FAF3E7',
        clamp(p * 3.0),
        'center',
        unit * 0.1
      );

      // Frosted glass venue info card
      const cardPop = easeOutBack(clamp((p - 0.18) * 2.8), 1.25);
      if (cardPop > 0.02) {
        const cw = unit * (isWide ? 0.62 : 0.82);
        const ch = unit * 0.175;
        const cx = W * 0.5;
        const cy = isWide ? H * 0.83 : H * 0.815;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(cardPop, cardPop);
        drawGlassCard(ctx, -cw / 2, -ch / 2, cw, ch, unit * 0.032, '#D4A84F', false);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#8B1522';
        ctx.font = `700 ${Math.round(unit * 0.024)}px "DM Sans", sans-serif`;
        ctx.fillText('MUHURTHAM  •  7:00 PM', -cw / 2 + unit * 0.04, -ch / 2 + unit * 0.052);

        ctx.fillStyle = '#2C1216';
        ctx.font = `700 ${Math.round(unit * 0.042)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(config.copy.venueText, -cw / 2 + unit * 0.04, -ch / 2 + unit * 0.105);

        ctx.fillStyle = '#6D4542';
        ctx.font = `500 ${Math.round(unit * 0.023)}px "DM Sans", sans-serif`;
        ctx.fillText('Google Maps Pin  •  Directions • 1 Tap', -cw / 2 + unit * 0.04, -ch / 2 + unit * 0.145);

        // Mini gold CTA pill on right
        const btnW = unit * 0.19;
        const btnH = unit * 0.062;
        roundRectPath(ctx, cw / 2 - btnW - unit * 0.035, -btnH / 2, btnW, btnH, btnH / 2);
        ctx.fillStyle = '#8B1522';
        ctx.fill();
        ctx.fillStyle = '#FFF9EE';
        ctx.font = `700 ${Math.round(unit * 0.023)}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('OPEN MAP →', cw / 2 - btnW / 2 - unit * 0.035, 1);
        ctx.restore();
      }
      break;
    }

    case 'envelopeUnbox': {
      const isExtendedPhone = timeline.presetId === '2m' && p >= 0.44;
      if (!isExtendedPhone) {
        drawMaskedLine(
          ctx,
          'Unbox the Invite',
          W * 0.5,
          isWide ? H * 0.12 : H * 0.12,
          `700 ${Math.round(unit * 0.072)}px "Cormorant Garamond", Georgia, serif`,
          '#3A0B14',
          clamp(p * 3.0),
          'center',
          unit * 0.12
        );
        drawMaskedLine(
          ctx,
          `${config.copy.coupleNames}  •  ${config.copy.dateText}`,
          W * 0.5,
          isWide ? H * 0.18 : H * 0.165,
          `500 ${Math.round(unit * 0.028)}px "DM Sans", sans-serif`,
          '#8B1522',
          clamp((p - 0.15) * 3.0),
          'center',
          unit * 0.05
        );

        const capW = unit * 0.62;
        const capH = unit * 0.062;
        drawGlassPill(ctx, W * 0.5 - capW / 2, (isWide ? H * 0.89 : H * 0.87) - capH / 2, capW, capH, '#C99A40', false);
        ctx.fillStyle = '#3A0B14';
        ctx.font = `600 ${Math.round(unit * 0.024)}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Wax Seal Pop  •  Silk Flap  •  3D Card', W * 0.5, isWide ? H * 0.89 + 1 : H * 0.87 + 1);
      } else {
        const tourP = clamp((p - 0.44) / 0.56);
        const stepTitle =
          tourP < 0.28
            ? 'Peel-to-Reveal Date'
            : tourP < 0.58
            ? 'Event Timeline Scroll'
            : tourP < 0.8
            ? 'Dress Code Swatches'
            : 'Instant Live RSVP';
        const tx = isWide ? W * 0.27 : W * 0.5;
        drawMaskedLine(
          ctx,
          stepTitle,
          tx,
          isWide ? H * 0.45 : H * 0.13,
          `700 ${Math.round(unit * 0.064)}px "Cormorant Garamond", Georgia, serif`,
          '#FAF3E7',
          clamp((tourP % 0.25) * 8 + 0.35),
          'center',
          unit * 0.1
        );
        drawMaskedLine(
          ctx,
          'Interactive inside every link',
          tx,
          isWide ? H * 0.53 : H * 0.175,
          `500 ${Math.round(unit * 0.028)}px "DM Sans", sans-serif`,
          '#F3D792',
          1,
          'center',
          unit * 0.05
        );
      }
      break;
    }

    case 'bentoGrid': {
      drawMaskedLine(
        ctx,
        'All in one link.',
        W * 0.5,
        isWide ? H * 0.12 : H * 0.115,
        `700 ${Math.round(unit * 0.072)}px "Cormorant Garamond", Georgia, serif`,
        '#FAF3E7',
        clamp(p * 3.5),
        'center',
        unit * 0.11
      );

      // 2x2 Bento Grid + full-width pricing strip
      const gridW = isWide ? W * 0.62 : W * 0.88;
      const gx = (W - gridW) / 2;
      const gy = isWide ? H * 0.2 : H * 0.175;
      const gap = unit * 0.022;
      const tileW = (gridW - gap) / 2;
      const tileH = isWide ? H * 0.24 : H * 0.22;

      const drawTile = (idx: number, col: number, row: number, renderBody: (tx: number, ty: number) => void) => {
        const sp = easeOutBack(clamp((p - idx * 0.1) * 3.2), 1.45);
        if (sp <= 0.02) return;
        const tx = gx + col * (tileW + gap);
        const ty = gy + row * (tileH + gap);
        ctx.save();
        ctx.translate(tx + tileW / 2, ty + tileH / 2);
        ctx.scale(sp, sp);
        drawGlassCard(ctx, -tileW / 2, -tileH / 2, tileW, tileH, unit * 0.032, '#D4A84F', true);
        renderBody(0, 0);
        ctx.restore();
      };

      // Tile 1: Live Countdown
      drawTile(0, 0, 0, () => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#F3D792';
        ctx.font = `600 ${Math.round(unit * 0.022)}px "DM Sans", sans-serif`;
        ctx.fillText('LIVE COUNTDOWN', 0, -tileH * 0.26);
        const sec = String(19 - (Math.floor(t) % 19)).padStart(2, '0');
        ctx.fillStyle = '#FAF3E7';
        ctx.font = `700 ${Math.round(unit * 0.048)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(`14 : 08 : 42 : ${sec}`, 0, tileH * 0.06);
        ctx.fillStyle = '#D9C3A3';
        ctx.font = `500 ${Math.round(unit * 0.019)}px "DM Sans", sans-serif`;
        ctx.fillText('DAYS   HRS   MIN   SEC', 0, tileH * 0.28);
      });

      // Tile 2: Dress Code Palette
      drawTile(1, 1, 0, () => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#F3D792';
        ctx.font = `600 ${Math.round(unit * 0.022)}px "DM Sans", sans-serif`;
        ctx.fillText('DRESS CODE', 0, -tileH * 0.26);
        const sw = ['#8B1522', '#D4A84F', '#2E5B44', '#F5E6CC'];
        sw.forEach((c, i) => {
          const sx = (i - 1.5) * unit * 0.072;
          ctx.beginPath();
          ctx.arc(sx, tileH * 0.04, unit * 0.028, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
          ctx.strokeStyle = '#F3D792';
          ctx.lineWidth = 2;
          ctx.stroke();
        });
        ctx.fillStyle = '#D9C3A3';
        ctx.font = `500 ${Math.round(unit * 0.02)}px "DM Sans", sans-serif`;
        ctx.fillText('Royal Festive Palette', 0, tileH * 0.3);
      });

      // Tile 3: Live RSVP Counter
      drawTile(2, 0, 1, () => {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#F3D792';
        ctx.font = `600 ${Math.round(unit * 0.022)}px "DM Sans", sans-serif`;
        ctx.fillText('WHATSAPP + RSVP', 0, -tileH * 0.26);
        const num = Math.round(lerp(118, 142, easeOutCubic(clamp((p - 0.2) * 2.2))));
        ctx.fillStyle = '#5EEAD4';
        ctx.font = `700 ${Math.round(unit * 0.056)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(`${num} Attending ✓`, 0, tileH * 0.06);
        ctx.fillStyle = '#D9C3A3';
        ctx.font = `500 ${Math.round(unit * 0.02)}px "DM Sans", sans-serif`;
        ctx.fillText('Instant WhatsApp Share', 0, tileH * 0.3);
      });

      // Tile 4: Real Scannable QR Card
      drawTile(3, 1, 1, () => {
        const qs = Math.min(tileW, tileH) * 0.56;
        roundRectPath(ctx, -qs / 2 - 6, -qs / 2 - unit * 0.015 - 6, qs + 12, qs + 12, 10);
        ctx.fillStyle = '#FFFBF5';
        ctx.fill();
        ctx.drawImage(assets.qrCanvas, -qs / 2, -qs / 2 - unit * 0.015, qs, qs);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#F3D792';
        ctx.font = `600 ${Math.round(unit * 0.019)}px "DM Sans", sans-serif`;
        ctx.fillText('SCAN TO PREVIEW', 0, tileH * 0.36);
      });

      // Full-width pricing bar
      const stripP = easeOutBack(clamp((p - 0.42) * 2.8), 1.25);
      if (stripP > 0.02) {
        const sy = gy + tileH * 2 + gap * 2;
        const sh = isWide ? H * 0.14 : H * 0.095;
        ctx.save();
        ctx.translate(W * 0.5, sy + sh / 2);
        ctx.scale(stripP, stripP);
        drawGlassCard(ctx, -gridW / 2, -sh / 2, gridW, sh, unit * 0.028, '#D4A84F', true);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#FCE8A6';
        ctx.font = `600 ${Math.round(unit * (isWide ? 0.026 : 0.022))}px "DM Sans", sans-serif`;
        ctx.fillText('Express ₹99  •  3D Video ₹399  •  Websites from ₹799  •  Combo ₹1,199', 0, 1);
        ctx.restore();
      }
      break;
    }

    case 'outro': {
      const tx = isWide ? W * 0.34 : W * 0.5;
      const baseY = isWide ? H * 0.36 : H * 0.54;

      drawMaskedLine(
        ctx,
        config.copy.brand,
        tx,
        baseY,
        `700 ${Math.round(unit * (isWide ? 0.092 : 0.095))}px "Cormorant Garamond", Georgia, serif`,
        '#FAF3E7',
        clamp(p * 2.6),
        'center',
        unit * 0.14
      );

      // Gold underline wipe
      const ulW = unit * 0.42 * easeOutExpo(clamp((p - 0.12) * 2.2));
      ctx.fillStyle = '#D4A84F';
      ctx.fillRect(tx - ulW / 2, baseY + unit * 0.025, ulW, 3.5);

      drawMaskedLine(
        ctx,
        'From Save-the-Date, to your big day.',
        tx,
        baseY + unit * 0.088,
        `400 ${Math.round(unit * 0.046)}px "Great Vibes", "Cormorant Garamond", serif`,
        '#F3D792',
        clamp((p - 0.18) * 2.4),
        'center',
        unit * 0.08
      );

      // Pricing line
      ctx.save();
      ctx.globalAlpha = clamp((p - 0.26) * 2.8);
      ctx.textAlign = 'center';
      ctx.fillStyle = inkMuted;
      ctx.font = `600 ${Math.round(unit * (isWide ? 0.024 : 0.023))}px "DM Sans", sans-serif`;
      if (isWide) {
        ctx.fillText(config.copy.pricingLine, tx, baseY + unit * 0.155);
      } else {
        ctx.fillText('Express Card ₹99  •  3D Video ₹399', tx, baseY + unit * 0.15);
        ctx.fillText('3D Websites from ₹799  •  Combo ₹1,199', tx, baseY + unit * 0.19);
      }
      ctx.restore();

      // Gold CTA pill with animated light sheen
      const btnP = easeOutBack(clamp((p - 0.34) * 2.5), 1.35);
      if (btnP > 0.02) {
        const bw = unit * (isWide ? 0.56 : 0.78);
        const bh = unit * 0.082;
        const by = baseY + unit * (isWide ? 0.245 : 0.285);
        ctx.save();
        ctx.translate(tx, by);
        ctx.scale(btnP, btnP);
        roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
        ctx.save();
        ctx.clip();
        const goldBtn = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
        goldBtn.addColorStop(0, '#C69435');
        goldBtn.addColorStop(0.5, '#F3D78B');
        goldBtn.addColorStop(1, '#C69435');
        ctx.fillStyle = goldBtn;
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
        drawGoldSheen(ctx, -bw / 2, -bh / 2, bw, bh, (p * 1.6) % 1.3);
        ctx.restore();

        ctx.fillStyle = '#23090F';
        ctx.font = `700 ${Math.round(unit * (isWide ? 0.029 : 0.03))}px "DM Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(config.copy.urlText, 0, 1);
        ctx.restore();
      }

      drawMaskedLine(
        ctx,
        'Preview live designs — link in bio',
        tx,
        baseY + unit * (isWide ? 0.335 : 0.375),
        `500 ${Math.round(unit * 0.026)}px "DM Sans", sans-serif`,
        '#D9C3A3',
        clamp((p - 0.42) * 2.5),
        'center',
        unit * 0.05
      );
      break;
    }
  }
}
