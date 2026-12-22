import QRCode from 'qrcode';
import { InvitationData, RevealStyle, ThemeId } from '../types';
import { APP_CONFIG, buildInviteShareUrl } from '../config';

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTimeFromDateTime(dateTimeStr: string): string {
  if (!dateTimeStr || !dateTimeStr.includes('T')) return '';
  const [, timePart] = dateTimeStr.split('T');
  const [hStr, mStr] = timePart.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return '';
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export async function compressImageToBase64(file: File, maxDim = 840, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected photo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an optional Framed Couple Photo via HTML5 Canvas:
 * max-width: 600px, JPEG quality 0.72 (adaptively lowered only if needed to stay < 120 KB)
 * so Firebase Realtime Database loads fast on mobile networks.
 */
export async function compressCouplePhotoToBase64(
  file: File,
  maxWidth = 600,
  initialQuality = 0.72,
  maxBytes = 120 * 1024
): Promise<{ dataUrl: string; sizeKb: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected couple photo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format. Please choose JPG, PNG, or WebP.'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        // Also cap extreme tall aspect ratios to keep payload lean
        const maxHeight = 800;
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.fillStyle = '#14110E';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let quality = initialQuality;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        const estimateBytes = (uri: string) => Math.ceil(((uri.length - uri.indexOf(',') - 1) * 3) / 4);

        while (estimateBytes(dataUrl) > maxBytes && quality > 0.36) {
          quality = Math.max(0.36, Number((quality - 0.08).toFixed(2)));
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        const finalBytes = estimateBytes(dataUrl);
        resolve({
          dataUrl,
          sizeKb: Math.max(1, Math.round(finalBytes / 1024)),
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function toIcsUtcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function escapeIcsText(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function downloadCalendarIcs(invite: InvitationData): void {
  const start = new Date(invite.mainDateTime);
  const safeStart = Number.isNaN(start.getTime()) ? new Date(Date.now() + 86400000 * 7) : start;
  const end = new Date(safeStart.getTime() + 3 * 60 * 60 * 1000);
  const firstVenue = invite.ceremonies[0]?.venueName || invite.mainCity || 'Celebration Venue';
  const shareUrl = buildInviteShareUrl(invite.slug);

  const ceremonyLines = invite.ceremonies
    .map((c) => `${c.title}: ${formatReadableDate(c.date)} at ${c.time} — ${c.venueName}`)
    .join('\\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NovaForge Studios//InviteCraft Pro//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${invite.slug}-${invite.createdAt}@invitecraft.pro`,
    `DTSTAMP:${toIcsUtcStamp(new Date())}`,
    `DTSTART:${toIcsUtcStamp(safeStart)}`,
    `DTEND:${toIcsUtcStamp(end)}`,
    `SUMMARY:${escapeIcsText(`${invite.coupleNames} — ${invite.eventLabel}`)}`,
    `DESCRIPTION:${escapeIcsText(
      `${invite.tagline}\n\nEvents:\n${ceremonyLines}\n\nDigital Invitation: ${shareUrl}`
    )}`,
    `LOCATION:${escapeIcsText(`${firstVenue}${invite.mainCity ? `, ${invite.mainCity}` : ''}`)}`,
    `URL:${shareUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${invite.slug || 'invitation'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildGoogleCalendarUrl(invite: InvitationData): string {
  const start = new Date(invite.mainDateTime);
  const safeStart = Number.isNaN(start.getTime()) ? new Date(Date.now() + 86400000 * 7) : start;
  const end = new Date(safeStart.getTime() + 3 * 60 * 60 * 1000);
  const activeCeremony = invite.ceremonies.find((c) => c.enabled !== false) ?? invite.ceremonies[0];
  const firstVenue = activeCeremony?.venueName || invite.mainCity || 'Celebration Venue';
  const shareUrl = buildInviteShareUrl(invite.slug);
  const title = `${invite.coupleNames} — Wedding Celebration`;
  const note = invite.saveTheDateTagline?.trim() || invite.blessingLine?.trim() || invite.tagline || '';
  const details = [note, invite.mainCity ? `Location: ${invite.mainCity}` : '', `Digital Invitation: ${shareUrl}`]
    .filter(Boolean)
    .join('\n\n');
  const location = `${firstVenue}${invite.mainCity ? `, ${invite.mainCity}` : ''}`;
  const dates = `${toIcsUtcStamp(safeStart)}/${toIcsUtcStamp(end)}`;

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title
  )}&dates=${encodeURIComponent(dates)}&details=${encodeURIComponent(
    details
  )}&location=${encodeURIComponent(location)}`;
}

export function buildHostWhatsAppMessage(invite: InvitationData): string {
  const liveInviteUrl = buildInviteShareUrl(invite.slug);
  const hostOrCoupleNames = invite.coupleNames?.trim() || 'Our Family';
  const mainEventDate =
    formatReadableDate(invite.mainDateTime) ||
    (invite.ceremonies[0]?.date ? formatReadableDate(invite.ceremonies[0].date) : 'Upcoming Date');
  const mainVenueName =
    invite.ceremonies[0]?.venueName?.trim() ||
    invite.mainCity?.trim() ||
    'See invitation for venue details';

  const lines: string[] = [];
  if (invite.invocation && invite.invocation.trim().length > 0) {
    lines.push(invite.invocation.trim(), '');
  }

  lines.push(
    `With the blessings of our families, we warmly invite you to celebrate with *${hostOrCoupleNames}*!`,
    '',
    `📅 *Date:* ${mainEventDate}`,
    `📍 *Venue:* ${mainVenueName}`,
    '',
    'Tap below to open our interactive invitation card with full ceremony timings, 1-tap Google Maps directions & Blessings Wall:',
    liveInviteUrl
  );

  return lines.join('\n');
}

export function buildWhatsAppShareUrl(invite: InvitationData): string {
  const message = buildHostWhatsAppMessage(invite);
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function buildUpiPayUri(amount: number, orderIdOrSlug: string): string {
  const pa = encodeURIComponent(APP_CONFIG.upiId);
  const pn = encodeURIComponent('InviteCraft Pro');
  const am = Number(amount).toFixed(2);
  const tn = encodeURIComponent(orderIdOrSlug);
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

export function generateOrderId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `ICP-${num}`;
}

export function isSafeDownloadUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  return isSafeHttpUrl(trimmed);
}

export async function downloadWhatsAppQrPoster(invite: InvitationData): Promise<void> {
  const shareUrl = buildInviteShareUrl(invite.slug);
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 460,
    margin: 2,
    color: {
      dark: '#14110E',
      light: '#FAF6F0',
    },
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Theme-adapted poster palette
  const paletteMap: Record<
    ThemeId,
    { bg1: string; bg2: string; accent: string; text: string; muted: string }
  > = {
    'gilded-night': { bg1: '#0A1026', bg2: '#050814', accent: '#E5C88B', text: '#F9F3E4', muted: '#BCC4D9' },
    evermore: { bg1: '#4A0E17', bg2: '#23060B', accent: '#E2BE73', text: '#FBF4E9', muted: '#DFC6B8' },
    'royal-heritage': { bg1: '#2A0811', bg2: '#140408', accent: '#D4AF37', text: '#FBF3E4', muted: '#D9C3A3' },
    'mandapam-ivory': { bg1: '#FBF6EC', bg2: '#EDE1CE', accent: '#B38632', text: '#2A1D12', muted: '#6E5A44' },
    'midnight-emerald': { bg1: '#082019', bg2: '#04120E', accent: '#DFC48C', text: '#F7F1E3', muted: '#B6C5BE' },
    'pastel-floral': { bg1: '#FAF6F1', bg2: '#EFE6DC', accent: '#5D7261', text: '#2C2420', muted: '#7A6860' },
    'modern-minimalist': { bg1: '#F6F3EC', bg2: '#EAE4D8', accent: '#8C7A5B', text: '#1C1B1A', muted: '#696259' },
    'temple-mandap-3d': { bg1: '#6B141A', bg2: '#2C0609', accent: '#C5A059', text: '#FBF3E4', muted: '#DFC5A0' },
    'origami-keepsake-3d': { bg1: '#F6EFE6', bg2: '#E7D8C5', accent: '#B76E79', text: '#3B2322', muted: '#7A5B57' },
    'haldi-carnival': { bg1: '#FFF8E1', bg2: '#FDE68A', accent: '#DB2777', text: '#422006', muted: '#854D0E' },
    'sangeet-vip-pass': { bg1: '#111114', bg2: '#060608', accent: '#C5A059', text: '#F8FAFC', muted: '#94A3B8' },
    'shubh-griha-pravesh': { bg1: '#8B1E1E', bg2: '#420B0B', accent: '#F5C451', text: '#FAF5EC', muted: '#E5CFAF' },
    'nanhi-kilkari': { bg1: '#FAF2F3', bg2: '#EEDCE0', accent: '#C97B84', text: '#4A2830', muted: '#846068' },
    'little-star-milestone': { bg1: '#EBF4FB', bg2: '#D4E6F4', accent: '#E6B85C', text: '#24415A', muted: '#5B778F' },
    'velvet-soiree': { bg1: '#141414', bg2: '#060606', accent: '#E2C278', text: '#FAF6EE', muted: '#B8B0A4' },
    'mangalya-temple-keepsake': { bg1: '#5C0F18', bg2: '#27050A', accent: '#E4C16B', text: '#FAF4E8', muted: '#E4CCA8' },
    'kanjeevaram-heritage': { bg1: '#4A0404', bg2: '#260202', accent: '#D4AF37', text: '#FFF8EB', muted: '#F3D06B' },
    'verdant-heirloom': { bg1: '#52623D', bg2: '#2F3A22', accent: '#C5A059', text: '#F8F6F0', muted: '#DFE3D3' },
    'sindoor-marigold': { bg1: '#9E1B32', bg2: '#5B0D1B', accent: '#C59B43', text: '#FAF7F2', muted: '#F1E2CA' },
  };
  const pal = paletteMap[invite.theme] ?? paletteMap['royal-heritage'];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, pal.bg1);
  grad.addColorStop(1, pal.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  // Double hairline architectural frame
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 984, 1254);
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, 952, 1222);
  ctx.globalAlpha = 1;

  // Header kicker
  ctx.fillStyle = pal.accent;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(invite.eventLabel.toUpperCase(), 540, 175);

  // Couple Names
  ctx.fillStyle = pal.text;
  ctx.font = '600 84px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(invite.coupleNames, 540, 285, 860);

  // Date & City
  ctx.fillStyle = pal.muted;
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  const dateLine = [formatReadableDate(invite.mainDateTime), invite.mainCity]
    .filter(Boolean)
    .join('  ·  ');
  ctx.fillText(dateLine, 540, 355, 860);

  // Divider line
  ctx.strokeStyle = pal.accent;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(390, 405);
  ctx.lineTo(690, 405);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Tagline (wrapped)
  ctx.fillStyle = pal.text;
  ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  const words = invite.tagline.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > 760) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  lines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, 540, 470 + idx * 44);
  });

  // QR Frame Box
  const qrSize = 420;
  const qrX = (1080 - qrSize) / 2;
  const qrY = 620;
  ctx.fillStyle = '#FAF6F0';
  ctx.beginPath();
  ctx.roundRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48, 24);
  ctx.fill();

  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = qrDataUrl;
  });
  ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

  // Scan Instructions
  ctx.fillStyle = pal.accent;
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SCAN FOR FULL INVITATION, MAPS & LIVE RSVP', 540, 1145);

  ctx.fillStyle = pal.muted;
  ctx.font = '400 22px "JetBrains Mono", monospace';
  ctx.fillText(shareUrl.replace(/^https?:\/\//, ''), 540, 1195, 860);

  ctx.globalAlpha = 0.6;
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Crafted with ${APP_CONFIG.brandName}`, 540, 1255);
  ctx.globalAlpha = 1;

  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = `${invite.slug || 'invite'}-whatsapp-qr-poster.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function playAdminChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [587.33, 880, 1174.66]; // D5 -> A5 -> D6 warm gold chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.11);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + idx * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.11 + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.11);
      osc.stop(ctx.currentTime + idx * 0.11 + 0.6);
    });
  } catch {
    // Audio playback may be blocked prior to user interaction
  }
}

export function resolveRevealStyle(
  invite: Pick<InvitationData, 'revealStyle' | 'enableEnvelopeReveal'>
): RevealStyle {
  if (
    invite.revealStyle === 'jharokha' ||
    invite.revealStyle === 'wax-seal' ||
    invite.revealStyle === 'silk-veil' ||
    invite.revealStyle === 'temple-parallax-3d' ||
    invite.revealStyle === 'origami-fold-3d' ||
    invite.revealStyle === 'mirrorwork-doors-3d' ||
    invite.revealStyle === 'vip-pass-3d' ||
    invite.revealStyle === 'toran-doors-3d' ||
    invite.revealStyle === 'lotus-ribbon-3d' ||
    invite.revealStyle === 'storybook-arch-3d' ||
    invite.revealStyle === 'velvet-foil-3d' ||
    invite.revealStyle === 'mangalya-temple-3d' ||
    invite.revealStyle === 'kanjeevaram-doors-3d' ||
    invite.revealStyle === 'none'
  ) {
    return invite.revealStyle;
  }
  return invite.enableEnvelopeReveal === false ? 'none' : 'wax-seal';
}

/**
 * Procedural Web Audio Nadaswaram & Veena Carnatic Raga Kalyani auspicious phrase
 * for Mangalya — South Indian Temple Keepsake (zero external audio file dependencies).
 */
export function playNadaswaramVeenaPhrase(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.65, now);
    master.connect(ctx.destination);

    // Subtle Tanpura Shruti Drone (Sa - Pa)
    [146.83, 220.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.045 : 0.03, now + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 2.85);
    });

    // Warm Nadaswaram / Veena Pluck Phrase (Raga Kalyani: Sa Ri Ga Ma Pa Dha Sa')
    const notes = [
      { freq: 293.66, t: 0.05, dur: 0.45 },
      { freq: 329.63, t: 0.36, dur: 0.42 },
      { freq: 369.99, t: 0.68, dur: 0.48 },
      { freq: 440.0, t: 1.05, dur: 0.55 },
      { freq: 493.88, t: 1.48, dur: 0.52 },
      { freq: 587.33, t: 1.88, dur: 0.9 },
    ];

    notes.forEach((n) => {
      // Filtered reed-like Nadaswaram voice
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.freq, now + n.t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, now + n.t);
      filter.Q.setValueAtTime(2.2, now + n.t);

      gain.gain.setValueAtTime(0.0001, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.055, now + n.t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.05);

      // Soft Veena harmonic pluck
      const veena = ctx.createOscillator();
      const vGain = ctx.createGain();
      veena.type = 'triangle';
      veena.frequency.setValueAtTime(n.freq * 2, now + n.t);
      vGain.gain.setValueAtTime(0.0001, now + n.t);
      vGain.gain.exponentialRampToValueAtTime(0.032, now + n.t + 0.015);
      vGain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.dur * 0.85);
      veena.connect(vGain);
      vGain.connect(master);
      veena.start(now + n.t);
      veena.stop(now + n.t + n.dur + 0.05);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 3200);
  } catch {
    // Ignore autoplay restrictions
  }
}

export function playJharokhaOpenSound(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, now);
    master.connect(ctx.destination);

    // 1. Auspicious 1.5s Royal Temple-Bell / Brass Chime Harmonic Chord
    const partials: { freq: number; type: OscillatorType; peak: number; delay: number; decay: number }[] = [
      { freq: 293.66, type: 'triangle', peak: 0.14, delay: 0.0, decay: 1.55 },
      { freq: 440.0, type: 'sine', peak: 0.12, delay: 0.04, decay: 1.5 },
      { freq: 587.33, type: 'sine', peak: 0.13, delay: 0.08, decay: 1.5 },
      { freq: 739.99, type: 'triangle', peak: 0.075, delay: 0.13, decay: 1.35 },
      { freq: 880.0, type: 'sine', peak: 0.08, delay: 0.16, decay: 1.4 },
      { freq: 1174.66, type: 'sine', peak: 0.045, delay: 0.2, decay: 1.2 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(p.freq, now + p.delay);
      gain.gain.setValueAtTime(0.0001, now + p.delay);
      gain.gain.exponentialRampToValueAtTime(p.peak, now + p.delay + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.delay + p.decay);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + p.delay);
      osc.stop(now + p.delay + p.decay + 0.05);
    });

    // 2. Subtle Filtered Gate-Slide Whoosh as the Palace Doors Part
    const whooshDuration = 1.25;
    const bufferSize = Math.floor(ctx.sampleRate * whooshDuration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = output[i];
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.8, now + 0.15);
    filter.frequency.setValueAtTime(240, now + 0.15);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.65);
    filter.frequency.exponentialRampToValueAtTime(170, now + 1.35);

    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.0001, now + 0.12);
    whooshGain.gain.exponentialRampToValueAtTime(0.065, now + 0.45);
    whooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.38);

    noise.connect(filter);
    filter.connect(whooshGain);
    whooshGain.connect(master);
    noise.start(now + 0.12);
    noise.stop(now + 1.42);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 2100);
  } catch {
    // Audio playback unavailable or blocked
  }
}

export function playWaxSealOpenSound(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.75, now);
    master.connect(ctx.destination);

    // Crisp wax-seal unseal & warm harp arpeggio
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77]; // G4 B4 D5 G5 B5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      const t = now + idx * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.095, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 1.2);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1800);
  } catch {
    // Audio unavailable
  }
}

export function playSilkVeilOpenSound(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.7, now);
    master.connect(ctx.destination);

    // Ethereal soft wind-chime shimmer
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]; // C5 E5 G5 C6 E6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.075, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + 1.35);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1900);
  } catch {
    // Audio unavailable
  }
}

/**
 * Synthesized Sacred South Indian Brass Temple Bell (Ghanta) Chime via Web Audio API.
 * Uses authentic inharmonic bronze bell partials with natural exponential decay (zero external MP3s).
 */
export function playKanjeevaramBellChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.32, now);
    master.connect(ctx.destination);

    const partials = [
      { freq: 392.0, amp: 0.55, decay: 3.1 },
      { freq: 784.0, amp: 0.4, decay: 2.5 },
      { freq: 941.0, amp: 0.22, decay: 2.0 },
      { freq: 1174.7, amp: 0.18, decay: 1.7 },
      { freq: 1568.0, amp: 0.14, decay: 1.3 },
      { freq: 2350.0, amp: 0.07, decay: 0.75 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      osc.frequency.exponentialRampToValueAtTime(p.freq * 0.997, now + p.decay);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });

    const echoStart = now + 0.48;
    [523.25, 1046.5, 1568.0].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, echoStart);
      gain.gain.setValueAtTime(0.0001, echoStart);
      gain.gain.linearRampToValueAtTime(0.12 / (idx + 1), echoStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, echoStart + 2.0);
      osc.connect(gain);
      gain.connect(master);
      osc.start(echoStart);
      osc.stop(echoStart + 2.05);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 3600);
  } catch {
    // Audio playback unavailable
  }
}

const RECOVERY_STORAGE_KEY = 'invitecraft_saved_order_v1';

export interface SavedRecoverySession {
  slug: string;
  utr?: string;
  coupleNames?: string;
  savedAt: number;
}

export function saveRecoverySession(session: {
  slug: string;
  utr?: string;
  coupleNames?: string;
}): void {
  if (typeof window === 'undefined' || !session.slug) return;
  try {
    const existing = loadRecoverySession();
    const cleanSlug = session.slug.trim().toLowerCase();
    const next: SavedRecoverySession = {
      slug: cleanSlug,
      utr:
        session.utr !== undefined
          ? session.utr.trim() || undefined
          : existing?.slug === cleanSlug
          ? existing.utr
          : undefined,
      coupleNames: session.coupleNames ?? (existing?.slug === cleanSlug ? existing.coupleNames : undefined),
      savedAt: Date.now(),
    };
    window.localStorage.setItem(RECOVERY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function loadRecoverySession(): SavedRecoverySession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RECOVERY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedRecoverySession>;
    if (!parsed.slug || typeof parsed.slug !== 'string') return null;
    return {
      slug: parsed.slug.trim().toLowerCase(),
      utr: typeof parsed.utr === 'string' && parsed.utr.trim() ? parsed.utr.trim() : undefined,
      coupleNames: typeof parsed.coupleNames === 'string' ? parsed.coupleNames : undefined,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearRecoverySession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RECOVERY_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

const ORDER_WALLET_STORAGE_KEY = 'invitecraft_saved_orders_v1';

export function saveOrderIdToWallet(orderId: string): void {
  if (typeof window === 'undefined' || !orderId.trim()) return;
  try {
    const clean = orderId.trim().toUpperCase();
    const existing = loadSavedOrderIds().filter((id) => id !== clean);
    const next = [clean, ...existing].slice(0, 20);
    window.localStorage.setItem(ORDER_WALLET_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedOrderIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ORDER_WALLET_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((s) => s.trim().toUpperCase());
  } catch {
    return [];
  }
}
