import { VideoInviteTemplate, VideoMusicTrackId } from '../types';

export type SoundtrackCategory = 'South & Temple' | 'North & Festive';

export interface VideoMusicTrackMeta {
  id: VideoMusicTrackId;
  src: string;
  name: string;
  category: SoundtrackCategory;
  mood: string;
  instrument: string;
}

/**
 * Extensible soundtrack catalog — append track-8.mp3 onward here.
 */
export const SOUNDTRACKS: VideoMusicTrackMeta[] = [
  {
    id: 'track-1',
    src: '/music/track-1.mp3',
    name: 'Royal Rajasthani Shehnai & Sitar',
    category: 'North & Festive',
    mood: 'Regal & Auspicious',
    instrument: 'Shehnai · Classical Sitar',
  },
  {
    id: 'track-2',
    src: '/music/track-2.mp3',
    name: 'South Indian Temple Nadaswaram & Bells',
    category: 'South & Temple',
    mood: 'Sacred Temple Muhurat',
    instrument: 'Nadaswaram · Brass Temple Bells',
  },
  {
    id: 'track-3',
    src: '/music/track-3.mp3',
    name: 'Sacred Flute & Dawn Morning Raga',
    category: 'South & Temple',
    mood: 'Serene & Devotional',
    instrument: 'Bansuri Flute · Dawn Raga',
  },
  {
    id: 'track-4',
    src: '/music/track-4.mp3',
    name: 'Joyful Sangeet Celebration',
    category: 'North & Festive',
    mood: 'Festive & Celebratory',
    instrument: 'Dholak · Festive Strings',
  },
  {
    id: 'track-5',
    src: '/music/track-5.mp3',
    name: 'Mangala Vadyam & Thavil',
    category: 'South & Temple',
    mood: 'Grand Temple Procession',
    instrument: 'Mangala Vadyam · Thavil',
  },
  {
    id: 'track-6',
    src: '/music/track-6.mp3',
    name: 'Carnatic Veena & Tanpura',
    category: 'South & Temple',
    mood: 'Classical & Soulful',
    instrument: 'Saraswati Veena · Tanpura',
  },
  {
    id: 'track-7',
    src: '/music/track-7.mp3',
    name: 'Sacred Shankha & Temple Chimes',
    category: 'South & Temple',
    mood: 'Auspicious Sanctum Invocation',
    instrument: 'Shankha · Brass Temple Chimes',
  },
];

export const VIDEO_MUSIC_TRACKS = SOUNDTRACKS;

export const getVideoMusicTrack = (trackId: VideoMusicTrackId): VideoMusicTrackMeta =>
  SOUNDTRACKS.find((t) => t.id === trackId) ?? SOUNDTRACKS[0];

/**
 * 4 Signature Hindu 3D Video Invite Templates (₹399 each • 0:30 • 4 HD Scenes)
 */
export const HINDU_VIDEO_INVITES: VideoInviteTemplate[] = [
  {
    id: 'video-temple-muhurat-ganesha',
    title: 'Temple Muhurat & Ganesha',
    badge: 'South Indian Temple',
    price: 399,
    anchorPrice: 699,
    duration: '0:30',
    durationSec: 30,
    audioTag: 'Temple Nadaswaram & Bells',
    defaultMusicTrack: 'track-2',
    description:
      'Sacred Ganesha temple courtyard, Kanjeevaram bride & groom portraits, and lotus mandap muhurat reveal',
    categories: ['South Indian Temple'],
    visualStyle: 'temple-muhurat-ganesha',
    scenes: [
      {
        id: 'tm-1',
        imageSrc: '/scenes/ganesha-courtyard.jpg',
        imageAlt: 'Sacred Lord Ganesha temple courtyard illuminated by golden oil lamps',
        fallbackGradient: 'linear-gradient(165deg, #4A080C 0%, #240406 52%, #120203 100%)',
        kenBurnsVariant: 'zoom-pan-up',
        sceneRole: 'ganesha-blessing',
      },
      {
        id: 'tm-2',
        imageSrc: '/scenes/south-bride.jpg',
        imageAlt:
          'Traditional South Indian Hindu bride in Kanjeevaram silk saree and temple gold jewelry',
        fallbackGradient: 'linear-gradient(165deg, #560C16 0%, #2C060B 55%, #160306 100%)',
        kenBurnsVariant: 'zoom-pan-left',
        sceneRole: 'bride-spotlight',
      },
      {
        id: 'tm-3',
        imageSrc: '/scenes/south-groom.jpg',
        imageAlt: 'Traditional South Indian Hindu groom in silk veshti and angavastram',
        fallbackGradient: 'linear-gradient(165deg, #3D1209 0%, #210904 55%, #120402 100%)',
        kenBurnsVariant: 'zoom-pan-right',
        sceneRole: 'groom-spotlight',
      },
      {
        id: 'tm-4',
        imageSrc: '/scenes/lotus-mandap.jpg',
        imageAlt: 'Ornate Hindu lotus wedding mandap adorned with marigold garlands and golden lights',
        fallbackGradient: 'linear-gradient(165deg, #401014 0%, #200609 55%, #110305 100%)',
        kenBurnsVariant: 'zoom-pan-down',
        sceneRole: 'monogram-finale',
      },
    ],
    defaultCouple: 'Vaidehi & Raghav',
    defaultBride: 'Vaidehi',
    defaultGroom: 'Raghav',
    defaultCeremonyType: 'Wedding Invitation',
    defaultDate: '25 DEC 2026',
    defaultTime: '09:45 AM (Dhanur Lagna)',
    defaultVenue: 'TMA Pai Convention Hall',
    defaultCity: 'Mangaluru',
    defaultFamilyBlessing: 'Om Sri Ganeshaya Namah · With Family Blessings',
    accentHex: '#F3D06B',
    bgStart: '#4A0404',
    bgEnd: '#1A0202',
  },
  {
    id: 'rajwada-palace',
    title: 'Rajwada Palace & Shehnai',
    badge: 'Royal Heritage',
    price: 399,
    anchorPrice: 699,
    duration: '0:30',
    durationSec: 30,
    audioTag: 'Royal Rajasthani Shehnai & Sitar',
    defaultMusicTrack: 'track-1',
    description:
      'Majestic sandstone palace jharokhas, warm lanterns & royal shehnai music',
    categories: ['Royal Palace'],
    visualStyle: 'royal-udaipur-palace',
    scenes: [
      {
        id: 'rp-1',
        imageSrc: '/scenes/rajwada-1.jpg',
        imageAlt: 'Rajwada sandstone palace archway with Ganesha welcome and glowing brass lanterns',
        fallbackGradient: 'linear-gradient(165deg, #541410 0%, #2C0806 55%, #140303 100%)',
        kenBurnsVariant: 'zoom-pan-up',
        sceneRole: 'palace-opening',
      },
      {
        id: 'rp-2',
        imageSrc: '/scenes/rajwada-2.jpg',
        imageAlt: 'Royal Rajasthani bride portrait framed by ornate sandstone jharokha arches',
        fallbackGradient: 'linear-gradient(165deg, #631819 0%, #340A0D 55%, #190406 100%)',
        kenBurnsVariant: 'zoom-pan-left',
        sceneRole: 'bride-spotlight',
      },
      {
        id: 'rp-3',
        imageSrc: '/scenes/rajwada-3.jpg',
        imageAlt: 'Royal Indian groom portrait in embroidered sherwani inside palace courtyard',
        fallbackGradient: 'linear-gradient(165deg, #4B190B 0%, #270C05 55%, #130502 100%)',
        kenBurnsVariant: 'zoom-pan-right',
        sceneRole: 'groom-spotlight',
      },
      {
        id: 'rp-4',
        imageSrc: '/scenes/rajwada-4.jpg',
        imageAlt: 'Candlelit heritage palace courtyard mandap finale for venue and muhurat reveal',
        fallbackGradient: 'linear-gradient(165deg, #4B1116 0%, #25070A 55%, #120305 100%)',
        kenBurnsVariant: 'zoom-pan-down',
        sceneRole: 'wax-seal-finale',
      },
    ],
    defaultCouple: 'Ananya & Vikramaditya',
    defaultBride: 'Ananya',
    defaultGroom: 'Vikramaditya',
    defaultCeremonyType: 'Shubh Vivah',
    defaultDate: '18 JAN 2027',
    defaultTime: '07:30 PM (Godhuli Muhurat)',
    defaultVenue: 'Rambagh Heritage Courtyard',
    defaultCity: 'Jaipur',
    defaultFamilyBlessing: 'With Royal Blessings of Both Families',
    accentHex: '#F5D376',
    bgStart: '#541410',
    bgEnd: '#180405',
  },
  {
    id: 'vrindavan-lotus',
    title: 'Vrindavan Lotus & Flute',
    badge: 'Sacred Floral',
    price: 399,
    anchorPrice: 699,
    duration: '0:30',
    durationSec: 30,
    audioTag: 'Sacred Flute & Dawn Morning Raga',
    defaultMusicTrack: 'track-3',
    description:
      'Blooming pink lotuses, sacred temple colonnade, brass diyas & serene flute',
    categories: ['Sacred Lotus & Floral'],
    visualStyle: 'vrindavan-lotus',
    scenes: [
      {
        id: 'vl-1',
        imageSrc: '/scenes/vrindavan-1.jpg',
        imageAlt: 'Sacred Vrindavan temple colonnade with blooming pink lotuses and divine flute aura',
        fallbackGradient: 'linear-gradient(165deg, #4B1228 0%, #260815 55%, #13030A 100%)',
        kenBurnsVariant: 'zoom-pan-up',
        sceneRole: 'ganesha-blessing',
      },
      {
        id: 'vl-2',
        imageSrc: '/scenes/vrindavan-2.jpg',
        imageAlt: 'Graceful bride framed by blooming pink lotus blossoms and soft temple glow',
        fallbackGradient: 'linear-gradient(165deg, #5A1630 0%, #2D0917 55%, #17040B 100%)',
        kenBurnsVariant: 'zoom-pan-left',
        sceneRole: 'bride-spotlight',
      },
      {
        id: 'vl-3',
        imageSrc: '/scenes/vrindavan-3.jpg',
        imageAlt: 'Groom framed by sacred brass diyas and floral temple pillars',
        fallbackGradient: 'linear-gradient(165deg, #43182B 0%, #210A15 55%, #11040A 100%)',
        kenBurnsVariant: 'zoom-pan-right',
        sceneRole: 'groom-spotlight',
      },
      {
        id: 'vl-4',
        imageSrc: '/scenes/vrindavan-4.jpg',
        imageAlt: 'Evening lotus pond and lit brass diyas beneath sacred temple mandap',
        fallbackGradient: 'linear-gradient(165deg, #3C1124 0%, #1E0712 55%, #0F0308 100%)',
        kenBurnsVariant: 'zoom-pan-down',
        sceneRole: 'monogram-finale',
      },
    ],
    defaultCouple: 'Meera & Madhava',
    defaultBride: 'Meera',
    defaultGroom: 'Madhava',
    defaultCeremonyType: 'Wedding Invitation',
    defaultDate: '12 FEB 2027',
    defaultTime: '08:15 AM (Abhijit Muhurat)',
    defaultVenue: 'Lotus Temple Mandapam',
    defaultCity: 'Udupi',
    defaultFamilyBlessing: 'Om Sri Ganeshaya Namah · In Sacred Grace & Harmony',
    accentHex: '#F9D896',
    bgStart: '#4B1228',
    bgEnd: '#14040C',
  },
  {
    id: 'utsav-celebration',
    title: 'Sangeet & Haldi Utsav',
    badge: 'Festive Haldi',
    price: 399,
    anchorPrice: 699,
    duration: '0:30',
    durationSec: 30,
    audioTag: 'Joyful Sangeet Celebration',
    defaultMusicTrack: 'track-4',
    description:
      'Sunlit turmeric-gold drapes, marigold flower walls & starlit celebration night',
    categories: ['Royal Palace', 'Sacred Lotus & Floral'],
    visualStyle: 'utsav-celebration',
    scenes: [
      {
        id: 'uc-1',
        imageSrc: '/scenes/utsav-1.jpg',
        imageAlt: 'Sunlit haldi turmeric-gold drapes and marigold flower wall with Ganesha motif',
        fallbackGradient: 'linear-gradient(165deg, #5B3507 0%, #2E1803 55%, #170B01 100%)',
        kenBurnsVariant: 'zoom-pan-up',
        sceneRole: 'ganesha-blessing',
      },
      {
        id: 'uc-2',
        imageSrc: '/scenes/utsav-2.jpg',
        imageAlt: 'Radiant bride amidst vibrant marigold garlands and festive silk drapes',
        fallbackGradient: 'linear-gradient(165deg, #62280D 0%, #321205 55%, #180802 100%)',
        kenBurnsVariant: 'zoom-pan-left',
        sceneRole: 'bride-spotlight',
      },
      {
        id: 'uc-3',
        imageSrc: '/scenes/utsav-3.jpg',
        imageAlt: 'Groom reveal beneath warm golden fairy lights and marigold canopies',
        fallbackGradient: 'linear-gradient(165deg, #4E270A 0%, #281204 55%, #130802 100%)',
        kenBurnsVariant: 'zoom-pan-right',
        sceneRole: 'groom-spotlight',
      },
      {
        id: 'uc-4',
        imageSrc: '/scenes/utsav-4.jpg',
        imageAlt: 'Starlit wedding sangeet stage illuminated by fairy lights and floral chandeliers',
        fallbackGradient: 'linear-gradient(165deg, #3B1822 0%, #1D0B11 55%, #0E0508 100%)',
        kenBurnsVariant: 'zoom-pan-down',
        sceneRole: 'monogram-finale',
      },
    ],
    defaultCouple: 'Kavya & Aarav',
    defaultBride: 'Kavya',
    defaultGroom: 'Aarav',
    defaultCeremonyType: 'Sangeet & Shubh Vivah',
    defaultDate: '05 MAR 2027',
    defaultTime: '06:30 PM Onwards',
    defaultVenue: 'Marigold Lawns & Pavilion',
    defaultCity: 'Bengaluru',
    defaultFamilyBlessing: 'Join Us for Joy, Music & Sacred Blessings',
    accentHex: '#FCD34D',
    bgStart: '#5B3507',
    bgEnd: '#190C03',
  },
];

export const getVideoInviteTemplate = (templateId?: string): VideoInviteTemplate => {
  const clean = (templateId || '').trim().toLowerCase();
  if (!clean) return HINDU_VIDEO_INVITES[0];
  return (
    HINDU_VIDEO_INVITES.find((v) => v.id.toLowerCase() === clean) ?? HINDU_VIDEO_INVITES[0]
  );
};

const preloadedSceneUrls = new Set<string>();

/**
 * Preloads Scenes 2, 3, and 4 on demand when a user taps to preview a video card
 * or opens the Personalise customizer, avoiding 16 eager image fetches on page load.
 */
export const preloadVideoScenes = (video: VideoInviteTemplate): void => {
  if (typeof window === 'undefined') return;
  for (const scene of video.scenes) {
    if (!scene.imageSrc || preloadedSceneUrls.has(scene.imageSrc)) continue;
    preloadedSceneUrls.add(scene.imageSrc);
    const img = new Image();
    img.decoding = 'async';
    img.src = scene.imageSrc;
  }
};
