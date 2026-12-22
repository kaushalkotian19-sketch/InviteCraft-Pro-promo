import {
  ExpressCardData,
  ExpressCardTemplate,
  ExpressCardTemplateId,
  ExpressRegion,
  InvitationData,
} from '../types';
import { LanguageCode } from '../i18n/LanguageContext';

export type ExpressRegionFilter = 'All 7 Styles' | ExpressRegion;

export const EXPRESS_REGION_FILTERS: ExpressRegionFilter[] = [
  'All 7 Styles',
  'North-West',
  'North-East',
  'South-West',
  'South-East',
];

export const EXPRESS_CARD_TEMPLATES: ExpressCardTemplate[] = [
  {
    id: 'rajwada-jharokha',
    title: 'Rajwada Jharokha',
    region: 'North-West',
    heritageTag: 'Rajasthani Palace Arch • Peacock & Bandhani',
    subtitle: 'Crimson & gold Mughal jharokha arch framed with dancing peacocks and bandhani dots',
    price: 99,
    anchorPrice: 249,
    palette: {
      bgStart: '#4F0A14',
      bgMid: '#6E101E',
      bgEnd: '#2E050B',
      surface: '#400811',
      border: '#E5BE5C',
      gold: '#F5D67B',
      goldSoft: '#D7A84A',
      accent: '#FF9E3D',
      accentSecondary: '#2AB09C',
      textPrimary: '#FFF7E8',
      textSecondary: '#F2DCBA',
      isLight: false,
    },
    sample: {
      brideName: 'Meera Rathore',
      groomName: 'Devendra Singh',
      parentsBlessing: 'With the blessings of Smt. Padma & Shri Rajendra Singh Rathore',
      weddingDate: 'Sunday, 22 November 2026',
      weddingTime: '11:15 AM · Shubh Muhurat',
      venueAddress: 'Surya Mahal Courtyard, Johari Bazar Road, Jaipur, Rajasthan',
    },
  },
  {
    id: 'phulkari-utsav',
    title: 'Phulkari Utsav',
    region: 'North-West',
    heritageTag: 'Punjabi Phulkari Weave • Hanging Kalire',
    subtitle: 'Festive magenta, saffron & gold phulkari diamond geometry accented with shimmering kalire',
    price: 99,
    anchorPrice: 249,
    palette: {
      bgStart: '#6B0C45',
      bgMid: '#8C1357',
      bgEnd: '#410628',
      surface: '#590A39',
      border: '#F7C95B',
      gold: '#FFE082',
      goldSoft: '#F39C27',
      accent: '#FF8A1F',
      accentSecondary: '#FFD54F',
      textPrimary: '#FFF8EC',
      textSecondary: '#F8D7E4',
      isLight: false,
    },
    sample: {
      brideName: 'Simran Kaur',
      groomName: 'Harshdeep Gill',
      parentsBlessing: 'Smt. Gurpreet & S. Manjit Singh cordially invite your gracious presence',
      weddingDate: 'Saturday, 28 November 2026',
      weddingTime: '10:30 AM · Anand Karaj & Vivah',
      venueAddress: 'Shagun Heritage Lawns, Model Town, Ludhiana, Punjab',
    },
  },
  {
    id: 'eri-gamosa',
    title: 'Eri & Gamosa',
    region: 'North-East',
    heritageTag: 'Assamese Eri Ivory Silk • Gamosa & Kopou',
    subtitle: 'Warm ivory Eri silk texture bordered with woven red-and-white Gamosa motifs & kopou orchids',
    price: 99,
    anchorPrice: 249,
    palette: {
      bgStart: '#FCF7EC',
      bgMid: '#F7EFE0',
      bgEnd: '#EFE3CE',
      surface: '#FFFBF3',
      border: '#B81D24',
      gold: '#B38025',
      goldSoft: '#D19F40',
      accent: '#C61F26',
      accentSecondary: '#8B3A7B',
      textPrimary: '#2E1614',
      textSecondary: '#66433B',
      isLight: true,
    },
    sample: {
      brideName: 'Ananya Borah',
      groomName: 'Pranjal Saikia',
      parentsBlessing: 'With heartfelt blessings of Smt. Rupali & Shri Hemanta Borah',
      weddingDate: 'Friday, 4 December 2026',
      weddingTime: '06:30 PM · Lagna & Biya',
      venueAddress: 'Uzan Bazar Heritage Namghar Mandap, Guwahati, Assam',
    },
  },
  {
    id: 'loktak-lotus',
    title: 'Loktak Lotus',
    region: 'North-East',
    heritageTag: 'Manipuri Emerald & Gold • Pink Lotus & Bamboo',
    subtitle: 'Serene emerald & antique gold palette woven with bamboo framing and blooming pink lotus petals',
    price: 99,
    anchorPrice: 249,
    palette: {
      bgStart: '#0B3A2E',
      bgMid: '#0F4F3E',
      bgEnd: '#06241C',
      surface: '#0A3328',
      border: '#E6C265',
      gold: '#F5DA88',
      goldSoft: '#C99F45',
      accent: '#F48FB1',
      accentSecondary: '#F8BBD0',
      textPrimary: '#FAF8F0',
      textSecondary: '#CCE3D9',
      isLight: false,
    },
    sample: {
      brideName: 'Linthoi Devi',
      groomName: 'Bishwajit Singh',
      parentsBlessing: 'Smt. Ibemhal & Shri Tomba Singh warmly seek your blessings',
      weddingDate: 'Sunday, 6 December 2026',
      weddingTime: '11:00 AM · Luhongba Ceremony',
      venueAddress: 'Sangai Pavilion Courtyard, Keishampat, Imphal, Manipur',
    },
  },
  {
    id: 'kasavu-mullai',
    title: 'Kasavu & Mullai',
    region: 'South-West',
    heritageTag: 'Kerala Kasavu Zari • Jasmine & Nilavilakku',
    subtitle: 'Luminous Kerala off-white handloom & gold zari border with hanging jasmine garlands and nilavilakku',
    price: 99,
    anchorPrice: 249,
    palette: {
      bgStart: '#FDFBF3',
      bgMid: '#F8F2E2',
      bgEnd: '#EFE6CE',
      surface: '#FFFDF7',
      border: '#C6962C',
      gold: '#B6841E',
      goldSoft: '#D9AE49',
      accent: '#1C5B38',
      accentSecondary: '#F3B43F',
      textPrimary: '#2A1D0F',
      textSecondary: '#64523A',
      isLight: true,
    },
    sample: {
      brideName: 'Malavika Nair',
      groomName: 'Arjun Menon',
      parentsBlessing: 'With the blessings of Smt. Rema & Shri Krishnan Nair',
      weddingDate: 'Sunday, 13 December 2026',
      weddingTime: '09:45 AM – 10:30 AM · Muhurtham',
      venueAddress: 'Sree Padmanabha Kalyana Mandapam, Fort Road, Thiruvananthapuram, Kerala',
    },
  },
  {
    id: 'mysuru-silk-sandal',
    title: 'Mysuru Silk & Sandal',
    region: 'South-West',
    heritageTag: 'Karnataka Maroon Zari • Hoysala Arch & Toran',
    subtitle: 'Royal Mysuru maroon & sandalwood gold zari weave adorned with a Hoysala arch and mango-leaf toran',
    price: 99,
    anchorPrice: 249,
    palette: {
      bgStart: '#4A0C16',
      bgMid: '#641320',
      bgEnd: '#2F060D',
      surface: '#3E0A13',
      border: '#E8C067',
      gold: '#F6D98A',
      goldSoft: '#D6A649',
      accent: '#2D7A47',
      accentSecondary: '#F2B84B',
      textPrimary: '#FFF6E8',
      textSecondary: '#ECD2B3',
      isLight: false,
    },
    sample: {
      brideName: 'Shraddha Rao',
      groomName: 'Karthik Hegde',
      parentsBlessing: 'Smt. Savitha & Shri Raghavendra Rao cordially solicit your blessings',
      weddingDate: 'Thursday, 17 December 2026',
      weddingTime: '10:20 AM · Dhare Muhurtha',
      venueAddress: 'Chamundi Heritage Mantapa, Gokulam Main Road, Mysuru, Karnataka',
    },
  },
  {
    id: 'kanchi-kalash',
    title: 'Kanchi & Kalash',
    region: 'South-East',
    heritageTag: 'Telugu / Tamil Vermilion • Kalash & Marigold',
    subtitle: 'Auspicious vermilion, turmeric & temple gold Kanjeevaram border with sacred kalash and marigold festoons',
    price: 99,
    anchorPrice: 249,
    palette: {
      bgStart: '#7C1111',
      bgMid: '#9B1A16',
      bgEnd: '#4A0708',
      surface: '#6A0E0E',
      border: '#F5C443',
      gold: '#FFE07A',
      goldSoft: '#E9A825',
      accent: '#FF9F1C',
      accentSecondary: '#2F8A49',
      textPrimary: '#FFF9EC',
      textSecondary: '#F7DFB9',
      isLight: false,
    },
    sample: {
      brideName: 'Lakshmi Priya',
      groomName: 'Srinivas Reddy',
      parentsBlessing: 'Smt. Padmavathi & Shri Venkateswara Rao invite you to bless the couple',
      weddingDate: 'Saturday, 19 December 2026',
      weddingTime: '08:50 AM · Sumuhurtham',
      venueAddress: 'Sri Venkateswara Kalyana Mandapam, Jubilee Hills, Hyderabad, Telangana',
    },
  },
];

export interface ExpressCardCopy {
  invocation: string;
  shubhVivah: string;
  weds: string;
  dateLabel: string;
  muhuratLabel: string;
  venueLabel: string;
  footerBlessing: string;
}

export const EXPRESS_CARD_I18N: Record<LanguageCode, ExpressCardCopy> = {
  en: {
    invocation: '॥ श्री गणेशाय नमः ॥',
    shubhVivah: 'Shubh Vivah · Wedding Invitation',
    weds: 'weds',
    dateLabel: 'Wedding Date',
    muhuratLabel: 'Muhurat',
    venueLabel: 'Venue',
    footerBlessing: 'Your presence and blessings are our greatest gift',
  },
  kn: {
    invocation: '॥ ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ ॥',
    shubhVivah: 'ಶುಭ ವಿವಾಹ ಆಮಂತ್ರಣ',
    weds: 'ಮತ್ತು',
    dateLabel: 'ದಿನಾಂಕ',
    muhuratLabel: 'ಶುಭ ಮುಹೂರ್ತ',
    venueLabel: 'ಸ್ಥಳ',
    footerBlessing: 'ತಮ್ಮ ಆಗಮನ ಮತ್ತು ಆಶೀರ್ವಾದವೇ ನಮಗೆ ಪರಮ ಭಾಗ್ಯ',
  },
  hi: {
    invocation: '॥ श्री गणेशाय नमः ॥',
    shubhVivah: 'शुभ विवाह आमंत्रण',
    weds: 'संग',
    dateLabel: 'विवाह तिथि',
    muhuratLabel: 'शुभ मुहूर्त',
    venueLabel: 'विवाह स्थल',
    footerBlessing: 'आपका स्नेह एवं आशीर्वाद ही हमारा सबसे बड़ा उपहार है',
  },
  ml: {
    invocation: '॥ ശ്രീ ഗണേശായ നമഃ ॥',
    shubhVivah: 'ശുഭ വിവാഹ ക്ഷണക്കത്ത്',
    weds: 'യും',
    dateLabel: 'തീയതി',
    muhuratLabel: 'മുഹൂർത്തം',
    venueLabel: 'വേദി',
    footerBlessing: 'നിങ്ങളുടെ സാന്നിധ്യവും അനുഗ്രഹവും ഞങ്ങൾക്ക് ഏറെ വിലപ്പെട്ടതാണ്',
  },
  ta: {
    invocation: '॥ ஸ்ரீ கணேசாய நமஹ ॥',
    shubhVivah: 'சுப முகூர்த்த திருமண அழைப்பிதழ்',
    weds: 'மற்றும்',
    dateLabel: 'தேதி',
    muhuratLabel: 'சுப முகூர்த்தம்',
    venueLabel: 'இடம்',
    footerBlessing: 'தங்கள் வருகையும் ஆசியும் எங்களுக்கு மிகப்பெரிய பரிசு',
  },
  te: {
    invocation: '॥ శ్రీ గణేశాయ నమః ॥',
    shubhVivah: 'శుభ వివాహ ఆహ్వాన పత్రిక',
    weds: 'మరియు',
    dateLabel: 'తేదీ',
    muhuratLabel: 'సుముహూర్తం',
    venueLabel: 'వేదిక',
    footerBlessing: 'మీ ఆగమనం మరియు ఆశీర్వాదమే మాకు మహా భాగ్యం',
  },
  es: {
    invocation: 'Con la bendición de Dios y nuestros padres',
    shubhVivah: 'Invitación de Boda',
    weds: 'y',
    dateLabel: 'Fecha',
    muhuratLabel: 'Hora',
    venueLabel: 'Lugar',
    footerBlessing: 'Tu presencia y tus buenos deseos son nuestro mejor regalo',
  },
};

export function getExpressCardTemplate(id?: string): ExpressCardTemplate {
  return (
    EXPRESS_CARD_TEMPLATES.find((t) => t.id === id) ?? EXPRESS_CARD_TEMPLATES[0]
  );
}

export function getDefaultExpressCardData(
  templateId: ExpressCardTemplateId,
  languageCode: LanguageCode = 'en'
): ExpressCardData {
  const tpl = getExpressCardTemplate(templateId);
  return {
    templateId: tpl.id,
    brideName: tpl.sample.brideName,
    groomName: tpl.sample.groomName,
    parentsBlessing: tpl.sample.parentsBlessing ?? '',
    weddingDate: tpl.sample.weddingDate,
    weddingTime: tpl.sample.weddingTime,
    venueAddress: tpl.sample.venueAddress,
    languageCode,
  };
}

export function buildExpressCardInviteData(params: {
  slug: string;
  expressCard: ExpressCardData;
  isUnlocked: boolean;
}): InvitationData {
  const tpl = getExpressCardTemplate(params.expressCard.templateId);
  const copy = EXPRESS_CARD_I18N[params.expressCard.languageCode] ?? EXPRESS_CARD_I18N.en;
  const coupleNames = `${params.expressCard.brideName.trim() || tpl.sample.brideName} & ${
    params.expressCard.groomName.trim() || tpl.sample.groomName
  }`;
  const now = Date.now();

  return {
    slug: params.slug.trim().toLowerCase(),
    templateId: tpl.id,
    eventType: 'wedding-vivah',
    theme: 'royal-heritage',
    invocation: copy.invocation,
    eventLabel: copy.shubhVivah,
    coupleNames,
    parentsNames: params.expressCard.parentsBlessing?.trim() || '',
    tagline: copy.footerBlessing,
    mainDateTime: '2026-12-12T10:30',
    mainCity: params.expressCard.venueAddress.trim() || tpl.sample.venueAddress,
    ceremonies: [
      {
        id: 'express-wedding-ceremony',
        title: copy.shubhVivah,
        date: params.expressCard.weddingDate.trim() || tpl.sample.weddingDate,
        time: params.expressCard.weddingTime.trim() || tpl.sample.weddingTime,
        venueName: params.expressCard.venueAddress.trim() || tpl.sample.venueAddress,
        venueAddress: params.expressCard.venueAddress.trim() || tpl.sample.venueAddress,
        mapsUrl: '',
      },
    ],
    photos: [],
    enableEnvelopeReveal: false,
    revealStyle: 'none',
    enableParticles: true,
    includeAttendanceRsvp: false,
    isUnlocked: params.isUnlocked,
    tier: 'express99',
    expressCard: {
      ...params.expressCard,
      templateId: tpl.id,
    },
    createdAt: now,
    updatedAt: now,
  };
}
