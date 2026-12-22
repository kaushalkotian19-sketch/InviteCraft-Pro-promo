import { VerdantItineraryItem, WeddingTradition } from '../types';

export interface VerdantTraditionDefaults {
  tradition: WeddingTradition;
  coupleNames: string;
  parentsNames: string;
  slug: string;
  invocation: string;
  eventLabel: string;
  blessingLine: string;
  openingQuote: string;
  churchCeremonyLine: string;
  receptionVenueLine: string;
  mainCity: string;
  dressCodeHeading: string;
  dressCodeNotes: string;
  giftHeading: string;
  giftUpiId: string;
  giftBankDetails: string;
  itineraryItems: VerdantItineraryItem[];
}

export const VERDANT_SAMPLE_NAMES = new Set(['Claire & Aaron', 'Meera & Rohan']);

export const VERDANT_ITINERARY_ICON_OPTIONS: Array<{
  id: VerdantItineraryItem['icon'];
  label: string;
}> = [
  { id: 'church', label: 'Church' },
  { id: 'flame', label: 'Sacred Fire / Rituals' },
  { id: 'wine', label: 'Cocktail / Drinks' },
  { id: 'mic', label: 'Toast / Speeches' },
  { id: 'utensils', label: 'Dinner / Feast' },
  { id: 'music', label: 'Dance / Sangeet' },
  { id: 'sparkles', label: 'Send-Off / Sparklers' },
  { id: 'heart', label: 'Vows / Muhurat' },
  { id: 'flower', label: 'Varmala / Garland' },
  { id: 'camera', label: 'Portraits' },
  { id: 'car', label: 'Vidaai / Departure' },
  { id: 'sun', label: 'Morning Ceremony' },
];

export function getVerdantDefaults(tradition: WeddingTradition): VerdantTraditionDefaults {
  if (tradition === 'hindu') {
    return {
      tradition: 'hindu',
      coupleNames: 'Meera & Rohan',
      parentsNames: 'Smt. Kavitha & Sri Rajesh Nair · Smt. Anjali & Sri Vikram Mehta',
      slug: 'meera-weds-rohan',
      invocation: '॥ श्री गणेशाय नमः ॥ • Shubh Vivah',
      eventLabel: 'Shubh Vivah — With the blessings of Lord Ganesha and our families',
      blessingLine: 'Shubh Vivah — With the blessings of Lord Ganesha and our families',
      openingQuote: 'Two souls, one sacred journey, blessed by love and tradition.',
      churchCeremonyLine: '',
      receptionVenueLine: 'Olive Grove Courtyard, The Heritage Estate',
      mainCity: 'The Heritage Estate, Bengaluru',
      dressCodeHeading: 'TRADITIONAL',
      dressCodeNotes: 'Sherwani / Kurta for Men · Saree / Lehenga for Women',
      giftHeading: 'SHAGUN & UPI DETAILS',
      giftUpiId: 'meerarohan@upi',
      giftBankDetails: 'A/C Name: Meera & Rohan · Bank: HDFC Bank · A/C No: 50100428910234 · IFSC: HDFC0001234',
      itineraryItems: [
        { id: 'vi-h-1', time: '09:30 AM', title: 'Muhurat & Varmala', icon: 'flower' },
        { id: 'vi-h-2', time: '10:30 AM', title: 'Pheras / Rituals', icon: 'flame' },
        { id: 'vi-h-3', time: '12:00 PM', title: 'Welcome Drinks', icon: 'wine' },
        { id: 'vi-h-4', time: '01:00 PM', title: 'Wedding Feast', icon: 'utensils' },
        { id: 'vi-h-5', time: '06:30 PM', title: 'Reception & Sangeet', icon: 'music' },
        { id: 'vi-h-6', time: '10:00 PM', title: 'Vidaai', icon: 'car' },
      ],
    };
  }

  return {
    tradition: 'christian',
    coupleNames: 'Claire & Aaron',
    parentsNames: 'Mr. Thomas & Mrs. Grace D’Souza · Mr. David & Mrs. Ruth Fernandes',
    slug: 'claire-and-aaron',
    invocation: 'With the blessing of God and our parents',
    eventLabel: 'Together with their families, joyfully invite you to celebrate',
    blessingLine: 'Together with their families, joyfully invite you to celebrate',
    openingQuote: 'We walked without looking for each other, yet knowing we walked to meet.',
    churchCeremonyLine: 'St. Joseph’s Cathedral',
    receptionVenueLine: 'The Botanical Conservatory Lawn',
    mainCity: 'The Botanical Conservatory, Bengaluru',
    dressCodeHeading: 'FORMAL',
    dressCodeNotes: 'Suits for Gentlemen · Evening Gowns for Ladies',
    giftHeading: 'GIFT & UPI DETAILS',
    giftUpiId: 'claireaaron@upi',
    giftBankDetails: 'A/C Name: Claire & Aaron · Bank: ICICI Bank · A/C No: 000401582914 · IFSC: ICIC0000456',
    itineraryItems: [
      { id: 'vi-c-1', time: '04:00 PM', title: 'Holy Matrimony (Church)', icon: 'church' },
      { id: 'vi-c-2', time: '05:30 PM', title: 'Cocktail Hour', icon: 'wine' },
      { id: 'vi-c-3', time: '06:30 PM', title: 'Toast', icon: 'mic' },
      { id: 'vi-c-4', time: '07:15 PM', title: 'Dinner', icon: 'utensils' },
      { id: 'vi-c-5', time: '08:30 PM', title: 'First Dance & Reception', icon: 'music' },
      { id: 'vi-c-6', time: '10:30 PM', title: 'Send-Off', icon: 'sparkles' },
    ],
  };
}
