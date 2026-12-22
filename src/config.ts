/**
 * InviteCraft Pro — Central Studio & Firebase Configuration
 * Replace the Firebase placeholders below with your Firebase Realtime Database
 * project credentials from Firebase Console -> Project Settings -> Web App.
 *
 * Until real Firebase keys are pasted, the app automatically runs in
 * Live Local Sync Mode (synced across tabs via localStorage + BroadcastChannel)
 * so you can preview, customize, submit UTRs, and test the /admin portal immediately.
 */

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const APP_CONFIG = {
  brandName: 'InviteCraft Pro',
  studioName: 'NovaForge Studios',

  // Live Firebase Web App & Realtime Database credentials
  firebaseConfig: {
    apiKey: 'AIzaSyAxJLJ7cXlltIqsgih51nG60NLMUwM_u4Q',
    authDomain: 'invitecraft-pro.firebaseapp.com',
    databaseURL: 'https://invitecraft-pro-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'invitecraft-pro',
    storageBucket: 'invitecraft-pro.firebasestorage.app',
    messagingSenderId: '879308228566',
    appId: '1:879308228566:web:59b051163461a3aa7b0677',
  } as FirebaseWebConfig,

  // Business UPI ID for zero-fee direct payments
  upiId: 'kaushalkotian19@okicici',
  upiPayeeName: 'NovaForge',

  // Admin Portal PIN (accessible via footer lock icon, /admin, or 5 taps on the header logo)
  adminPin: '002100',

  // Public deployment base URL (leave empty to automatically use window.location.origin)
  siteUrl: '',
};

export function isFirebaseConfigured(): boolean {
  // Promo-only standalone clone: Firebase reads/writes are intentionally disabled.
  return false;
}

export function getPublicBaseUrl(): string {
  if (APP_CONFIG.siteUrl && APP_CONFIG.siteUrl.trim().length > 0) {
    return APP_CONFIG.siteUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'https://invitecraft.pro';
}

export function buildInviteShareUrl(slug: string): string {
  const cleanSlug = encodeURIComponent(slug.trim().toLowerCase());
  return `${getPublicBaseUrl()}/?invite=${cleanSlug}`;
}

export function buildOrderInviteShareUrl(orderId: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : getPublicBaseUrl();
  return `${origin}/?invite=${encodeURIComponent(orderId.trim())}`;
}

