import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Headset,
  MessageSquarePlus,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { SupportTicket, WeddingTradition } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import {
  appendSupportMessage,
  createSupportTicket,
  subscribeSupportTicket,
} from '../services/db';

const SUPPORT_TICKET_STORAGE_KEY = 'invitecraft_support_ticket_id';

interface SupportDrawerProps {
  open: boolean;
  onClose: () => void;
  activeTradition: WeddingTradition;
}

type DrawerMode = 'bot' | 'form' | 'ticket';

type TopicId =
  | 'pricing'
  | 'payment'
  | 'traditions'
  | 'editing'
  | 'video'
  | 'custom';

interface BotMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  suggestDirectMessage?: boolean;
  prefillMessage?: string;
}

interface SupportCopy {
  title: string;
  subtitle: string;
  closeLabel: string;
  welcome: string;
  viewActiveChat: string;
  backToFaq: string;
  directChip: string;
  inputPlaceholder: string;
  sendAria: string;
  unmatchedReply: string;
  topics: { id: TopicId; label: string; userEcho: string; reply: string }[];
  formTitle: string;
  formSubtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  contactLabel: string;
  contactPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  requiredError: string;
  sentToast: string;
  localToast: string;
  ticketHeader: string;
  statusOpen: string;
  statusReplied: string;
  statusResolved: string;
  followUpPlaceholder: string;
  startNewChat: string;
  teamLabel: string;
  youLabel: string;
  emptyTicketNote: string;
  repliedNote: string;
  resolvedNote: string;
}

const SUPPORT_COPY: Record<'en' | 'es', SupportCopy> = {
  en: {
    title: 'InviteCraft Support',
    subtitle: 'Instant answers & live replies right here',
    closeLabel: 'Close support',
    welcome:
      'Welcome! Tap a quick topic below or ask anything about pricing, UPI unlocking, music, video downloads, or custom setup.',
    viewActiveChat: 'View Your Live Chat',
    backToFaq: 'FAQ Bot',
    directChip: 'Message Us Directly',
    inputPlaceholder: 'Ask a question (e.g. price, UPI, video)...',
    sendAria: 'Send message',
    unmatchedReply:
      'I want to make sure you get the right answer. Tap "Message Us Directly" below and we will reply right inside this chat!',
    topics: [
      {
        id: 'pricing',
        label: 'Pricing & Combo',
        userEcho: 'What are the prices and combo deals?',
        reply:
          'Here is our transparent pricing:\n• Express Card: ₹99\n• 3D Video Invite: ₹399\n• 3D Website: ₹499–₹999 (incl. Verdant Heirloom ₹999 & Mangalya ₹999)\n• Complete Combo (3D Website + 3D Video): ₹1,199 (save ₹199!)',
      },
      {
        id: 'payment',
        label: 'Payment & Unlock Time',
        userEcho: 'How does payment and unlocking work?',
        reply:
          'You get a free live preview first! When you are ready to publish, pay via UPI, enter your 12-digit UTR number, and your shareable link & downloads unlock as soon as our team approves it from Admin.',
      },
      {
        id: 'traditions',
        label: 'Traditions & Languages',
        userEcho: 'Which traditions and languages are supported?',
        reply:
          'InviteCraft Pro supports both Hindu and Christian modes (Christian & Verdant Heirloom invites skip the Ganesha curtain automatically), plus 7 languages: English, Español (ES), Kannada, Hindi, Malayalam, Tamil, and Telugu.',
      },
      {
        id: 'editing',
        label: 'Editing & Music',
        userEcho: 'Can I edit my invite and change music?',
        reply:
          'Yes! Update names, dates, venues, RSVP, or gift cards anytime inside the Builder and pick from our built-in soundtrack library. You can also check your live approval status and links inside "My Invite".',
      },
      {
        id: 'video',
        label: 'Video Download Tip',
        userEcho: 'My MP4 video download is not starting',
        reply:
          'Instagram, Facebook, and other in-app browsers often block direct MP4 file downloads. If it stalls, tap the ⋮ (or Share) menu in the corner and choose "Open in Chrome" or "Open in Safari", then download again.',
      },
      {
        id: 'custom',
        label: 'Custom Setup / Domain',
        userEcho: 'Can you do custom setup or a custom domain?',
        reply:
          'Absolutely! Tap "Message Us Directly" below and share your couple names, chosen theme, and wedding date. We can assist with manual done-for-you setup or connecting a custom domain.',
      },
    ],
    formTitle: 'Message Us Directly',
    formSubtitle: 'Send us a note and replies will appear live right inside this chat.',
    nameLabel: 'Your Name',
    namePlaceholder: 'e.g. Aarav / Claire',
    contactLabel: 'How can we reach you?',
    contactPlaceholder: 'Instagram handle / Email / WhatsApp',
    messageLabel: 'Message',
    messagePlaceholder: 'Share your question, couple names, theme, or date...',
    submitLabel: 'Send Message',
    submittingLabel: 'Sending...',
    requiredError: 'Please fill in your name, contact handle/number, and message.',
    sentToast: 'Message sent! Replies will appear live right here.',
    localToast: 'Saved locally — we could not sync remotely in this preview.',
    ticketHeader: 'Live Support Ticket',
    statusOpen: "Sent · We'll reply right here",
    statusReplied: 'Replied · Team answered below',
    statusResolved: 'Resolved',
    followUpPlaceholder: 'Write a follow-up message...',
    startNewChat: 'Start New Chat',
    teamLabel: 'InviteCraft Team',
    youLabel: 'You',
    emptyTicketNote: 'Keep this ticket saved automatically in your browser.',
    repliedNote: 'You have a live reply from our team.',
    resolvedNote: 'This chat is marked resolved. Send a message to reopen anytime.',
  },
  es: {
    title: 'Soporte InviteCraft',
    subtitle: 'Respuestas al instante y chat en vivo aquí mismo',
    closeLabel: 'Cerrar soporte',
    welcome:
      '¡Hola! Toca una opción rápida abajo o pregúntanos sobre precios, pago UPI, música, descarga de video o configuración personalizada.',
    viewActiveChat: 'Ver tu chat en vivo',
    backToFaq: 'Bot de ayuda',
    directChip: 'Escríbenos directamente',
    inputPlaceholder: 'Escribe tu pregunta (ej. precio, UPI, video)...',
    sendAria: 'Enviar mensaje',
    unmatchedReply:
      'Queremos darte la mejor respuesta. Toca "Escríbenos directamente" abajo y te responderemos aquí mismo.',
    topics: [
      {
        id: 'pricing',
        label: 'Precios y Combo',
        userEcho: '¿Cuáles son los precios y paquetes?',
        reply:
          'Nuestros precios actuales son:\n• Tarjeta Express: ₹99\n• Video 3D: ₹399\n• Sitio Web 3D: ₹499–₹999 (incl. Verdant Heirloom ₹999 y Mangalya ₹999)\n• Combo Completo (Sitio Web 3D + Video 3D): ₹1,199 (¡ahorras ₹199!)',
      },
      {
        id: 'payment',
        label: 'Pago y activación',
        userEcho: '¿Cómo funciona el pago y desbloqueo?',
        reply:
          'Primero pruebas tu vista previa gratis. Al publicar, pagas por UPI, ingresas tu número UTR de 12 dígitos y tu enlace y descargas se activan en cuanto lo aprobamos desde Admin.',
      },
      {
        id: 'traditions',
        label: 'Tradiciones e idiomas',
        userEcho: '¿Qué tradiciones e idiomas incluyen?',
        reply:
          'Incluimos modos Hindú y Cristiano (las invitaciones Cristianas y Verdant Heirloom omiten la cortina de Ganesha automáticamente), además de 7 idiomas incluyendo Español (ES) e Inglés.',
      },
      {
        id: 'editing',
        label: 'Edición y música',
        userEcho: '¿Puedo editar detalles y cambiar la música?',
        reply:
          '¡Sí! Puedes cambiar nombres, fecha, lugar, RSVP y regalos en cualquier momento desde el Builder y elegir una canción de nuestra biblioteca. Consulta el estado de tu pedido en "My Invite".',
      },
      {
        id: 'video',
        label: 'Descarga de video',
        userEcho: 'Mi video MP4 no se descarga',
        reply:
          'Los navegadores internos de Instagram o Facebook suelen bloquear descargas MP4. Si se detiene, toca el menú ⋮ (o Compartir) y elige "Abrir en Chrome" o "Abrir en Safari" para descargar sin problemas.',
      },
      {
        id: 'custom',
        label: 'Ayuda / Dominio propio',
        userEcho: '¿Ofrecen configuración personalizada o dominio?',
        reply:
          '¡Claro! Toca "Escríbenos directamente" abajo y cuéntanos los nombres de la pareja, el tema elegido y la fecha. Podemos ayudarte con la configuración manual o un dominio personalizado.',
      },
    ],
    formTitle: 'Escríbenos directamente',
    formSubtitle: 'Déjanos tu mensaje y verás nuestra respuesta en vivo aquí mismo.',
    nameLabel: 'Tu nombre',
    namePlaceholder: 'ej. Fernanda / Carlos',
    contactLabel: '¿Cómo podemos contactarte?',
    contactPlaceholder: 'Usuario de Instagram / Email / WhatsApp',
    messageLabel: 'Mensaje',
    messagePlaceholder: 'Cuéntanos tu duda, nombres de la pareja, tema o fecha...',
    submitLabel: 'Enviar mensaje',
    submittingLabel: 'Enviando...',
    requiredError: 'Por favor completa tu nombre, medio de contacto y mensaje.',
    sentToast: '¡Mensaje enviado! Te responderemos en vivo aquí mismo.',
    localToast: 'Guardado localmente en esta vista previa.',
    ticketHeader: 'Ticket en vivo',
    statusOpen: 'Enviado · Te responderemos aquí',
    statusReplied: 'Respondido · Ver abajo',
    statusResolved: 'Resuelto',
    followUpPlaceholder: 'Escribe otro mensaje...',
    startNewChat: 'Iniciar nuevo chat',
    teamLabel: 'Equipo InviteCraft',
    youLabel: 'Tú',
    emptyTicketNote: 'Tu chat queda guardado automáticamente en tu navegador.',
    repliedNote: 'Nuestro equipo te ha respondido en vivo.',
    resolvedNote: 'Este chat está resuelto. Escribe abajo si deseas reabrirlo.',
  },
};

function matchTopicByText(input: string): TopicId | 'direct' | null {
  const q = input.toLowerCase();
  const has = (patterns: RegExp) => patterns.test(q);

  if (
    has(
      /\b(human|agent|person|contact|whatsapp|email|instagram handle|talk to|speak to|support team|real person|humano|contacto|agente|escribirles|llamar)\b/i
    )
  ) {
    return 'direct';
  }
  if (
    has(
      /\b(custom|domain|manual|done[\s-]?for[\s-]?you|setup for me|build it for me|dominio|personalizad|configuración manual)\b/i
    )
  ) {
    return 'custom';
  }
  if (
    has(
      /\b(video|download|mp4|instagram|insta|facebook|fb|webview|chrome|safari|stall|stuck|descarg|bajar)\b/i
    )
  ) {
    return 'video';
  }
  if (
    has(
      /\b(price|prices|pricing|cost|rate|rates|fee|how much|combo|bundle|package|rupee|99|399|499|799|999|1199|1,199|precio|precios|costo|cuanto|cuánto|paquete)\b/i
    ) ||
    q.includes('₹')
  ) {
    return 'pricing';
  }
  if (
    has(
      /\b(pay|payment|upi|utr|approve|approval|unlock|time|when|verify|status|pago|pagar|desbloque|aprobar|verificar|estado)\b/i
    )
  ) {
    return 'payment';
  }
  if (
    has(
      /\b(hindu|christian|ganesha|curtain|verdant|tradition|spanish|language|lang|english|espanol|español|idioma|hindi|kannada|tamil|telugu|malayalam|cristian|hindú|cortina|tradición)\b/i
    )
  ) {
    return 'traditions';
  }
  if (
    has(
      /\b(edit|change|update|music|song|audio|track|rsvp|guest|link|share|builder|photo|editar|cambiar|música|musica|canción|cancion|asistencia|invitados|enlace|compartir)\b/i
    )
  ) {
    return 'editing';
  }
  return null;
}

function readStoredTicketId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(SUPPORT_TICKET_STORAGE_KEY);
    return val && val.trim().length > 0 ? val.trim() : null;
  } catch {
    return null;
  }
}

function saveStoredTicketId(ticketId: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (ticketId) {
      window.localStorage.setItem(SUPPORT_TICKET_STORAGE_KEY, ticketId);
    } else {
      window.localStorage.removeItem(SUPPORT_TICKET_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function formatMessageTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const SupportDrawer: React.FC<SupportDrawerProps> = ({
  open,
  onClose,
  activeTradition,
}) => {
  const { language } = useLanguage();
  const copy = language === 'es' ? SUPPORT_COPY.es : SUPPORT_COPY.en;

  const [savedTicketId, setSavedTicketId] = useState<string | null>(() => readStoredTicketId());
  const [liveTicket, setLiveTicket] = useState<SupportTicket | null>(null);
  const [mode, setMode] = useState<DrawerMode>(() => (readStoredTicketId() ? 'ticket' : 'bot'));

  const [botMessages, setBotMessages] = useState<BotMessage[]>(() => [
    { id: 'welcome', sender: 'bot', text: copy.welcome },
  ]);
  const [botInput, setBotInput] = useState('');

  // Direct message form
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Follow-up reply
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  // Keep welcome message synced if language switches while untouched
  useEffect(() => {
    setBotMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ id: 'welcome', sender: 'bot', text: copy.welcome }]
        : prev
    );
  }, [copy.welcome]);

  // Real-time Firebase listener on ONLY the user's own /supportMessages/{ticketId}
  useEffect(() => {
    if (!savedTicketId) {
      setLiveTicket(null);
      return;
    }
    const unsub = subscribeSupportTicket(savedTicketId, (ticket) => {
      setLiveTicket(ticket);
    });
    return () => unsub();
  }, [savedTicketId]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Auto-scroll active chat
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [open, mode, botMessages.length, liveTicket?.messages?.length]);

  const botContextSummary = useMemo(() => {
    const userTurns = botMessages.filter((m) => m.sender === 'user').map((m) => m.text);
    return userTurns.slice(-3).join(' | ');
  }, [botMessages]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3600);
  };

  const openDirectForm = (prefill?: string) => {
    setFormError(null);
    if (prefill && prefill.trim()) {
      setFormMessage(prefill.trim());
    }
    setMode('form');
  };

  const handleTopicClick = (topicId: TopicId) => {
    const topic = copy.topics.find((t) => t.id === topicId);
    if (!topic) return;
    const now = Date.now();
    setBotMessages((prev) => [
      ...prev,
      { id: `u-${now}`, sender: 'user', text: topic.userEcho },
      { id: `b-${now + 1}`, sender: 'bot', text: topic.reply },
    ]);
  };

  const handleBotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = botInput.trim();
    if (!trimmed) return;
    setBotInput('');
    const now = Date.now();
    const matched = matchTopicByText(trimmed);

    if (matched === 'direct') {
      setBotMessages((prev) => [
        ...prev,
        { id: `u-${now}`, sender: 'user', text: trimmed },
        {
          id: `b-${now + 1}`,
          sender: 'bot',
          text: copy.unmatchedReply,
          suggestDirectMessage: true,
          prefillMessage: trimmed,
        },
      ]);
      return;
    }

    if (matched) {
      const topic = copy.topics.find((t) => t.id === matched);
      if (topic) {
        setBotMessages((prev) => [
          ...prev,
          { id: `u-${now}`, sender: 'user', text: trimmed },
          { id: `b-${now + 1}`, sender: 'bot', text: topic.reply },
        ]);
        return;
      }
    }

    setBotMessages((prev) => [
      ...prev,
      { id: `u-${now}`, sender: 'user', text: trimmed },
      {
        id: `b-${now + 1}`,
        sender: 'bot',
        text: copy.unmatchedReply,
        suggestDirectMessage: true,
        prefillMessage: trimmed,
      },
    ]);
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !contact.trim() || !formMessage.trim()) {
      setFormError(copy.requiredError);
      return;
    }
    setSubmitting(true);
    try {
      const { ticket, savedRemote } = await createSupportTicket({
        name,
        contact,
        message: formMessage,
        botContext: botContextSummary,
        lang: language,
        tradition: activeTradition,
      });
      saveStoredTicketId(ticket.ticketId);
      setSavedTicketId(ticket.ticketId);
      setLiveTicket(ticket);
      setName('');
      setContact('');
      setFormMessage('');
      setMode('ticket');
      showToast(savedRemote ? copy.sentToast : copy.localToast);
    } catch {
      setFormError(copy.localToast);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!savedTicketId || !replyText.trim() || sendingReply) return;
    setSendingReply(true);
    const text = replyText.trim();
    setReplyText('');
    try {
      await appendSupportMessage(savedTicketId, 'user', text);
    } finally {
      setSendingReply(false);
    }
  };

  const handleStartNewChat = () => {
    saveStoredTicketId(null);
    setSavedTicketId(null);
    setLiveTicket(null);
    setFormMessage('');
    setFormError(null);
    setBotMessages([{ id: 'welcome', sender: 'bot', text: copy.welcome }]);
    setMode('bot');
  };

  const statusMeta = (() => {
    const st = liveTicket?.status ?? 'open';
    if (st === 'replied') {
      return {
        label: copy.statusReplied,
        note: copy.repliedNote,
        cls: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      };
    }
    if (st === 'resolved') {
      return {
        label: copy.statusResolved,
        note: copy.resolvedNote,
        cls: 'bg-[#F3ECE1] border-[#DDD0BC] text-[#5C4E44]',
      };
    }
    return {
      label: copy.statusOpen,
      note: copy.emptyTicketNote,
      cls: 'bg-[#FDF6E7] border-[#E4CE9C] text-[#7A581B]',
    };
  })();

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={copy.title}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1B0D0F]/55 backdrop-blur-[2px]"
          />

          {/* Bottom Sheet / Drawer */}
          <motion.div
            initial={{ y: '100%', opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.92 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[440px] max-h-[86vh] h-[620px] sm:h-[640px] rounded-t-3xl sm:rounded-3xl bg-[#FAF7F2] border border-[#E2D4C0] shadow-[0_-14px_48px_-12px_rgba(44,24,16,0.34)] flex flex-col overflow-hidden"
          >
            {/* Drag handle on mobile */}
            <div className="sm:hidden flex justify-center pt-2 pb-0.5 bg-[#4A0E17]">
              <span className="w-10 h-1 rounded-full bg-[#E5C88B]/45" />
            </div>

            {/* Header */}
            <div className="bg-[#4A0E17] text-[#FAF7F2] px-4 py-3.5 flex items-center justify-between gap-2 shrink-0 border-b border-[#C5A059]/35">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-[#FAF7F2]/12 border border-[#E5C88B]/45 text-[#F2D591] flex items-center justify-center shrink-0">
                  <Headset className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif text-[20px] leading-tight font-medium truncate">
                    {copy.title}
                  </h2>
                  <p className="text-[11px] text-[#E8DAC8] truncate">{copy.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.closeLabel}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#FAF7F2] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Secondary mode strip */}
            <div className="px-3.5 py-2 bg-[#F4EDE2] border-b border-[#E5D9C8] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                {mode !== 'bot' && (
                  <button
                    type="button"
                    onClick={() => setMode('bot')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#DCCBB2] text-[11px] font-medium text-[#4A0E17] hover:border-[#4A0E17] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    {copy.backToFaq}
                  </button>
                )}
                {mode === 'bot' && savedTicketId && (
                  <button
                    type="button"
                    onClick={() => setMode('ticket')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4A0E17] text-[#FAF7F2] text-[11px] font-medium whitespace-nowrap cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {copy.viewActiveChat}
                  </button>
                )}
                {mode === 'ticket' && (
                  <span className="text-[11px] font-mono text-[#6F5C4D] truncate">
                    {savedTicketId}
                  </span>
                )}
              </div>

              {mode === 'bot' && (
                <button
                  type="button"
                  onClick={() => openDirectForm()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDF6E7] border border-[#C9A351] text-[11px] font-semibold text-[#5E4110] hover:bg-[#F7E8C3] transition-colors whitespace-nowrap cursor-pointer shrink-0"
                >
                  <MessageSquarePlus className="w-3 h-3 text-[#8A6522]" />
                  {copy.directChip}
                </button>
              )}

              {mode === 'ticket' && (
                <button
                  type="button"
                  onClick={handleStartNewChat}
                  className="text-[11px] font-medium text-[#756254] hover:text-[#4A0E17] underline underline-offset-2 whitespace-nowrap cursor-pointer shrink-0"
                >
                  {copy.startNewChat}
                </button>
              )}
            </div>

            {/* Confirmation Toast */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mx-3.5 mt-2.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="leading-snug">{toast}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* BODY: BOT MODE */}
            {mode === 'bot' && (
              <>
                <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 min-w-0">
                  {botMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.sender === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line break-words ${
                          msg.sender === 'user'
                            ? 'bg-[#4A0E17] text-[#FAF7F2] rounded-br-md'
                            : 'bg-[#FFFDF9] border border-[#E6D9C7] text-[#2C1810] rounded-bl-md shadow-[0_2px_10px_-6px_rgba(44,24,16,0.18)]'
                        }`}
                      >
                        {msg.sender === 'bot' && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8A6522] mb-1">
                            <Sparkles className="w-2.5 h-2.5" />
                            InviteCraft
                          </span>
                        )}
                        <p>{msg.text}</p>
                      </div>

                      {msg.suggestDirectMessage && (
                        <button
                          type="button"
                          onClick={() => openDirectForm(msg.prefillMessage)}
                          className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#5E1420] to-[#4A0E17] text-[#FAF7F2] border border-[#C5A059]/60 text-xs font-semibold shadow-sm cursor-pointer"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5 text-[#F2D591]" />
                          {copy.directChip}
                        </button>
                      )}
                    </div>
                  ))}

                  {/* Quick-Reply Pills */}
                  <div className="pt-1 flex flex-wrap gap-1.5">
                    {copy.topics.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleTopicClick(topic.id)}
                        className="px-3 py-1.5 rounded-full bg-white border border-[#DCCBB2] hover:border-[#4A0E17] hover:bg-[#F9F2E7] text-[12px] font-medium text-[#3D2820] transition-colors cursor-pointer"
                      >
                        {topic.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => openDirectForm()}
                      className="px-3 py-1.5 rounded-full bg-[#FDF6E7] border border-[#C9A351] hover:bg-[#F6E6BE] text-[12px] font-semibold text-[#5E4110] inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5 text-[#8A6522]" />
                      {copy.directChip}
                    </button>
                  </div>

                  <div ref={threadEndRef} />
                </div>

                {/* Free-text Input */}
                <form
                  onSubmit={handleBotSubmit}
                  className="p-3 bg-[#FFFDF9] border-t border-[#E5D9C8] flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={botInput}
                    onChange={(e) => setBotInput(e.target.value)}
                    placeholder={copy.inputPlaceholder}
                    className="flex-1 min-w-0 h-10 rounded-full bg-[#FAF7F2] border border-[#DFD2C0] focus:border-[#4A0E17] px-3.5 text-[13px] text-[#2C1810] placeholder:text-[#8E7E72] outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={copy.sendAria}
                    className="w-10 h-10 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] text-[#FAF7F2] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}

            {/* BODY: DIRECT MESSAGE FORM */}
            {mode === 'form' && (
              <form
                onSubmit={handleCreateTicket}
                className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 min-w-0"
              >
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#2C1810]">
                    {copy.formTitle}
                  </h3>
                  <p className="text-xs text-[#6E5E52] mt-0.5 leading-relaxed">
                    {copy.formSubtitle}
                  </p>
                </div>

                {formError && (
                  <p className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                    {formError}
                  </p>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#4E4138]">
                    {copy.nameLabel} *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={copy.namePlaceholder}
                    required
                    className="w-full h-11 rounded-xl bg-white border border-[#DCCBB2] focus:border-[#4A0E17] px-3.5 text-sm text-[#2C1810] placeholder:text-[#968579] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#4E4138]">
                    {copy.contactLabel} *
                  </label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={copy.contactPlaceholder}
                    required
                    className="w-full h-11 rounded-xl bg-white border border-[#DCCBB2] focus:border-[#4A0E17] px-3.5 text-sm text-[#2C1810] placeholder:text-[#968579] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#4E4138]">
                    {copy.messageLabel} *
                  </label>
                  <textarea
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder={copy.messagePlaceholder}
                    rows={4}
                    required
                    className="w-full rounded-xl bg-white border border-[#DCCBB2] focus:border-[#4A0E17] p-3.5 text-sm text-[#2C1810] placeholder:text-[#968579] outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] disabled:opacity-60 text-[#FAF7F2] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#E5C88B]" />
                  {submitting ? copy.submittingLabel : copy.submitLabel}
                </button>
              </form>
            )}

            {/* BODY: LIVE TICKET CHAT */}
            {mode === 'ticket' && (
              <>
                <div className="px-3.5 pt-3 pb-2 shrink-0 space-y-1.5">
                  <div
                    className={`rounded-xl border px-3 py-2 text-xs flex items-center justify-between gap-2 ${statusMeta.cls}`}
                  >
                    <span className="font-semibold truncate">{statusMeta.label}</span>
                    <span className="text-[10px] opacity-80 shrink-0">{copy.ticketHeader}</span>
                  </div>
                  <p className="text-[11px] text-[#756458] px-0.5">{statusMeta.note}</p>
                </div>

                <div className="flex-1 overflow-y-auto px-3.5 py-2 space-y-2.5 min-w-0">
                  {(liveTicket?.messages ?? []).map((m, idx) => (
                    <div
                      key={`${m.at}-${idx}`}
                      className={`flex flex-col ${
                        m.sender === 'user' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <span className="text-[10px] text-[#8A796D] mb-0.5 px-1">
                        {m.sender === 'user' ? copy.youLabel : copy.teamLabel} ·{' '}
                        {formatMessageTime(m.at)}
                      </span>
                      <div
                        className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line break-words ${
                          m.sender === 'user'
                            ? 'bg-[#4A0E17] text-[#FAF7F2] rounded-br-md'
                            : 'bg-[#FFFDF9] border border-[#C9A351]/60 text-[#2C1810] rounded-bl-md shadow-xs'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                  <div ref={threadEndRef} />
                </div>

                <form
                  onSubmit={handleSendFollowUp}
                  className="p-3 bg-[#FFFDF9] border-t border-[#E5D9C8] flex items-center gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={copy.followUpPlaceholder}
                    className="flex-1 min-w-0 h-10 rounded-full bg-[#FAF7F2] border border-[#DFD2C0] focus:border-[#4A0E17] px-3.5 text-[13px] text-[#2C1810] placeholder:text-[#8E7E72] outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    aria-label={copy.sendAria}
                    className="w-10 h-10 rounded-full bg-[#4A0E17] hover:bg-[#5E1420] disabled:opacity-50 text-[#FAF7F2] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
