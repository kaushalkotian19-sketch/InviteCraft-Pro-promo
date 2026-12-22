export type EventTypeId =
  | 'wedding-vivah'
  | 'engagement'
  | 'reception'
  | 'housewarming'
  | 'baby-shower'
  | 'birthday';

export type ThemeId =
  | 'gilded-night'
  | 'evermore'
  | 'royal-heritage'
  | 'mandapam-ivory'
  | 'midnight-emerald'
  | 'pastel-floral'
  | 'modern-minimalist'
  | 'temple-mandap-3d'
  | 'origami-keepsake-3d'
  | 'haldi-carnival'
  | 'sangeet-vip-pass'
  | 'shubh-griha-pravesh'
  | 'nanhi-kilkari'
  | 'little-star-milestone'
  | 'velvet-soiree'
  | 'mangalya-temple-keepsake'
  | 'kanjeevaram-heritage'
  | 'verdant-heirloom'
  | 'sindoor-marigold';

export type WeddingTradition = 'christian' | 'hindu';

export type VerdantItineraryIconId =
  | 'church'
  | 'flame'
  | 'wine'
  | 'mic'
  | 'utensils'
  | 'music'
  | 'sparkles'
  | 'heart'
  | 'camera'
  | 'car'
  | 'flower'
  | 'sun';

export interface VerdantItineraryItem {
  id: string;
  time: string;
  title: string;
  subtitle?: string;
  icon: VerdantItineraryIconId;
}

export type PricingTierId =
  | 'express99'
  | 'basic'
  | 'wedding-complete'
  | 'planner-pack'
  | 'platinum-edition';

export type ExpressRegion = 'North-West' | 'North-East' | 'South-West' | 'South-East';

export type ExpressCardTemplateId =
  | 'rajwada-jharokha'
  | 'phulkari-utsav'
  | 'eri-gamosa'
  | 'loktak-lotus'
  | 'kasavu-mullai'
  | 'mysuru-silk-sandal'
  | 'kanchi-kalash';

export interface ExpressCardData {
  templateId: ExpressCardTemplateId;
  brideName: string;
  groomName: string;
  parentsBlessing?: string;
  weddingDate: string;
  weddingTime: string;
  venueAddress: string;
  languageCode: 'en' | 'kn' | 'hi' | 'ml' | 'ta' | 'te' | 'es';
}

export interface ExpressCardTemplate {
  id: ExpressCardTemplateId;
  title: string;
  region: ExpressRegion;
  heritageTag: string;
  subtitle: string;
  price: 99;
  anchorPrice: number;
  palette: {
    bgStart: string;
    bgMid: string;
    bgEnd: string;
    surface: string;
    border: string;
    gold: string;
    goldSoft: string;
    accent: string;
    accentSecondary: string;
    textPrimary: string;
    textSecondary: string;
    isLight: boolean;
  };
  sample: Omit<ExpressCardData, 'templateId' | 'languageCode'>;
}

export type RevealStyle =
  | 'jharokha'
  | 'wax-seal'
  | 'silk-veil'
  | 'temple-parallax-3d'
  | 'origami-fold-3d'
  | 'mirrorwork-doors-3d'
  | 'vip-pass-3d'
  | 'toran-doors-3d'
  | 'lotus-ribbon-3d'
  | 'storybook-arch-3d'
  | 'velvet-foil-3d'
  | 'mangalya-temple-3d'
  | 'kanjeevaram-doors-3d'
  | 'none';

export type StorefrontCategory =
  | 'All Themes'
  | 'Royal Palace'
  | 'South Indian Temple'
  | 'Sacred Lotus & Floral'
  | 'Botanical & Modern';

export type HinduStyleCategory = Exclude<StorefrontCategory, 'All Themes'>;

export type SindoorEventKey = 'mehendi' | 'haldi' | 'sangeet' | 'wedding' | 'reception';

export interface SindoorStoryPhoto {
  id: string;
  src: string;
  caption?: string;
}

export interface SindoorDressCode {
  eventKey: SindoorEventKey;
  title?: string;
  menAttire: string;
  womenAttire: string;
  palette: string[]; // 4 hex color strings
  note?: string;
}

export interface CeremonyEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "10:30 AM"
  venueName: string;
  venueAddress?: string;
  mapsUrl: string;
  enabled?: boolean;
  eventKey?: SindoorEventKey;
  dressCodeNote?: string;
  menAttire?: string;
  womenAttire?: string;
  dressPalette?: string[];
}

export interface GuestRsvp {
  id: string;
  guestName: string;
  status: 'attending' | 'unable' | 'blessing';
  guestCount: number;
  message: string;
  createdAt: number;
}

export interface BlessingDiya {
  id: string;
  guestName: string;
  message: string;
  createdAt: number;
  x?: number;
  y?: number;
  flower?: 'lotus' | 'marigold';
}

export interface TemplateColorSwatch {
  id: string;
  name: string;
  dotHex: string;
  coverStart: string;
  coverEnd: string;
  deepBg: string;
  accent: string;
  creamAccent: string;
  isLightCover: boolean;
}

export interface CustomColorPalette {
  coverStart: string;
  coverEnd: string;
  deepBg: string;
  accent: string;
  creamAccent: string;
  isLightCover: boolean;
}

export interface InvitationData {
  slug: string;
  templateId?: string;
  colorSwatchId?: string;
  customPalette?: CustomColorPalette;
  eventType: EventTypeId;
  theme: ThemeId;
  invocation?: string; // Optional Auspicious Invocation / Shloka
  eventLabel: string; // e.g., "The Wedding Celebration of"
  coupleNames: string; // Host / Couple Names
  parentsNames: string; // Parents / Family Names
  tagline: string; // Main Tagline / Invitation Quote
  mainDateTime: string; // ISO local datetime string YYYY-MM-DDTHH:mm
  mainCity: string;
  dressCode?: string;
  tradition?: WeddingTradition;
  showFaithEmblem?: boolean;
  openingQuote?: string;
  blessingLine?: string;
  churchCeremonyLine?: string;
  receptionVenueLine?: string;
  dressCodeHeading?: string;
  dressCodeNotes?: string;
  showGiftCard?: boolean;
  giftHeading?: string;
  giftUpiId?: string;
  giftBankDetails?: string;
  itineraryItems?: VerdantItineraryItem[];
  ceremonies: CeremonyEvent[];
  couplePhoto?: string; // Optional framed couple portrait (<120 KB JPEG Base64)
  photos: string[]; // Base64 compressed data URLs or local asset URLs (max 4)
  enableEnvelopeReveal: boolean;
  revealStyle?: RevealStyle;
  enableSoundChime?: boolean;
  backgroundMusic?: string;
  backgroundMusicId?: VideoMusicTrackId;
  enableParticles: boolean;
  includeAttendanceRsvp?: boolean; // OFF by default for traditional events
  rsvpDeadline?: string;
  saveTheDateTagline?: string;
  storyPhotos?: SindoorStoryPhoto[];
  dressCodes?: Partial<Record<SindoorEventKey, SindoorDressCode>>;
  isUnlocked: boolean;
  tier?: PricingTierId;
  lang?: 'en' | 'kn' | 'hi' | 'ml' | 'ta' | 'te' | 'es';
  expressCard?: ExpressCardData;
  createdAt: number;
  updatedAt: number;
  rsvps?: Record<string, GuestRsvp>;
  blessings?: Record<string, BlessingDiya>;
}

export interface StorefrontTemplate {
  id: string;
  title: string;
  badge?:
    | 'NEW'
    | 'POPULAR'
    | '3D'
    | 'PLATINUM EDITION'
    | 'MANGALYA • PLATINUM EDITION'
    | 'NEW • BOTANICAL'
    | 'NEW • ROYAL EDITORIAL';
  isFeaturedFullWidth?: boolean;
  subtitle: string;
  featureTag: string;
  swatches: TemplateColorSwatch[];
  categories: HinduStyleCategory[];
  traditionsSupported?: WeddingTradition[];
  defaultTradition?: WeddingTradition;
  price: 499 | 799 | 999;
  anchorPrice: number;
  recommendedTier: PricingTierId;
  theme: ThemeId;
  revealStyle: Exclude<RevealStyle, 'none'>;
  eventType: EventTypeId;
  previewInvocation: string;
  previewEventLabel: string;
  previewCoupleNames: string;
  previewDateLine: string;
  previewCity: string;
  previewMonogram: string;
  coverAccentLabel: string;
  defaultData: Omit<InvitationData, 'createdAt' | 'updatedAt' | 'isUnlocked' | 'rsvps' | 'blessings'>;
}

export type VideoMusicTrackId =
  | 'track-1'
  | 'track-2'
  | 'track-3'
  | 'track-4'
  | 'track-5'
  | 'track-6'
  | 'track-7'
  | (string & {});

export type VideoVisualStyle =
  | 'temple-muhurat-ganesha'
  | 'royal-udaipur-palace'
  | 'vrindavan-lotus'
  | 'utsav-celebration'
  | 'shubh-ganesh-engagement'
  | 'grand-4-function-film';

export interface VideoSceneDefinition {
  id: string;
  imageSrc: string;
  imageAlt: string;
  fallbackGradient: string;
  kenBurnsVariant: 'zoom-pan-up' | 'zoom-pan-left' | 'zoom-pan-right' | 'zoom-pan-down';
  sceneRole:
    | 'ganesha-blessing'
    | 'bride-spotlight'
    | 'groom-spotlight'
    | 'monogram-finale'
    | 'palace-opening'
    | 'wax-seal-finale'
    | 'engagement-opening'
    | 'rings-bride'
    | 'rings-groom'
    | 'engagement-finale'
    | 'chapter-haldi'
    | 'chapter-mehendi'
    | 'chapter-sangeet'
    | 'chapter-muhurat';
}

export interface VideoPersonalizationData {
  brideName: string;
  groomName: string;
  ceremonyType: string;
  dateStr: string;
  timeStr: string;
  venue: string;
  city: string;
  familyBlessing: string;
  musicTrack: VideoMusicTrackId;
  customSongRequest: string;
}

export interface VideoInviteTemplate {
  id: string;
  title: string;
  badge: string;
  price: 399 | 499;
  anchorPrice: number;
  duration: string;
  durationSec: number;
  audioTag: string;
  defaultMusicTrack: VideoMusicTrackId;
  description: string;
  categories: HinduStyleCategory[];
  visualStyle: VideoVisualStyle;
  scenes: VideoSceneDefinition[];
  defaultCouple: string;
  defaultBride: string;
  defaultGroom: string;
  defaultCeremonyType: string;
  defaultDate: string;
  defaultTime: string;
  defaultVenue: string;
  defaultCity: string;
  defaultFamilyBlessing: string;
  accentHex: string;
  bgStart: string;
  bgEnd: string;
}

export interface PaymentRequest {
  utr: string;
  slug: string;
  coupleNames: string;
  tier: PricingTierId;
  tierName: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
  reviewedAt?: number;
}

export interface PricingTier {
  id: PricingTierId;
  name: string;
  price: number;
  badge?: string;
  audience: string;
  features: string[];
}

export type OrderType = 'video' | 'website' | 'combo' | 'express99';
export type OrderStatus = 'pending' | 'approved' | 'rejected';

export interface ComboWeddingEvent {
  id: string;
  title: string;
  dateTime: string;
  venue: string;
  googleMapsUrl: string;
  isMainWedding?: boolean;
}

export interface ComboParentsDetails {
  brideParents?: string;
  groomParents?: string;
}

export interface CustomerOrder {
  orderId: string; // e.g., ICP-4821
  orderType: OrderType;
  status: OrderStatus;
  templateId: string;
  templateTitle: string;
  tierLabel: string;
  amount: number;
  customerMobile: string; // 10 digits
  utr: string; // 12 digits
  coupleNames: string;
  brideName: string;
  groomName: string;
  ceremonyType: string;
  weddingDate: string;
  weddingTime: string;
  venue: string;
  city: string;
  familyBlessing: string;
  musicTrackId: VideoMusicTrackId;
  musicTrackName: string;
  customSongRequest?: string;
  languageLabel: string;
  websiteSlug?: string;
  websiteThemeId?: string;
  websiteThemeName?: string;
  events?: ComboWeddingEvent[];
  parents?: ComboParentsDetails;
  tier?: PricingTierId;
  expressCard?: ExpressCardData;
  bonusExpressCardId?: ExpressCardTemplateId;
  bonusExpressCardTitle?: string;
  downloadUrl?: string;
  createdAt: number;
  approvedAt?: number;
}

export interface UpiCheckoutDraft {
  orderType: OrderType;
  tier?: PricingTierId;
  templateId: string;
  templateTitle: string;
  tierLabel: string;
  amount: number;
  coupleNames: string;
  brideName: string;
  groomName: string;
  ceremonyType: string;
  weddingDate: string;
  weddingTime: string;
  venue: string;
  city: string;
  familyBlessing: string;
  musicTrackId: VideoMusicTrackId;
  musicTrackName: string;
  customSongRequest?: string;
  languageLabel: string;
  websiteSlug?: string;
  websiteThemeId?: string;
  websiteThemeName?: string;
  events?: ComboWeddingEvent[];
  parents?: ComboParentsDetails;
  expressCard?: ExpressCardData;
  bonusExpressCardId?: ExpressCardTemplateId;
  bonusExpressCardTitle?: string;
  websiteInviteData?: InvitationData;
}

export type SupportTicketStatus = 'open' | 'replied' | 'resolved';

export interface SupportChatMessage {
  sender: 'user' | 'admin';
  text: string;
  at: number;
}

export interface SupportTicket {
  ticketId: string;
  name: string;
  contact: string;
  message: string;
  botContext?: string;
  lang: string;
  tradition: WeddingTradition;
  status: SupportTicketStatus;
  createdAt: number;
  updatedAt?: number;
  messages: SupportChatMessage[];
}

