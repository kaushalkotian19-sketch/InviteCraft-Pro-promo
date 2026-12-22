import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StorefrontCategory } from '../types';

export type LanguageCode = 'en' | 'kn' | 'hi' | 'ml' | 'ta' | 'te' | 'es';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishName: string;
  shortLabel: string;
  auspiciousGreeting: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'en',
    nativeLabel: 'English',
    englishName: 'English',
    shortLabel: 'EN',
    auspiciousGreeting: 'Shubh Vivah',
  },
  {
    code: 'kn',
    nativeLabel: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    shortLabel: 'ಕನ್ನಡ',
    auspiciousGreeting: 'ಶುಭ ವಿವಾಹ',
  },
  {
    code: 'hi',
    nativeLabel: 'हिन्दी',
    englishName: 'Hindi',
    shortLabel: 'हिन्दी',
    auspiciousGreeting: 'शुभ विवाह',
  },
  {
    code: 'ml',
    nativeLabel: 'മലയാളം',
    englishName: 'Malayalam',
    shortLabel: 'മലയാളം',
    auspiciousGreeting: 'ശുഭ വിവാഹം',
  },
  {
    code: 'ta',
    nativeLabel: 'தமிழ்',
    englishName: 'Tamil',
    shortLabel: 'தமிழ்',
    auspiciousGreeting: 'சுப முகூர்த்தம்',
  },
  {
    code: 'te',
    nativeLabel: 'తెలుగు',
    englishName: 'Telugu',
    shortLabel: 'తెలుగు',
    auspiciousGreeting: 'శుభ వివాహం',
  },
  {
    code: 'es',
    nativeLabel: 'Español',
    englishName: 'Spanish',
    shortLabel: 'ES',
    auspiciousGreeting: 'Nuestra Boda',
  },
];

export interface TranslationDictionary {
  nav: {
    collection: string;
    builder: string;
    myInvite: string;
    publish: string;
    shareQr: string;
  };
  storefront: {
    heading: string;
    subtitle: string;
    watchHowItWorks: string;
    tabExpressCards: string;
    tabWebsites: string;
    tabVideos: string;
    preview: string;
    customize: string;
    customizeFreeCta: string;
    customizeVideo: string;
    backToCollection: string;
    backShort: string;
    replay: string;
    payAtPublish: string;
    designFreeNote: string;
    whatsappReadyTag: string;
    videoSectionNote: string;
    previewVideo: string;
    formatTabs: {
      express99: {
        title: string;
        price: string;
        subtitle: string;
        explainer: string;
      };
      websites: {
        title: string;
        price: string;
        subtitle: string;
        explainer: string;
      };
      videos: {
        title: string;
        price: string;
        subtitle: string;
        explainer: string;
      };
    };
  };
  filters: Record<StorefrontCategory, string>;
  combo: {
    kicker: string;
    title: string;
    saveTag: string;
    instantUnlockTag: string;
    includesWebsite: string;
    includesVideo: string;
    cta: string;
  };
  ceremonies: {
    haldi: string;
    mehendi: string;
    sangeet: string;
    muhurat: string;
    reception: string;
    shubhVivah: string;
    engagement: string;
    weddingFeast: string;
    grihaPravesh: string;
    godhBharai: string;
  };
  inviteUi: {
    shubhInvocation: string;
    saveTheDate: string;
    countingDown: string;
    celebrationIsHere: string;
    days: string;
    hours: string;
    mins: string;
    secs: string;
    saveToCalendar: string;
    shareInvite: string;
    ourCelebrations: string;
    weddingItinerary: string;
    fourChapters: string;
    attireLabel: string;
    rsvpKicker: string;
    kindlyReply: string;
    tapToOpen: string;
    directions: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    nav: {
      collection: 'Collection',
      builder: 'Builder',
      myInvite: 'My Invite',
      publish: 'Publish',
      shareQr: 'Share & QR',
    },
    storefront: {
      heading: 'The Collection',
      subtitle: 'Choose a Hindu wedding design & customize it free • Pay only when you publish',
      watchHowItWorks: 'Watch 10s How It Works',
      tabExpressCards: '₹99 Express Cards',
      tabWebsites: '3D Interactive Websites',
      tabVideos: '3D Video Invites (WhatsApp MP4)',
      preview: 'Preview',
      customize: 'Customize →',
      customizeFreeCta: 'Customize This Design Free →',
      customizeVideo: 'Personalise Video',
      backToCollection: 'Back to Collection',
      backShort: 'Back',
      replay: 'Replay',
      payAtPublish: 'Pay via UPI only when publishing',
      designFreeNote: 'Design free, pay only at publish',
      whatsappReadyTag: 'WhatsApp Ready MP4 • Instant Download in My Invite',
      videoSectionNote: 'Vertical 9:16 Full-HD MP4 crafted for effortless WhatsApp & Instagram sharing',
      previewVideo: 'Live Preview',
      formatTabs: {
        express99: {
          title: 'Express Card',
          price: 'From ₹99',
          subtitle: '1-Page E-Card',
          explainer: 'Single-page animated wedding e-card + downloadable PNG image',
        },
        websites: {
          title: '3D Website',
          price: 'From ₹499',
          subtitle: '3D + RSVP',
          explainer: 'Interactive 3D doors, multi-event schedule, Google Maps pins & live RSVP',
        },
        videos: {
          title: '3D Video',
          price: '₹399',
          subtitle: 'WhatsApp MP4',
          explainer: 'Vertical 9:16 WhatsApp video invite with 4 animated scenes & music',
        },
      },
    },
    filters: {
      'All Themes': 'All Themes',
      'Royal Palace': 'Royal Palace',
      'South Indian Temple': 'South Indian Temple',
      'Sacred Lotus & Floral': 'Sacred Lotus & Floral',
      'Botanical & Modern': 'Botanical & Modern',
    },
    combo: {
      kicker: 'Best Value Combo',
      title: 'Complete Hindu Wedding Combo — Website + WhatsApp Video',
      saveTag: 'Save ₹199',
      instantUnlockTag: 'Instant Unlock After UPI Verification',
      includesWebsite:
        'Platinum 3D Interactive Website (with live countdown, 1-tap Google Maps & RSVP)',
      includesVideo: '1 Custom 3D Vertical WhatsApp Video Invite (Instant Download in My Invite)',
      cta: 'Book Combo @ ₹1,199',
    },
    ceremonies: {
      haldi: 'Haldi',
      mehendi: 'Mehendi',
      sangeet: 'Sangeet',
      muhurat: 'Muhurat / Pheras',
      reception: 'Reception',
      shubhVivah: 'Shubh Vivah',
      engagement: 'Nischayathartham',
      weddingFeast: 'Wedding Feast',
      grihaPravesh: 'Griha Pravesh',
      godhBharai: 'Godh Bharai',
    },
    inviteUi: {
      shubhInvocation: '॥ Shri Ganeshaya Namah ॥ • Shubh Vivah',
      saveTheDate: 'Save the Date',
      countingDown: 'Counting Down',
      celebrationIsHere: 'The Celebration Is Here',
      days: 'Days',
      hours: 'Hours',
      mins: 'Mins',
      secs: 'Secs',
      saveToCalendar: 'Save to Calendar',
      shareInvite: 'Share Invite',
      ourCelebrations: 'Our Celebrations',
      weddingItinerary: 'Wedding Celebrations',
      fourChapters: 'Four Auspicious Chapters',
      attireLabel: 'Attire & Dress Code',
      rsvpKicker: 'RSVP',
      kindlyReply: 'Kindly Reply',
      tapToOpen: 'TAP TO OPEN',
      directions: 'Google Maps',
    },
  },
  kn: {
    nav: {
      collection: 'ಸಂಗ್ರಹ',
      builder: 'ವಿನ್ಯಾಸಕ',
      myInvite: 'ನನ್ನ ಆಮಂತ್ರಣ',
      publish: 'ಪ್ರಕಟಿಸಿ',
      shareQr: 'ಹಂಚಿಕೊಳ್ಳಿ',
    },
    storefront: {
      heading: 'ಶುಭ ವಿವಾಹ ಸಂಗ್ರಹ',
      subtitle: 'ವಿನ್ಯಾಸ ಆಯ್ಕೆ ಮಾಡಿ ಉಚಿತವಾಗಿ ಕಸ್ಟಮೈಸ್ ಮಾಡಿ • ಪ್ರಕಟಿಸುವಾಗ ಮಾತ್ರ ಪಾವತಿಸಿ',
      watchHowItWorks: '10 ಸೆಕೆಂಡ್ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ',
      tabExpressCards: '₹99 ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಕಾರ್ಡ್‌ಗಳು',
      tabWebsites: '3D ಇಂಟರಾಕ್ಟಿವ್ ವೆಬ್‌ಸೈಟ್‌ಗಳು',
      tabVideos: '3D ವೀಡಿಯೊ ಆಮಂತ್ರಣಗಳು (WhatsApp MP4)',
      preview: 'ಮುನ್ನೋಟ',
      customize: 'ಕಸ್ಟಮೈಸ್ →',
      customizeFreeCta: 'ಈ ವಿನ್ಯಾಸವನ್ನು ಉಚಿತವಾಗಿ ಕಸ್ಟಮೈಸ್ ಮಾಡಿ →',
      customizeVideo: 'ವೀಡಿಯೊ ಕಸ್ಟಮೈಸ್ ಮಾಡಿ',
      backToCollection: 'ಸಂಗ್ರಹಕ್ಕೆ ಹಿಂತಿರುಗಿ',
      backShort: 'ಹಿಂದೆ',
      replay: 'ಮತ್ತೆ ಪ್ಲೇ',
      payAtPublish: 'ಪ್ರಕಟಿಸುವಾಗ ಮಾತ್ರ UPI ಮೂಲಕ ಪಾವತಿಸಿ',
      designFreeNote: 'ಉಚಿತ ವಿನ್ಯಾಸ, ಪ್ರಕಟಿಸುವಾಗ ಪಾವತಿ',
      whatsappReadyTag: 'WhatsApp MP4 ಸಿದ್ಧ • ನನ್ನ ಆಮಂತ್ರಣದಲ್ಲಿ ತಕ್ಷಣ ಡೌನ್‌ಲೋಡ್',
      videoSectionNote: 'WhatsApp ಮತ್ತು Instagram ಹಂಚಿಕೆಗಾಗಿ 9:16 ಫುಲ್-HD 3D ವೀಡಿಯೊ ಆಮಂತ್ರಣ',
      previewVideo: 'ಲೈವ್ ಮುನ್ನೋಟ',
      formatTabs: {
        express99: {
          title: 'Express Card',
          price: '₹99 ರಿಂದ',
          subtitle: '1-ಪುಟ ಕಾರ್ಡ್',
          explainer: 'ಒಂದೇ ಪುಟದ ಅನಿಮೇಟೆಡ್ ವಿವಾಹ ಇ-ಕಾರ್ಡ್ + ಡೌನ್‌ಲೋಡ್ PNG ಚಿತ್ರ',
        },
        websites: {
          title: '3D Website',
          price: '₹499 ರಿಂದ',
          subtitle: '3D + RSVP',
          explainer: '3D ದ್ವಾರಗಳು, ಬಹು-ಕಾರ್ಯಕ್ರಮ ವೇಳಾಪಟ್ಟಿ, ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್ ಮತ್ತು ಲೈವ್ RSVP',
        },
        videos: {
          title: '3D Video',
          price: '₹399',
          subtitle: 'WhatsApp MP4',
          explainer: '4 ಅನಿಮೇಟೆಡ್ ದೃಶ್ಯಗಳು ಮತ್ತು ಸಂಗೀತದೊಂದಿಗೆ 9:16 WhatsApp ವೀಡಿಯೊ ಆಮಂತ್ರಣ',
        },
      },
    },
    filters: {
      'All Themes': 'ಎಲ್ಲಾ ವಿನ್ಯಾಸಗಳು',
      'Royal Palace': 'ರಾಜ ಅರಮನೆ',
      'South Indian Temple': 'ದಕ್ಷಿಣ ಭಾರತದ ದೇವಸ್ಥಾನ',
      'Sacred Lotus & Floral': 'ಪವಿತ್ರ ಕಮಲ ಮತ್ತು ಹೂವಿನ ವಿನ್ಯಾಸ',
      'Botanical & Modern': 'ಸಸ್ಯಶಾಸ್ತ್ರೀಯ & ಆಧುನಿಕ',
    },
    combo: {
      kicker: 'ಅತ್ಯುತ್ತಮ ಮೌಲ್ಯದ ಕಾಂಬೊ',
      title: 'ಸಂಪೂರ್ಣ ಹಿಂದೂ ವಿವಾಹ ಕಾಂಬೊ — ವೆಬ್‌ಸೈಟ್ + WhatsApp ವೀಡಿಯೊ',
      saveTag: '₹199 ಉಳಿಸಿ',
      instantUnlockTag: 'UPI ಪರಿಶೀಲನೆಯ ನಂತರ ತಕ್ಷಣ ಅನ್‌ಲಾಕ್',
      includesWebsite:
        'ಪ್ಲಾಟಿನಂ 3D ಇಂಟರಾಕ್ಟಿವ್ ವೆಬ್‌ಸೈಟ್ (ಲೈವ್ ಕೌಂಟ್‌ಡೌನ್, ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್ ಮತ್ತು RSVP)',
      includesVideo: '1 ಕಸ್ಟಮ್ 3D WhatsApp ವೀಡಿಯೊ ಆಮಂತ್ರಣ (ನನ್ನ ಆಮಂತ್ರಣದಲ್ಲಿ ತಕ್ಷಣ ಡೌನ್‌ಲೋಡ್)',
      cta: 'ಕಾಂಬೊ ಬುಕ್ ಮಾಡಿ @ ₹1,199',
    },
    ceremonies: {
      haldi: 'ಅರಿಶಿನ ಶಾಸ್ತ್ರ',
      mehendi: 'ಮೆಹಂದಿ',
      sangeet: 'ಸಂಗೀತ ಸಂಜೆ',
      muhurat: 'ಮುಹೂರ್ತ',
      reception: 'ಆರತಕ್ಷತೆ',
      shubhVivah: 'ಶುಭ ವಿವಾಹ',
      engagement: 'ನಿಶ್ಚಿತಾರ್ಥ',
      weddingFeast: 'ವಿವಾಹ ಭೋಜನ',
      grihaPravesh: 'ಗೃಹಪ್ರವೇಶ',
      godhBharai: 'ಸೀಮಂತ',
    },
    inviteUi: {
      shubhInvocation: '॥ ಶ್ರೀ ಗಣೇಶಾಯ ನಮಃ ॥ • ಶುಭ ವಿವಾಹ',
      saveTheDate: 'ದಿನಾಂಕವನ್ನು ಕಾಯ್ದಿರಿಸಿ',
      countingDown: 'ಶುಭ ಕ್ಷಣಕ್ಕೆ ಕ್ಷಣಗಣನೆ',
      celebrationIsHere: 'ಶುಭ ಸಂಭ್ರಮ ಆರಂಭವಾಗಿದೆ',
      days: 'ದಿನ',
      hours: 'ಗಂಟೆ',
      mins: 'ನಿಮಿಷ',
      secs: 'ಸೆಕೆಂಡ್',
      saveToCalendar: 'ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ',
      shareInvite: 'ಹಂಚಿಕೊಳ್ಳಿ',
      ourCelebrations: 'ನಮ್ಮ ಶುಭ ಕಾರ್ಯಕ್ರಮಗಳು',
      weddingItinerary: 'ವಿವಾಹ ಕಾರ್ಯಕ್ರಮಗಳು',
      fourChapters: 'ನಾಲ್ಕು ಮಂಗಳಕರ ಘಟ್ಟಗಳು',
      attireLabel: 'ವಸ್ತ್ರ ಸಂಹಿತೆ',
      rsvpKicker: 'ಹಾಜರಾತಿ',
      kindlyReply: 'ದಯವಿಟ್ಟು ತಿಳಿಸಿ',
      tapToOpen: 'ತೆರೆಯಲು ಟ್ಯಾಪ್ ಮಾಡಿ',
      directions: 'ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್',
    },
  },
  hi: {
    nav: {
      collection: 'संग्रह',
      builder: 'डिज़ाइनर',
      myInvite: 'मेरा निमंत्रण',
      publish: 'पब्लिश करें',
      shareQr: 'शेयर व QR',
    },
    storefront: {
      heading: 'शुभ विवाह संग्रह',
      subtitle: 'डिज़ाइन चुनें और मुफ़्त कस्टमाइज़ करें • केवल पब्लिश करते समय भुगतान करें',
      watchHowItWorks: '10 सेकंड में कैसे काम करता है देखें',
      tabExpressCards: '₹99 एक्सप्रेस कार्ड्स',
      tabWebsites: '3D इंटरैक्टिव वेबसाइट्स',
      tabVideos: '3D वीडियो निमंत्रण (WhatsApp MP4)',
      preview: 'प्रीव्यू',
      customize: 'कस्टमाइज़ →',
      customizeFreeCta: 'इस डिज़ाइन को मुफ़्त कस्टमाइज़ करें →',
      customizeVideo: 'वीडियो कस्टमाइज़ करें',
      backToCollection: 'संग्रह पर वापस जाएं',
      backShort: 'वापस',
      replay: 'फिर देखें',
      payAtPublish: 'केवल पब्लिश करते समय UPI भुगतान करें',
      designFreeNote: 'मुफ़्त डिज़ाइन, पब्लिश पर भुगतान',
      whatsappReadyTag: 'WhatsApp रेडी MP4 • मेरा निमंत्रण में तुरंत डाउनलोड',
      videoSectionNote: 'WhatsApp और Instagram शेयरिंग के लिए 9:16 फुल-HD 3D वीडियो निमंत्रण',
      previewVideo: 'लाइव प्रीव्यू',
      formatTabs: {
        express99: {
          title: 'Express Card',
          price: '₹99 से',
          subtitle: '1-पेज ई-कार्ड',
          explainer: 'सिंगल-पेज एनिमेटेड विवाह ई-कार्ड + डाउनलोड करने योग्य PNG इमेज',
        },
        websites: {
          title: '3D Website',
          price: '₹499 से',
          subtitle: '3D + RSVP',
          explainer: 'इंटरैक्टिव 3D दरवाज़े, सभी कार्यक्रम, गूगल मैप्स लोकेशन व लाइव RSVP',
        },
        videos: {
          title: '3D Video',
          price: '₹399',
          subtitle: 'WhatsApp MP4',
          explainer: '4 एनिमेटेड दृश्यों व संगीत के साथ 9:16 WhatsApp वीडियो निमंत्रण',
        },
      },
    },
    filters: {
      'All Themes': 'सभी थीम्स',
      'Royal Palace': 'शाही महल',
      'South Indian Temple': 'दक्षिण भारतीय मंदिर',
      'Sacred Lotus & Floral': 'पावन कमल व पुष्प',
      'Botanical & Modern': 'बोटैनिकल व मॉडर्न',
    },
    combo: {
      kicker: 'बेस्ट वैल्यू कॉम्बो',
      title: 'संपूर्ण हिंदू विवाह कॉम्बो — वेबसाइट + WhatsApp वीडियो',
      saveTag: '₹199 बचाएं',
      instantUnlockTag: 'UPI सत्यापन के बाद तुरंत अनलॉक',
      includesWebsite:
        'प्लैटिनम 3D इंटरैक्टिव वेबसाइट (लाइव काउंटडाउन, 1-टैप गूगल मैप्स व RSVP सहित)',
      includesVideo: '1 कस्टम 3D वर्टिकल WhatsApp वीडियो निमंत्रण (मेरा निमंत्रण में तुरंत डाउनलोड)',
      cta: 'कॉम्बो बुक करें @ ₹1,199',
    },
    ceremonies: {
      haldi: 'हल्दी',
      mehendi: 'मेहंदी',
      sangeet: 'संगीत',
      muhurat: 'मुहूर्त / फेरे',
      reception: 'रिसेप्शन',
      shubhVivah: 'शुभ विवाह',
      engagement: 'सगाई',
      weddingFeast: 'प्रीतिभोज',
      grihaPravesh: 'गृह प्रवेश',
      godhBharai: 'गोद भराई',
    },
    inviteUi: {
      shubhInvocation: '॥ श्री गणेशाय नमः ॥ • शुभ विवाह',
      saveTheDate: 'तिथि सुरक्षित रखें',
      countingDown: 'शुभ घड़ी की उलटी गिनती',
      celebrationIsHere: 'शुभ उत्सव का समय आ गया है',
      days: 'दिन',
      hours: 'घंटे',
      mins: 'मिनट',
      secs: 'सेकंड',
      saveToCalendar: 'कैलेंडर में जोड़ें',
      shareInvite: 'निमंत्रण भेजें',
      ourCelebrations: 'शुभ मांगलिक कार्यक्रम',
      weddingItinerary: 'विवाह समारोह विवरण',
      fourChapters: 'चार पावन अवसर',
      attireLabel: 'परिधान थीम',
      rsvpKicker: 'स्वागत स्वीकृति',
      kindlyReply: 'कृपया उत्तर दें',
      tapToOpen: 'खोलने के लिए टैप करें',
      directions: 'गूगल मैप्स',
    },
  },
  ml: {
    nav: {
      collection: 'ശേഖരം',
      builder: 'ഡിസൈനർ',
      myInvite: 'എന്റെ ക്ഷണക്കത്ത്',
      publish: 'പ്രസിദ്ധീകരിക്കുക',
      shareQr: 'പങ്കിടുക',
    },
    storefront: {
      heading: 'ശുഭ വിവാഹ ശേഖരം',
      subtitle: 'ഡിസൈൻ തിരഞ്ഞെടുത്ത് സൗജന്യമായി തയ്യാറാക്കൂ • പ്രസിദ്ധീകരിക്കുമ്പോൾ മാത്രം പണമടയ്ക്കൂ',
      watchHowItWorks: '10 സെക്കൻഡ് ഗൈഡ് കാണുക',
      tabExpressCards: '₹99 എക്സ്പ്രസ് കാർഡുകൾ',
      tabWebsites: '3D ഇന്ററാക്ടീവ് വെബ്‌സൈറ്റുകൾ',
      tabVideos: '3D വീഡിയോ ക്ഷണക്കത്തുകൾ (WhatsApp MP4)',
      preview: 'പ്രിവ്യൂ',
      customize: 'കസ്റ്റമൈസ് →',
      customizeFreeCta: 'സൗജന്യമായി കസ്റ്റമൈസ് ചെയ്യൂ →',
      customizeVideo: 'വീഡിയോ കസ്റ്റമൈസ് ചെയ്യൂ',
      backToCollection: 'ശേഖരത്തിലേക്ക് മടങ്ങുക',
      backShort: 'മടങ്ങുക',
      replay: 'വീണ്ടും കാണുക',
      payAtPublish: 'പ്രസിദ്ധീകരിക്കുമ്പോൾ മാത്രം UPI വഴി പണമടയ്ക്കൂ',
      designFreeNote: 'സൗജന്യ ഡിസൈൻ, പ്രസിദ്ധീകരിക്കുമ്പോൾ പണമടവ്',
      whatsappReadyTag: 'WhatsApp റെഡി MP4 • എന്റെ ക്ഷണക്കത്തിൽ തൽക്ഷണ ഡൗൺലോഡ്',
      videoSectionNote: 'WhatsApp പങ്കിടലിനായി 9:16 ഫുൾ-HD 3D വീഡിയോ ക്ഷണക്കത്ത്',
      previewVideo: 'ലൈവ് പ്രിവ്യൂ',
      formatTabs: {
        express99: {
          title: 'Express Card',
          price: '₹99 മുതൽ',
          subtitle: '1-പേജ് കാർഡ്',
          explainer: 'സിംഗിൾ-പേജ് ആനിമേറ്റഡ് വിവാഹ ഇ-കാർഡ് + ഡൗൺലോഡ് PNG ചിത്രം',
        },
        websites: {
          title: '3D Website',
          price: '₹499 മുതൽ',
          subtitle: '3D + RSVP',
          explainer: 'ഇന്ററാക്ടീവ് 3D വാതിലുകൾ, ചടങ്ങുകളുടെ ക്രമം, ഗൂഗിൾ മാപ്സ് & ലൈവ് RSVP',
        },
        videos: {
          title: '3D Video',
          price: '₹399',
          subtitle: 'WhatsApp MP4',
          explainer: '4 ആനിമേറ്റഡ് രംഗങ്ങളും സംഗീതവുമുള്ള 9:16 WhatsApp വീഡിയോ ക്ഷണക്കത്ത്',
        },
      },
    },
    filters: {
      'All Themes': 'എല്ലാ തീമുകളും',
      'Royal Palace': 'രാജകീയ കൊട്ടാരം',
      'South Indian Temple': 'ദക്ഷിണേന്ത്യൻ ക്ഷേത്രം',
      'Sacred Lotus & Floral': 'താമരയും പുഷ്പങ്ങളും',
      'Botanical & Modern': 'ബൊട്ടാണിക്കൽ & മോഡേൺ',
    },
    combo: {
      kicker: 'മികച്ച മൂല്യമുള്ള കോംബോ',
      title: 'സമ്പൂർണ്ണ ഹിന്ദു വിവാഹ കോംബോ — വെബ്‌സൈറ്റ് + WhatsApp വീഡിയോ',
      saveTag: '₹199 ലാഭിക്കൂ',
      instantUnlockTag: 'UPI പരിശോധനയ്ക്ക് ശേഷം തൽക്ഷണ അൺലോക്ക്',
      includesWebsite:
        'പ്ലാറ്റിനം 3D ഇന്ററാക്ടീവ് വെബ്‌സൈറ്റ് (ലൈവ് കൗണ്ട്ഡൗൺ, ഗൂഗിൾ മാപ്സ് & RSVP)',
      includesVideo:
        '1 കസ്റ്റം 3D വെർട്ടിക്കൽ WhatsApp വീഡിയോ ക്ഷണക്കത്ത് (എന്റെ ക്ഷണക്കത്തിൽ തൽക്ഷണ ഡൗൺലോഡ്)',
      cta: 'കോംബോ ബുക്ക് ചെയ്യൂ @ ₹1,199',
    },
    ceremonies: {
      haldi: 'ഹൽദി',
      mehendi: 'മെഹന്ദി',
      sangeet: 'സംഗീത്',
      muhurat: 'മുഹൂർത്തം',
      reception: 'റിസപ്ഷൻ',
      shubhVivah: 'ശുഭ വിവാഹം',
      engagement: 'നിശ്ചയം',
      weddingFeast: 'വിവാഹ സദ്യ',
      grihaPravesh: 'ഗൃഹപ്രവേശം',
      godhBharai: 'സീമന്തം',
    },
    inviteUi: {
      shubhInvocation: '॥ ശ്രീ ഗണേശായ നമഃ ॥ • ശുഭ വിവാഹം',
      saveTheDate: 'തീയതി ഓർക്കുക',
      countingDown: 'ശുഭ മുഹൂർത്തത്തിലേക്ക്',
      celebrationIsHere: 'വിവാഹ ആഘോഷം ആരംഭിച്ചു',
      days: 'ദിവസം',
      hours: 'മണിക്കൂർ',
      mins: 'മിനിറ്റ്',
      secs: 'സെക്കൻഡ്',
      saveToCalendar: 'കലണ്ടറിൽ ചേർക്കുക',
      shareInvite: 'ക്ഷണക്കത്ത് പങ്കിടുക',
      ourCelebrations: 'വിവാഹ ചടങ്ങുകൾ',
      weddingItinerary: 'ആഘോഷ ക്രമം',
      fourChapters: 'നാല് മംഗള മുഹൂർത്തങ്ങൾ',
      attireLabel: 'വസ്ത്രധാരണം',
      rsvpKicker: 'RSVP',
      kindlyReply: 'ദയവായി അറിയിക്കുക',
      tapToOpen: 'തുറക്കാൻ ടാപ്പ് ചെയ്യൂ',
      directions: 'ഗൂഗിൾ മാപ്സ്',
    },
  },
  ta: {
    nav: {
      collection: 'தொகுப்பு',
      builder: 'வடிவமைப்பாளர்',
      myInvite: 'என் அழைப்பிதழ்',
      publish: 'வெளியிடு',
      shareQr: 'பகிர் & QR',
    },
    storefront: {
      heading: 'சுப முகூர்த்த தொகுப்பு',
      subtitle: 'வடிவமைப்பைத் தேர்ந்தெடுத்து இலவசமாக திருத்தவும் • வெளியிடும்போது மட்டும் கட்டணம்',
      watchHowItWorks: '10 வினாடி விளக்கம் பார்க்க',
      tabExpressCards: '₹99 எக்ஸ்பிரஸ் கார்டுகள்',
      tabWebsites: '3D இணைய அழைப்பிதழ்கள்',
      tabVideos: '3D வீடியோ அழைப்பிதழ்கள் (WhatsApp MP4)',
      preview: 'முன்னோட்டம்',
      customize: 'திருத்து →',
      customizeFreeCta: 'இலவசமாக தனிப்பயனாக்கவும் →',
      customizeVideo: 'வீடியோவைத் தனிப்பயனாக்கு',
      backToCollection: 'தொகுப்புக்குத் திரும்பு',
      backShort: 'பின்',
      replay: 'மீண்டும் இயக்கு',
      payAtPublish: 'வெளியிடும்போது மட்டும் UPI மூலம் செலுத்தவும்',
      designFreeNote: 'இலவச வடிவமைப்பு, வெளியீட்டில் கட்டணம்',
      whatsappReadyTag: 'WhatsApp MP4 தயார் • என் அழைப்பிதழில் உடனடி பதிவிறக்கம்',
      videoSectionNote: 'WhatsApp பகிர்வுக்கான 9:16 முழு-HD 3D வீடியோ அழைப்பிதழ்',
      previewVideo: 'நேரடி முன்னோட்டம்',
      formatTabs: {
        express99: {
          title: 'Express Card',
          price: '₹99 முதல்',
          subtitle: '1-பக்க கார்டு',
          explainer: 'ஒரு பக்க அனிமேஷன் திருமண ஈ-கார்டு + பதிவிறக்க PNG படம்',
        },
        websites: {
          title: '3D Website',
          price: '₹499 முதல்',
          subtitle: '3D + RSVP',
          explainer: '3D கதவுகள், பல நிகழ்வு அட்டவணை, கூகுள் மேப்ஸ் & நேரடி RSVP',
        },
        videos: {
          title: '3D Video',
          price: '₹399',
          subtitle: 'WhatsApp MP4',
          explainer: '4 அனிமேஷன் காட்சிகள் & இசையுடன் 9:16 WhatsApp வீடியோ அழைப்பிதழ்',
        },
      },
    },
    filters: {
      'All Themes': 'அனைத்து வடிவமைப்புகள்',
      'Royal Palace': 'அரச அரண்மனை',
      'South Indian Temple': 'தென்னிந்திய கோயில்',
      'Sacred Lotus & Floral': 'புனித தாமரை & மலர்',
      'Botanical & Modern': 'தாவரவியல் & நவீன',
    },
    combo: {
      kicker: 'சிறந்த மதிப்பு காம்போ',
      title: 'முழு இந்து திருமண காம்போ — வெப்சைட் + WhatsApp வீடியோ',
      saveTag: '₹199 சேமிப்பு',
      instantUnlockTag: 'UPI சரிபார்ப்புக்குப் பிறகு உடனடி திறப்பு',
      includesWebsite:
        'பிளாட்டினம் 3D இணைய அழைப்பிதழ் (நேரடி கவுண்டவுன், கூகுள் மேப்ஸ் & RSVP)',
      includesVideo:
        '1 தனிப்பயன் 3D செங்குத்து WhatsApp வீடியோ அழைப்பிதழ் (என் அழைப்பிதழில் உடனடி பதிவிறக்கம்)',
      cta: 'காம்போ முன்பதிவு @ ₹1,199',
    },
    ceremonies: {
      haldi: 'மஞ்சள் நீராட்டு',
      mehendi: 'மெஹந்தி',
      sangeet: 'சங்கீத்',
      muhurat: 'முகூர்த்தம்',
      reception: 'வரவேற்பு',
      shubhVivah: 'சுப முகூர்த்தம்',
      engagement: 'நிச்சயதார்த்தம்',
      weddingFeast: 'திருமண விருந்து',
      grihaPravesh: 'கிரகப்பிரவேசம்',
      godhBharai: 'வளைகாப்பு',
    },
    inviteUi: {
      shubhInvocation: '॥ ஸ்ரீ கணேசாய நமஹ ॥ • சுப முகூர்த்தம்',
      saveTheDate: 'தேதியை நினைவில் கொள்ளுங்கள்',
      countingDown: 'முகூர்த்த நேர எண்ணிக்கை',
      celebrationIsHere: 'மங்கள விழா தொடங்கியது',
      days: 'நாட்கள்',
      hours: 'மணி',
      mins: 'நிமிடம்',
      secs: 'வினாடி',
      saveToCalendar: 'காலெண்டரில் சேர்',
      shareInvite: 'பகிர்ந்து கொள்ளுங்கள்',
      ourCelebrations: 'மங்கள நிகழ்வுகள்',
      weddingItinerary: 'திருமண நிகழ்ச்சிகள்',
      fourChapters: 'நான்கு மங்கள தருணங்கள்',
      attireLabel: 'ஆடை வடிவம்',
      rsvpKicker: 'வருகை பதிவு',
      kindlyReply: 'தயவுசெய்து தெரிவிக்கவும்',
      tapToOpen: 'திறக்கத் தட்டவும்',
      directions: 'கூகுள் மேப்ஸ்',
    },
  },
  te: {
    nav: {
      collection: 'సేకరణ',
      builder: 'డిజైనర్',
      myInvite: 'నా ఆహ్వానం',
      publish: 'ప్రచురించండి',
      shareQr: 'షేర్ & QR',
    },
    storefront: {
      heading: 'శుభ వివాహ సేకరణ',
      subtitle: 'డిజైన్‌ను ఎంచుకుని ఉచితంగా మార్చుకోండి • ప్రచురించేటప్పుడే చెల్లించండి',
      watchHowItWorks: '10 సెకన్ల గైడ్ చూడండి',
      tabExpressCards: '₹99 ఎక్స్‌ప్రెస్ కార్డులు',
      tabWebsites: '3D ఇంటరాక్టివ్ వెబ్‌సైట్లు',
      tabVideos: '3D వీడియో ఆహ్వానాలు (WhatsApp MP4)',
      preview: 'ప్రివ్యూ',
      customize: 'కస్టమైజ్ →',
      customizeFreeCta: 'ఈ డిజైన్‌ను ఉచితంగా కస్టమైజ్ చేయండి →',
      customizeVideo: 'వీడియో కస్టమైజ్ చేయండి',
      backToCollection: 'సేకరణకు తిరిగి వెళ్ళండి',
      backShort: 'వెనుకకు',
      replay: 'మళ్ళీ చూడండి',
      payAtPublish: 'ప్రచురించేటప్పుడు మాత్రమే UPI ద్వారా చెల్లించండి',
      designFreeNote: 'ఉచిత డిజైన్, ప్రచురణలో చెల్లింపు',
      whatsappReadyTag: 'WhatsApp రెడీ MP4 • నా ఆహ్వానంలో తక్షణ డౌన్‌లోడ్',
      videoSectionNote: 'WhatsApp షేరింగ్ కోసం 9:16 ఫుల్-HD 3D వీడియో ఆహ్వానం',
      previewVideo: 'లైవ్ ప్రివ్యూ',
      formatTabs: {
        express99: {
          title: 'Express Card',
          price: '₹99 నుండి',
          subtitle: '1-పేజీ కార్డ్',
          explainer: 'సింగిల్-పేజీ యానిమేటెడ్ వివాహ ఇ-కార్డ్ + డౌన్‌లోడ్ PNG చిత్రం',
        },
        websites: {
          title: '3D Website',
          price: '₹499 నుండి',
          subtitle: '3D + RSVP',
          explainer: 'ఇంటరాక్టివ్ 3D తలుపులు, వేడుకల షెడ్యూల్, గూగుల్ మ్యాప్స్ & లైవ్ RSVP',
        },
        videos: {
          title: '3D Video',
          price: '₹399',
          subtitle: 'WhatsApp MP4',
          explainer: '4 యానిమేటెడ్ దృశ్యాలు & సంగీతంతో 9:16 WhatsApp వీడియో ఆహ్వానం',
        },
      },
    },
    filters: {
      'All Themes': 'అన్ని థీమ్‌లు',
      'Royal Palace': 'రాజమహల్',
      'South Indian Temple': 'దక్షిణ భారత దేవాలయం',
      'Sacred Lotus & Floral': 'పవిత్ర తామర & పుష్ప',
      'Botanical & Modern': 'బొటానికల్ & మోడరన్',
    },
    combo: {
      kicker: 'బెస్ట్ వాల్యూ కాంబో',
      title: 'సంపూర్ణ హిందూ వివాహ కాంబో — వెబ్‌సైట్ + WhatsApp వీడియో',
      saveTag: '₹199 ఆదా',
      instantUnlockTag: 'UPI ధృవీకరణ తర్వాత తక్షణ అన్‌లాక్',
      includesWebsite:
        'ప్లాటినం 3D ఇంటరాక్టివ్ వెబ్‌సైట్ (లైవ్ కౌంట్‌డౌన్, గూగుల్ మ్యాప్స్ & RSVP)',
      includesVideo:
        '1 కస్టమ్ 3D వర్టికల్ WhatsApp వీడియో ఆహ్వానం (నా ఆహ్వానంలో తక్షణ డౌన్‌లోడ్)',
      cta: 'కాంబో బుక్ చేయండి @ ₹1,199',
    },
    ceremonies: {
      haldi: 'పసుపు వేడుక',
      mehendi: 'మెహందీ',
      sangeet: 'సంగీత్',
      muhurat: 'ముహూర్తం',
      reception: 'రిసెప్షన్',
      shubhVivah: 'శుభ వివాహం',
      engagement: 'నిశ్చితార్థం',
      weddingFeast: 'వివాహ విందు',
      grihaPravesh: 'గృహప్రవేశం',
      godhBharai: 'శ్రీమంతం',
    },
    inviteUi: {
      shubhInvocation: '॥ శ్రీ గణేశాయ నమః ॥ • శుభ వివాహం',
      saveTheDate: 'తేదీని గుర్తుంచుకోండి',
      countingDown: 'శుభ ముహూర్తానికి కౌంట్‌డౌన్',
      celebrationIsHere: 'శుభ వేడుక ప్రారంభమైంది',
      days: 'రోజులు',
      hours: 'గంటలు',
      mins: 'నిమిషాలు',
      secs: 'సెకన్లు',
      saveToCalendar: 'క్యాలెండర్‌లో చేర్చండి',
      shareInvite: 'ఆహ్వానం షేర్ చేయండి',
      ourCelebrations: 'శుభ వేడుకలు',
      weddingItinerary: 'వివాహ కార్యక్రమాలు',
      fourChapters: 'నాలుగు శుభ ఘట్టాలు',
      attireLabel: 'వస్త్రధారణ',
      rsvpKicker: 'RSVP',
      kindlyReply: 'దయచేసి తెలియజేయండి',
      tapToOpen: 'తెరవడానికి ట్యాప్ చేయండి',
      directions: 'గూగుల్ మ్యాప్స్',
    },
  },
  es: {
    nav: {
      collection: 'Colección',
      builder: 'Creador',
      myInvite: 'Mi Invitación',
      publish: 'Publicar',
      shareQr: 'Compartir y QR',
    },
    storefront: {
      heading: 'La Colección',
      subtitle: 'Elige un diseño de boda y personalízalo gratis • Paga solo al publicar',
      watchHowItWorks: 'Ver cómo funciona (10s)',
      tabExpressCards: 'Tarjeta Express ₹99',
      tabWebsites: 'Webs Interactivas 3D',
      tabVideos: 'Video Invitación 3D (MP4)',
      preview: 'Vista previa',
      customize: 'Personalizar →',
      customizeFreeCta: 'Personalizar este diseño gratis →',
      customizeVideo: 'Personalizar video',
      backToCollection: 'Volver a la Colección',
      backShort: 'Volver',
      replay: 'Repetir',
      payAtPublish: 'Paga por UPI solo al publicar',
      designFreeNote: 'Diseña gratis, paga al publicar',
      whatsappReadyTag: 'MP4 listo para WhatsApp • Descarga en Mi Invitación',
      videoSectionNote: 'Video vertical 9:16 Full-HD pensado para compartir en WhatsApp e Instagram',
      previewVideo: 'Vista en vivo',
      formatTabs: {
        express99: {
          title: 'Tarjeta Express',
          price: 'Desde ₹99',
          subtitle: 'Tarjeta 1 pág.',
          explainer: 'Tarjeta digital animada de 1 página + imagen PNG descargable',
        },
        websites: {
          title: 'Web 3D',
          price: 'Desde ₹499',
          subtitle: '3D + RSVP',
          explainer: 'Puertas 3D interactivas, itinerario, Google Maps y confirmación en vivo',
        },
        videos: {
          title: 'Video 3D',
          price: '₹399',
          subtitle: 'WhatsApp MP4',
          explainer: 'Video invitación vertical 9:16 con 4 escenas animadas y música',
        },
      },
    },
    filters: {
      'All Themes': 'Todos los temas',
      'Royal Palace': 'Palacio Real',
      'South Indian Temple': 'Templo del Sur',
      'Sacred Lotus & Floral': 'Loto y Floral',
      'Botanical & Modern': 'Botánico y Moderno',
    },
    combo: {
      kicker: 'Mejor Combo',
      title: 'Combo Completo de Boda — Web + Video WhatsApp',
      saveTag: 'Ahorra ₹199',
      instantUnlockTag: 'Activación tras verificación UPI',
      includesWebsite:
        'Web Interactiva 3D Platino (cuenta regresiva, Google Maps y confirmación en vivo)',
      includesVideo: '1 Video Invitación 3D vertical para WhatsApp (descarga en Mi Invitación)',
      cta: 'Reservar Combo @ ₹1,199',
    },
    ceremonies: {
      haldi: 'Haldi',
      mehendi: 'Mehendi',
      sangeet: 'Sangeet',
      muhurat: 'Ceremonia y Varmala',
      reception: 'Recepción',
      shubhVivah: 'Nuestra Boda',
      engagement: 'Compromiso',
      weddingFeast: 'Banquete',
      grihaPravesh: 'Bendición del Hogar',
      godhBharai: 'Baby Shower',
    },
    inviteUi: {
      shubhInvocation: 'Con la bendición de Dios y nuestras familias',
      saveTheDate: 'Reserva la Fecha',
      countingDown: 'Faltan',
      celebrationIsHere: '¡Llegó el Gran Día!',
      days: 'Días',
      hours: 'Horas',
      mins: 'Min',
      secs: 'Seg',
      saveToCalendar: 'Guardar en calendario',
      shareInvite: 'Compartir invitación',
      ourCelebrations: 'Nuestras Celebraciones',
      weddingItinerary: 'Itinerario de Boda',
      fourChapters: 'Cuatro Momentos Especiales',
      attireLabel: 'Código de Vestimenta',
      rsvpKicker: 'CONFIRMAR ASISTENCIA',
      kindlyReply: 'Por favor confirma',
      tapToOpen: 'TOCA PARA ABRIR',
      directions: 'Ver ubicación',
    },
  },
};

const STORAGE_LANG_KEY = 'invitecraft_language_v1';
const STORAGE_SEEN_MODAL_KEY = 'invitecraft_language_modal_seen_v1';

function isValidLang(value: string | null): value is LanguageCode {
  return (
    value === 'en' ||
    value === 'kn' ||
    value === 'hi' ||
    value === 'ml' ||
    value === 'ta' ||
    value === 'te' ||
    value === 'es'
  );
}

/**
 * Translates Hindu ceremony titles cleanly when switching languages while
 * keeping English intact or falling back gracefully for custom titles.
 */
export function translateCeremonyLabel(rawTitle: string, lang: LanguageCode): string {
  if (lang === 'en' || !rawTitle) return rawTitle;
  const c = TRANSLATIONS[lang].ceremonies;
  const lower = rawTitle.toLowerCase();

  if (lower.includes('haldi') && lower.includes('mehendi')) {
    return `${c.haldi} & ${c.mehendi}`;
  }
  if (lower.includes('haldi') || lower.includes('pelli')) {
    return c.haldi;
  }
  if (lower.includes('mehendi') || lower.includes('mehndi')) {
    return c.mehendi;
  }
  if (lower.includes('sangeet') || lower.includes('cocktail')) {
    return c.sangeet;
  }
  if (lower.includes('muhurth') || lower.includes('muhurat') || lower.includes('phera') || lower.includes('vivah')) {
    return c.muhurat;
  }
  if (lower.includes('reception') || lower.includes('dinner')) {
    return c.reception;
  }
  if (lower.includes('nischay') || lower.includes('engagement') || lower.includes('ring')) {
    return c.engagement;
  }
  if (lower.includes('feast') || lower.includes('bhoj') || lower.includes('lunch') || lower.includes('sadhya')) {
    return c.weddingFeast;
  }
  if (lower.includes('griha') || lower.includes('puja') || lower.includes('vastu')) {
    return c.grihaPravesh;
  }
  if (lower.includes('godh') || lower.includes('seemant')) {
    return c.godhBharai;
  }
  return rawTitle;
}

export function translateEventLabel(rawLabel: string, lang: LanguageCode): string {
  if (lang === 'en' || !rawLabel) return rawLabel;
  const t = TRANSLATIONS[lang];
  const lower = rawLabel.toLowerCase();
  if (lower.includes('muhurtham') && lower.includes('reception')) {
    return `${t.ceremonies.muhurat} & ${t.ceremonies.reception}`;
  }
  if (lower.includes('haldi') && lower.includes('mehendi')) {
    return `${t.ceremonies.haldi} & ${t.ceremonies.mehendi}`;
  }
  if (lower.includes('sangeet')) {
    return t.ceremonies.sangeet;
  }
  if (lower.includes('reception')) {
    return t.ceremonies.reception;
  }
  if (lower.includes('engagement') || lower.includes('nischay')) {
    return t.ceremonies.engagement;
  }
  if (lower.includes('griha')) {
    return t.ceremonies.grihaPravesh;
  }
  if (lower.includes('godh')) {
    return t.ceremonies.godhBharai;
  }
  return t.ceremonies.shubhVivah;
}

interface LanguageContextValue {
  language: LanguageCode;
  languageOption: LanguageOption;
  t: TranslationDictionary;
  setLanguage: (lang: LanguageCode) => void;
  showWelcomeModal: boolean;
  dismissWelcomeModal: (chosenLang?: LanguageCode) => void;
  openWelcomeModal: () => void;
  translateCeremony: (title: string) => string;
  translatePreviewLabel: (label: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const stored = window.localStorage.getItem(STORAGE_LANG_KEY);
      if (isValidLang(stored)) return stored;
    } catch {
      // Ignore storage access failures
    }
    return 'en';
  });

  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      // Do not show the welcome language modal on direct guest invite links (?invite=...) or /admin
      const params = new URLSearchParams(window.location.search);
      if (params.get('invite') || window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/admin') {
        return false;
      }
      const seen = window.localStorage.getItem(STORAGE_SEEN_MODAL_KEY);
      return seen !== '1';
    } catch {
      return false;
    }
  });

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      window.localStorage.setItem(STORAGE_LANG_KEY, lang);
      window.localStorage.setItem(STORAGE_SEEN_MODAL_KEY, '1');
    } catch {
      // Ignore storage failures
    }
  }, []);

  const dismissWelcomeModal = useCallback(
    (chosenLang?: LanguageCode) => {
      if (chosenLang) {
        setLanguage(chosenLang);
      } else {
        try {
          window.localStorage.setItem(STORAGE_SEEN_MODAL_KEY, '1');
        } catch {
          // Ignore storage failures
        }
      }
      setShowWelcomeModal(false);
    },
    [setLanguage]
  );

  const openWelcomeModal = useCallback(() => {
    setShowWelcomeModal(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    const languageOption =
      LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];
    return {
      language,
      languageOption,
      t: TRANSLATIONS[language],
      setLanguage,
      showWelcomeModal,
      dismissWelcomeModal,
      openWelcomeModal,
      translateCeremony: (title: string) => translateCeremonyLabel(title, language),
      translatePreviewLabel: (label: string) => translateEventLabel(label, language),
    };
  }, [language, setLanguage, showWelcomeModal, dismissWelcomeModal, openWelcomeModal]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
