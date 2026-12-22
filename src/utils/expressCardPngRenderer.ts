import { CustomerOrder, ExpressCardData } from '../types';
import { EXPRESS_CARD_I18N, getExpressCardTemplate } from '../data/expressCards';
import { LanguageCode } from '../i18n/LanguageContext';

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1920;

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${current} ${words[i]}`;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawRegionalDecor(
  ctx: CanvasRenderingContext2D,
  templateId: ExpressCardData['templateId'],
  palette: ReturnType<typeof getExpressCardTemplate>['palette']
) {
  ctx.save();

  // Outer refined border frame
  drawRoundedRect(ctx, 38, 38, CARD_WIDTH - 76, CARD_HEIGHT - 76, 36);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 5;
  ctx.stroke();

  drawRoundedRect(ctx, 62, 62, CARD_WIDTH - 124, CARD_HEIGHT - 124, 26);
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.85;
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (templateId === 'rajwada-jharokha') {
    // Scalloped Mughal Jharokha Arch
    ctx.beginPath();
    ctx.moveTo(110, 480);
    ctx.lineTo(110, 355);
    ctx.bezierCurveTo(110, 270, 195, 255, 240, 210);
    ctx.bezierCurveTo(290, 165, 420, 145, 540, 96);
    ctx.bezierCurveTo(660, 145, 790, 165, 840, 210);
    ctx.bezierCurveTo(885, 255, 970, 270, 970, 355);
    ctx.lineTo(970, 480);
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 6;
    ctx.stroke();

    // Bandhani gold dots around frame
    ctx.fillStyle = palette.gold;
    for (let x = 90; x <= 990; x += 45) {
      ctx.beginPath();
      ctx.arc(x, 22, 4, 0, Math.PI * 2);
      ctx.arc(x, CARD_HEIGHT - 22, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bottom Diya
    ctx.fillStyle = '#E5BE5C';
    ctx.beginPath();
    ctx.moveTo(490, 1785);
    ctx.quadraticCurveTo(540, 1825, 590, 1785);
    ctx.quadraticCurveTo(540, 1798, 490, 1785);
    ctx.fill();
    ctx.fillStyle = '#FFD972';
    ctx.beginPath();
    ctx.moveTo(540, 1732);
    ctx.quadraticCurveTo(558, 1762, 540, 1780);
    ctx.quadraticCurveTo(522, 1762, 540, 1732);
    ctx.fill();
  } else if (templateId === 'phulkari-utsav') {
    // Embroidered Phulkari Diamond Row Top & Bottom
    for (let i = 0; i < 11; i++) {
      const cx = 90 + i * 90;
      for (const cy of [94, CARD_HEIGHT - 94]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 30);
        ctx.lineTo(cx + 30, cy);
        ctx.lineTo(cx, cy + 30);
        ctx.lineTo(cx - 30, cy);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,138,31,0.45)' : 'rgba(247,201,91,0.45)';
        ctx.fill();
        ctx.strokeStyle = '#FFE082';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    // Corner Hanging Kalire
    for (const x of [160, 920]) {
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x, 128);
      ctx.lineTo(x, 215);
      ctx.stroke();
      ctx.fillStyle = '#F7C95B';
      ctx.beginPath();
      ctx.arc(x, 245, 36, Math.PI, 0);
      ctx.fill();
      for (const dx of [-24, -8, 8, 24]) {
        ctx.beginPath();
        ctx.moveTo(x + dx, 245);
        ctx.lineTo(x + dx, 305);
        ctx.stroke();
        ctx.fillStyle = '#FF8A1F';
        ctx.beginPath();
        ctx.arc(x + dx, 312, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (templateId === 'eri-gamosa') {
    // Red-and-White Gamosa Woven Bands
    ctx.fillStyle = '#B81D24';
    ctx.fillRect(0, 44, CARD_WIDTH, 16);
    ctx.fillRect(0, 152, CARD_WIDTH, 10);
    ctx.fillRect(0, CARD_HEIGHT - 162, CARD_WIDTH, 10);
    ctx.fillRect(0, CARD_HEIGHT - 60, CARD_WIDTH, 16);

    for (let i = 0; i < 10; i++) {
      const cx = 54 + i * 108;
      for (const cy of [104, CARD_HEIGHT - 104]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - 26);
        ctx.lineTo(cx + 26, cy);
        ctx.lineTo(cx, cy + 26);
        ctx.lineTo(cx - 26, cy);
        ctx.closePath();
        ctx.fillStyle = '#B81D24';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, cy - 12);
        ctx.lineTo(cx + 12, cy);
        ctx.lineTo(cx, cy + 12);
        ctx.lineTo(cx - 12, cy);
        ctx.closePath();
        ctx.fillStyle = '#FCF7EC';
        ctx.fill();
      }
    }
  } else if (templateId === 'loktak-lotus') {
    // Bamboo segment ticks
    ctx.strokeStyle = '#F5DA88';
    ctx.lineWidth = 4;
    for (const y of [320, 640, 960, 1280, 1600]) {
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(72, y);
      ctx.moveTo(CARD_WIDTH - 72, y);
      ctx.lineTo(CARD_WIDTH - 30, y);
      ctx.stroke();
    }
    // Top & Bottom Pink Lotus Blooms
    for (const cy of [230, 1740]) {
      ctx.fillStyle = '#F48FB1';
      ctx.beginPath();
      ctx.ellipse(540, cy - 18, 28, 62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#EC6F99';
      ctx.beginPath();
      ctx.ellipse(498, cy, 24, 54, -0.45, 0, Math.PI * 2);
      ctx.ellipse(582, cy, 24, 54, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F8BBD0';
      ctx.beginPath();
      ctx.ellipse(462, cy + 16, 20, 44, -0.85, 0, Math.PI * 2);
      ctx.ellipse(618, cy + 16, 20, 44, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (templateId === 'kasavu-mullai') {
    // Kerala Gold Kasavu Zari Strips
    ctx.fillStyle = '#D9AE49';
    ctx.fillRect(0, 44, CARD_WIDTH, 42);
    ctx.fillRect(0, CARD_HEIGHT - 86, CARD_WIDTH, 42);
    ctx.fillStyle = '#1C5B38';
    ctx.fillRect(0, 92, CARD_WIDTH, 8);
    ctx.fillRect(0, CARD_HEIGHT - 100, CARD_WIDTH, 8);

    // Hanging Jasmine (Mullai) Garlands
    for (let x = 110; x <= 970; x += 68) {
      const arc = Math.sin(((x - 110) / 860) * Math.PI) * 95;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#D9AE49';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, 128 + arc, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Traditional Brass Nilavilakku Lamp
    ctx.fillStyle = '#B6841E';
    ctx.fillRect(532, 1690, 16, 78);
    ctx.beginPath();
    ctx.ellipse(540, 1775, 58, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(478, 1680);
    ctx.quadraticCurveTo(540, 1712, 602, 1680);
    ctx.lineTo(572, 1705);
    ctx.lineTo(508, 1705);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(540, 1624);
    ctx.quadraticCurveTo(558, 1656, 540, 1676);
    ctx.quadraticCurveTo(522, 1656, 540, 1624);
    ctx.fill();
  } else if (templateId === 'mysuru-silk-sandal') {
    // Mango-Leaf & Marigold Toran
    for (let i = 0; i < 10; i++) {
      const x = 135 + i * 90;
      const y = 92 + Math.sin((i / 9) * Math.PI) * 42;
      ctx.fillStyle = '#2D7A47';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - 24, y + 34, x - 20, y + 72, x, y + 96);
      ctx.bezierCurveTo(x + 20, y + 72, x + 24, y + 34, x, y);
      ctx.fill();
      ctx.fillStyle = i % 2 === 0 ? '#FF9F2E' : '#F2B84B';
      ctx.beginPath();
      ctx.arc(x, y + 4, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hoysala Temple Crest Arch
    ctx.beginPath();
    ctx.arc(540, 400, 320, Math.PI * 1.12, Math.PI * 1.88);
    ctx.strokeStyle = '#F6D98A';
    ctx.lineWidth = 5;
    ctx.stroke();
  } else if (templateId === 'kanchi-kalash') {
    // Temple Gopuram Gold Triangles at Bottom
    for (let i = 0; i < 12; i++) {
      const x = 84 + i * 76;
      ctx.beginPath();
      ctx.moveTo(x, CARD_HEIGHT - 64);
      ctx.lineTo(x + 38, CARD_HEIGHT - 124);
      ctx.lineTo(x + 76, CARD_HEIGHT - 64);
      ctx.closePath();
      ctx.fillStyle = 'rgba(245,196,67,0.42)';
      ctx.fill();
      ctx.strokeStyle = '#FFE07A';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // Sacred Kalash Crown
    ctx.fillStyle = '#2F8A49';
    ctx.beginPath();
    ctx.ellipse(502, 224, 34, 14, -0.55, 0, Math.PI * 2);
    ctx.ellipse(578, 224, 34, 14, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8C4B24';
    ctx.beginPath();
    ctx.ellipse(540, 214, 28, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5C443';
    ctx.beginPath();
    ctx.ellipse(540, 266, 46, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9B1A16';
    ctx.beginPath();
    ctx.arc(540, 266, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Generates a crisp 1080×1920 watermark-free PNG wedding card for WhatsApp forwarding
 * and triggers an immediate file download on the customer's device.
 */
export async function renderExpressCardToPng(
  data: ExpressCardData,
  filenameSlug = 'InviteCraft-Wedding-Card'
): Promise<void> {
  if (typeof document === 'undefined') return;

  // Ensure web fonts (Cormorant Garamond & Plus Jakarta Sans) are ready
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const tpl = getExpressCardTemplate(data.templateId);
  const lang: LanguageCode = data.languageCode || 'en';
  const copy = EXPRESS_CARD_I18N[lang] ?? EXPRESS_CARD_I18N.en;
  const { palette } = tpl;

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Background Radial Gradient
  const grad = ctx.createRadialGradient(
    CARD_WIDTH * 0.5,
    CARD_HEIGHT * 0.24,
    60,
    CARD_WIDTH * 0.5,
    CARD_HEIGHT * 0.5,
    CARD_HEIGHT * 0.72
  );
  grad.addColorStop(0, palette.bgMid);
  grad.addColorStop(0.55, palette.bgStart);
  grad.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // 2. Regional Borders & Vector Motifs
  drawRegionalDecor(ctx, tpl.id, palette);

  // 3. Typography & Wedding Details
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Invocation
  ctx.fillStyle = palette.gold;
  ctx.font = '600 34px "Plus Jakarta Sans", Georgia, serif';
  ctx.fillText(copy.invocation, CARD_WIDTH / 2, 410);

  // Shubh Vivah subtitle
  ctx.fillStyle = palette.textSecondary;
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(copy.shubhVivah.toUpperCase(), CARD_WIDTH / 2, 470);

  // Optional Parents / Family Blessing Line
  let nextY = 540;
  const parents = (data.parentsBlessing || '').trim();
  if (parents) {
    ctx.fillStyle = palette.textSecondary;
    ctx.font = '400 31px "Cormorant Garamond", Georgia, serif';
    const parentLines = wrapCanvasText(ctx, parents, 780).slice(0, 3);
    for (const line of parentLines) {
      ctx.fillText(line, CARD_WIDTH / 2, nextY);
      nextY += 42;
    }
    nextY += 24;
  } else {
    nextY = 580;
  }

  // Bride & Groom Names Centerpiece
  const bride = data.brideName.trim() || tpl.sample.brideName;
  const groom = data.groomName.trim() || tpl.sample.groomName;

  const coupleStartY = Math.max(nextY + 75, 730);
  ctx.fillStyle = palette.textPrimary;
  ctx.font = '600 94px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(bride, CARD_WIDTH / 2, coupleStartY, 860);

  // Decorative "weds" divider
  const wedsY = coupleStartY + 86;
  ctx.strokeStyle = palette.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(CARD_WIDTH / 2 - 200, wedsY);
  ctx.lineTo(CARD_WIDTH / 2 - 72, wedsY);
  ctx.moveTo(CARD_WIDTH / 2 + 72, wedsY);
  ctx.lineTo(CARD_WIDTH / 2 + 200, wedsY);
  ctx.stroke();

  ctx.fillStyle = palette.gold;
  ctx.font = 'italic 500 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(copy.weds, CARD_WIDTH / 2, wedsY);

  const groomY = wedsY + 90;
  ctx.fillStyle = palette.textPrimary;
  ctx.font = '600 94px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(groom, CARD_WIDTH / 2, groomY, 860);

  // Details Card Box (Date, Muhurat & Venue Address)
  const boxX = 116;
  const boxY = Math.max(groomY + 115, 1080);
  const boxW = CARD_WIDTH - 232;
  const boxH = 445;

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 28);
  ctx.fillStyle = palette.isLight ? 'rgba(255,255,255,0.78)' : 'rgba(0,0,0,0.32)';
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Date & Muhurat
  ctx.fillStyle = palette.gold;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${copy.dateLabel.toUpperCase()}  ·  ${copy.muhuratLabel.toUpperCase()}`,
    CARD_WIDTH / 2,
    boxY + 62
  );

  ctx.fillStyle = palette.textPrimary;
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    data.weddingDate.trim() || tpl.sample.weddingDate,
    CARD_WIDTH / 2,
    boxY + 124,
    boxW - 72
  );

  ctx.fillStyle = palette.gold;
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    data.weddingTime.trim() || tpl.sample.weddingTime,
    CARD_WIDTH / 2,
    boxY + 178,
    boxW - 72
  );

  // Inner divider
  ctx.strokeStyle = palette.gold;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CARD_WIDTH / 2 - 140, boxY + 224);
  ctx.lineTo(CARD_WIDTH / 2 + 140, boxY + 224);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Venue & Full Address
  ctx.fillStyle = palette.gold;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(copy.venueLabel.toUpperCase(), CARD_WIDTH / 2, boxY + 266);

  ctx.fillStyle = palette.textSecondary;
  ctx.font = '500 30px "Plus Jakarta Sans", sans-serif';
  const venueLines = wrapCanvasText(
    ctx,
    data.venueAddress.trim() || tpl.sample.venueAddress,
    boxW - 88
  ).slice(0, 4);
  let venueY = boxY + 314;
  for (const line of venueLines) {
    ctx.fillText(line, CARD_WIDTH / 2, venueY);
    venueY += 38;
  }

  // Footer Blessing Line
  ctx.fillStyle = palette.textSecondary;
  ctx.font = 'italic 500 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(copy.footerBlessing, CARD_WIDTH / 2, boxY + boxH + 74, 860);

  // Trigger Download
  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const link = document.createElement('a');
  const safeName = filenameSlug.replace(/[^a-zA-Z0-9_-]/g, '-');
  link.href = dataUrl;
  link.download = `${safeName}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Resolves ExpressCardData safely from an approved CustomerOrder so My Invite
 * can always render the exact 1080×1920 PNG even for partially populated records.
 */
export function resolveExpressCardFromOrder(order: CustomerOrder): ExpressCardData {
  if (order.expressCard) {
    return order.expressCard;
  }

  const tpl = getExpressCardTemplate(order.templateId);
  const langMatch: Record<string, LanguageCode> = {
    English: 'en',
    'ಕನ್ನಡ': 'kn',
    Kannada: 'kn',
    'हिन्दी': 'hi',
    Hindi: 'hi',
    'മലയാളം': 'ml',
    Malayalam: 'ml',
    'தமிழ்': 'ta',
    Tamil: 'ta',
    'తెలుగు': 'te',
    Telugu: 'te',
    'Español': 'es',
    Spanish: 'es',
  };

  return {
    templateId: tpl.id,
    brideName: order.brideName || order.coupleNames.split('&')[0]?.trim() || tpl.sample.brideName,
    groomName: order.groomName || order.coupleNames.split('&')[1]?.trim() || tpl.sample.groomName,
    parentsBlessing: order.familyBlessing || '',
    weddingDate: order.weddingDate || tpl.sample.weddingDate,
    weddingTime: order.weddingTime || tpl.sample.weddingTime,
    venueAddress: order.venue || tpl.sample.venueAddress,
    languageCode: langMatch[order.languageLabel] ?? 'en',
  };
}
