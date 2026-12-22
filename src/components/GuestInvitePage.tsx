import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Share2 } from 'lucide-react';
import { InvitationData } from '../types';
import { subscribeInvitation } from '../services/db';
import { InvitationRenderer } from './InvitationRenderer';
import { UnlockPaymentModal } from './UnlockPaymentModal';
import { ExpressWeddingCardCanvas } from './ExpressWeddingCardCanvas';
import { SplitCurtainPreloader } from './SplitCurtainPreloader';
import { getExpressCardTemplate } from '../data/expressCards';
import { renderExpressCardToPng } from '../utils/expressCardPngRenderer';

interface GuestInvitePageProps {
  slug: string;
  onNavigateStudio: () => void;
}

export const GuestInvitePage: React.FC<GuestInvitePageProps> = ({ slug, onNavigateStudio }) => {
  const [invite, setInvite] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeInvitation(slug, (data) => {
      setInvite(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [slug]);

  if (!loading && !invite) {
    return (
      <div className="min-h-screen studio-canvas flex items-center justify-center p-6">
        <div className="glass-panel-gold rounded-2xl max-w-md w-full p-8 text-center space-y-5">
          <h1 className="font-serif text-3xl text-[#F5F0E6]">Invitation Not Found</h1>
          <p className="text-sm text-[#B8AFA3] leading-relaxed">
            We couldn’t locate an invitation at{' '}
            <span className="font-mono text-[#E3BF58]">?invite={slug}</span>. Ask the hosts to
            save and publish their link, or craft a new digital invitation in minutes.
          </p>
          <button
            type="button"
            onClick={onNavigateStudio}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#14110E] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#E2C258] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Open Creator Studio
          </button>
        </div>
      </div>
    );
  }

  const curtainCoupleNames = invite?.expressCard
    ? `${invite.expressCard.brideName} & ${invite.expressCard.groomName}`
    : invite?.coupleNames;

  const renderInviteBody = () => {
    if (loading || !invite) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-2 border-[#C5A059]/30 border-t-[#52623D] animate-spin" />
          <p className="font-serif text-xl text-[#2F3A22]">Preparing your invitation...</p>
        </div>
      );
    }

    // Dedicated Clean Presentation for ₹99 Express Wedding Cards (Watermark-Free when approved)
    if (invite.expressCard) {
      const expressCard = invite.expressCard;
      const tpl = getExpressCardTemplate(expressCard.templateId);
      const shareUrl = `${window.location.origin}/?invite=${invite.slug}`;

      const handleCopy = async () => {
        try {
          await navigator.clipboard.writeText(shareUrl);
          setCopiedLink(true);
          window.setTimeout(() => setCopiedLink(false), 2200);
        } catch {
          // Ignore clipboard errors
        }
      };

      const handleShareWhatsApp = () => {
        const msg = `You are warmly invited to the wedding of ${expressCard.brideName} & ${expressCard.groomName} on ${expressCard.weddingDate} (${expressCard.weddingTime}). View our wedding card: ${shareUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
      };

      const handleDownloadPng = async () => {
        setDownloadingPng(true);
        try {
          await renderExpressCardToPng(expressCard, `InviteCraft-Card-${invite.slug.toUpperCase()}`);
        } finally {
          setDownloadingPng(false);
        }
      };

      return (
        <div
          className="min-h-screen w-full flex flex-col items-center justify-center px-3 py-6 sm:p-8"
          style={{
            background: tpl.palette.isLight
              ? `radial-gradient(circle at 50% 0%, #FFFDF8 0%, #EFE5D3 100%)`
              : `radial-gradient(circle at 50% 0%, ${tpl.palette.bgMid} 0%, #0D0507 100%)`,
          }}
        >
          <div className="w-full max-w-[410px] space-y-4">
            <ExpressWeddingCardCanvas
              data={expressCard}
              showWatermark={!invite.isUnlocked}
            />

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {invite.isUnlocked && (
                <>
                  <button
                    type="button"
                    onClick={handleShareWhatsApp}
                    className="min-h-[42px] px-4 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share on WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="min-h-[42px] px-4 rounded-full border border-[#D4AF37]/50 bg-black/55 hover:bg-black/75 text-[#FAF5EB] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#F3D06B]" />
                        Copy Link
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={downloadingPng}
                    onClick={handleDownloadPng}
                    className="min-h-[42px] px-4 rounded-full bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#22060A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-60"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {downloadingPng ? 'Saving...' : 'Save PNG'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <>
        <InvitationRenderer
          invite={invite}
          isEmbeddedPreview={false}
          onRequestUnlock={() => setShowUnlockModal(true)}
          onNavigateStudio={onNavigateStudio}
        />

        {showUnlockModal && (
          <UnlockPaymentModal
            invite={invite}
            onClose={() => setShowUnlockModal(false)}
          />
        )}
      </>
    );
  };

  const hasCustomOpener = Boolean(
    invite &&
      (invite.templateId === 'verdant-heirloom' ||
        invite.theme === 'verdant-heirloom' ||
        invite.templateId === 'sindoor-marigold' ||
        invite.theme === 'sindoor-marigold')
  );
  const resolvedTradition = invite?.tradition === 'christian' ? 'christian' : 'hindu';

  return (
    <div className="min-h-screen w-full">
      {!loading && invite && !hasCustomOpener && (
        <SplitCurtainPreloader
          key={slug}
          isInviteReady={true}
          coupleNames={curtainCoupleNames}
          tradition={resolvedTradition}
          showEmblem={invite.showFaithEmblem !== false}
          blessingText={invite.blessingLine || invite.invocation}
        />
      )}
      {renderInviteBody()}
    </div>
  );
};
