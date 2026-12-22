import {
  CeremonyEvent,
  ComboParentsDetails,
  ComboWeddingEvent,
  InvitationData,
  VideoMusicTrackId,
} from '../types';
import { createInviteFromTemplate } from '../data/presets';
import { isSafeHttpUrl } from './inviteTools';

export type ComboWebsiteThemeId =
  | 'mangalya-temple-keepsake'
  | 'gilded-night'
  | 'evermore'
  | 'kanjeevaram-heritage';

export interface PlatinumWebsiteOption {
  id: ComboWebsiteThemeId;
  shortTitle: string;
  tierBadge: string;
  label: string;
  subtitle: string;
  bgStart: string;
  bgEnd: string;
  accent: string;
}

export const PLATINUM_WEBSITE_OPTIONS: readonly PlatinumWebsiteOption[] = [
  {
    id: 'mangalya-temple-keepsake',
    shortTitle: 'Mangalya • Platinum 3D',
    tierBadge: 'Platinum 3D',
    label: 'Mangalya • Platinum 3D',
    subtitle: '3D Temple Doors & Wishing Pond',
    bgStart: '#540B14',
    bgEnd: '#250409',
    accent: '#F5D376',
  },
  {
    id: 'gilded-night',
    shortTitle: 'Gilded Night • Royal',
    tierBadge: 'Royal Edition',
    label: 'Gilded Night • Royal',
    subtitle: 'Midnight Navy & Sky Lanterns',
    bgStart: '#122244',
    bgEnd: '#081022',
    accent: '#E8C574',
  },
  {
    id: 'evermore',
    shortTitle: 'Evermore • Classic',
    tierBadge: 'Classic Silk',
    label: 'Evermore • Classic',
    subtitle: 'Deep Burgundy & Gold Dust',
    bgStart: '#4F1623',
    bgEnd: '#240910',
    accent: '#ECCB82',
  },
] as const;

export function createDefaultComboEvents(): ComboWeddingEvent[] {
  return [
    {
      id: 'combo-ev-1',
      title: 'Haldi Ceremony',
      dateTime: '23 Dec 2026 · 10:30 AM',
      venue: 'Lotus Courtyard, TMA Pai Hall, Mangaluru',
      googleMapsUrl:
        'https://maps.google.com/?q=TMA+Pai+International+Convention+Centre+Mangaluru',
    },
    {
      id: 'combo-ev-2',
      title: 'Mehendi & Sangeet',
      dateTime: '24 Dec 2026 · 06:30 PM',
      venue: 'Royal Garden Lawn, TMA Pai Hall, Mangaluru',
      googleMapsUrl:
        'https://maps.google.com/?q=TMA+Pai+International+Convention+Centre+Mangaluru',
    },
    {
      id: 'combo-ev-3',
      title: 'Shubh Muhurat / Wedding',
      dateTime: '25 Dec 2026 · 09:45 AM',
      venue: 'Main Temple Mandapam, TMA Pai Hall, Mangaluru',
      googleMapsUrl:
        'https://maps.google.com/?q=TMA+Pai+International+Convention+Centre+Mangaluru',
      isMainWedding: true,
    },
    {
      id: 'combo-ev-4',
      title: 'Grand Reception',
      dateTime: '25 Dec 2026 · 07:00 PM',
      venue: 'Grand Banquet Pavilion, TMA Pai Hall, Mangaluru',
      googleMapsUrl:
        'https://maps.google.com/?q=TMA+Pai+International+Convention+Centre+Mangaluru',
    },
  ];
}

export function resolvePlatinumThemeId(
  websiteThemeId?: string,
  websiteThemeName?: string,
  templateId?: string
): ComboWebsiteThemeId {
  const candidates = [websiteThemeId, websiteThemeName, templateId]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.toLowerCase());

  if (candidates.some((c) => c.includes('gilded-night') || c.includes('gilded night'))) {
    return 'gilded-night';
  }
  if (candidates.some((c) => c.includes('evermore'))) {
    return 'evermore';
  }
  if (candidates.some((c) => c.includes('kanjeevaram'))) {
    return 'kanjeevaram-heritage';
  }
  return 'mangalya-temple-keepsake';
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

export interface ParsedEventDateTime {
  dateLabel: string;
  timeLabel: string;
  isoDateTime: string;
}

/**
 * Splits a natural Date & Time string (e.g. "25 Dec 2026 · 09:45 AM" or "25 Dec 2026, 9:45 AM")
 * into display date, display time, and a best-effort ISO string for the live countdown timer.
 */
export function parseComboDateTime(
  rawDateTime: string,
  fallbackIso = '2026-12-25T09:45'
): ParsedEventDateTime {
  const clean = (rawDateTime || '').trim();
  if (!clean) {
    return { dateLabel: '25 Dec 2026', timeLabel: '09:45 AM', isoDateTime: fallbackIso };
  }

  let datePart = clean;
  let timePart = '';

  // Split by explicit separators like ·, |, •, " at ", or comma followed by time
  const sepMatch = clean.match(/^(.+?)\s*(?:·|\||•|—|\bat\b|,)\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM|am|pm).*)$/i);
  if (sepMatch) {
    datePart = sepMatch[1].trim();
    timePart = sepMatch[2].trim();
  } else {
    // Try extracting a trailing time expression like "09:45 AM"
    const timeOnlyMatch = clean.match(/(\d{1,2}:\d{2}\s*(?:AM|PM)|(?:\d{1,2}\s*(?:AM|PM)))(.*)$/i);
    if (timeOnlyMatch && typeof timeOnlyMatch.index === 'number' && timeOnlyMatch.index > 0) {
      datePart = clean.slice(0, timeOnlyMatch.index).replace(/[,\-·|•\s]+$/, '').trim();
      timePart = clean.slice(timeOnlyMatch.index).trim();
    }
  }

  // Parse best-effort ISO date/time for the countdown clock
  let isoDateTime = fallbackIso;
  let year: number | null = null;
  let month: number | null = null;
  let day: number | null = null;

  const isoMatch = datePart.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]) - 1;
    day = Number(isoMatch[3]);
  } else {
    const dmyMatch = datePart.match(/(\d{1,2})\s+([A-Za-z]+),?\s*(\d{4})/);
    const mdyMatch = datePart.match(/([A-Za-z]+)\s+(\d{1,2}),?\s*(\d{4})/);
    if (dmyMatch && MONTH_INDEX[dmyMatch[2].toLowerCase()] !== undefined) {
      day = Number(dmyMatch[1]);
      month = MONTH_INDEX[dmyMatch[2].toLowerCase()];
      year = Number(dmyMatch[3]);
    } else if (mdyMatch && MONTH_INDEX[mdyMatch[1].toLowerCase()] !== undefined) {
      month = MONTH_INDEX[mdyMatch[1].toLowerCase()];
      day = Number(mdyMatch[2]);
      year = Number(mdyMatch[3]);
    }
  }

  let hours = 9;
  let minutes = 45;
  const hmMatch = (timePart || clean).match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
  if (hmMatch && (timePart || /am|pm|:/i.test(hmMatch[0]))) {
    let h = Number(hmMatch[1]);
    const m = hmMatch[2] ? Number(hmMatch[2]) : 0;
    const meridiem = hmMatch[3]?.toUpperCase();
    if (meridiem === 'PM' && h < 12) h += 12;
    if (meridiem === 'AM' && h === 12) h = 0;
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
      hours = h;
      minutes = m;
    }
  }

  if (year !== null && month !== null && day !== null && day >= 1 && day <= 31) {
    const yyyy = String(year).padStart(4, '0');
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const hh = String(hours).padStart(2, '0');
    const min = String(minutes).padStart(2, '0');
    isoDateTime = `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  }

  return {
    dateLabel: datePart || clean,
    timeLabel: timePart,
    isoDateTime,
  };
}

/**
 * Splits a combined venue & address string (e.g. "TMA Pai Hall, MG Road, Mangaluru")
 * into primary venue name + remaining address/city for clean display.
 */
export function splitVenueAndAddress(rawVenue: string): {
  venueName: string;
  venueAddress: string;
  city: string;
} {
  const clean = (rawVenue || '').trim();
  if (!clean) {
    return { venueName: 'Wedding Venue', venueAddress: '', city: '' };
  }
  const parts = clean
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 1) {
    return { venueName: parts[0], venueAddress: '', city: '' };
  }
  const venueName = parts[0];
  const venueAddress = parts.slice(1).join(', ');
  const city = parts[parts.length - 1];
  return { venueName, venueAddress, city };
}

export function buildFallbackGoogleMapsUrl(venue: string): string {
  return `https://maps.google.com/?q=${encodeURIComponent(venue.trim() || 'India')}`;
}

export function normalizeGoogleMapsUrl(rawUrl: string | undefined, venueFallback: string): string {
  const trimmed = (rawUrl || '').trim();
  if (trimmed && isSafeHttpUrl(trimmed)) {
    return trimmed;
  }
  return buildFallbackGoogleMapsUrl(venueFallback);
}

/**
 * Formats optional parents inputs into `InvitationData.parentsNames`.
 * Note: InvitationRenderer's `splitParentsIntoFamilies` renders part[0] as Groom's Family
 * and part[1] as Bride's Family when separated by " · ".
 */
export function formatComboParentsNames(parents?: ComboParentsDetails): string {
  const groom = parents?.groomParents?.trim() || '';
  const bride = parents?.brideParents?.trim() || '';
  if (groom && bride) return `${groom} · ${bride}`;
  return groom || bride;
}

export function getMainWeddingEvent(events: ComboWeddingEvent[]): ComboWeddingEvent | undefined {
  if (!events.length) return undefined;
  return (
    events.find((e) => e.isMainWedding) ??
    events.find((e) => /muhurat|muhurtham|wedding|vivah/i.test(e.title)) ??
    events[Math.min(2, events.length - 1)] ??
    events[0]
  );
}

export function mapComboEventsToCeremonies(events: ComboWeddingEvent[]): CeremonyEvent[] {
  return events
    .filter((ev) => ev.title.trim() || ev.venue.trim() || ev.dateTime.trim())
    .map((ev, idx) => {
      const parsedDt = parseComboDateTime(ev.dateTime);
      const { venueName, venueAddress } = splitVenueAndAddress(ev.venue);
      return {
        id: ev.id || `combo-ev-${idx + 1}`,
        title: ev.title.trim() || `Wedding Event ${idx + 1}`,
        date: parsedDt.dateLabel,
        time: parsedDt.timeLabel || 'As Scheduled',
        venueName,
        venueAddress: venueAddress || undefined,
        mapsUrl: normalizeGoogleMapsUrl(ev.googleMapsUrl, ev.venue),
      };
    });
}

export interface BuildComboInviteParams {
  slug: string;
  websiteThemeId?: string;
  websiteThemeName?: string;
  brideName: string;
  groomName: string;
  parents?: ComboParentsDetails;
  events: ComboWeddingEvent[];
  familyBlessing?: string;
  backgroundMusicId?: VideoMusicTrackId;
  backgroundMusic?: string;
  isUnlocked?: boolean;
}

export function buildComboWebsiteInviteData(params: BuildComboInviteParams): InvitationData {
  const resolvedThemeId = resolvePlatinumThemeId(
    params.websiteThemeId,
    params.websiteThemeName
  );
  const baseInvite = createInviteFromTemplate(resolvedThemeId);

  const cleanBride = params.brideName.trim() || 'Vaidehi';
  const cleanGroom = params.groomName.trim() || 'Raghav';
  const coupleNames = `${cleanBride} & ${cleanGroom}`;

  const ceremonies = mapComboEventsToCeremonies(params.events);
  const mainEvent = getMainWeddingEvent(params.events);
  const parsedMain = parseComboDateTime(
    mainEvent?.dateTime || '',
    baseInvite.mainDateTime
  );
  const mainVenueParts = splitVenueAndAddress(mainEvent?.venue || '');
  const formattedParents = formatComboParentsNames(params.parents);

  const now = Date.now();
  return {
    ...baseInvite,
    slug: params.slug.trim().toLowerCase(),
    templateId: resolvedThemeId,
    coupleNames,
    parentsNames: formattedParents,
    tagline: params.familyBlessing?.trim() || baseInvite.tagline,
    mainDateTime: parsedMain.isoDateTime,
    mainCity: mainEvent?.venue?.trim() || mainVenueParts.city || baseInvite.mainCity,
    ceremonies: ceremonies.length > 0 ? ceremonies : baseInvite.ceremonies,
    ...(params.backgroundMusicId ? { backgroundMusicId: params.backgroundMusicId } : {}),
    ...(params.backgroundMusic ? { backgroundMusic: params.backgroundMusic } : {}),
    includeAttendanceRsvp: true,
    isUnlocked: Boolean(params.isUnlocked),
    tier: 'platinum-edition',
    createdAt: now,
    updatedAt: now,
  };
}
