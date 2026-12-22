import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Film,
  Globe,
  Music2,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { CustomerOrder, InvitationData, PaymentRequest } from '../types';
import { buildInviteShareUrl, buildOrderInviteShareUrl } from '../config';
import {
  buildHostWhatsAppMessage,
  buildWhatsAppShareUrl,
  downloadWhatsAppQrPoster,
  loadRecoverySession,
  loadSavedOrderIds,
  sanitizeSlug,
  saveOrderIdToWallet,
  saveRecoverySession,
} from '../utils/inviteTools';
import {
  renderOrderVideoToBlob,
  triggerBlobDownload,
} from '../utils/canvasVideoRenderer';
import {
  renderExpressCardToPng,
  resolveExpressCardFromOrder,
} from '../utils/expressCardPngRenderer';
import {
  fetchInvitationBySlug,
  fetchOrderById,
  fetchPaymentRequestByUtr,
  findLatestPaymentRequestBySlug,
  findOrdersByQuery,
  subscribeInvitation,
  subscribeOrderById,
  subscribePaymentRequest,
} from '../services/db';

interface MyInviteModalProps {
  initialOrderId?: string | null;
  onClose: () => void;
  onOpenGuestView: (slug: string) => void;
  onLoadIntoEditor: (invite: InvitationData) => void;
  onRequestUnlock?: (invite: InvitationData) => void;
}

export function getInAppBrowserInfo(): {
  isInApp: boolean;
  isAndroid: boolean;
  isIOS: boolean;
} {
  if (typeof navigator === 'undefined') {
    return { isInApp: false, isAndroid: false, isIOS: false };
  }
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isKnownInApp = /(Instagram|FBAN|FBAV|FB_IAB|musical_ly|Snapchat)/i.test(ua);
  const isAndroidWebView = /;\s*wv\)/i.test(ua);
  const isIOSMissingSafari = isIOS && !/Safari\//i.test(ua);

  return {
    isInApp: isKnownInApp || isAndroidWebView || isIOSMissingSafari,
    isAndroid,
    isIOS,
  };
}

export function isInAppBrowser(): boolean {
  return getInAppBrowserInfo().isInApp;
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea fallback
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export const MyInviteModal: React.FC<MyInviteModalProps> = ({
  initialOrderId,
  onClose,
  onOpenGuestView,
  onLoadIntoEditor,
  onRequestUnlock,
}) => {
  const savedSession = loadRecoverySession();
  const [query, setQuery] = useState(initialOrderId || '');
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Unified Customer Orders (/orders/{orderId})
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [copiedOrderLinkId, setCopiedOrderLinkId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [renderStates, setRenderStates] = useState<
    Record<
      string,
      {
        phase: 'rendering' | 'done' | 'error';
        pct: number;
        label: string;
        filename?: string;
      }
    >
  >({});

  // Legacy Invitation / UTR state (preserved for website drafts & QR poster download)
  const [foundInvite, setFoundInvite] = useState<InvitationData | null>(null);
  const [foundRequest, setFoundRequest] = useState<PaymentRequest | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [activeUtr, setActiveUtr] = useState<string | null>(null);

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [downloadingPoster, setDownloadingPoster] = useState(false);
  const [downloadingExpressId, setDownloadingExpressId] = useState<string | null>(null);
  const [copiedEscapeOrderId, setCopiedEscapeOrderId] = useState<string | null>(null);
  const inAppBrowser = useMemo(() => getInAppBrowserInfo(), []);

  const handleDownloadExpressPng = async (order: CustomerOrder) => {
    setDownloadingExpressId(order.orderId);
    try {
      const cardData = resolveExpressCardFromOrder(order);
      await renderExpressCardToPng(cardData, `InviteCraft-Card-${order.orderId}`);
    } catch {
      setErrorMsg('Unable to generate card PNG right now. Please try again.');
    } finally {
      setDownloadingExpressId(null);
    }
  };

  const upsertOrders = (incoming: CustomerOrder[]) => {
    setOrders((prev) => {
      const map = new Map<string, CustomerOrder>();
      for (const item of prev) {
        if (item?.orderId && typeof item.orderId === 'string') {
          map.set(item.orderId.toUpperCase(), item);
        }
      }
      for (const item of incoming) {
        if (item?.orderId && typeof item.orderId === 'string') {
          map.set(item.orderId.toUpperCase(), item);
        }
      }
      return Array.from(map.values()).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    });
  };

  // Auto-load saved orders from browser wallet + initialOrderId on open
  useEffect(() => {
    let cancelled = false;
    const savedIds = loadSavedOrderIds();
    const idsToLoad = Array.from(
      new Set([
        ...(typeof initialOrderId === 'string' && initialOrderId.trim()
          ? [initialOrderId.trim().toUpperCase()]
          : []),
        ...savedIds,
      ])
    ).filter(Boolean);

    if (idsToLoad.length > 0) {
      Promise.all(idsToLoad.map((id) => fetchOrderById(id)))
        .then((results) => {
          if (cancelled) return;
          const valid = results.filter(
            (o): o is CustomerOrder => Boolean(o && typeof o.orderId === 'string' && o.orderId)
          );
          if (valid.length > 0) {
            upsertOrders(valid);
          }
        })
        .catch(() => {
          // Ignore transient offline error
        });
    } else if (savedSession?.utr || savedSession?.slug) {
      // Fall back to legacy recovery session if no wallet orders exist yet
      void performLookup(savedSession.utr || savedSession.slug || '', true);
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrderId]);

  // Live-subscribe to all visible orders so Admin Approval flips badges & unlocks downloads immediately
  const orderIdsKey = useMemo(
    () =>
      orders
        .filter((o): o is CustomerOrder => Boolean(o && typeof o.orderId === 'string' && o.orderId))
        .map((o) => o.orderId.toUpperCase())
        .sort()
        .join(','),
    [orders]
  );

  useEffect(() => {
    if (!orderIdsKey) return;
    const ids = orderIdsKey.split(',').filter(Boolean);
    const unsubs = ids.map((id) =>
      subscribeOrderById(id, (updated) => {
        if (!updated || typeof updated.orderId !== 'string' || !updated.orderId) return;
        const updatedKey = updated.orderId.toUpperCase();
        setOrders((prev) => {
          const exists = prev.some(
            (o) => typeof o?.orderId === 'string' && o.orderId.toUpperCase() === updatedKey
          );
          if (!exists) return prev;
          return prev.map((o) =>
            typeof o?.orderId === 'string' && o.orderId.toUpperCase() === updatedKey ? updated : o
          );
        });
      })
    );
    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [orderIdsKey]);

  const performLookup = async (rawInput: string, silent = false) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      if (!silent) {
        setErrorMsg('Enter your Order ID (e.g. ICP-4821), 10-digit Mobile Number, or Invite Slug.');
      }
      return;
    }

    setSearching(true);
    setErrorMsg(null);

    try {
      // 1. First search unified /orders by Order ID, 10-digit Mobile, 12-digit UTR, or websiteSlug
      const matchedOrders = await findOrdersByQuery(trimmed);
      if (matchedOrders.length > 0) {
        matchedOrders.forEach((o) => saveOrderIdToWallet(o.orderId));
        upsertOrders(matchedOrders);

        // If any matched order has a websiteSlug, also load its live invitation for QR/Editor actions
        const slugOrder = matchedOrders.find((o) => o.websiteSlug);
        if (slugOrder?.websiteSlug) {
          const inv = await fetchInvitationBySlug(slugOrder.websiteSlug);
          if (inv) {
            setFoundInvite(inv);
            setActiveSlug(inv.slug);
          }
        }
        return;
      }

      // 2. Fallback: Legacy Invite Slug or 12-digit UTR lookup
      const digitsOnly = trimmed.replace(/\s+/g, '');
      const isUtrQuery = /^\d{12}$/.test(digitsOnly);

      if (isUtrQuery) {
        const req = await fetchPaymentRequestByUtr(digitsOnly);
        if (!req) {
          if (!silent) {
            setErrorMsg(
              `No order found for "${trimmed}". Please check your Order ID (ICP-XXXX), 10-digit Mobile Number, or 12-digit UTR.`
            );
          }
          return;
        }
        setFoundRequest(req);
        setActiveUtr(req.utr);

        const inv = await fetchInvitationBySlug(req.slug);
        if (inv) {
          setFoundInvite(inv);
          setActiveSlug(inv.slug);
          saveRecoverySession({
            slug: inv.slug,
            utr: req.utr,
            coupleNames: inv.coupleNames,
          });
        } else {
          setActiveSlug(req.slug);
          saveRecoverySession({
            slug: req.slug,
            utr: req.utr,
            coupleNames: req.coupleNames,
          });
        }
      } else {
        const slugQuery = sanitizeSlug(trimmed.replace(/^.*\?invite=/i, ''));
        if (!slugQuery) {
          if (!silent) {
            setErrorMsg('Please enter a valid Order ID (ICP-XXXX), 10-digit Mobile Number, or Invite Slug.');
          }
          return;
        }
        const inv = await fetchInvitationBySlug(slugQuery);
        const latestReq = await findLatestPaymentRequestBySlug(slugQuery);

        if (!inv && !latestReq) {
          if (!silent) {
            setErrorMsg(
              `No order or invitation found for "${trimmed}". Check your Order ID (ICP-XXXX) or 10-digit Mobile Number.`
            );
          }
          return;
        }

        if (inv) {
          setFoundInvite(inv);
          setActiveSlug(inv.slug);
        } else if (latestReq) {
          setActiveSlug(latestReq.slug);
        }

        if (latestReq) {
          setFoundRequest(latestReq);
          setActiveUtr(latestReq.utr);
        }

        saveRecoverySession({
          slug: inv?.slug || latestReq?.slug || slugQuery,
          utr: latestReq?.utr,
          coupleNames: inv?.coupleNames || latestReq?.coupleNames,
        });
      }
    } catch {
      if (!silent) {
        setErrorMsg('Could not check your order status right now. Please try again.');
      }
    } finally {
      setSearching(false);
    }
  };

  // Keep live RTDB subscriptions active for legacy invite/request records
  useEffect(() => {
    if (!activeSlug) return;
    const unsub = subscribeInvitation(activeSlug, (inv) => {
      if (inv) setFoundInvite(inv);
    });
    return () => unsub();
  }, [activeSlug]);

  useEffect(() => {
    if (!activeUtr) return;
    const unsub = subscribePaymentRequest(activeUtr, (req) => {
      if (req) setFoundRequest(req);
    });
    return () => unsub();
  }, [activeUtr]);

  const handleCopyOrderShareUrl = async (order: CustomerOrder) => {
    try {
      await navigator.clipboard.writeText(buildOrderInviteShareUrl(order.orderId));
      setCopiedOrderLinkId(order.orderId);
      window.setTimeout(() => setCopiedOrderLinkId(null), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyOrderCode = async (orderId: string) => {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopiedOrderId(orderId);
      window.setTimeout(() => setCopiedOrderId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleOpenExternalBrowser = (fallbackShareUrl: string) => {
    if (typeof window === 'undefined') return;
    const currentUrl = window.location.href || fallbackShareUrl;
    if (inAppBrowser.isIOS) {
      window.location.href = `instagram://extbrowser/?url=${encodeURIComponent(currentUrl)}`;
      return;
    }
    const stripped = currentUrl.replace(/^https?:\/\//i, '');
    window.location.href = `intent://${stripped}#Intent;scheme=https;package=com.android.chrome;end`;
  };

  const handleCopyEscapeUrl = async (orderId: string, fallbackShareUrl: string) => {
    const currentUrl =
      typeof window !== 'undefined' && window.location.href
        ? window.location.href
        : fallbackShareUrl;
    const copied = await copyTextWithFallback(currentUrl);
    if (copied) {
      setCopiedEscapeOrderId(orderId);
      window.setTimeout(() => {
        setCopiedEscapeOrderId((prev) => (prev === orderId ? null : prev));
      }, 3200);
    }
  };

  const handleGenerateAndDownloadVideo = async (order: CustomerOrder) => {
    const current = renderStates[order.orderId];
    if (current?.phase === 'rendering') return;

    setRenderStates((prev) => ({
      ...prev,
      [order.orderId]: {
        phase: 'rendering',
        pct: 0,
        label: 'Preparing 1080×1920 HD invitation video...',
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

      const honestDoneLabel = inAppBrowser.isInApp
        ? 'If no download appeared, tap ⋮ → Open in external browser and try again.'
        : 'MP4 ready — download started. Check your Downloads folder.';

      setRenderStates((prev) => ({
        ...prev,
        [order.orderId]: {
          phase: 'done',
          pct: 100,
          label: honestDoneLabel,
          filename: rendered.filename,
        },
      }));
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not render the video on this browser. Please try again in Chrome or Safari.';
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

  const handleCopyLink = async () => {
    if (!foundInvite) return;
    try {
      await navigator.clipboard.writeText(buildInviteShareUrl(foundInvite.slug));
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyMessage = async () => {
    if (!foundInvite) return;
    try {
      await navigator.clipboard.writeText(buildHostWhatsAppMessage(foundInvite));
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadPoster = async () => {
    if (!foundInvite) return;
    setDownloadingPoster(true);
    try {
      await downloadWhatsAppQrPoster(foundInvite);
    } finally {
      setDownloadingPoster(false);
    }
  };

  const shareUrl = foundInvite ? buildInviteShareUrl(foundInvite.slug) : '';
  const isUnlocked = Boolean(foundInvite?.isUnlocked);

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-invite-modal-title"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto thin-scrollbar rounded-2xl border border-[#D4AF37]/55 bg-gradient-to-b from-[#210A0E] via-[#150609] to-[#0E0406] text-[#FAF5EB] shadow-[0_32px_90px_-14px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#D4AF37]/25 bg-[#1B070B]/95 backdrop-blur-md">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.2em] uppercase text-[#F3D06B]">
              InviteCraft Pro · Order &amp; Download Portal
            </p>
            <h2
              id="my-invite-modal-title"
              className="font-serif text-2xl sm:text-3xl text-[#FFF8EB] leading-tight"
            >
              My Invite
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] rounded-full border border-[#D4AF37]/35 bg-white/5 text-[#F3D06B] hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Unified Order ID / Mobile Number Lookup Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void performLookup(query);
            }}
            className="space-y-2"
          >
            <label
              htmlFor="recovery-lookup-input"
              className="block text-xs font-semibold text-[#F3D06B]"
            >
              Track by Order ID or 10-Digit Mobile Number
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#B89F84] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="recovery-lookup-input"
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="e.g. ICP-4821 or 9876543210"
                  className="w-full min-h-[46px] rounded-xl bg-black/45 border border-[#D4AF37]/40 focus:border-[#F8DF95] pl-10 pr-3.5 font-mono text-sm text-[#FFF8EB] placeholder:text-[#8E7762] outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#22060A] text-sm font-bold hover:brightness-105 disabled:opacity-50 transition-all cursor-pointer whitespace-nowrap"
              >
                {searching ? 'Checking...' : 'Check Status'}
              </button>
            </div>
            <p className="text-[11px] text-[#B8A28B]">
              Orders placed on this device load automatically below. Status updates live the moment your payment is verified.
            </p>
          </form>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* UNIFIED ORDERS LIST (/orders/{orderId}) */}
          {orders.length > 0 && (
            <div className="space-y-4">
              {orders.map((order) => {
                const isApproved = order.status === 'approved';
                const isExpressCard = order.orderType === 'express99';
                const needsVideoDownload =
                  order.orderType === 'video' || order.orderType === 'combo';
                const hasWebsiteLink =
                  order.orderType === 'website' || order.orderType === 'combo';
                const orderShareUrl = buildOrderInviteShareUrl(order.orderId);
                const renderState = renderStates[order.orderId];
                const isRendering = renderState?.phase === 'rendering';
                const isDownloadingPng = downloadingExpressId === order.orderId;

                return (
                  <article
                    key={order.orderId}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
                      isApproved
                        ? 'border-emerald-400/45 bg-gradient-to-br from-emerald-950/35 via-[#18080B] to-[#110507]'
                        : 'border-[#D4AF37]/45 bg-gradient-to-br from-[#2B0E14]/90 via-[#19070B] to-[#120407]'
                    }`}
                  >
                    {/* Top Row: Status Badge + Order ID */}
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div>
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approved &amp; Ready!
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#F3D06B]/55 text-[#F8DF95] text-xs font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            Payment Under Verification • Preparing Your HD Invite
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyOrderCode(order.orderId)}
                          title="Copy Order ID"
                          className="px-2.5 py-1 rounded-lg bg-black/45 border border-[#D4AF37]/30 font-mono text-xs text-[#F3D06B] inline-flex items-center gap-1.5 hover:border-[#F8DF95] cursor-pointer"
                        >
                          <span>{order.orderId}</span>
                          {copiedOrderId === order.orderId ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3 opacity-75" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Couple & Order Summary */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-white/10">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-[11px] text-[#D8C1A3]">
                          {order.orderType === 'video' ? (
                            <Film className="w-3.5 h-3.5 text-[#F3D06B]" />
                          ) : order.orderType === 'combo' || isExpressCard ? (
                            <Sparkles className="w-3.5 h-3.5 text-[#F3D06B]" />
                          ) : (
                            <Globe className="w-3.5 h-3.5 text-[#F3D06B]" />
                          )}
                          <span>{order.tierLabel}</span>
                        </div>
                        <h3 className="font-serif text-2xl sm:text-[26px] text-[#FFF8EB] leading-tight">
                          {order.coupleNames}
                        </h3>
                        <p className="text-xs text-[#CDB89E]">{order.templateTitle}</p>
                      </div>

                      <div className="sm:text-right">
                        <p className="font-mono tabular-nums text-lg font-bold text-[#F9DF92]">
                          ₹{Number(order.amount || 0).toLocaleString('en-IN')}
                        </p>
                        <p className="text-[11px] font-mono text-[#B7A188]">
                          UTR: {order.utr}
                        </p>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      <div>
                        <dt className="text-[#A89178] text-[11px]">Wedding Date &amp; Time</dt>
                        <dd className="text-[#FAF2E4] font-medium">
                          {order.weddingDate}
                          {order.weddingTime ? ` · ${order.weddingTime}` : ''}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#A89178] text-[11px]">Venue</dt>
                        <dd className="text-[#FAF2E4] font-medium">
                          {order.venue}
                          {order.city ? `, ${order.city}` : ''}
                        </dd>
                      </div>
                      {isExpressCard ? (
                        <div>
                          <dt className="text-[#A89178] text-[11px]">Invitation Language</dt>
                          <dd className="text-[#F8DF95] font-medium">
                            {order.languageLabel || 'English'}
                          </dd>
                        </div>
                      ) : (
                        <div>
                          <dt className="text-[#A89178] text-[11px]">Music / Song</dt>
                          <dd className="text-[#F8DF95] font-medium inline-flex items-center gap-1">
                            <Music2 className="w-3 h-3 shrink-0" />
                            <span>
                              {order.customSongRequest
                                ? `Custom: ${order.customSongRequest}`
                                : order.musicTrackName}
                            </span>
                          </dd>
                        </div>
                      )}
                      <div>
                        <dt className="text-[#A89178] text-[11px]">Customer Mobile</dt>
                        <dd className="font-mono text-[#FAF2E4]">+91 {order.customerMobile}</dd>
                      </div>
                    </dl>

                    {/* PENDING DELIVERY INFO */}
                    {!isApproved && (
                      <div className="rounded-xl border border-[#D4AF37]/30 bg-black/35 px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-[#F8DF95]">
                            Instant Unlock After UPI Verification
                          </p>
                          <p className="text-[11px] text-[#C8B49B]">
                            Once your UPI UTR is verified, your watermark-free HD invite unlocks
                            instantly right here in My Invite. Keep your Order ID{' '}
                            <span className="font-mono text-[#F8DF95]">{order.orderId}</span> handy to check back anytime.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* APPROVED & UNLOCKED ACTIONS */}
                    {isApproved && (
                      <div className="space-y-3 pt-1">
                        {needsVideoDownload && (
                          <div className="space-y-2.5">
                            {inAppBrowser.isInApp && (
                              <div className="rounded-xl border border-[#F3D06B]/65 bg-gradient-to-br from-[#3B160B]/90 via-[#280D09]/95 to-[#180708] p-3.5 space-y-2.5 shadow-[0_10px_26px_-10px_rgba(243,208,107,0.28)]">
                                <div className="flex items-start gap-2">
                                  <AlertCircle className="w-4 h-4 text-[#F6D77B] shrink-0 mt-0.5" />
                                  <div className="space-y-1 min-w-0">
                                    <p className="text-xs font-bold text-[#FFF3CE] leading-snug">
                                      Downloading from Instagram? Open in Chrome to save your MP4
                                    </p>
                                    <p className="text-[11px] text-[#E6CFA8] leading-snug">
                                      Tap ⋮ at the top right → Open in external browser (Instagram&apos;s built-in browser blocks video downloads).
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenExternalBrowser(orderShareUrl)}
                                    className="min-h-[40px] px-3.5 rounded-lg bg-gradient-to-r from-[#F6D77B] to-[#D4AF37] hover:brightness-105 text-[#22060A] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      {inAppBrowser.isIOS ? 'Open in Safari' : 'Open in Chrome'}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleCopyEscapeUrl(order.orderId, orderShareUrl)
                                    }
                                    className="min-h-[40px] px-3.5 rounded-lg border border-[#F3D06B]/55 bg-black/40 hover:bg-black/60 text-xs font-semibold text-[#FFF4D6] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    {copiedEscapeOrderId === order.orderId ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                        <span>Link Copied!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5 text-[#F6D77B] shrink-0" />
                                        <span>Copy Invite Link</span>
                                      </>
                                    )}
                                  </button>
                                </div>

                                {copiedEscapeOrderId === order.orderId ? (
                                  <p
                                    role="status"
                                    className="text-[11px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 rounded-lg px-2.5 py-1.5"
                                  >
                                    Link copied! Paste it in Chrome to download.
                                  </p>
                                ) : (
                                  <p className="text-[10.5px] text-[#D7BF9B] leading-snug">
                                    Manual fallback: Tap ⋮ → Open in external browser
                                  </p>
                                )}
                              </div>
                            )}

                            <button
                              type="button"
                              disabled={isRendering}
                              onClick={() => handleGenerateAndDownloadVideo(order)}
                              className="w-full min-h-[50px] px-5 rounded-xl bg-gradient-to-r from-[#F6D77B] via-[#E5BE52] to-[#D4AF37] hover:brightness-105 disabled:opacity-75 text-[#22060A] text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(243,208,107,0.55)] transition-all cursor-pointer"
                            >
                              <Download className="w-4 h-4" />
                              {isRendering
                                ? `Generating HD Video (${renderState.pct}%)...`
                                : renderState?.phase === 'done'
                                  ? 'Download HD Video Again'
                                  : 'Generate & Download HD Video'}
                            </button>

                            {renderState && (
                              <div
                                className={`rounded-xl border p-3 space-y-2 text-xs ${
                                  renderState.phase === 'error'
                                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                                    : renderState.phase === 'done'
                                      ? inAppBrowser.isInApp
                                        ? 'border-[#F3D06B]/55 bg-[#2A1308]/80 text-[#F8DF95]'
                                        : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                                      : 'border-[#D4AF37]/45 bg-black/45 text-[#F8DF95]'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2 font-semibold">
                                  <span className="leading-snug">{renderState.label}</span>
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
                                          ? inAppBrowser.isInApp
                                            ? 'bg-[#F3D06B]'
                                            : 'bg-emerald-400'
                                          : 'bg-gradient-to-r from-[#D4AF37] to-[#FFF0BE]'
                                      }`}
                                      style={{ width: `${Math.max(3, renderState.pct)}%` }}
                                    />
                                  </div>
                                )}

                                {renderState.phase === 'rendering' && (
                                  <p className="text-[11px] text-[#D7C3AA]">
                                    Keep this tab open for ~30 seconds while your 1080×1920 invitation with music renders straight to your device.
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {isExpressCard && (
                          <div className="space-y-3">
                            <div className="rounded-xl border border-emerald-400/30 bg-black/40 p-3.5 space-y-2.5">
                              <p className="text-[11px] font-semibold text-emerald-300">
                                Watermark-Free Shareable Wedding Card Link
                              </p>
                              <p className="font-mono text-xs text-[#F8DF95] break-all">
                                {orderShareUrl}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleCopyOrderShareUrl(order);
                                    onClose();
                                    onOpenGuestView(order.orderId.trim().toLowerCase());
                                  }}
                                  className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#22060A] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                  Open &amp; Copy Shareable Wedding Card Link
                                </button>
                                <button
                                  type="button"
                                  disabled={isDownloadingPng}
                                  onClick={() => handleDownloadExpressPng(order)}
                                  className="min-h-[44px] px-4 rounded-xl border border-[#F3D06B]/60 bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 disabled:opacity-60 text-xs font-bold text-[#F9E3A0] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5 shrink-0" />
                                  {isDownloadingPng
                                    ? 'Rendering 1080×1920 PNG...'
                                    : 'Download Card Image (PNG)'}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {hasWebsiteLink && (
                          <div className="rounded-xl border border-emerald-400/30 bg-black/40 p-3 space-y-2.5">
                            <p className="text-[11px] font-semibold text-emerald-300">
                              Watermark-Free Shareable 3D Invite Link
                            </p>
                            <p className="font-mono text-xs text-[#F8DF95] break-all">
                              {orderShareUrl}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenGuestView(order.orderId.trim().toLowerCase());
                                }}
                                className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#22060A] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                Open Shareable 3D Invite Link
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyOrderShareUrl(order)}
                                className="min-h-[42px] px-4 rounded-xl border border-[#D4AF37]/45 bg-white/5 hover:bg-white/10 text-xs font-semibold text-[#FFF8EB] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                {copiedOrderLinkId === order.orderId ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    Link Copied!
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-[#F3D06B]" />
                                    Copy Shareable 3D Invite Link
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* EMPTY STATE WHEN NO ORDERS SAVED YET */}
          {orders.length === 0 && !foundInvite && !foundRequest && !errorMsg && (
            <div className="rounded-2xl border border-[#D4AF37]/25 bg-white/[0.03] p-6 text-center space-y-2">
              <p className="font-serif text-xl text-[#FFF8EB]">No Saved Orders Yet</p>
              <p className="text-xs text-[#C8B49B] max-w-md mx-auto leading-relaxed">
                After placing a Video Invite, 3D Website, or ₹1,199 Combo order, your live status and
                HD downloads appear automatically right here. You can also search above using your
                Order ID or 10-digit Mobile Number.
              </p>
            </div>
          )}

          {/* LEGACY / LINKED 3D WEBSITE QR POSTER & EDITOR CONTROLS */}
          {foundInvite && isUnlocked && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center pt-4 border-t border-white/10">
              <div className="space-y-3.5">
                <div className="inline-flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  3D Website Invite Live · Watermark Removed
                </div>

                <div className="space-y-0.5">
                  <h3 className="font-serif text-2xl text-[#FFF8EB] leading-tight">
                    {foundInvite.coupleNames}
                  </h3>
                  <p className="text-xs text-[#B8A28B]">
                    Slug: <span className="font-mono text-[#F3D06B]">{foundInvite.slug}</span>
                  </p>
                </div>

                <div className="rounded-xl bg-black/45 border border-white/10 p-3 space-y-2">
                  <p className="text-[11px] text-[#A89178]">Shareable Website Link</p>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#F3D06B] truncate flex-1">
                      {shareUrl}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="min-h-[34px] px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-[#FFF8EB] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {copiedLink ? (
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

                <div className="space-y-2">
                  <a
                    href={buildWhatsAppShareUrl(foundInvite)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#D4AF37] text-[#14110E] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#E2C258] transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    Share on WhatsApp
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="w-full min-h-[42px] px-4 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-[#FFF8EB] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {copiedMessage ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        Invitation Message Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#F3D06B]" />
                        Copy Invitation Message
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPoster}
                    disabled={downloadingPoster}
                    className="w-full min-h-[42px] px-4 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/18 text-xs font-semibold text-[#FFF8EB] inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#F3D06B]" />
                    {downloadingPoster
                      ? 'Generating QR Poster...'
                      : 'Download WhatsApp QR Poster (.png)'}
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenGuestView(foundInvite.slug);
                      }}
                      className="min-h-[40px] px-3 rounded-xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-[#FFF8EB] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#F3D06B]" />
                      Open Live View
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadIntoEditor(foundInvite);
                        onClose();
                      }}
                      className="min-h-[40px] px-3 rounded-xl border border-white/12 bg-white/[0.03] hover:bg-white/[0.08] text-xs font-medium text-[#FFF8EB] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#F3D06B]" />
                      Edit Invite
                    </button>
                  </div>
                </div>
              </div>

              {/* QR Poster Card */}
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-b from-[#1A090D] to-[#0E0507] p-5 text-center space-y-3.5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#F3D06B]">
                  Shareable QR Poster
                </p>
                <div className="inline-block p-3 rounded-2xl bg-[#FAF6F0]">
                  <QRCodeSVG
                    value={shareUrl}
                    size={156}
                    bgColor="#FAF6F0"
                    fgColor="#14110E"
                    level="M"
                  />
                </div>
                <div className="space-y-0.5">
                  <p className="font-serif text-xl text-[#FFF8EB]">{foundInvite.coupleNames}</p>
                  <p className="text-[11px] text-[#B8A28B]">
                    Scan for full invitation, maps &amp; blessings
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* LEGACY SAVED DRAFT (ONLY IF NOT ALREADY SHOWN IN /orders) */}
          {(foundInvite || foundRequest) &&
            !isUnlocked &&
            orders.every(
              (o) => o.websiteSlug?.toLowerCase() !== (foundInvite?.slug || foundRequest?.slug)?.toLowerCase()
            ) && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold flex items-center gap-1.5">
                    {foundRequest?.status === 'rejected' ? (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-400">UTR Verification Rejected</span>
                      </>
                    ) : foundRequest?.status === 'pending' ? (
                      <>
                        <Clock className="w-4 h-4 text-[#F3D06B]" />
                        <span className="text-[#F8DF95]">
                          Payment Under Verification • Preparing Your HD Invite
                        </span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-[#B8AFA3]" />
                        <span className="text-[#D5CEC2]">Saved Draft · Preview Mode</span>
                      </>
                    )}
                  </p>
                  <h3 className="font-serif text-2xl text-[#FFF8EB]">
                    {foundInvite?.coupleNames || foundRequest?.coupleNames}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {foundInvite && (
                    <button
                      type="button"
                      onClick={() => {
                        onLoadIntoEditor(foundInvite);
                        onClose();
                      }}
                      className="min-h-[42px] px-4 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs font-semibold text-[#FFF8EB] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-[#F3D06B]" />
                      Load in Editor
                    </button>
                  )}

                  {foundInvite && onRequestUnlock && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onRequestUnlock(foundInvite);
                      }}
                      className="min-h-[42px] px-4 rounded-xl bg-[#D4AF37] text-[#14110E] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#E2C258] cursor-pointer"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      Proceed to Payment
                    </button>
                  )}
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};
