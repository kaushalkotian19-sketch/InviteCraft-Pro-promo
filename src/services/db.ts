import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getDatabase,
  Database,
  ref,
  set,
  get,
  update,
  push,
  onValue,
  remove,
} from 'firebase/database';
import { APP_CONFIG, isFirebaseConfigured } from '../config';
import {
  BlessingDiya,
  ComboParentsDetails,
  ComboWeddingEvent,
  CustomerOrder,
  ExpressCardData,
  GuestRsvp,
  InvitationData,
  PaymentRequest,
  PricingTierId,
  SupportChatMessage,
  SupportTicket,
  SupportTicketStatus,
  WeddingTradition,
} from '../types';
import {
  STOREFRONT_TEMPLATES,
  createInviteFromPreset,
  createInviteFromTemplate,
} from '../data/presets';
import {
  buildExpressCardInviteData,
  getExpressCardTemplate,
} from '../data/expressCards';
import {
  buildComboWebsiteInviteData,
  formatComboParentsNames,
  mapComboEventsToCeremonies,
  resolvePlatinumThemeId,
} from '../utils/comboInviteMapper';

const LOCAL_STORAGE_KEY = 'invitecraft_pro_rtdb_v1';
const BROADCAST_CHANNEL_NAME = 'invitecraft_pro_sync';

interface LocalDatabaseState {
  invites: Record<string, InvitationData>;
  invite_requests: Record<string, PaymentRequest>;
  orders: Record<string, CustomerOrder>;
  supportMessages: Record<string, SupportTicket>;
}

let firebaseApp: FirebaseApp | null = null;
let firebaseDb: Database | null = null;
let broadcastChannel: BroadcastChannel | null = null;

function getRtdb(): Database | null {
  if (!isFirebaseConfigured()) return null;
  if (!firebaseDb) {
    try {
      const existing = getApps();
      firebaseApp =
        existing.length > 0 ? existing[0] : initializeApp(APP_CONFIG.firebaseConfig);
      firebaseDb = getDatabase(firebaseApp);
    } catch (err) {
      console.error('Firebase RTDB initialization failed, falling back to local sync:', err);
      return null;
    }
  }
  return firebaseDb;
}

function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return null;
  if (!broadcastChannel) {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
  }
  return broadcastChannel;
}

function seedDefaultLocalState(): LocalDatabaseState {
  const sampleInvite = createInviteFromPreset('wedding-vivah');
  sampleInvite.rsvps = {
    'rsvp-seed-1': {
      id: 'rsvp-seed-1',
      guestName: 'Meera & Vikram Deshmukh',
      status: 'attending',
      guestCount: 2,
      message: 'Wishing Rahul and Ananya a lifetime filled with laughter, grace, and endless warmth.',
      createdAt: Date.now() - 86400000 * 2,
    },
    'rsvp-seed-2': {
      id: 'rsvp-seed-2',
      guestName: 'Dr. Anand Kulkarni',
      status: 'attending',
      guestCount: 3,
      message: 'Delighted to join for the Muhurtham and Reception. Blessings to both families!',
      createdAt: Date.now() - 86400000,
    },
    'rsvp-seed-3': {
      id: 'rsvp-seed-3',
      guestName: 'Nisha & Rohan Kapoor',
      status: 'unable',
      guestCount: 1,
      message: 'Sending our heartfelt blessings from London. May your journey together be magical.',
      createdAt: Date.now() - 3600000 * 6,
    },
  };

  return {
    invites: {
      [sampleInvite.slug]: sampleInvite,
    },
    invite_requests: {},
    orders: {},
    supportMessages: {},
  };
}

function readLocalState(): LocalDatabaseState {
  if (typeof window === 'undefined') {
    return seedDefaultLocalState();
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      const seeded = seedDefaultLocalState();
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Partial<LocalDatabaseState>;
    return {
      invites: parsed.invites ?? {},
      invite_requests: parsed.invite_requests ?? {},
      orders: parsed.orders ?? {},
      supportMessages: parsed.supportMessages ?? {},
    };
  } catch {
    return seedDefaultLocalState();
  }
}

function writeLocalState(next: LocalDatabaseState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('invitecraft:db-change'));
    getChannel()?.postMessage({ type: 'db-change', ts: Date.now() });
  } catch (err) {
    console.error('Local storage write failed (likely quota exceeded by large images):', err);
  }
}

function subscribeLocalState(callback: (state: LocalDatabaseState) => void): () => void {
  callback(readLocalState());

  const handleUpdate = () => callback(readLocalState());

  window.addEventListener('invitecraft:db-change', handleUpdate);
  window.addEventListener('storage', handleUpdate);

  const channel = getChannel();
  const onMsg = () => handleUpdate();
  channel?.addEventListener('message', onMsg);

  return () => {
    window.removeEventListener('invitecraft:db-change', handleUpdate);
    window.removeEventListener('storage', handleUpdate);
    channel?.removeEventListener('message', onMsg);
  };
}

// ---------------------------------------------------------------------------
// Public Real-Time Data Operations (Firebase RTDB + Live Local Fallback)
// ---------------------------------------------------------------------------

export async function saveInvitation(invite: InvitationData): Promise<void> {
  const cleanSlug = invite.slug.trim().toLowerCase();
  const db = getRtdb();
  const now = Date.now();

  const state = readLocalState();
  const localExisting = state.invites[cleanSlug];
  const localPayload: InvitationData = {
    ...invite,
    slug: cleanSlug,
    isUnlocked: localExisting?.isUnlocked ?? invite.isUnlocked ?? false,
    tier: localExisting?.tier ?? invite.tier,
    rsvps: localExisting?.rsvps ?? invite.rsvps,
    blessings: localExisting?.blessings ?? invite.blessings,
    createdAt: localExisting?.createdAt ?? invite.createdAt ?? now,
    updatedAt: now,
  };
  state.invites[cleanSlug] = localPayload;
  writeLocalState(state);

  if (db) {
    try {
      const inviteRef = ref(db, `invites/${cleanSlug}`);
      const existingSnap = await get(inviteRef);
      const existing = existingSnap.exists() ? (existingSnap.val() as Partial<InvitationData>) : {};

      const payload: InvitationData = {
        ...invite,
        slug: cleanSlug,
        isUnlocked: existing.isUnlocked ?? invite.isUnlocked ?? false,
        tier: existing.tier ?? invite.tier,
        rsvps: existing.rsvps ?? invite.rsvps,
        blessings: existing.blessings ?? invite.blessings,
        createdAt: existing.createdAt ?? invite.createdAt ?? now,
        updatedAt: now,
      };

      // Strip undefined fields for Firebase RTDB compatibility
      const cleanPayload = JSON.parse(JSON.stringify(payload));
      await set(inviteRef, cleanPayload);
    } catch (err) {
      console.error('Firebase /invites write failed, kept in localStorage fallback:', err);
    }
  }
}

export function subscribeInvitation(
  slug: string,
  onData: (invite: InvitationData | null) => void,
  onError?: (err: Error) => void
): () => void {
  const cleanSlug = slug.trim().toLowerCase();
  const db = getRtdb();

  if (db) {
    const inviteRef = ref(db, `invites/${cleanSlug}`);
    return onValue(
      inviteRef,
      (snapshot) => {
        onData(snapshot.exists() ? (snapshot.val() as InvitationData) : null);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  }

  return subscribeLocalState((state) => {
    onData(state.invites[cleanSlug] ?? null);
  });
}

export function subscribeAllInvitations(
  onData: (invites: InvitationData[]) => void
): () => void {
  const db = getRtdb();

  if (db) {
    const invitesRef = ref(db, 'invites');
    return onValue(invitesRef, (snapshot) => {
      if (!snapshot.exists()) {
        onData([]);
        return;
      }
      const val = snapshot.val() as Record<string, InvitationData>;
      const list = Object.values(val).sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
      onData(list);
    });
  }

  return subscribeLocalState((state) => {
    const list = Object.values(state.invites).sort(
      (a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0)
    );
    onData(list);
  });
}

export async function submitGuestRsvp(
  slug: string,
  rsvp: Omit<GuestRsvp, 'id' | 'createdAt'>
): Promise<GuestRsvp> {
  const cleanSlug = slug.trim().toLowerCase();
  const db = getRtdb();
  const createdAt = Date.now();

  if (db) {
    const rsvpsRef = ref(db, `invites/${cleanSlug}/rsvps`);
    const newRef = push(rsvpsRef);
    const entry: GuestRsvp = {
      ...rsvp,
      id: newRef.key ?? `rsvp-${createdAt}`,
      createdAt,
    };
    await set(newRef, entry);
    return entry;
  }

  const state = readLocalState();
  const invite = state.invites[cleanSlug];
  if (!invite) {
    throw new Error('Invitation not found.');
  }
  const id = `rsvp-${createdAt}-${Math.random().toString(36).slice(2, 6)}`;
  const entry: GuestRsvp = { ...rsvp, id, createdAt };
  invite.rsvps = { ...(invite.rsvps ?? {}), [id]: entry };
  writeLocalState(state);
  return entry;
}

export async function submitBlessingDiya(
  slug: string,
  blessing: Omit<BlessingDiya, 'id' | 'createdAt'>
): Promise<BlessingDiya> {
  const cleanSlug = slug.trim().toLowerCase();
  const db = getRtdb();
  const createdAt = Date.now();

  if (db) {
    const blessingsRef = ref(db, `invites/${cleanSlug}/blessings`);
    const newRef = push(blessingsRef);
    const entry: BlessingDiya = {
      ...blessing,
      id: newRef.key ?? `diya-${createdAt}`,
      createdAt,
    };
    await set(newRef, entry);
    return entry;
  }

  const state = readLocalState();
  const invite = state.invites[cleanSlug];
  if (!invite) {
    throw new Error('Invitation not found.');
  }
  const id = `diya-${createdAt}-${Math.random().toString(36).slice(2, 6)}`;
  const entry: BlessingDiya = { ...blessing, id, createdAt };
  invite.blessings = { ...(invite.blessings ?? {}), [id]: entry };
  writeLocalState(state);
  return entry;
}

export async function submitUtrPaymentRequest(
  request: Omit<PaymentRequest, 'status' | 'createdAt'>
): Promise<PaymentRequest> {
  const cleanUtr = request.utr.trim();
  const payload: PaymentRequest = {
    ...request,
    utr: cleanUtr,
    slug: request.slug.trim().toLowerCase(),
    status: 'pending',
    createdAt: Date.now(),
  };

  const db = getRtdb();
  if (db) {
    await set(ref(db, `invite_requests/${cleanUtr}`), payload);
    return payload;
  }

  const state = readLocalState();
  state.invite_requests[cleanUtr] = payload;
  writeLocalState(state);
  return payload;
}

export function subscribePaymentRequest(
  utr: string,
  onData: (req: PaymentRequest | null) => void
): () => void {
  const cleanUtr = utr.trim();
  const db = getRtdb();

  if (db) {
    return onValue(ref(db, `invite_requests/${cleanUtr}`), (snapshot) => {
      onData(snapshot.exists() ? (snapshot.val() as PaymentRequest) : null);
    });
  }

  return subscribeLocalState((state) => {
    onData(state.invite_requests[cleanUtr] ?? null);
  });
}

export function subscribeAllPaymentRequests(
  onData: (requests: PaymentRequest[]) => void
): () => void {
  const db = getRtdb();

  if (db) {
    return onValue(ref(db, 'invite_requests'), (snapshot) => {
      if (!snapshot.exists()) {
        onData([]);
        return;
      }
      const val = snapshot.val() as Record<string, PaymentRequest>;
      const list = Object.values(val).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
      onData(list);
    });
  }

  return subscribeLocalState((state) => {
    const list = Object.values(state.invite_requests).sort(
      (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)
    );
    onData(list);
  });
}

export async function approvePaymentRequest(request: PaymentRequest): Promise<void> {
  const db = getRtdb();
  const reviewedAt = Date.now();
  const cleanSlug = request.slug.trim().toLowerCase();

  if (db) {
    await update(ref(db, `invite_requests/${request.utr}`), {
      status: 'approved',
      reviewedAt,
    });
    await update(ref(db, `invites/${cleanSlug}`), {
      isUnlocked: true,
      tier: request.tier,
      updatedAt: reviewedAt,
    });
    return;
  }

  const state = readLocalState();
  if (state.invite_requests[request.utr]) {
    state.invite_requests[request.utr] = {
      ...state.invite_requests[request.utr],
      status: 'approved',
      reviewedAt,
    };
  }
  if (state.invites[cleanSlug]) {
    state.invites[cleanSlug] = {
      ...state.invites[cleanSlug],
      isUnlocked: true,
      tier: request.tier,
      updatedAt: reviewedAt,
    };
  }
  writeLocalState(state);
}

export async function rejectPaymentRequest(utr: string): Promise<void> {
  const db = getRtdb();
  const reviewedAt = Date.now();

  if (db) {
    await update(ref(db, `invite_requests/${utr}`), {
      status: 'rejected',
      reviewedAt,
    });
    return;
  }

  const state = readLocalState();
  if (state.invite_requests[utr]) {
    state.invite_requests[utr] = {
      ...state.invite_requests[utr],
      status: 'rejected',
      reviewedAt,
    };
  }
  writeLocalState(state);
}

export async function setInviteUnlockStatus(
  slug: string,
  isUnlocked: boolean,
  tier?: PricingTierId
): Promise<void> {
  const cleanSlug = slug.trim().toLowerCase();
  const db = getRtdb();
  const now = Date.now();

  if (db) {
    const patch: Record<string, unknown> = { isUnlocked, updatedAt: now };
    if (tier) patch.tier = tier;
    await update(ref(db, `invites/${cleanSlug}`), patch);
    return;
  }

  const state = readLocalState();
  if (state.invites[cleanSlug]) {
    state.invites[cleanSlug] = {
      ...state.invites[cleanSlug],
      isUnlocked,
      tier: tier ?? state.invites[cleanSlug].tier,
      updatedAt: now,
    };
    writeLocalState(state);
  }
}

export async function deleteInvitation(slug: string): Promise<void> {
  const cleanSlug = slug.trim().toLowerCase();
  const db = getRtdb();
  if (db) {
    await remove(ref(db, `invites/${cleanSlug}`));
    return;
  }
  const state = readLocalState();
  delete state.invites[cleanSlug];
  writeLocalState(state);
}

export async function deletePaymentRequest(utr: string): Promise<void> {
  const cleanUtr = utr.trim();
  if (!cleanUtr) return;
  const db = getRtdb();
  if (db) {
    await remove(ref(db, `invite_requests/${cleanUtr}`));
    return;
  }
  const state = readLocalState();
  delete state.invite_requests[cleanUtr];
  writeLocalState(state);
}

export async function fetchInvitationBySlug(slug: string): Promise<InvitationData | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;
  const db = getRtdb();
  if (db) {
    const snap = await get(ref(db, `invites/${cleanSlug}`));
    return snap.exists() ? (snap.val() as InvitationData) : null;
  }
  const state = readLocalState();
  return state.invites[cleanSlug] ?? null;
}

export async function fetchPaymentRequestByUtr(utr: string): Promise<PaymentRequest | null> {
  const cleanUtr = utr.trim();
  if (!cleanUtr) return null;
  const db = getRtdb();
  if (db) {
    const snap = await get(ref(db, `invite_requests/${cleanUtr}`));
    return snap.exists() ? (snap.val() as PaymentRequest) : null;
  }
  const state = readLocalState();
  return state.invite_requests[cleanUtr] ?? null;
}

export async function findLatestPaymentRequestBySlug(
  slug: string
): Promise<PaymentRequest | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;
  const db = getRtdb();
  if (db) {
    const snap = await get(ref(db, 'invite_requests'));
    if (!snap.exists()) return null;
    const all = Object.values(snap.val() as Record<string, PaymentRequest>);
    const matches = all
      .filter((r) => r.slug?.toLowerCase() === cleanSlug)
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    return matches[0] ?? null;
  }
  const state = readLocalState();
  const matches = Object.values(state.invite_requests)
    .filter((r) => r.slug?.toLowerCase() === cleanSlug)
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  return matches[0] ?? null;
}

// ---------------------------------------------------------------------------
// Unified Customer Orders (/orders/{orderId}) — Video, Website & Combo
// ---------------------------------------------------------------------------

export async function createCustomerOrder(order: CustomerOrder): Promise<CustomerOrder> {
  const cleanId = order.orderId.trim().toUpperCase();
  const payload: CustomerOrder = JSON.parse(
    JSON.stringify({
      ...order,
      orderId: cleanId,
      status: 'pending',
      createdAt: order.createdAt || Date.now(),
    })
  );

  // Always mirror in local storage so offline / instant browser lookup works reliably
  const localState = readLocalState();
  localState.orders[cleanId] = payload;
  writeLocalState(localState);

  const db = getRtdb();
  if (db) {
    try {
      await set(ref(db, `orders/${cleanId}`), payload);
    } catch (err) {
      console.error('Firebase /orders write failed, kept in localStorage fallback:', err);
    }
  }

  return payload;
}

function normalizeCustomerOrder(
  raw: unknown,
  fallbackId?: string
): CustomerOrder | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CustomerOrder>;
  const resolvedId =
    typeof obj.orderId === 'string' && obj.orderId.trim().length > 0
      ? obj.orderId.trim().toUpperCase()
      : fallbackId && fallbackId.trim().length > 0
        ? fallbackId.trim().toUpperCase()
        : '';

  if (!resolvedId) return null;

  const orderType =
    obj.orderType === 'video' ||
    obj.orderType === 'website' ||
    obj.orderType === 'combo' ||
    obj.orderType === 'express99'
      ? obj.orderType
      : obj.tier === 'express99'
        ? 'express99'
        : 'video';
  const status =
    obj.status === 'approved' || obj.status === 'rejected' || obj.status === 'pending'
      ? obj.status
      : 'pending';

  const normalizedEvents: ComboWeddingEvent[] | undefined = Array.isArray(obj.events)
    ? (obj.events as unknown[])
        .filter((ev): ev is Partial<ComboWeddingEvent> => Boolean(ev && typeof ev === 'object'))
        .map((ev, idx) => ({
          id: typeof ev.id === 'string' && ev.id.trim() ? ev.id : `combo-ev-${idx + 1}`,
          title: typeof ev.title === 'string' ? ev.title : `Event ${idx + 1}`,
          dateTime: typeof ev.dateTime === 'string' ? ev.dateTime : '',
          venue: typeof ev.venue === 'string' ? ev.venue : '',
          googleMapsUrl: typeof ev.googleMapsUrl === 'string' ? ev.googleMapsUrl : '',
          ...(ev.isMainWedding ? { isMainWedding: true } : {}),
        }))
    : undefined;

  const normalizedParents: ComboParentsDetails | undefined =
    obj.parents && typeof obj.parents === 'object'
      ? {
          ...(typeof obj.parents.brideParents === 'string' && obj.parents.brideParents.trim()
            ? { brideParents: obj.parents.brideParents.trim() }
            : {}),
          ...(typeof obj.parents.groomParents === 'string' && obj.parents.groomParents.trim()
            ? { groomParents: obj.parents.groomParents.trim() }
            : {}),
        }
      : undefined;

  const normalizedExpressCard: ExpressCardData | undefined =
    obj.expressCard && typeof obj.expressCard === 'object'
      ? {
          templateId: getExpressCardTemplate(obj.expressCard.templateId).id,
          brideName: typeof obj.expressCard.brideName === 'string' ? obj.expressCard.brideName : '',
          groomName: typeof obj.expressCard.groomName === 'string' ? obj.expressCard.groomName : '',
          parentsBlessing:
            typeof obj.expressCard.parentsBlessing === 'string'
              ? obj.expressCard.parentsBlessing
              : '',
          weddingDate:
            typeof obj.expressCard.weddingDate === 'string' ? obj.expressCard.weddingDate : '',
          weddingTime:
            typeof obj.expressCard.weddingTime === 'string' ? obj.expressCard.weddingTime : '',
          venueAddress:
            typeof obj.expressCard.venueAddress === 'string' ? obj.expressCard.venueAddress : '',
          languageCode:
            obj.expressCard.languageCode === 'kn' ||
            obj.expressCard.languageCode === 'hi' ||
            obj.expressCard.languageCode === 'ml' ||
            obj.expressCard.languageCode === 'ta' ||
            obj.expressCard.languageCode === 'te'
              ? obj.expressCard.languageCode
              : 'en',
        }
      : undefined;

  return {
    orderId: resolvedId,
    orderType,
    ...(obj.tier ? { tier: obj.tier } : orderType === 'express99' ? { tier: 'express99' } : {}),
    status,
    templateId: typeof obj.templateId === 'string' ? obj.templateId : 'video-temple-muhurat-ganesha',
    templateTitle: typeof obj.templateTitle === 'string' ? obj.templateTitle : 'InviteCraft Pro Order',
    tierLabel: typeof obj.tierLabel === 'string' ? obj.tierLabel : 'Hindu Wedding Invitation',
    amount: typeof obj.amount === 'number' && Number.isFinite(obj.amount) ? obj.amount : Number(obj.amount) || 0,
    customerMobile: typeof obj.customerMobile === 'string' ? obj.customerMobile : '',
    utr: typeof obj.utr === 'string' ? obj.utr : '',
    coupleNames: typeof obj.coupleNames === 'string' ? obj.coupleNames : 'Wedding Invitation',
    brideName: typeof obj.brideName === 'string' ? obj.brideName : '',
    groomName: typeof obj.groomName === 'string' ? obj.groomName : '',
    ceremonyType: typeof obj.ceremonyType === 'string' ? obj.ceremonyType : 'Wedding Invitation',
    weddingDate: typeof obj.weddingDate === 'string' ? obj.weddingDate : '',
    weddingTime: typeof obj.weddingTime === 'string' ? obj.weddingTime : '',
    venue: typeof obj.venue === 'string' ? obj.venue : '',
    city: typeof obj.city === 'string' ? obj.city : '',
    familyBlessing: typeof obj.familyBlessing === 'string' ? obj.familyBlessing : '',
    musicTrackId: obj.musicTrackId || 'track-2',
    musicTrackName: typeof obj.musicTrackName === 'string' ? obj.musicTrackName : 'Temple Nadaswaram & Bells',
    customSongRequest: typeof obj.customSongRequest === 'string' ? obj.customSongRequest : undefined,
    languageLabel: typeof obj.languageLabel === 'string' ? obj.languageLabel : 'English',
    websiteSlug: typeof obj.websiteSlug === 'string' ? obj.websiteSlug : undefined,
    websiteThemeId: typeof obj.websiteThemeId === 'string' ? obj.websiteThemeId : undefined,
    websiteThemeName: typeof obj.websiteThemeName === 'string' ? obj.websiteThemeName : undefined,
    ...(normalizedEvents && normalizedEvents.length > 0 ? { events: normalizedEvents } : {}),
    ...(normalizedParents && (normalizedParents.brideParents || normalizedParents.groomParents)
      ? { parents: normalizedParents }
      : {}),
    ...(normalizedExpressCard ? { expressCard: normalizedExpressCard } : {}),
    ...(typeof obj.bonusExpressCardId === 'string' && obj.bonusExpressCardId.trim()
      ? { bonusExpressCardId: getExpressCardTemplate(obj.bonusExpressCardId).id }
      : {}),
    ...(typeof obj.bonusExpressCardTitle === 'string' && obj.bonusExpressCardTitle.trim()
      ? { bonusExpressCardTitle: obj.bonusExpressCardTitle.trim() }
      : {}),
    downloadUrl: typeof obj.downloadUrl === 'string' ? obj.downloadUrl : undefined,
    createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : Date.now(),
    approvedAt: typeof obj.approvedAt === 'number' ? obj.approvedAt : undefined,
  };
}

export async function fetchOrderById(orderId: string): Promise<CustomerOrder | null> {
  const cleanId = (orderId || '').trim().toUpperCase();
  if (!cleanId) return null;

  const db = getRtdb();
  if (db) {
    try {
      const snap = await get(ref(db, `orders/${cleanId}`));
      if (snap.exists()) {
        const normalized = normalizeCustomerOrder(snap.val(), cleanId);
        if (normalized) return normalized;
      }
    } catch {
      // Fall through to localStorage
    }
  }

  const localState = readLocalState();
  return normalizeCustomerOrder(localState.orders[cleanId], cleanId);
}

export async function findOrdersByQuery(rawQuery: string): Promise<CustomerOrder[]> {
  const q = (rawQuery || '').trim();
  if (!q) return [];

  const qUpper = q.toUpperCase();
  const digits = q.replace(/\D/g, '');
  const mergedMap = new Map<string, CustomerOrder>();

  // Load local-only fallback orders first
  const localOrdersMap = readLocalState().orders || {};
  for (const [key, lo] of Object.entries(localOrdersMap)) {
    const norm = normalizeCustomerOrder(lo, key);
    if (norm) mergedMap.set(norm.orderId, norm);
  }

  const db = getRtdb();
  if (db) {
    try {
      const snap = await get(ref(db, 'orders'));
      if (snap.exists()) {
        const val = snap.val() as Record<string, unknown>;
        for (const [key, ro] of Object.entries(val)) {
          const norm = normalizeCustomerOrder(ro, key);
          if (norm) mergedMap.set(norm.orderId, norm);
        }
      }
    } catch {
      // Fall through to local cache
    }
  }

  const merged = Array.from(mergedMap.values());
  return merged
    .filter((o) => {
      if (o.orderId.toUpperCase() === qUpper) return true;
      if (digits.length === 10 && o.customerMobile.replace(/\D/g, '') === digits) return true;
      if (digits.length === 12 && o.utr.replace(/\D/g, '') === digits) return true;
      if (o.websiteSlug && o.websiteSlug.toLowerCase() === q.toLowerCase()) return true;
      return false;
    })
    .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
}

export function subscribeOrderById(
  orderId: string,
  onData: (order: CustomerOrder | null) => void
): () => void {
  const cleanId = (orderId || '').trim().toUpperCase();
  if (!cleanId) {
    onData(null);
    return () => {};
  }
  const db = getRtdb();

  if (db) {
    return onValue(
      ref(db, `orders/${cleanId}`),
      (snapshot) => {
        if (snapshot.exists()) {
          onData(normalizeCustomerOrder(snapshot.val(), cleanId));
        } else {
          onData(normalizeCustomerOrder(readLocalState().orders[cleanId], cleanId));
        }
      },
      () => {
        onData(normalizeCustomerOrder(readLocalState().orders[cleanId], cleanId));
      }
    );
  }

  return subscribeLocalState((state) => {
    onData(normalizeCustomerOrder(state.orders[cleanId], cleanId));
  });
}

export function subscribeAllOrders(onData: (orders: CustomerOrder[]) => void): () => void {
  const db = getRtdb();

  if (db) {
    return onValue(
      ref(db, 'orders'),
      (snapshot) => {
        const merged = new Map<string, CustomerOrder>();
        for (const [key, lo] of Object.entries(readLocalState().orders || {})) {
          const norm = normalizeCustomerOrder(lo, key);
          if (norm) merged.set(norm.orderId, norm);
        }
        if (snapshot.exists()) {
          const val = snapshot.val() as Record<string, unknown>;
          for (const [key, ro] of Object.entries(val)) {
            const norm = normalizeCustomerOrder(ro, key);
            if (norm) merged.set(norm.orderId, norm);
          }
        }
        const list = Array.from(merged.values()).sort(
          (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)
        );
        onData(list);
      },
      () => {
        const list = Object.entries(readLocalState().orders || {})
          .map(([key, lo]) => normalizeCustomerOrder(lo, key))
          .filter((o): o is CustomerOrder => Boolean(o))
          .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        onData(list);
      }
    );
  }

  return subscribeLocalState((state) => {
    const list = Object.entries(state.orders || {})
      .map(([key, lo]) => normalizeCustomerOrder(lo, key))
      .filter((o): o is CustomerOrder => Boolean(o))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    onData(list);
  });
}

function buildUnlockedInviteForOrder(
  order: CustomerOrder,
  existingInvite: InvitationData | null,
  approvedAt: number
): InvitationData {
  const orderSlug = order.orderId.trim().toLowerCase();

  // For ₹99 Express Wedding Cards, guarantee watermark-free expressCard record is published
  if (order.orderType === 'express99') {
    const expressCardData: ExpressCardData = order.expressCard ??
      existingInvite?.expressCard ?? {
        templateId: getExpressCardTemplate(order.templateId).id,
        brideName: order.brideName || order.coupleNames.split('&')[0]?.trim() || 'Bride',
        groomName: order.groomName || order.coupleNames.split('&')[1]?.trim() || 'Groom',
        parentsBlessing: order.familyBlessing || '',
        weddingDate: order.weddingDate || '',
        weddingTime: order.weddingTime || '',
        venueAddress: order.venue || '',
        languageCode: 'en',
      };

    const built = buildExpressCardInviteData({
      slug: orderSlug,
      expressCard: expressCardData,
      isUnlocked: true,
    });
    return {
      ...built,
      updatedAt: approvedAt,
    };
  }

  if (existingInvite) {
    const syncedCeremonies =
      order.events && order.events.length > 0
        ? mapComboEventsToCeremonies(order.events)
        : existingInvite.ceremonies;
    const syncedParents = order.parents
      ? formatComboParentsNames(order.parents)
      : existingInvite.parentsNames;

    return {
      ...existingInvite,
      slug: orderSlug,
      ceremonies: syncedCeremonies.length > 0 ? syncedCeremonies : existingInvite.ceremonies,
      parentsNames: syncedParents,
      includeAttendanceRsvp:
        order.orderType === 'combo' ? true : existingInvite.includeAttendanceRsvp,
      isUnlocked: true,
      updatedAt: approvedAt,
    };
  }

  // For Combo orders with custom multi-event schedule & parents, build full Platinum 3D website directly
  if (order.orderType === 'combo' && order.events && order.events.length > 0) {
    const built = buildComboWebsiteInviteData({
      slug: orderSlug,
      websiteThemeId: order.websiteThemeId,
      websiteThemeName: order.websiteThemeName,
      brideName: order.brideName || order.coupleNames.split('&')[0]?.trim() || 'Vaidehi',
      groomName: order.groomName || order.coupleNames.split('&')[1]?.trim() || 'Raghav',
      parents: order.parents,
      events: order.events,
      familyBlessing: order.familyBlessing,
      isUnlocked: true,
    });
    return {
      ...built,
      updatedAt: approvedAt,
    };
  }

  // Match template by websiteThemeId, websiteThemeName, or templateId
  const platinumFallbackId =
    order.orderType === 'combo'
      ? resolvePlatinumThemeId(order.websiteThemeId, order.websiteThemeName, order.templateId)
      : undefined;

  const matchedTemplate =
    STOREFRONT_TEMPLATES.find(
      (t) =>
        (platinumFallbackId && t.id === platinumFallbackId) ||
        t.id === order.websiteThemeId ||
        t.id === order.templateId ||
        t.title.toLowerCase() === (order.websiteThemeName || '').toLowerCase() ||
        t.title.toLowerCase() === order.templateTitle.toLowerCase()
    ) ?? STOREFRONT_TEMPLATES[0];

  const baseInvite = createInviteFromTemplate(matchedTemplate.id);
  const firstCeremony = baseInvite.ceremonies[0];

  return {
    ...baseInvite,
    slug: orderSlug,
    coupleNames: order.coupleNames || baseInvite.coupleNames,
    parentsNames: order.parents
      ? formatComboParentsNames(order.parents)
      : baseInvite.parentsNames,
    eventLabel: order.ceremonyType || baseInvite.eventLabel,
    tagline: order.familyBlessing || baseInvite.tagline,
    mainCity: order.city || baseInvite.mainCity,
    ceremonies: firstCeremony
      ? [
          {
            ...firstCeremony,
            title: order.ceremonyType || firstCeremony.title,
            venueName: order.venue || firstCeremony.venueName,
            venueAddress: order.city || firstCeremony.venueAddress,
            time: order.weddingTime || firstCeremony.time,
          },
          ...baseInvite.ceremonies.slice(1),
        ]
      : baseInvite.ceremonies,
    includeAttendanceRsvp:
      order.orderType === 'combo' ? true : baseInvite.includeAttendanceRsvp,
    isUnlocked: true,
    updatedAt: approvedAt,
  };
}

export async function approveCustomerOrder(
  order: CustomerOrder,
  downloadUrl?: string
): Promise<void> {
  const cleanId = order.orderId.trim().toUpperCase();
  const orderSlug = cleanId.toLowerCase();
  const approvedAt = Date.now();
  const cleanUrl = downloadUrl?.trim() || order.downloadUrl?.trim() || '';

  const patch: Partial<CustomerOrder> = {
    status: 'approved',
    approvedAt,
    ...(cleanUrl ? { downloadUrl: cleanUrl } : {}),
  };

  // Resolve existing invitation record if order has a websiteSlug
  const existingInvite = order.websiteSlug
    ? await fetchInvitationBySlug(order.websiteSlug)
    : await fetchInvitationBySlug(orderSlug);

  const shouldPublishWebsite =
    order.orderType === 'website' ||
    order.orderType === 'combo' ||
    order.orderType === 'express99';
  const orderUnlockedInvite = shouldPublishWebsite
    ? buildUnlockedInviteForOrder(order, existingInvite, approvedAt)
    : null;

  // Update local fallback mirror
  const localState = readLocalState();
  if (localState.orders[cleanId]) {
    localState.orders[cleanId] = { ...localState.orders[cleanId], ...patch };
  } else {
    localState.orders[cleanId] = { ...order, ...patch };
  }
  if (order.websiteSlug && localState.invites[order.websiteSlug.toLowerCase()]) {
    localState.invites[order.websiteSlug.toLowerCase()] = {
      ...localState.invites[order.websiteSlug.toLowerCase()],
      isUnlocked: true,
      updatedAt: approvedAt,
    };
  }
  if (orderUnlockedInvite) {
    localState.invites[orderSlug] = orderUnlockedInvite;
  }
  writeLocalState(localState);

  const db = getRtdb();
  if (db) {
    try {
      const fullApprovedPayload = JSON.parse(
        JSON.stringify({
          ...order,
          ...patch,
          orderId: cleanId,
        })
      );
      await update(ref(db, `orders/${cleanId}`), fullApprovedPayload);
      if (order.websiteSlug) {
        const slug = order.websiteSlug.trim().toLowerCase();
        await update(ref(db, `invites/${slug}`), {
          isUnlocked: true,
          updatedAt: approvedAt,
        });
      }
      if (orderUnlockedInvite) {
        await set(ref(db, `invites/${orderSlug}`), JSON.parse(JSON.stringify(orderUnlockedInvite)));
      }
      if (order.utr) {
        const reqSnap = await get(ref(db, `invite_requests/${order.utr}`));
        if (reqSnap.exists()) {
          await update(ref(db, `invite_requests/${order.utr}`), {
            status: 'approved',
            reviewedAt: approvedAt,
          });
        }
      }
    } catch (err) {
      console.error('Firebase /orders approval sync failed (saved locally):', err);
    }
  }
}

export async function deleteCustomerOrder(orderId: string): Promise<void> {
  const cleanId = orderId.trim().toUpperCase();
  const localState = readLocalState();
  delete localState.orders[cleanId];
  writeLocalState(localState);

  const db = getRtdb();
  if (db) {
    try {
      await remove(ref(db, `orders/${cleanId}`));
    } catch {
      // Ignore remote error if local-only
    }
  }
}

// ---------------------------------------------------------------------------
// In-App Support Messages (/supportMessages/{ticketId})
// ---------------------------------------------------------------------------

function normalizeSupportTicket(
  raw: unknown,
  fallbackId?: string
): SupportTicket | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<SupportTicket>;
  const ticketId =
    typeof obj.ticketId === 'string' && obj.ticketId.trim()
      ? obj.ticketId.trim()
      : fallbackId?.trim() || '';
  if (!ticketId) return null;

  const rawMsgs = Array.isArray(obj.messages)
    ? obj.messages
    : obj.messages && typeof obj.messages === 'object'
      ? Object.values(obj.messages as Record<string, SupportChatMessage>)
      : [];

  const messages: SupportChatMessage[] = rawMsgs
    .filter((m): m is SupportChatMessage => Boolean(m && typeof m.text === 'string'))
    .map((m) => ({
      sender: (m.sender === 'admin' ? 'admin' : 'user') as SupportChatMessage['sender'],
      text: m.text,
      at: typeof m.at === 'number' ? m.at : Date.now(),
    }))
    .sort((a, b) => a.at - b.at);

  const createdAt = typeof obj.createdAt === 'number' ? obj.createdAt : Date.now();
  const status: SupportTicketStatus =
    obj.status === 'replied' || obj.status === 'resolved' || obj.status === 'open'
      ? obj.status
      : 'open';
  const tradition: WeddingTradition =
    obj.tradition === 'christian' ? 'christian' : 'hindu';

  return {
    ticketId,
    name: typeof obj.name === 'string' ? obj.name : 'Guest',
    contact: typeof obj.contact === 'string' ? obj.contact : '',
    message: typeof obj.message === 'string' ? obj.message : messages[0]?.text || '',
    ...(typeof obj.botContext === 'string' && obj.botContext.trim()
      ? { botContext: obj.botContext.trim() }
      : {}),
    lang: typeof obj.lang === 'string' && obj.lang.trim() ? obj.lang.trim().toLowerCase() : 'en',
    tradition,
    status,
    createdAt,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : createdAt,
    messages:
      messages.length > 0
        ? messages
        : typeof obj.message === 'string' && obj.message.trim()
          ? [{ sender: 'user', text: obj.message.trim(), at: createdAt }]
          : [],
  };
}

export interface CreateSupportTicketInput {
  name: string;
  contact: string;
  message: string;
  botContext?: string;
  lang: string;
  tradition: WeddingTradition;
}

export async function createSupportTicket(
  input: CreateSupportTicketInput
): Promise<{ ticket: SupportTicket; savedRemote: boolean }> {
  const now = Date.now();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const tsTail = now.toString(36).slice(-3).toUpperCase();
  const ticketId = `SUP-${rand}${tsTail}`;

  const cleanMessage = input.message.trim();
  const ticket: SupportTicket = {
    ticketId,
    name: input.name.trim(),
    contact: input.contact.trim(),
    message: cleanMessage,
    ...(input.botContext?.trim() ? { botContext: input.botContext.trim() } : {}),
    lang: (input.lang || 'en').toLowerCase(),
    tradition: input.tradition === 'christian' ? 'christian' : 'hindu',
    status: 'open',
    createdAt: now,
    updatedAt: now,
    messages: [{ sender: 'user', text: cleanMessage, at: now }],
  };

  // Always mirror in local fallback so preview & instant reload work reliably
  const state = readLocalState();
  state.supportMessages[ticketId] = ticket;
  writeLocalState(state);

  let savedRemote = false;
  const db = getRtdb();
  if (db) {
    try {
      const cleanPayload = JSON.parse(JSON.stringify(ticket));
      await set(ref(db, `supportMessages/${ticketId}`), cleanPayload);
      savedRemote = true;
    } catch (err) {
      console.error('Firebase /supportMessages write failed, kept locally:', err);
    }
  }

  // Promo-only clone: /api/support-notify Telegram alerts are intentionally disabled.

  return { ticket, savedRemote };
}

export function subscribeSupportTicket(
  ticketId: string,
  onData: (ticket: SupportTicket | null) => void
): () => void {
  const cleanId = (ticketId || '').trim();
  if (!cleanId) {
    onData(null);
    return () => {};
  }

  const db = getRtdb();
  if (db) {
    return onValue(
      ref(db, `supportMessages/${cleanId}`),
      (snapshot) => {
        if (snapshot.exists()) {
          onData(normalizeSupportTicket(snapshot.val(), cleanId));
        } else {
          onData(normalizeSupportTicket(readLocalState().supportMessages[cleanId], cleanId));
        }
      },
      () => {
        onData(normalizeSupportTicket(readLocalState().supportMessages[cleanId], cleanId));
      }
    );
  }

  return subscribeLocalState((state) => {
    onData(normalizeSupportTicket(state.supportMessages[cleanId], cleanId));
  });
}

export function subscribeAllSupportTickets(
  onData: (tickets: SupportTicket[]) => void
): () => void {
  const sortNewestFirst = (list: SupportTicket[]) =>
    list.sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));

  const db = getRtdb();
  if (db) {
    return onValue(
      ref(db, 'supportMessages'),
      (snapshot) => {
        const merged = new Map<string, SupportTicket>();
        for (const [key, localItem] of Object.entries(readLocalState().supportMessages || {})) {
          const norm = normalizeSupportTicket(localItem, key);
          if (norm) merged.set(norm.ticketId, norm);
        }
        if (snapshot.exists()) {
          const val = snapshot.val() as Record<string, unknown>;
          for (const [key, remoteItem] of Object.entries(val)) {
            const norm = normalizeSupportTicket(remoteItem, key);
            if (norm) merged.set(norm.ticketId, norm);
          }
        }
        onData(sortNewestFirst(Array.from(merged.values())));
      },
      () => {
        const localList = Object.entries(readLocalState().supportMessages || {})
          .map(([key, item]) => normalizeSupportTicket(item, key))
          .filter((item): item is SupportTicket => Boolean(item));
        onData(sortNewestFirst(localList));
      }
    );
  }

  return subscribeLocalState((state) => {
    const localList = Object.entries(state.supportMessages || {})
      .map(([key, item]) => normalizeSupportTicket(item, key))
      .filter((item): item is SupportTicket => Boolean(item));
    onData(sortNewestFirst(localList));
  });
}

export async function appendSupportMessage(
  ticketId: string,
  sender: 'user' | 'admin',
  text: string
): Promise<SupportTicket | null> {
  const cleanId = (ticketId || '').trim();
  const cleanText = text.trim();
  if (!cleanId || !cleanText) return null;

  const now = Date.now();
  const nextMsg: SupportChatMessage = { sender, text: cleanText, at: now };
  const nextStatus: SupportTicketStatus = sender === 'admin' ? 'replied' : 'open';

  let existing: SupportTicket | null = null;
  const db = getRtdb();
  if (db) {
    try {
      const snap = await get(ref(db, `supportMessages/${cleanId}`));
      if (snap.exists()) {
        existing = normalizeSupportTicket(snap.val(), cleanId);
      }
    } catch {
      // Fall back to local state
    }
  }

  const localState = readLocalState();
  if (!existing && localState.supportMessages[cleanId]) {
    existing = normalizeSupportTicket(localState.supportMessages[cleanId], cleanId);
  }
  if (!existing) return null;

  const updated: SupportTicket = {
    ...existing,
    status: nextStatus,
    updatedAt: now,
    messages: [...existing.messages, nextMsg],
  };

  localState.supportMessages[cleanId] = updated;
  writeLocalState(localState);

  if (db) {
    try {
      await update(ref(db, `supportMessages/${cleanId}`), {
        status: nextStatus,
        updatedAt: now,
        messages: updated.messages,
      });
    } catch (err) {
      console.error('Firebase /supportMessages reply failed, saved locally:', err);
    }
  }

  return updated;
}

export async function updateSupportTicketStatus(
  ticketId: string,
  status: SupportTicketStatus
): Promise<void> {
  const cleanId = (ticketId || '').trim();
  if (!cleanId) return;
  const now = Date.now();

  const localState = readLocalState();
  if (localState.supportMessages[cleanId]) {
    localState.supportMessages[cleanId] = {
      ...localState.supportMessages[cleanId],
      status,
      updatedAt: now,
    };
    writeLocalState(localState);
  }

  const db = getRtdb();
  if (db) {
    try {
      await update(ref(db, `supportMessages/${cleanId}`), {
        status,
        updatedAt: now,
      });
    } catch (err) {
      console.error('Firebase /supportMessages status update failed:', err);
    }
  }
}

export async function deleteSupportTicket(ticketId: string): Promise<void> {
  const cleanId = (ticketId || '').trim();
  if (!cleanId) return;

  const localState = readLocalState();
  delete localState.supportMessages[cleanId];
  writeLocalState(localState);

  const db = getRtdb();
  if (db) {
    try {
      await remove(ref(db, `supportMessages/${cleanId}`));
    } catch {
      // Ignore remote error if local-only
    }
  }
}
