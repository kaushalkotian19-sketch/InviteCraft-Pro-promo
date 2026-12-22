import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Music2,
  QrCode,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import { CustomerOrder, UpiCheckoutDraft } from '../types';
import { APP_CONFIG } from '../config';
import {
  buildUpiPayUri,
  generateOrderId,
  saveOrderIdToWallet,
  saveRecoverySession,
} from '../utils/inviteTools';
import {
  createCustomerOrder,
  saveInvitation,
  submitUtrPaymentRequest,
} from '../services/db';

interface UpiCheckoutModalProps {
  draft: UpiCheckoutDraft;
  onClose: () => void;
  onOrderPlaced: (order: CustomerOrder) => void;
}

/**
 * Dark-Gold Two-Button In-App UPI Checkout Modal for Video Invites, 3D Websites, and ₹1,199 Combo.
 * - Button A (Primary): "Pay UPI" -> Direct mobile upi://pay deep link using existing APP_CONFIG.upiId & exact 2-decimal amount
 * - Button B (Secondary Toggle): "Pay through UPI QR code" -> Smoothly expands dynamic QR + 1-tap Copy UPI ID
 * - Confirmation Form: 10-digit Customer Mobile + 12-digit UTR -> Saves to Firebase /orders/{orderId} & opens "My Invite"
 */
export const UpiCheckoutModal: React.FC<UpiCheckoutModalProps> = ({
  draft,
  onClose,
  onOrderPlaced,
}) => {
  const [orderId] = useState<string>(() => generateOrderId());
  const [showQrPanel, setShowQrPanel] = useState<boolean>(false);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);
  const [customerMobile, setCustomerMobile] = useState<string>('');
  const [utrInput, setUtrInput] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const upiUri = useMemo(
    () => buildUpiPayUri(draft.amount, orderId),
    [draft.amount, orderId]
  );

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(APP_CONFIG.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanMobile = customerMobile.replace(/\D/g, '');
    const cleanUtr = utrInput.replace(/\D/g, '');

    if (!/^\d{10}$/.test(cleanMobile)) {
      setErrorMsg('Please enter a valid 10-digit Customer Mobile Number.');
      return;
    }
    if (!/^\d{12}$/.test(cleanUtr)) {
      setErrorMsg('Please enter a valid 12-digit numeric UPI UTR / Transaction Reference ID.');
      return;
    }

    setSubmitting(true);
    try {
      const resolvedWebsiteSlug =
        draft.orderType === 'combo' || draft.orderType === 'express99'
          ? orderId.trim().toLowerCase()
          : draft.websiteInviteData?.slug || draft.websiteSlug;

      // If an invitation draft is included (Website, Combo, or ₹99 Express Card), save it in RTDB under /invites/{slug}
      if (draft.websiteInviteData) {
        const slugToSave = (resolvedWebsiteSlug || orderId).trim().toLowerCase();
        const inviteToSave = {
          ...draft.websiteInviteData,
          slug: slugToSave,
          includeAttendanceRsvp:
            draft.orderType === 'combo'
              ? true
              : draft.orderType === 'express99'
                ? false
                : draft.websiteInviteData.includeAttendanceRsvp,
        };
        await saveInvitation(inviteToSave);
        await submitUtrPaymentRequest({
          utr: cleanUtr,
          slug: slugToSave,
          coupleNames: draft.coupleNames,
          tier:
            draft.tier ??
            inviteToSave.tier ??
            (draft.orderType === 'express99'
              ? 'express99'
              : draft.orderType === 'combo'
                ? 'platinum-edition'
                : 'wedding-complete'),
          tierName: draft.tierLabel,
          amount: draft.amount,
        });
        saveRecoverySession({
          slug: slugToSave,
          utr: cleanUtr,
          coupleNames: draft.coupleNames,
        });
      }

      const orderRecord: CustomerOrder = {
        orderId,
        orderType: draft.orderType,
        ...(draft.tier ? { tier: draft.tier } : draft.orderType === 'express99' ? { tier: 'express99' } : {}),
        status: 'pending',
        templateId: draft.templateId,
        templateTitle: draft.templateTitle,
        tierLabel: draft.tierLabel,
        amount: draft.amount,
        customerMobile: cleanMobile,
        utr: cleanUtr,
        coupleNames: draft.coupleNames,
        brideName: draft.brideName,
        groomName: draft.groomName,
        ceremonyType: draft.ceremonyType,
        weddingDate: draft.weddingDate,
        weddingTime: draft.weddingTime,
        venue: draft.venue,
        city: draft.city,
        familyBlessing: draft.familyBlessing,
        musicTrackId: draft.musicTrackId,
        musicTrackName: draft.musicTrackName,
        ...(draft.customSongRequest?.trim()
          ? { customSongRequest: draft.customSongRequest.trim() }
          : {}),
        languageLabel: draft.languageLabel,
        ...(resolvedWebsiteSlug ? { websiteSlug: resolvedWebsiteSlug } : {}),
        ...(draft.websiteThemeId ? { websiteThemeId: draft.websiteThemeId } : {}),
        ...(draft.websiteThemeName ? { websiteThemeName: draft.websiteThemeName } : {}),
        ...(draft.events && draft.events.length > 0 ? { events: draft.events } : {}),
        ...(draft.parents ? { parents: draft.parents } : {}),
        ...(draft.expressCard ? { expressCard: draft.expressCard } : {}),
        ...(draft.bonusExpressCardId ? { bonusExpressCardId: draft.bonusExpressCardId } : {}),
        ...(draft.bonusExpressCardTitle
          ? { bonusExpressCardTitle: draft.bonusExpressCardTitle }
          : {}),
        createdAt: Date.now(),
      };

      const saved = await createCustomerOrder(orderRecord);
      saveOrderIdToWallet(saved.orderId);
      onOrderPlaced(saved);
    } catch {
      setErrorMsg('Unable to submit your order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const songSummary = draft.customSongRequest?.trim()
    ? `${draft.musicTrackName} · Custom: ${draft.customSongRequest.trim()}`
    : draft.musicTrackName;

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upi-checkout-modal-title"
    >
      <div className="relative w-full max-w-xl my-auto rounded-2xl border border-[#D4AF37]/65 bg-gradient-to-b from-[#21090E] via-[#150609] to-[#0E0305] text-[#FAF5EB] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.92)] overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#F3D06B]">
              In-App UPI Checkout · Order {orderId}
            </p>
            <h2
              id="upi-checkout-modal-title"
              className="font-serif text-xl sm:text-2xl font-medium text-[#FFF8EB] truncate"
            >
              Complete Payment · ₹{draft.amount.toLocaleString('en-IN')}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close UPI checkout"
            className="w-9 h-9 rounded-full border border-[#D4AF37]/35 bg-white/5 hover:bg-white/10 text-[#F3D06B] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 max-h-[82dvh] overflow-y-auto thin-scrollbar space-y-5">
          {/* 1. ORDER SUMMARY CARD */}
          <div className="rounded-xl border border-[#D4AF37]/35 bg-white/[0.04] p-4 space-y-3">
            <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#D4AF37]/20">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#E8C56C] font-semibold">
                  {draft.tierLabel}
                </p>
                <h3 className="font-serif text-lg sm:text-xl font-medium text-[#FFF8EB] leading-snug">
                  {draft.templateTitle}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] text-[#C8B49A]">Payable Amount</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-[#F9DF92] leading-tight">
                  ₹{draft.amount.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div>
                <dt className="text-[#BFA990]">Couple Names</dt>
                <dd className="font-semibold text-[#FFF8EB]">{draft.coupleNames}</dd>
              </div>
              <div>
                <dt className="text-[#BFA990]">Wedding Date</dt>
                <dd className="font-semibold text-[#FFF8EB]">
                  {draft.weddingDate}
                  {draft.weddingTime ? ` · ${draft.weddingTime}` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-[#BFA990]">Venue</dt>
                <dd className="font-semibold text-[#FFF8EB]">
                  {[draft.venue, draft.city].filter(Boolean).join(', ')}
                </dd>
              </div>
              {(draft.orderType === 'video' || draft.orderType === 'combo') && (
                <div>
                  <dt className="text-[#BFA990]">Selected / Custom Song</dt>
                  <dd className="font-semibold text-[#F8DF95] inline-flex items-start gap-1">
                    <Music2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{songSummary}</span>
                  </dd>
                </div>
              )}
              {draft.websiteThemeName && (
                <div className="sm:col-span-2">
                  <dt className="text-[#BFA990]">3D Website Theme</dt>
                  <dd className="font-semibold text-[#FFF8EB]">{draft.websiteThemeName}</dd>
                </div>
              )}
              {draft.events && draft.events.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-[#BFA990]">3D Website Events &amp; Google Maps</dt>
                  <dd className="font-semibold text-[#FFF8EB]">
                    {draft.events.length} events ({draft.events.map((ev) => ev.title).join(' · ')})
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* 2. TWO PAYMENT BUTTONS (PRIMARY DEEP LINK + SECONDARY QR TOGGLE) */}
          <div className="space-y-2.5">
            {/* Button A (Primary): Direct Mobile UPI Deep Link */}
            <a
              href={upiUri}
              className="w-full min-h-[50px] px-5 rounded-full bg-gradient-to-r from-[#F3D06B] via-[#E5BE52] to-[#D4AF37] hover:brightness-105 text-[#22060A] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all shadow-[0_10px_28px_-6px_rgba(243,208,107,0.5)]"
            >
              <Smartphone className="w-4 h-4 shrink-0" />
              <span>Pay UPI</span>
              <span className="font-mono tabular-nums">· ₹{draft.amount.toFixed(2)}</span>
            </a>

            {/* Button B (Secondary Toggle): Reveal Dynamic UPI QR Code Card */}
            <button
              type="button"
              onClick={() => setShowQrPanel((v) => !v)}
              aria-expanded={showQrPanel}
              className="w-full min-h-[46px] px-5 rounded-full border border-[#D4AF37]/55 bg-white/[0.06] hover:bg-white/[0.11] text-[#F9E3A0] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span>Pay through UPI QR code</span>
              {showQrPanel ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>

            {/* Expandable Dynamic UPI QR Code Panel */}
            {showQrPanel && (
              <div className="rounded-xl border border-[#D4AF37]/50 bg-[#FAF5EB] text-[#2C1810] p-4 sm:p-5 space-y-3.5 text-center">
                <div className="inline-block p-3 bg-white rounded-xl border border-[#E2D5C1] shadow-xs">
                  <QRCodeSVG
                    value={upiUri}
                    size={184}
                    bgColor="#FFFFFF"
                    fgColor="#22060A"
                    level="M"
                  />
                </div>

                <div className="space-y-1">
                  <p className="font-mono tabular-nums text-sm font-bold text-[#4A0E17]">
                    Auto-filled Amount: ₹{draft.amount.toFixed(2)}
                  </p>
                  <p className="text-[11.5px] text-[#5B4A3E] leading-relaxed max-w-sm mx-auto">
                    Scan with another phone, or take a screenshot and choose &lsquo;Upload from
                    Gallery&rsquo; in GPay / PhonePe / Paytm.
                  </p>
                </div>

                {/* 1-Tap Copy UPI ID Row */}
                <div className="rounded-xl bg-white border border-[#DFD2C0] px-3 py-2 flex items-center justify-between gap-2 max-w-sm mx-auto">
                  <span className="font-mono text-xs text-[#2C1810] truncate">
                    {APP_CONFIG.upiId}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="min-h-[34px] px-3 rounded-full bg-[#4A0E17] hover:bg-[#611521] text-[#FAF7F2] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    {copiedUpi ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy UPI ID
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 3. ORDER CONFIRMATION FORM (MOBILE + 12-DIGIT UTR) */}
          <form
            onSubmit={handleSubmitOrder}
            className="pt-4 border-t border-[#D4AF37]/25 space-y-3.5"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F3D06B]">
                Confirm Your Payment
              </p>
              <p className="text-[11.5px] text-[#CEB99E] mt-0.5">
                After paying ₹{draft.amount.toLocaleString('en-IN')}, enter your mobile number and
                12-digit UTR below to track and download your HD invite.
              </p>
            </div>

            <div>
              <label
                htmlFor="checkout-mobile"
                className="block text-xs font-semibold text-[#F5DC93] mb-1.5"
              >
                Customer Mobile Number
              </label>
              <input
                id="checkout-mobile"
                type="tel"
                inputMode="numeric"
                required
                maxLength={10}
                value={customerMobile}
                onChange={(e) => {
                  setCustomerMobile(e.target.value.replace(/\D/g, '').slice(0, 10));
                  setErrorMsg(null);
                }}
                placeholder="10-digit WhatsApp / Mobile number"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-sm font-mono tabular-nums text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-utr"
                className="block text-xs font-semibold text-[#F5DC93] mb-1.5"
              >
                12-Digit UPI UTR / Transaction Reference ID
              </label>
              <input
                id="checkout-utr"
                type="text"
                inputMode="numeric"
                required
                maxLength={12}
                value={utrInput}
                onChange={(e) => {
                  setUtrInput(e.target.value.replace(/\D/g, '').slice(0, 12));
                  setErrorMsg(null);
                }}
                placeholder="e.g. 429812345678"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-white/[0.07] border border-[#D4AF37]/40 text-sm font-mono tracking-widest tabular-nums text-[#FFF9EE] placeholder:text-[#A38E7A] focus:outline-none focus:border-[#F8DF95]"
              />
              <div className="flex items-center justify-between gap-2 mt-1 text-[11px] text-[#C6B199]">
                <span>Find the 12-digit UTR / UPI Ref No. in your payment receipt</span>
                <span className="font-mono tabular-nums shrink-0">{utrInput.length}/12</span>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || customerMobile.length !== 10 || utrInput.length !== 12}
              className="w-full min-h-[48px] px-5 rounded-full bg-gradient-to-r from-[#F3D06B] via-[#E5BE52] to-[#D4AF37] hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed text-[#22060A] text-sm font-bold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {submitting ? 'Placing Order...' : 'Submit Payment & Place Order'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
