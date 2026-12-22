import { CeremonyEvent, SindoorEventKey } from '../types';

export const SINDOOR_ASSET_BASE = '/art/sindoor';

export const SINDOOR_AUDIO_SRC = '/audio/sindoor-flute.mp3';

export const SINDOOR_SAMPLE_STORY_PHOTOS = [
  {
    id: 'story-1',
    caption: 'First Monsoon Coffee',
    dateLabel: '2023',
    src: '/assets/sample-royal.jpg',
    fallbackGradient: 'linear-gradient(155deg, #F6E9D8 0%, #E6C8AE 55%, #C99184 100%)',
  },
  {
    id: 'story-2',
    caption: 'Golden Hour in Udaipur',
    dateLabel: '2024',
    src: '/assets/sample-floral.jpg',
    fallbackGradient: 'linear-gradient(155deg, #F5E1BE 0%, #E7B98A 50%, #B85A4D 100%)',
  },
  {
    id: 'story-3',
    caption: 'The Yes by the Courtyard',
    dateLabel: '2025',
    src: '/assets/sample-minimalist.jpg',
    fallbackGradient: 'linear-gradient(155deg, #EFE5D8 0%, #D9B8A3 55%, #9E1B32 100%)',
  },
];

export interface SindoorWardrobeSlide {
  eventKey: SindoorEventKey;
  title: string;
  subtitle: string;
  rackImage: string;
  palette: string[];
  menAttire: string;
  womenAttire: string;
  note: string;
}

export const SINDOOR_WARDROBE_DEFAULTS: Record<SindoorEventKey, SindoorWardrobeSlide> = {
  mehendi: {
    eventKey: 'mehendi',
    title: 'Mehendi',
    subtitle: 'Garden Afternoon · Botanical Hues',
    rackImage: `${SINDOOR_ASSET_BASE}/rack-mehendi.png`,
    palette: ['#3B6E4C', '#7CA672', '#E9C46A', '#F4E8C1'],
    menAttire: 'Light linen kurtas, Nehru jackets, or pastel bandhgalas.',
    womenAttire: 'Emerald lehengas, floral shararas, or breezy silk sarees.',
    note: 'Comfortable footwear encouraged for lawn festivities.',
  },
  haldi: {
    eventKey: 'haldi',
    title: 'Haldi',
    subtitle: 'Sun-Kissed Marigold Morning',
    rackImage: `${SINDOOR_ASSET_BASE}/rack-haldi.png`,
    palette: ['#F2B705', '#E8871E', '#FCE694', '#FAF3E0'],
    menAttire: 'Yellow, ivory, or mustard cotton kurtas with soft stoles.',
    womenAttire: 'Marigold sarees, yellow anarkalis, or mirrorwork sets.',
    note: 'Choose festive fabrics you do not mind glowing with turmeric.',
  },
  sangeet: {
    eventKey: 'sangeet',
    title: 'Sangeet Night',
    subtitle: 'Starlit Glamour & Dance',
    rackImage: `${SINDOOR_ASSET_BASE}/rack-sangeet.png`,
    palette: ['#1E2A4A', '#6D2E46', '#C59B43', '#D9C5A0'],
    menAttire: 'Velvet bandhgalas, tailored sherwanis, or Indo-western tuxedos.',
    womenAttire: 'Sequined sarees, jewel-toned gowns, or cocktail lehengas.',
    note: 'Bring your dancing shoes — midnight dhol awaits.',
  },
  wedding: {
    eventKey: 'wedding',
    title: 'Wedding Ceremony',
    subtitle: 'Sacred Muhurat & Seven Vows',
    rackImage: `${SINDOOR_ASSET_BASE}/rack-wedding.png`,
    palette: ['#9E1B32', '#C59B43', '#F5EBDC', '#6C1524'],
    menAttire: 'Classic ivory sherwanis, silk kurtas, or traditional dhoti sets.',
    womenAttire: 'Kanjeevaram, Paithani, or Banarasi silk sarees & lehengas.',
    note: 'Traditional heirloom weaves in crimson, ivory, and gold.',
  },
  reception: {
    eventKey: 'reception',
    title: 'Wedding Reception',
    subtitle: 'Royal Editorial Evening',
    rackImage: `${SINDOOR_ASSET_BASE}/rack-wedding.png`,
    palette: ['#4A1220', '#C59B43', '#E8DCC8', '#2D2522'],
    menAttire: 'Dark formal suits, classic tuxedos, or embroidered achkans.',
    womenAttire: 'Regal evening sarees, champagne lehengas, or silk gowns.',
    note: 'Black-tie Indian formal elegance for our grand finale.',
  },
};

export function inferSindoorEventKey(event: CeremonyEvent, idx: number): SindoorEventKey {
  if (event.eventKey) return event.eventKey;
  const title = event.title.toLowerCase();
  if (title.includes('mehendi') || title.includes('mehndi') || title.includes('henna')) return 'mehendi';
  if (title.includes('haldi') || title.includes('pithi') || title.includes('mangalasnanam')) return 'haldi';
  if (title.includes('sangeet') || title.includes('cocktail') || title.includes('dance')) return 'sangeet';
  if (title.includes('reception') || title.includes('dinner') || title.includes('banquet')) return 'reception';
  if (title.includes('wedding') || title.includes('muhurat') || title.includes('vivah') || title.includes('phera')) {
    return 'wedding';
  }
  const order: SindoorEventKey[] = ['mehendi', 'haldi', 'sangeet', 'wedding', 'reception'];
  return order[idx % order.length];
}

export function buildSindoorDefaultEvents(baseDateStr: string): CeremonyEvent[] {
  const shiftDate = (offsetDays: number) => {
    const d = new Date(`${baseDateStr}T12:00:00`);
    if (Number.isNaN(d.getTime())) return baseDateStr;
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  };

  return [
    {
      id: 'sm-mehendi',
      eventKey: 'mehendi',
      enabled: true,
      title: 'Mehendi',
      date: shiftDate(-2),
      time: '02:00 PM',
      venueName: 'The Courtyard Pergola',
      venueAddress: 'Heritage Palace Gardens',
      mapsUrl: 'https://maps.google.com/?q=Heritage+Palace+Gardens',
      dressCodeNote: SINDOOR_WARDROBE_DEFAULTS.mehendi.note,
      menAttire: SINDOOR_WARDROBE_DEFAULTS.mehendi.menAttire,
      womenAttire: SINDOOR_WARDROBE_DEFAULTS.mehendi.womenAttire,
      dressPalette: SINDOOR_WARDROBE_DEFAULTS.mehendi.palette,
    },
    {
      id: 'sm-haldi',
      eventKey: 'haldi',
      enabled: true,
      title: 'Haldi',
      date: shiftDate(-1),
      time: '10:30 AM',
      venueName: 'Marigold Terrace Lawn',
      venueAddress: 'Sunlit East Pavilion',
      mapsUrl: 'https://maps.google.com/?q=East+Pavilion+Lawn',
      dressCodeNote: SINDOOR_WARDROBE_DEFAULTS.haldi.note,
      menAttire: SINDOOR_WARDROBE_DEFAULTS.haldi.menAttire,
      womenAttire: SINDOOR_WARDROBE_DEFAULTS.haldi.womenAttire,
      dressPalette: SINDOOR_WARDROBE_DEFAULTS.haldi.palette,
    },
    {
      id: 'sm-sangeet',
      eventKey: 'sangeet',
      enabled: true,
      title: 'Sangeet Night',
      date: shiftDate(-1),
      time: '07:30 PM',
      venueName: 'The Darbar Ballroom',
      venueAddress: 'Grand Royal Wing',
      mapsUrl: 'https://maps.google.com/?q=Grand+Royal+Ballroom',
      dressCodeNote: SINDOOR_WARDROBE_DEFAULTS.sangeet.note,
      menAttire: SINDOOR_WARDROBE_DEFAULTS.sangeet.menAttire,
      womenAttire: SINDOOR_WARDROBE_DEFAULTS.sangeet.womenAttire,
      dressPalette: SINDOOR_WARDROBE_DEFAULTS.sangeet.palette,
    },
    {
      id: 'sm-wedding',
      eventKey: 'wedding',
      enabled: true,
      title: 'Wedding Ceremony',
      date: baseDateStr,
      time: '11:15 AM',
      venueName: 'Lotus Mandapam Courtyard',
      venueAddress: 'Main Heritage Estate',
      mapsUrl: 'https://maps.google.com/?q=Lotus+Mandapam+Courtyard',
      dressCodeNote: SINDOOR_WARDROBE_DEFAULTS.wedding.note,
      menAttire: SINDOOR_WARDROBE_DEFAULTS.wedding.menAttire,
      womenAttire: SINDOOR_WARDROBE_DEFAULTS.wedding.womenAttire,
      dressPalette: SINDOOR_WARDROBE_DEFAULTS.wedding.palette,
    },
    {
      id: 'sm-reception',
      eventKey: 'reception',
      enabled: true,
      title: 'Wedding Reception',
      date: baseDateStr,
      time: '07:30 PM',
      venueName: 'The Imperial Banquet',
      venueAddress: 'South Heritage Lawn',
      mapsUrl: 'https://maps.google.com/?q=Imperial+Banquet+Lawn',
      dressCodeNote: SINDOOR_WARDROBE_DEFAULTS.reception.note,
      menAttire: SINDOOR_WARDROBE_DEFAULTS.reception.menAttire,
      womenAttire: SINDOOR_WARDROBE_DEFAULTS.reception.womenAttire,
      dressPalette: SINDOOR_WARDROBE_DEFAULTS.reception.palette,
    },
  ];
}
