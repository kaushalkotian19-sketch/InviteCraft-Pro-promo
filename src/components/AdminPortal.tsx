import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  CheckCircle2,
  Clapperboard,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Film,
  Globe,
  KeyRound,
  Lock,
  MessageCircle,
  Music2,
  Phone,
  Search,
  Send,
  Sparkles,
  Trash2,
  Unlock,
  Users,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  APP_CONFIG,
  buildOrderInviteShareUrl,
} from '../config';
import {
  CustomerOrder,
  GuestRsvp,
  InvitationData,
  PaymentRequest,
  SupportTicket,
  VideoPersonalizationData,
} from '../types';
import { HINDU_VIDEO_INVITES } from '../data/videoInvites';
import {
  appendSupportMessage,
  approveCustomerOrder,
  approvePaymentRequest,
  deleteCustomerOrder,
  deleteInvitation,
  deletePaymentRequest,
  deleteSupportTicket,
  rejectPaymentRequest,
  setInviteUnlockStatus,
  subscribeAllInvitations,
  subscribeAllOrders,
  subscribeAllPaymentRequests,
  subscribeAllSupportTickets,
  updateSupportTicketStatus,
} from '../services/db';
import { playAdminChime } from '../utils/inviteTools';
import {
  renderOrderVideoToBlob,
  triggerBlobDownload,
} from '../utils/canvasVideoRenderer';
import { VideoFullscreenOverlay } from './CleanExportOverlay';

interface AdminPortalProps {
  onBackStudio: () => void;
  onOpenGuestView: (slug: string) => void;
}

type AdminSectionTab = 'pending' | 'approved' | 'invites' | 'support' | 'legacy-utr';

function buildCustomDataFromOrder(order: CustomerOrder): Partial<VideoPersonalizationData> {
  const defaultVideo = HINDU_VIDEO_INVITES[0];
  const parts = order.coupleNames.split(/&|and|\+/i).map((s) => s.trim());
  return {
    brideName: order.brideName || parts[0] || defaultVideo.defaultBride,
    groomName: order.groomName || parts[1] || defaultVideo.defaultGroom,
    ceremonyType: order.ceremonyType || defaultVideo.defaultCeremonyType,
    dateStr: order.weddingDate || defaultVideo.defaultDate,
    timeStr: order.weddingTime || defaultVideo.defaultTime,
    venue: order.venue || defaultVideo.defaultVenue,
    city: order.city || defaultVideo.defaultCity,
    familyBlessing: order.familyBlessing || defaultVideo.defaultFamilyBlessing,
    musicTrack: order.musicTrackId || defaultVideo.defaultMusicTrack,
    customSongRequest: order.customSongRequest || '',
  };
}

function buildCustomerWhatsAppUrl(order: CustomerOrder): string {
  const digits = order.customerMobile.replace(/\D/g, '').slice(-10);
  const greeting = [
    `Namaste! This is InviteCraft Pro Support regarding your order ${order.orderId} (${order.coupleNames}).`,
    order.status === 'approved'
      ? `Your order has been approved and is ready in "My Invite" on InviteCraft Pro!`
      : `We received your payment submission (UTR: ${order.utr}) and are preparing your HD invitation.`,
  ].join('\n');
  return `https://wa.me/91${digits}?text=${encodeURIComponent(greeting)}`;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  onBackStudio,
  onOpenGuestView,
}) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [invites, setInvites] = useState<InvitationData[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [supportReplyDrafts, setSupportReplyDrafts] = useState<Record<string, string>>({});
  const [busySupportId, setBusySupportId] = useState<string | null>(null);
  const [copiedContactId, setCopiedContactId] = useState<string | null>(null);
  const [armedDeleteTicketId, setArmedDeleteTicketId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminSectionTab>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [incomingOrderPopup, setIncomingOrderPopup] = useState<CustomerOrder | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [armedDeleteOrderId, setArmedDeleteOrderId] = useState<string | null>(null);
  const [copiedUtrId, setCopiedUtrId] = useState<string | null>(null);
  const [copiedOrderShareId, setCopiedOrderShareId] = useState<string | null>(null);
  const [renderStates, setRenderStates] = useState<
    Record<
      string,
      {
        phase: 'rendering' | 'done' | 'error';
        pct: number;
        label: string;
        filename?: string;
        audioMixed?: boolean;
      }
    >
  >({});

  // Clean Fullscreen Export Preview launched from any customer order card
  const [previewOrder, setPreviewOrder] = useState<{
    order: CustomerOrder;
    mode: 'fullscreen' | 'clean-export';
  } | null>(null);

  // Legacy Invites & UTR states
  const [selectedInviteSlug, setSelectedInviteSlug] = useState<string | null>(null);
  const [armedDeleteSlug, setArmedDeleteSlug] = useState<string | null>(null);
  const [armedDeleteUtr, setArmedDeleteUtr] = useState<string | null>(null);
  const [busyUtr, setBusyUtr] = useState<string | null>(null);

  const knownPendingOrderIdsRef = useRef<Set<string>>(new Set());
  const initializedOrdersRef = useRef(false);

  const handleVerifyPin = (candidate: string) => {
    if (candidate === APP_CONFIG.adminPin) {
      setAuthenticated(true);
      setPinError(null);
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
      setPinInput('');
    }
  };

  const handlePinKey = (digit: string) => {
    setPinError(null);
    const next = (pinInput + digit).slice(0, APP_CONFIG.adminPin.length);
    setPinInput(next);
    if (next.length === APP_CONFIG.adminPin.length) {
      handleVerifyPin(next);
    }
  };

  // Subscribe to live /orders, /invite_requests, and /invites when authenticated
  useEffect(() => {
    if (!authenticated) return;

    const unsubOrders = subscribeAllOrders((list) => {
      setOrders(list);

      const pendingList = list.filter((o) => o.status === 'pending');
      if (!initializedOrdersRef.current) {
        knownPendingOrderIdsRef.current = new Set(pendingList.map((o) => o.orderId));
        initializedOrdersRef.current = true;
        return;
      }

      const newlyArrived = pendingList.find(
        (o) => !knownPendingOrderIdsRef.current.has(o.orderId)
      );
      knownPendingOrderIdsRef.current = new Set(pendingList.map((o) => o.orderId));

      if (newlyArrived) {
        if (soundEnabled) {
          playAdminChime();
        }
        setIncomingOrderPopup(newlyArrived);
      }
    });

    const unsubReqs = subscribeAllPaymentRequests((list) => {
      setRequests(list);
    });

    const unsubInvites = subscribeAllInvitations((list) => {
      setInvites(list);
    });

    const unsubSupport = subscribeAllSupportTickets((list) => {
      setSupportTickets(list);
    });

    return () => {
      unsubOrders();
      unsubReqs();
      unsubInvites();
      unsubSupport();
    };
  }, [authenticated, soundEnabled]);

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === 'pending'),
    [orders]
  );

  const approvedOrders = useMemo(
    () => orders.filter((o) => o.status === 'approved'),
    [orders]
  );

  const confirmedEarnings = useMemo(() => {
    const orderTotal = approvedOrders.reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
    return orderTotal;
  }, [approvedOrders]);

  const totalRsvpCount = useMemo(
    () =>
      invites.reduce((sum, inv) => {
        const entries = inv.rsvps ? Object.values(inv.rsvps) : [];
        return sum + entries.length;
      }, 0),
    [invites]
  );

  const filterOrders = (list: CustomerOrder[]) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (o) =>
        o.orderId.toLowerCase().includes(q) ||
        o.utr.toLowerCase().includes(q) ||
        o.customerMobile.toLowerCase().includes(q) ||
        o.coupleNames.toLowerCase().includes(q) ||
        o.venue.toLowerCase().includes(q) ||
        o.templateTitle.toLowerCase().includes(q)
    );
  };

  const visiblePendingOrders = useMemo(
    () => filterOrders(pendingOrders),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pendingOrders, searchQuery]
  );

  const visibleApprovedOrders = useMemo(
    () => filterOrders(approvedOrders),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [approvedOrders, searchQuery]
  );

  const filteredInvites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return invites;
    return invites.filter(
      (inv) =>
        inv.slug.toLowerCase().includes(q) ||
        inv.coupleNames.toLowerCase().includes(q) ||
        inv.mainCity.toLowerCase().includes(q)
    );
  }, [invites, searchQuery]);

  const openSupportCount = useMemo(
    () => supportTickets.filter((t) => t.status === 'open').length,
    [supportTickets]
  );

  const visibleSupportTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return supportTickets;
    return supportTickets.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.contact.toLowerCase().includes(q) ||
        t.ticketId.toLowerCase().includes(q) ||
        t.message.toLowerCase().includes(q)
    );
  }, [supportTickets, searchQuery]);

  const selectedInvite = useMemo(
    () => invites.find((i) => i.slug === selectedInviteSlug) ?? null,
    [invites, selectedInviteSlug]
  );

  const handleCopySupportContact = async (ticket: SupportTicket) => {
    try {
      await navigator.clipboard.writeText(ticket.contact);
      setCopiedContactId(ticket.ticketId);
      window.setTimeout(() => setCopiedContactId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleReplySupportTicket = async (e: React.FormEvent, ticketId: string) => {
    e.preventDefault();
    const text = (supportReplyDrafts[ticketId] || '').trim();
    if (!text) return;
    setBusySupportId(ticketId);
    try {
      await appendSupportMessage(ticketId, 'admin', text);
      setSupportReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
    } finally {
      setBusySupportId(null);
    }
  };

  const handleToggleResolveTicket = async (ticket: SupportTicket) => {
    setBusySupportId(ticket.ticketId);
    try {
      await updateSupportTicketStatus(
        ticket.ticketId,
        ticket.status === 'resolved' ? 'open' : 'resolved'
      );
    } finally {
      setBusySupportId(null);
    }
  };

  const handleDeleteSupportTicket = async (ticketId: string) => {
    if (armedDeleteTicketId !== ticketId) {
      setArmedDeleteTicketId(ticketId);
      window.setTimeout(() => {
        setArmedDeleteTicketId((cur) => (cur === ticketId ? null : cur));
      }, 4000);
      return;
    }
    setBusySupportId(ticketId);
    try {
      await deleteSupportTicket(ticketId);
      setArmedDeleteTicketId(null);
    } finally {
      setBusySupportId(null);
    }
  };

  const handleApprovePayment = async (order: CustomerOrder) => {
    setBusyOrderId(order.orderId);
    try {
      await approveCustomerOrder(order);
      if (incomingOrderPopup?.orderId === order.orderId) {
        setIncomingOrderPopup(null);
      }
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleRenderVideoBackup = async (order: CustomerOrder) => {
    const current = renderStates[order.orderId];
    if (current?.phase === 'rendering') {
      return;
    }

    setRenderStates((prev) => ({
      ...prev,
      [order.orderId]: {
        phase: 'rendering',
        pct: 0,
        label: 'Initializing 1080×1920 vertical renderer...',
      },
    }));

    try {
      const rendered = await renderOrderVideoToBlob(order, (pct, label) => {
        setRenderStates((prev) => ({
          ...prev,
          [order.orderId]: {
            phase: 'rendering',
            pct,
            label,
          },
        }));
      });

      triggerBlobDownload(rendered.blob, rendered.filename);

      setRenderStates((prev) => ({
        ...prev,
        [order.orderId]: {
          phase: 'done',
          pct: 100,
          label: `Backup saved as "${rendered.filename}" on your device.`,
          filename: rendered.filename,
          audioMixed: rendered.audioMixed,
        },
      }));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Video rendering failed in this browser.';
      setRenderStates((prev) => ({
        ...prev,
        [order.orderId]: {
          phase: 'error',
          pct: 0,
          label: msg,
        },
      }));
    }
  };

  const handleCopyOrderShareUrl = async (orderId: string) => {
    try {
      await navigator.clipboard.writeText(buildOrderInviteShareUrl(orderId));
      setCopiedOrderShareId(orderId);
      window.setTimeout(() => setCopiedOrderShareId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (armedDeleteOrderId !== orderId) {
      setArmedDeleteOrderId(orderId);
      window.setTimeout(() => {
        setArmedDeleteOrderId((cur) => (cur === orderId ? null : cur));
      }, 4000);
      return;
    }
    setBusyOrderId(orderId);
    try {
      await deleteCustomerOrder(orderId);
      setArmedDeleteOrderId(null);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleCopyUtr = async (order: CustomerOrder) => {
    try {
      await navigator.clipboard.writeText(order.utr);
      setCopiedUtrId(order.orderId);
      window.setTimeout(() => setCopiedUtrId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleApproveLegacyUtr = async (req: PaymentRequest) => {
    setBusyUtr(req.utr);
    try {
      await approvePaymentRequest(req);
    } finally {
      setBusyUtr(null);
    }
  };

  const handleRejectLegacyUtr = async (utr: string) => {
    setBusyUtr(utr);
    try {
      await rejectPaymentRequest(utr);
    } finally {
      setBusyUtr(null);
    }
  };

  const handleDeleteLegacyUtr = async (utr: string) => {
    if (armedDeleteUtr !== utr) {
      setArmedDeleteUtr(utr);
      window.setTimeout(() => {
        setArmedDeleteUtr((cur) => (cur === utr ? null : cur));
      }, 4000);
      return;
    }
    setBusyUtr(utr);
    try {
      await deletePaymentRequest(utr);
      setArmedDeleteUtr(null);
    } finally {
      setBusyUtr(null);
    }
  };

  const handleDeleteInvite = async (slug: string) => {
    if (armedDeleteSlug !== slug) {
      setArmedDeleteSlug(slug);
      window.setTimeout(() => {
        setArmedDeleteSlug((cur) => (cur === slug ? null : cur));
      }, 4000);
      return;
    }
    await deleteInvitation(slug);
    setArmedDeleteSlug(null);
    if (selectedInviteSlug === slug) {
      setSelectedInviteSlug(null);
    }
  };

  const handleExportRsvpCsv = (inv: InvitationData) => {
    const rows: GuestRsvp[] = inv.rsvps ? Object.values(inv.rsvps) : [];
    const pondRows = inv.blessings ? Object.values(inv.blessings) : [];
    const header = ['Guest Name', 'Status', 'Guests', 'Blessing', 'Submitted At'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [
          `"${(r.guestName || '').replace(/"/g, '""')}"`,
          r.status === 'attending'
            ? 'Joyfully Attending'
            : r.status === 'blessing'
            ? 'Blessing / Wish'
            : 'Unable to Attend',
          r.guestCount,
          `"${(r.message || '').replace(/"/g, '""')}"`,
          `"${new Date(r.createdAt).toLocaleString()}"`,
        ].join(',')
      ),
      ...pondRows.map((b) =>
        [
          `"${(b.guestName || '').replace(/"/g, '""')}"`,
          'Lotus Diya Blessing',
          0,
          `"${(b.message || '').replace(/"/g, '""')}"`,
          `"${new Date(b.createdAt).toLocaleString()}"`,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.slug}-rsvps.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // PIN GATE SCREEN (PIN: 002100)
  if (!authenticated) {
    return (
      <div className="min-h-screen studio-canvas text-[#F5F0E6] flex items-center justify-center p-5">
        <div className="glass-panel-gold rounded-2xl w-full max-w-sm p-7 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBackStudio}
              className="min-h-[40px] px-3 rounded-lg border border-white/10 text-xs text-[#C9C1B6] hover:text-white hover:bg-white/5 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </button>
            <KeyRound className="w-5 h-5 text-[#E3BF58]" />
          </div>

          <div className="text-center space-y-1.5">
            <h1 className="font-serif text-3xl font-semibold text-[#F5F0E6]">
              Admin Approval Portal
            </h1>
            <p className="text-xs text-[#A89F92]">
              Enter your 6-digit Studio PIN to verify UPI orders, capture clean 9:16 exports, and
              unlock HD downloads.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyPin(pinInput);
            }}
            className="space-y-4"
          >
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              maxLength={6}
              value={pinInput}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                setPinInput(digits);
                setPinError(null);
                if (digits.length === APP_CONFIG.adminPin.length) {
                  handleVerifyPin(digits);
                }
              }}
              placeholder="••••••"
              aria-label="Admin 6-digit PIN"
              className="w-full min-h-[52px] rounded-xl bg-black/50 border border-white/15 focus:border-[#D4AF37] text-center font-mono text-2xl tracking-[0.4em] text-[#F5F0E6] outline-none"
            />

            {pinError && <p className="text-xs text-rose-400 text-center">{pinError}</p>}

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handlePinKey(digit)}
                  className="min-h-[48px] rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 font-mono text-lg font-medium text-[#F5F0E6] transition-colors cursor-pointer"
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPinInput('')}
                className="min-h-[48px] rounded-xl bg-white/[0.02] hover:bg-white/[0.08] border border-white/10 text-xs text-[#A89F92] cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => handlePinKey('0')}
                className="min-h-[48px] rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 font-mono text-lg font-medium text-[#F5F0E6] transition-colors cursor-pointer"
              >
                0
              </button>
              <button
                type="submit"
                className="min-h-[48px] rounded-xl bg-[#D4AF37] hover:bg-[#E2C258] text-[#14110E] text-xs font-semibold cursor-pointer"
              >
                Unlock
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const renderOrderCard = (order: CustomerOrder) => {
    const isApproved = order.status === 'approved';
    const isBusy = busyOrderId === order.orderId;

    return (
      <article
        key={order.orderId}
        className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
          isApproved
            ? 'border-emerald-500/35 bg-gradient-to-br from-emerald-950/25 via-[#15120F] to-[#110E0B]'
            : 'border-[#D4AF37]/40 bg-gradient-to-br from-[#21150D]/80 via-[#15110E] to-[#100D0B]'
        }`}
      >
        {/* Top Header: Order ID, Type, Price, Timestamp */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-black/50 border border-[#D4AF37]/40 font-mono text-xs font-bold text-[#F3D06B]">
                {order.orderId}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 ${
                  order.orderType === 'express99'
                    ? 'bg-[#D4AF37]/20 border border-[#F3D06B]/50 text-[#F8DF95]'
                    : 'bg-white/8 text-[#E8DFD2]'
                }`}
              >
                {order.orderType === 'video' ? (
                  <Film className="w-3 h-3 text-[#F3D06B]" />
                ) : order.orderType === 'combo' || order.orderType === 'express99' ? (
                  <Sparkles className="w-3 h-3 text-[#F3D06B]" />
                ) : (
                  <Globe className="w-3 h-3 text-[#F3D06B]" />
                )}
                {order.orderType === 'express99'
                  ? '₹99 EXPRESS CARD'
                  : order.orderType === 'combo'
                    ? 'Combo (Video + Website)'
                    : order.orderType === 'video'
                      ? 'HD Video MP4'
                      : '3D Website'}
              </span>
              {isApproved ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Approved
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F3D06B]">
                  <Clock className="w-3.5 h-3.5" />
                  Pending Verification
                </span>
              )}
            </div>

            <h3 className="font-serif text-2xl text-[#FFF8EB] leading-tight">
              {order.coupleNames}
            </h3>
            <p className="text-xs text-[#BFB4A6]">
              {order.templateTitle} · {order.tierLabel}
            </p>
          </div>

          <div className="text-right space-y-0.5 shrink-0">
            <p className="font-mono tabular-nums text-xl font-bold text-[#F8DF95]">
              ₹{order.amount.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-[#9A9184]">
              {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Payment Verification & Customer Contact Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-black/45 border border-white/10 p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10.5px] uppercase tracking-wider text-[#9A9184]">
                Customer Mobile
              </p>
              <p className="font-mono text-sm font-semibold text-[#FFF8EB] inline-flex items-center gap-1.5 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-[#E3BF58]" />
                +91 {order.customerMobile}
              </p>
            </div>
            <a
              href={buildCustomerWhatsAppUrl(order)}
              target="_blank"
              rel="noopener noreferrer"
              title="Message customer on WhatsApp"
              aria-label={`Message ${order.customerMobile} on WhatsApp`}
              className="min-h-[38px] px-3 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-400/40 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>

          <div className="rounded-xl bg-black/45 border border-white/10 p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10.5px] uppercase tracking-wider text-[#9A9184]">
                12-Digit UPI UTR Reference
              </p>
              <p className="font-mono tabular-nums text-sm font-bold text-[#F8DF95] mt-0.5 truncate">
                {order.utr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopyUtr(order)}
              className="min-h-[36px] px-2.5 rounded-lg border border-white/12 bg-white/5 hover:bg-white/10 text-xs text-[#E8DFD2] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {copiedUtrId === order.orderId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Personalized Event Details */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-white/[0.03] border border-white/8 p-3.5 text-xs">
          <div>
            <dt className="text-[#9A9184] text-[10.5px] uppercase tracking-wider">Date &amp; Time</dt>
            <dd className="text-[#F5F0E6] font-medium mt-0.5">
              {order.weddingDate}
              {order.weddingTime ? ` · ${order.weddingTime}` : ''}
            </dd>
          </div>
          <div>
            <dt className="text-[#9A9184] text-[10.5px] uppercase tracking-wider">Venue &amp; City</dt>
            <dd className="text-[#F5F0E6] font-medium mt-0.5">
              {order.venue}
              {order.city ? `, ${order.city}` : ''}
            </dd>
          </div>
          {order.orderType === 'express99' ? (
            <div>
              <dt className="text-[#9A9184] text-[10.5px] uppercase tracking-wider">
                Regional Style
              </dt>
              <dd className="text-[#F8DF95] font-medium mt-0.5">
                {order.templateTitle}
              </dd>
            </div>
          ) : (
            <div>
              <dt className="text-[#9A9184] text-[10.5px] uppercase tracking-wider">
                Selected / Custom Song
              </dt>
              <dd className="text-[#F8DF95] font-medium mt-0.5 inline-flex items-start gap-1">
                <Music2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {order.musicTrackName}
                  {order.customSongRequest ? ` • Custom: ${order.customSongRequest}` : ''}
                </span>
              </dd>
            </div>
          )}
          {order.familyBlessing && (
            <div className="sm:col-span-2">
              <dt className="text-[#9A9184] text-[10.5px] uppercase tracking-wider">
                Family Blessing Line
              </dt>
              <dd className="text-[#E6DDD0] mt-0.5">{order.familyBlessing}</dd>
            </div>
          )}
          {order.languageLabel && (
            <div>
              <dt className="text-[#9A9184] text-[10.5px] uppercase tracking-wider">Language</dt>
              <dd className="text-[#E6DDD0] mt-0.5">{order.languageLabel}</dd>
            </div>
          )}
        </dl>

        {/* Clean 1-Tap Admin Approval Actions */}
        {(() => {
          const isVideoOrCombo = order.orderType === 'video' || order.orderType === 'combo';
          const isExpressCard = order.orderType === 'express99';
          const hasWebsite =
            order.orderType === 'website' || order.orderType === 'combo' || isExpressCard;
          const renderState = renderStates[order.orderId];
          const isRendering = renderState?.phase === 'rendering';
          const generatedShareUrl = buildOrderInviteShareUrl(order.orderId);

          return (
            <div className="pt-3 border-t border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {!isApproved && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleApprovePayment(order)}
                      className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shadow-[0_8px_20px_-6px_rgba(16,185,129,0.5)]"
                    >
                      <Check className="w-4 h-4" />
                      {isBusy ? 'Approving...' : 'Approve Payment'}
                    </button>
                  )}

                  {isVideoOrCombo && (
                    <button
                      type="button"
                      disabled={isRendering}
                      onClick={() => handleRenderVideoBackup(order)}
                      className="min-h-[44px] px-4 rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/12 hover:bg-[#D4AF37]/20 disabled:opacity-60 text-[#F8DF95] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Film className="w-4 h-4" />
                      {isRendering
                        ? `Rendering Backup (${renderState.pct}%)...`
                        : 'Render Video Backup'}
                    </button>
                  )}

                  {isVideoOrCombo && (
                    <button
                      type="button"
                      onClick={() => setPreviewOrder({ order, mode: 'clean-export' })}
                      className="min-h-[44px] px-3.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-[#E8DFD2] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Clapperboard className="w-3.5 h-3.5 text-[#F8DF95]" />
                      Preview Scenes
                    </button>
                  )}

                  {hasWebsite && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenGuestView(
                          (order.websiteSlug || order.orderId).trim().toLowerCase()
                        )
                      }
                      className="min-h-[44px] px-3.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.09] text-xs font-medium text-[#E8DFD2] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#E3BF58]" />
                      {isExpressCard ? 'Preview Wedding Card' : 'Preview 3D Website'}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDeleteOrder(order.orderId)}
                  title={
                    armedDeleteOrderId === order.orderId
                      ? 'Tap again to permanently delete order'
                      : 'Delete order'
                  }
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                    armedDeleteOrderId === order.orderId
                      ? 'border-rose-500 bg-rose-600 text-white'
                      : 'border-rose-500/35 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {armedDeleteOrderId === order.orderId ? 'Confirm?' : ''}
                </button>
              </div>

              {/* Optional Backup Render Progress Bar (for custom song requests) */}
              {renderState && (
                <div
                  className={`rounded-xl border p-3 space-y-2 text-xs ${
                    renderState.phase === 'error'
                      ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      : renderState.phase === 'done'
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-[#D4AF37]/45 bg-black/45 text-[#F8DF95]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span className="truncate">{renderState.label}</span>
                    <span className="font-mono tabular-nums shrink-0">
                      {renderState.phase === 'rendering'
                        ? `${renderState.pct}%`
                        : renderState.phase === 'done'
                          ? '100%'
                          : 'Error'}
                    </span>
                  </div>

                  {renderState.phase !== 'error' && (
                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${
                          renderState.phase === 'done'
                            ? 'bg-emerald-400'
                            : 'bg-gradient-to-r from-[#D4AF37] to-[#FFF0BE]'
                        }`}
                        style={{ width: `${Math.max(3, renderState.pct)}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Shareable 3D Website Link once Approved */}
              {isApproved && hasWebsite && (
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10.5px] uppercase tracking-wider font-semibold text-emerald-300">
                      Watermark-Free Shareable Link Active in “My Invite”
                    </p>
                    <p className="font-mono text-xs text-[#FFF8EB] truncate mt-0.5">
                      {generatedShareUrl}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyOrderShareUrl(order.orderId)}
                    className="min-h-[34px] px-3 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/45 border border-emerald-400/40 text-xs font-semibold text-emerald-100 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedOrderShareId === order.orderId ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Link
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })()}
      </article>
    );
  };

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-screen studio-canvas text-[#F5F0E6] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-[#0B0A09]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackStudio}
              className="min-h-[40px] px-3 rounded-xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-[#D5CEC2] inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Storefront
            </button>
            <h1 className="font-serif text-lg sm:text-2xl font-semibold truncate">
              InviteCraft Pro · Admin Approval
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playAdminChime();
              }}
              title={soundEnabled ? 'Mute incoming order chime' : 'Enable incoming order chime'}
              className="min-h-[40px] px-3 rounded-xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.08] text-xs text-[#D5CEC2] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[#E3BF58]" />
                  <span className="hidden sm:inline">Chime On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-[#8C8478]" />
                  <span className="hidden sm:inline">Muted</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setAuthenticated(false)}
              className="min-h-[40px] px-3.5 rounded-xl border border-white/12 text-xs font-medium text-[#C9C1B6] hover:bg-white/5 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-6">
        {/* 4-Column KPI Summary Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-xs text-[#A89F92]">Pending Approval</p>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F8DF95]">
              {pendingOrders.length}
            </p>
            <p className="text-[11px] text-[#8C8478]">Awaiting 1-tap UTR approval</p>
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-xs text-[#A89F92]">Approved Orders</p>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-emerald-400">
              {approvedOrders.length}
            </p>
            <p className="text-[11px] text-[#8C8478]">Unlocked in My Invite</p>
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-xs text-[#A89F92]">Approved Revenue</p>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#E3BF58]">
              ₹{confirmedEarnings.toLocaleString('en-IN')}
            </p>
            <p className="text-[11px] text-[#8C8478]">Across Video, Website &amp; Combo</p>
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-1">
            <p className="text-xs text-[#A89F92]">Live Invites / RSVPs</p>
            <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-[#F5F0E6]">
              {invites.length}
              <span className="text-sm text-[#8C8478] font-normal"> · {totalRsvpCount} RSVPs</span>
            </p>
            <p className="text-[11px] text-[#8C8478]">Hosted 3D websites</p>
          </div>
        </section>

        {/* Controls Bar: Pending Approval / Approved / Live Invites Tabs + Search */}
        <section className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10 overflow-x-auto thin-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-[#D4AF37] text-[#14110E]'
                  : 'text-[#C9C1B6] hover:text-white'
              }`}
            >
              Pending Approval ({pendingOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('approved')}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'approved'
                  ? 'bg-emerald-500 text-[#0B1510]'
                  : 'text-[#C9C1B6] hover:text-white'
              }`}
            >
              Approved ({approvedOrders.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('invites')}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'invites'
                  ? 'bg-white/15 text-white'
                  : 'text-[#C9C1B6] hover:text-white'
              }`}
            >
              Live Invites &amp; RSVPs ({invites.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('support')}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'support'
                  ? 'bg-[#D4AF37] text-[#14110E]'
                  : 'text-[#C9C1B6] hover:text-white'
              }`}
            >
              <span>Support Inbox</span>
              {openSupportCount > 0 && (
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center ${
                    activeTab === 'support'
                      ? 'bg-[#14110E] text-[#F3D06B]'
                      : 'bg-rose-500 text-white'
                  }`}
                >
                  {openSupportCount}
                </span>
              )}
            </button>
            {requests.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('legacy-utr')}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'legacy-utr'
                    ? 'bg-white/15 text-white'
                    : 'text-[#A89F92] hover:text-white'
                }`}
              >
                Legacy UTR ({requests.length})
              </button>
            )}
          </div>

          <div className="relative flex-1 lg:max-w-md">
            <Search className="w-4 h-4 text-[#8C8478] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order ID, Mobile, 12-digit UTR, or Couple..."
              className="w-full min-h-[42px] rounded-xl bg-black/40 border border-white/12 focus:border-[#D4AF37] pl-10 pr-3.5 text-xs text-[#F5F0E6] outline-none"
            />
          </div>
        </section>

        {/* TAB 1: PENDING APPROVAL ORDERS */}
        {activeTab === 'pending' && (
          <section className="space-y-4">
            {visiblePendingOrders.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
                <p className="font-serif text-2xl text-[#F5F0E6]">No Pending Orders</p>
                <p className="text-xs text-[#A89F92] max-w-md mx-auto">
                  When a customer submits their 10-digit Mobile Number &amp; 12-digit UPI UTR at
                  checkout, their order appears here live with a 1-tap Approve Payment button.
                </p>
              </div>
            ) : (
              visiblePendingOrders.map(renderOrderCard)
            )}
          </section>
        )}

        {/* TAB 2: APPROVED ORDERS */}
        {activeTab === 'approved' && (
          <section className="space-y-4">
            {visibleApprovedOrders.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
                <p className="font-serif text-2xl text-[#F5F0E6]">No Approved Orders Yet</p>
                <p className="text-xs text-[#A89F92]">
                  Approved orders move here automatically and unlock instantly inside the
                  customer&apos;s “My Invite” portal.
                </p>
              </div>
            ) : (
              visibleApprovedOrders.map(renderOrderCard)
            )}
          </section>
        )}

        {/* TAB 3: LIVE INVITATIONS & RSVP MANAGER */}
        {activeTab === 'invites' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 glass-panel rounded-2xl overflow-hidden">
              {filteredInvites.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <p className="font-serif text-2xl text-[#F5F0E6]">No Invitations Found</p>
                  <p className="text-xs text-[#A89F92]">
                    Save an invitation in Creator Studio to manage it here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {filteredInvites.map((inv) => {
                    const rsvpEntries = inv.rsvps ? Object.values(inv.rsvps) : [];
                    const pondBlessings = inv.blessings ? Object.values(inv.blessings) : [];
                    const guestHeadcount = rsvpEntries
                      .filter((r) => r.status === 'attending')
                      .reduce((sum, r) => sum + (r.guestCount || 1), 0);
                    const isSelected = selectedInviteSlug === inv.slug;

                    return (
                      <div
                        key={inv.slug}
                        className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                          isSelected ? 'bg-[#C9A45C]/10' : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-serif text-xl font-semibold text-[#F5F0E6] truncate">
                              {inv.coupleNames}
                            </p>
                            <span
                              className={`text-[11px] font-medium ${
                                inv.isUnlocked ? 'text-emerald-400' : 'text-[#E3BF58]'
                              }`}
                            >
                              {inv.isUnlocked ? 'Unlocked' : 'Preview Mode'}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9A9184]">
                            <span className="font-mono text-[#D5CEC2]">{inv.slug}</span>
                            <span aria-hidden="true">·</span>
                            <span>{inv.theme}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {rsvpEntries.length} RSVPs ({guestHeadcount} attending)
                              {pondBlessings.length > 0 ? ` · ${pondBlessings.length} Diyas` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setSelectedInviteSlug(inv.slug)}
                            className="min-h-[36px] px-3 rounded-lg border border-white/12 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-[#F5F0E6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Users className="w-3.5 h-3.5 text-[#E3BF58]" />
                            RSVPs
                          </button>

                          <button
                            type="button"
                            onClick={() => setInviteUnlockStatus(inv.slug, !inv.isUnlocked)}
                            className="min-h-[36px] px-3 rounded-lg border border-white/12 hover:bg-white/[0.08] text-xs font-medium text-[#D5CEC2] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            {inv.isUnlocked ? (
                              <>
                                <Lock className="w-3.5 h-3.5" />
                                Lock
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                                Unlock
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenGuestView(inv.slug)}
                            aria-label={`Open live invite ${inv.slug}`}
                            className="min-h-[36px] min-w-[36px] rounded-lg border border-white/12 hover:bg-white/[0.08] text-[#E3BF58] flex items-center justify-center cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteInvite(inv.slug)}
                            className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                              armedDeleteSlug === inv.slug
                                ? 'border-rose-500 bg-rose-600 text-white'
                                : 'border-white/12 text-[#9A9184] hover:text-rose-400 hover:border-rose-500/35'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {armedDeleteSlug === inv.slug ? 'Confirm' : ''}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Live RSVP & Blessings Inspector */}
            <div className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
              {!selectedInvite ? (
                <div className="py-10 text-center space-y-2">
                  <Users className="w-7 h-7 text-[#8C8478] mx-auto" />
                  <p className="font-serif text-xl text-[#F5F0E6]">Guest RSVP Inspector</p>
                  <p className="text-xs text-[#9A9184]">
                    Select any invitation on the left to inspect its live RSVP guest list,
                    blessings, and export CSV.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                    <div>
                      <h2 className="font-serif text-2xl text-[#F5F0E6]">
                        {selectedInvite.coupleNames}
                      </h2>
                      <p className="font-mono text-xs text-[#E3BF58]">{selectedInvite.slug}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleExportRsvpCsv(selectedInvite)}
                      className="min-h-[36px] px-3 rounded-lg bg-[#D4AF37] text-[#14110E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#E2C258] cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  </div>

                  {(() => {
                    const rsvpEntries = selectedInvite.rsvps
                      ? Object.values(selectedInvite.rsvps).map((r) => ({
                          id: r.id,
                          guestName: r.guestName,
                          message: r.message,
                          createdAt: r.createdAt,
                          kind: r.status as 'attending' | 'unable' | 'blessing' | 'diya',
                          guestCount: r.guestCount,
                        }))
                      : [];
                    const diyaEntries = selectedInvite.blessings
                      ? Object.values(selectedInvite.blessings).map((b) => ({
                          id: b.id,
                          guestName: b.guestName,
                          message: b.message,
                          createdAt: b.createdAt,
                          kind: 'diya' as const,
                          guestCount: 0,
                        }))
                      : [];
                    const entries = [...rsvpEntries, ...diyaEntries].sort(
                      (a, b) => b.createdAt - a.createdAt
                    );
                    if (entries.length === 0) {
                      return (
                        <p className="text-xs text-[#9A9184] py-6 text-center">
                          No guest RSVPs or lotus diya blessings submitted yet.
                        </p>
                      );
                    }
                    return (
                      <div className="max-h-[460px] overflow-y-auto thin-scrollbar space-y-2.5 pr-1">
                        {entries.map((entry) => (
                          <div
                            key={entry.id}
                            className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#F5F0E6]">
                                {entry.guestName}
                              </span>
                              <span
                                className={`text-[11px] font-medium tabular-nums ${
                                  entry.kind === 'attending'
                                    ? 'text-emerald-400'
                                    : entry.kind === 'diya'
                                    ? 'text-amber-300'
                                    : entry.kind === 'blessing'
                                    ? 'text-[#E3BF58]'
                                    : 'text-[#9A9184]'
                                }`}
                              >
                                {entry.kind === 'attending'
                                  ? `Attending · ${entry.guestCount}`
                                  : entry.kind === 'diya'
                                  ? 'Lotus Diya'
                                  : entry.kind === 'blessing'
                                  ? 'Blessing / Wish'
                                  : 'Unable to Attend'}
                              </span>
                            </div>
                            <p className="text-xs text-[#B8AFA3] leading-relaxed">
                              “{entry.message}”
                            </p>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          </section>
        )}

        {/* TAB 4: LEGACY UTR REQUESTS (BACKWARD COMPATIBILITY) */}
        {activeTab === 'legacy-utr' && (
          <section className="glass-panel rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#9A9184]">
                    <th className="py-3.5 px-5 font-medium">UTR Number</th>
                    <th className="py-3.5 px-4 font-medium">Invitation / Slug</th>
                    <th className="py-3.5 px-4 font-medium text-right">Amount</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                    <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {requests.map((req) => (
                    <tr key={req.utr} className="hover:bg-white/[0.02]">
                      <td className="py-3.5 px-5 font-mono tabular-nums text-[#E3BF58]">
                        {req.utr}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#F5F0E6]">{req.coupleNames}</div>
                        <div className="font-mono text-[11px] text-[#9A9184]">{req.slug}</div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#F5F0E6]">
                        ₹{req.amount}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 capitalize font-medium ${
                            req.status === 'approved'
                              ? 'text-emerald-400'
                              : req.status === 'rejected'
                                ? 'text-rose-400'
                                : 'text-[#E3BF58]'
                          }`}
                        >
                          {req.status === 'approved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {req.status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          {req.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={busyUtr === req.utr}
                              onClick={() => handleApproveLegacyUtr(req)}
                              className="min-h-[34px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          {req.status === 'pending' && (
                            <button
                              type="button"
                              disabled={busyUtr === req.utr}
                              onClick={() => handleRejectLegacyUtr(req.utr)}
                              className="min-h-[34px] px-3 rounded-lg border border-rose-500/35 text-rose-400 text-xs cursor-pointer"
                            >
                              Reject
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyUtr === req.utr}
                            onClick={() => handleDeleteLegacyUtr(req.utr)}
                            className="min-h-[34px] px-2.5 rounded-lg border border-rose-500/35 text-rose-400 text-xs inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {armedDeleteUtr === req.utr ? 'Confirm?' : ''}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 5: SUPPORT INBOX */}
        {activeTab === 'support' && (
          <section className="space-y-4">
            {visibleSupportTickets.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
                <p className="font-serif text-2xl text-[#F5F0E6]">No Support Messages Yet</p>
                <p className="text-xs text-[#A89F92] max-w-md mx-auto">
                  When visitors tap &ldquo;Message Us Directly&rdquo; inside the Support drawer,
                  their threads appear here live for instant replies.
                </p>
              </div>
            ) : (
              visibleSupportTickets.map((ticket) => {
                const statusBadge =
                  ticket.status === 'replied'
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                    : ticket.status === 'resolved'
                      ? 'bg-white/10 border-white/15 text-[#B8AFA3]'
                      : 'bg-[#D4AF37]/20 border-[#D4AF37]/45 text-[#F8DF95]';
                const statusLabel =
                  ticket.status === 'replied'
                    ? 'Replied'
                    : ticket.status === 'resolved'
                      ? 'Resolved'
                      : 'Open';
                const draft = supportReplyDrafts[ticket.ticketId] || '';
                const isBusy = busySupportId === ticket.ticketId;

                return (
                  <div
                    key={ticket.ticketId}
                    className="glass-panel rounded-2xl p-5 border border-white/10 space-y-4"
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-xl text-[#F5F0E6] font-medium">
                            {ticket.name}
                          </h3>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white/8 text-[#C9C1B6]">
                            {ticket.ticketId}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusBadge}`}
                          >
                            {statusLabel}
                          </span>
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-white/8 text-[#E3BF58]">
                            {ticket.lang}
                          </span>
                          <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/8 text-[#C9C1B6]">
                            {ticket.tradition}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8AFA3]">
                          <span className="text-[#F5F0E6] font-medium break-all">
                            {ticket.contact}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopySupportContact(ticket)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/15 text-[11px] text-[#E3BF58] cursor-pointer"
                          >
                            {copiedContactId === ticket.ticketId ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy
                              </>
                            )}
                          </button>
                          <span className="text-[#787066]">
                            · {new Date(ticket.updatedAt ?? ticket.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleResolveTicket(ticket)}
                          className="min-h-[36px] px-3 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-[#F5F0E6] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          {ticket.status === 'resolved' ? 'Reopen' : 'Mark Resolved'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteSupportTicket(ticket.ticketId)}
                          className={`min-h-[36px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                            armedDeleteTicketId === ticket.ticketId
                              ? 'border-rose-400 bg-rose-500/25 text-rose-100'
                              : 'border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {armedDeleteTicketId === ticket.ticketId ? 'Confirm?' : 'Delete'}
                        </button>
                      </div>
                    </div>

                    {ticket.botContext && (
                      <p className="text-[11px] text-[#A89F92] bg-black/30 border border-white/8 rounded-lg px-3 py-1.5">
                        <span className="text-[#E3BF58] font-semibold">Bot context:</span>{' '}
                        {ticket.botContext}
                      </p>
                    )}

                    {/* Full Chat Thread */}
                    <div className="rounded-xl bg-black/35 border border-white/8 p-3.5 max-h-64 overflow-y-auto space-y-2.5">
                      {ticket.messages.map((m, idx) => (
                        <div
                          key={`${m.at}-${idx}`}
                          className={`flex flex-col ${
                            m.sender === 'admin' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <span className="text-[10px] text-[#8C8478] mb-0.5 px-1">
                            {m.sender === 'admin' ? 'You (Admin)' : ticket.name} ·{' '}
                            {new Date(m.at).toLocaleTimeString([], {
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </span>
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-line break-words ${
                              m.sender === 'admin'
                                ? 'bg-[#D4AF37] text-[#14110E] font-medium rounded-br-sm'
                                : 'bg-white/10 text-[#F5F0E6] border border-white/10 rounded-bl-sm'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Inline Reply Input */}
                    <form
                      onSubmit={(e) => handleReplySupportTicket(e, ticket.ticketId)}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) =>
                          setSupportReplyDrafts((prev) => ({
                            ...prev,
                            [ticket.ticketId]: e.target.value,
                          }))
                        }
                        placeholder="Write a live reply to this visitor..."
                        className="flex-1 min-h-[40px] rounded-xl bg-black/45 border border-white/15 focus:border-[#D4AF37] px-3.5 text-xs text-[#F5F0E6] placeholder:text-[#787066] outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isBusy || !draft.trim()}
                        className="min-h-[40px] px-4 rounded-xl bg-[#D4AF37] hover:bg-[#E2C258] disabled:opacity-50 text-[#14110E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Reply
                      </button>
                    </form>
                  </div>
                );
              })
            )}
          </section>
        )}
      </main>

      {/* CLEAN FULLSCREEN EXPORT OVERLAY FOR RECORDING CUSTOMER'S PERSONALIZED 4-SCENE VIDEO */}
      {previewOrder && (
        <VideoFullscreenOverlay
          video={HINDU_VIDEO_INVITES[0]}
          customData={buildCustomDataFromOrder(previewOrder.order)}
          mode={previewOrder.mode}
          onClose={() => setPreviewOrder(null)}
          onSwitchMode={(mode) =>
            setPreviewOrder((prev) => (prev ? { ...prev, mode } : null))
          }
        />
      )}

      {/* INCOMING REAL-TIME ORDER NOTIFICATION POPUP */}
      {incomingOrderPopup && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel-gold rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#E3BF58] flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="font-serif text-2xl text-[#F5F0E6] leading-tight">
                    New UPI Order Received
                  </h2>
                  <p className="text-xs text-[#B8AFA3]">
                    {incomingOrderPopup.orderId} · ₹{incomingOrderPopup.amount}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIncomingOrderPopup(null)}
                aria-label="Dismiss popup"
                className="min-h-[36px] min-w-[36px] rounded-lg text-[#9A9184] hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-black/45 border border-white/10 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#9A9184]">Couple</span>
                <span className="text-[#F5F0E6] font-semibold">
                  {incomingOrderPopup.coupleNames}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9A9184]">Mobile</span>
                <span className="font-mono text-[#F5F0E6]">
                  +91 {incomingOrderPopup.customerMobile}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9A9184]">12-Digit UTR</span>
                <span className="font-mono text-sm font-semibold text-[#E3BF58] tabular-nums">
                  {incomingOrderPopup.utr}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9A9184]">Order Type</span>
                <span className="text-[#F5F0E6]">{incomingOrderPopup.tierLabel}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  const order = incomingOrderPopup;
                  setIncomingOrderPopup(null);
                  setPreviewOrder({ order, mode: 'clean-export' });
                }}
                className="min-h-[44px] rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/10 text-[#F8DF95] hover:bg-[#D4AF37]/20 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Clapperboard className="w-4 h-4" />
                Clean Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('pending');
                  setIncomingOrderPopup(null);
                }}
                className="min-h-[44px] rounded-xl bg-[#D4AF37] hover:bg-[#E2C258] text-[#14110E] text-xs font-bold cursor-pointer"
              >
                Review Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
