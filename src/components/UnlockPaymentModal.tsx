import React, { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Share2,
  X,
} from 'lucide-react';
import { CustomerOrder, InvitationData, PricingTierId, UpiCheckoutDraft } from '../types';
import { STOREFRONT_TEMPLATES } from '../data/presets';
import { getVideoMusicTrack } from '../data/videoInvites';
import { buildInviteShareUrl } from '../config';
import {
  buildHostWhatsAppMessage,
  buildWhatsAppShareUrl,
  downloadWhatsAppQrPoster,
  formatReadableDate,
  formatTimeFromDateTime,
} from '../utils/inviteTools';
import { subscribeInvitation } from '../services/db';
import { UpiCheckoutModal } from './UpiCheckoutModal';

interface UnlockPaymentModalProps {
  invite: InvitationData;
  onClose: () => void;
  onOpenGuestView?: (slug: string) => void;
  onUtrSubmitted?: (utr: string) => void;
  onOrderPlaced?: (order: CustomerOrder) => void;
}

interface LockedTemplatePlan {
  editionName: string;
  price: 499 | 799 | 999;
  tierId: PricingTierId;
}

function resolveLockedTemplatePlan(invite: InvitationData): LockedTemplatePlan {
  if (invite.templateId) {
    const byId = STOREFRONT_TEMPLATES.find((t) => t.id === invite.templateId);
    if (byId) {
      return {
        editionName: `${byId.title} Edition`,
        price: byId.price,
        tierId: byId.recommendedTier,
      };
    }
  }

  if (invite.theme === 'mangalya-temple-keepsake') {
    return {
      editionName: 'Mangalya — South Indian Temple Keepsake (Platinum Edition)',
      price: 999,
      tierId: 'platinum-edition',
    };
  }

  if (invite.theme === 'kanjeevaram-heritage') {
    return {
      editionName: 'Kanjeevaram Heritage — South Indian Temple (Platinum Edition)',
      price: 999,
      tierId: 'platinum-edition',
    };
  }

  if (invite.theme === 'gilded-night') {
    return {
      editionName: 'Gilded Night Edition',
      price: 799,
      tierId: 'planner-pack',
    };
  }

  if (invite.theme === 'mandapam-ivory') {
    return {
      editionName: 'Mandapam Ivory Edition',
      price: 799,
      tierId: 'planner-pack',
    };
  }

  const byTheme = STOREFRONT_TEMPLATES.find((t) => t.theme === invite.theme);
  if (byTheme) {
    return {
      editionName: `${byTheme.title} Edition`,
      price: byTheme.price,
      tierId: byTheme.recommendedTier,
    };
  }

  return {
    editionName: 'Classic 3D Website Edition',
    price: 499,
    tierId: 'wedding-complete',
  };
}

export const UnlockPaymentModal: React.FC<UnlockPaymentModalProps> = ({
  invite,
  onClose,
  onOpenGuestView,
  onUtrSubmitted,
  onOrderPlaced,
}) => {
  const [liveInvite, setLiveInvite] = useState<InvitationData>(invite);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [downloadingPoster, setDownloadingPoster] = useState(false);

  const lockedPlan = useMemo(() => resolveLockedTemplatePlan(liveInvite), [liveInvite]);
  const shareUrl = buildInviteShareUrl(liveInvite.slug);

  // Real-time listener on invites/{slug} so approval flips UI instantly
  useEffect(() => {
    const unsub = subscribeInvitation(invite.slug, (data) => {
      if (data) {
        setLiveInvite(data);
      }
    });
    return () => unsub();
  }, [invite.slug]);

  const websiteCheckoutDraft = useMemo<UpiCheckoutDraft>(() => {
    const nameParts = (liveInvite.coupleNames || 'Bride & Groom')
      .split(/&|and|\+/i)
      .map((s) => s.trim());
    const firstCeremony = liveInvite.ceremonies[0];
    const resolvedTrackId = liveInvite.backgroundMusicId || 'track-2';
    const resolvedTrack = getVideoMusicTrack(resolvedTrackId);
    return {
      orderType: 'website',
      templateId: liveInvite.templateId || liveInvite.theme,
      templateTitle: lockedPlan.editionName,
      tierLabel:
        lockedPlan.price === 999
          ? 'Platinum 3D Website (₹999)'
          : lockedPlan.price === 799
            ? 'Royal 3D Website (₹799)'
            : 'Classic 3D Website (₹499)',
      amount: lockedPlan.price,
      coupleNames: liveInvite.coupleNames || 'Couple',
      brideName: nameParts[0] || liveInvite.coupleNames || 'Bride',
      groomName: nameParts[1] || '',
      ceremonyType: liveInvite.eventLabel || 'Wedding Invitation',
      weddingDate: formatReadableDate(liveInvite.mainDateTime) || 'Upcoming Date',
      weddingTime: formatTimeFromDateTime(liveInvite.mainDateTime) || firstCeremony?.time || '',
      venue: firstCeremony?.venueName || liveInvite.mainCity || 'Wedding Venue',
      city: liveInvite.mainCity || '',
      familyBlessing: liveInvite.parentsNames || 'With Family Blessings',
      musicTrackId: resolvedTrackId,
      musicTrackName: liveInvite.backgroundMusic || resolvedTrack.name,
      languageLabel: 'Website Invite',
      websiteSlug: liveInvite.slug,
      websiteThemeName: lockedPlan.editionName,
      websiteInviteData: { ...liveInvite, tier: lockedPlan.tierId },
    };
  }, [liveInvite, lockedPlan]);

  // If the website invite is not yet unlocked, use the unified Two-Button In-App UPI Checkout Modal
  if (!liveInvite.isUnlocked) {
    return (
      <UpiCheckoutModal
        draft={websiteCheckoutDraft}
        onClose={onClose}
        onOrderPlaced={(order) => {
          onUtrSubmitted?.(order.utr);
          onOrderPlaced?.(order);
        }}
      />
    );
  }

  const handleCopy = async (text: string, type: 'link' | 'message') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'message') {
        setCopiedMessage(true);
        setTimeout(() => setCopiedMessage(false), 2200);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadPoster = async () => {
    setDownloadingPoster(true);
    try {
      await downloadWhatsAppQrPoster(liveInvite);
    } finally {
      setDownloadingPoster(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1B120E]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-modal-title"
    >
      <div className="bg-[#FAF7F2] text-[#2C1810] border border-[#DDD2C2] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto thin-scrollbar shadow-[0_32px_80px_-20px_rgba(44,24,16,0.35)]">
        <div className="flex items-start sm:items-center justify-between gap-4 px-5 sm:px-7 py-5 border-b border-[#E8DFD3] bg-[#FAF7F2]">
          <div className="min-w-0">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#9A7228]">
              {lockedPlan.editionName}
            </p>
            <h2
              id="unlock-modal-title"
              className="font-serif text-2xl sm:text-3xl font-medium text-[#4A0E17] leading-tight mt-0.5"
            >
              Invitation Published &amp; Unlocked
            </h2>
            <p className="text-xs text-[#736459] mt-1 truncate">
              Slug: <span className="font-mono text-[#4A0E17]">{liveInvite.slug}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[40px] min-w-[40px] rounded-full border border-[#DDD3C5] bg-white/80 text-[#6B5C52] hover:text-[#2C1810] hover:border-[#4A0E17] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Watermark Removed · Live Guest RSVP Active
              </div>

              <div className="space-y-1.5">
                <h3 className="font-serif text-3xl font-medium text-[#4A0E17] leading-tight">
                  {liveInvite.coupleNames}
                </h3>
                <p className="text-xs text-[#6E5F54] leading-relaxed">
                  Your invitation is live and ready to share with guests. Copy your clean link
                  below or download your WhatsApp QR Poster.
                </p>
              </div>

              <div className="rounded-xl bg-white border border-[#E2D8CA] p-3 space-y-2">
                <p className="text-[11px] text-[#847569]">Live Shareable Guest Link</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#4A0E17] truncate flex-1">
                    {shareUrl}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(shareUrl, 'link')}
                    className="min-h-[34px] px-3 rounded-full bg-[#F4ECE1] hover:bg-[#EAE0D2] text-xs font-medium text-[#2C1810] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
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

              <div className="flex flex-col gap-2.5 pt-1">
                <a
                  href={buildWhatsAppShareUrl(liveInvite)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] px-4 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] text-[#FAF7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  Share on WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => handleCopy(buildHostWhatsAppMessage(liveInvite), 'message')}
                  className="w-full min-h-[42px] px-4 rounded-full border border-[#D8CCBC] bg-white hover:border-[#4A0E17] text-xs font-medium text-[#2C1810] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copiedMessage ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" />
                      Invitation Message Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#9A7228]" />
                      Copy Invitation Message
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadPoster}
                    disabled={downloadingPoster}
                    className="min-h-[42px] px-3 rounded-full border border-[#C9A45C]/65 bg-[#FAF3E6] hover:bg-[#F3E8D4] text-xs font-medium text-[#2C1810] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 text-[#9A7228]" />
                    {downloadingPoster ? 'Generating...' : 'QR Poster (.png)'}
                  </button>
                  {onOpenGuestView ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenGuestView(liveInvite.slug);
                      }}
                      className="min-h-[42px] px-3 rounded-full border border-[#D8CCBC] bg-white hover:border-[#4A0E17] text-xs font-medium text-[#2C1810] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ExternalLink className="w-4 h-4 text-[#4A0E17]" />
                      Open Live View
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onClose}
                      className="min-h-[42px] px-3 rounded-full border border-[#D8CCBC] bg-white hover:border-[#4A0E17] text-xs font-medium text-[#2C1810] inline-flex items-center justify-center cursor-pointer"
                    >
                      View Invitation
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#DFD2C0] bg-white p-6 text-center space-y-4 shadow-sm">
              <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#9A7228]">
                Shareable Guest QR Card
              </p>
              <div className="inline-block p-3 rounded-xl bg-[#FAF7F2] border border-[#E6DDD0]">
                <QRCodeSVG
                  value={shareUrl}
                  size={168}
                  bgColor="#FAF7F2"
                  fgColor="#2C1810"
                  level="M"
                />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-xl font-medium text-[#4A0E17]">
                  {liveInvite.coupleNames}
                </p>
                <p className="text-[11px] text-[#736459]">
                  Scan to view invitation, Google Maps &amp; RSVP
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
