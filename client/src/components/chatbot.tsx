import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Minus, RotateCcw, X } from "lucide-react";
import {
  AssistantChat,
  type AssistantMessage,
  type ChatStatus,
} from "@/components/ui/assistant-tabs";

const SUGGESTED_QUESTIONS = [
  "What services does Algonimation offer?",
  "Tell me about AI integration services",
  "What is PLM customisation?",
  "How long does a project take?",
  "How do I get started?",
  "What technologies do you use?",
  "Tell me about your products",
  "How can I contact you?",
] as const;

const HISTORY_STORAGE_KEY = "algonimation_assistant_v2";

function createInitialMessages(): AssistantMessage[] {
  return [
    {
      id: "welcome-1",
      text: "Hi! I'm the Algonimation AI assistant. I can answer questions about our services, products, and how we can help your business. What would you like to know?",
      isBot: true,
      timestamp: new Date().toISOString(),
    },
  ];
}

function loadMessages(): AssistantMessage[] {
  if (typeof window === "undefined") return createInitialMessages();
  try {
    const raw = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return createInitialMessages();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return createInitialMessages();
    const valid = parsed.filter(
      (m): m is AssistantMessage =>
        Boolean(m) &&
        typeof m.id === "string" &&
        typeof m.text === "string" &&
        typeof m.isBot === "boolean" &&
        typeof m.timestamp === "string"
    );
    return valid.length ? valid : createInitialMessages();
  } catch {
    return createInitialMessages();
  }
}

async function fetchGeminiReply(message: string, history: AssistantMessage[]): Promise<string> {
  // Use Netlify Functions endpoint in production, Express API in development
  const endpoint = import.meta.env.DEV ? "/api/chat" : "/.netlify/functions/chat";
  
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      history: history.slice(-10), // send last 10 messages for context
    }),
  });

  if (!response.ok) throw new Error("Failed to fetch reply");
  const data = await response.json();
  return data.reply || "I'm having trouble right now. Please contact us at contact@algonimation.com or call +91 79762 04815.";
}

export default function Chatbot({ autoOpen = false }: { autoOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<AssistantMessage[]>(loadMessages);
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastUserQuery, setLastUserQuery] = useState<string | null>(null);
  const [animateMessageId, setAnimateMessageId] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false
  );

  const notificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Show notification badge after 30 seconds
  useEffect(() => {
    if (isOpen || showNotification) return;
    notificationTimerRef.current = setTimeout(() => {
      setShowNotification(true);
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.3);
      } catch {}
    }, 30000);
    return () => { if (notificationTimerRef.current) clearTimeout(notificationTimerRef.current); };
  }, [isOpen, showNotification]);

  // Persist messages
  useEffect(() => {
    try { window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(messages)); } catch {}
  }, [messages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { abortRef.current?.abort(); };
  }, []);

  const openChat = () => {
    setIsOpen(true);
    setIsMinimized(false);
    setShowNotification(false);
  };

  const minimizeChat = () => {
    setIsOpen(false);
    setIsMinimized(true);
  };

  const closeChat = () => {
    setIsOpen(false);
    setIsMinimized(false);
  };

  const handleClearHistory = () => {
    abortRef.current?.abort();
    setStatus("idle");
    setErrorMessage(null);
    setAnimateMessageId(null);
    setMessages(createInitialMessages());
  };

  const respondToQuery = async (queryText: string, currentMessages: AssistantMessage[]) => {
    abortRef.current?.abort();
    setStatus("thinking");
    setErrorMessage(null);

    try {
      const reply = await fetchGeminiReply(queryText, currentMessages);
      const botMsg: AssistantMessage = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: reply,
        isBot: true,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setAnimateMessageId(botMsg.id);
      setStatus("answered");
    } catch {
      setStatus("error");
      setErrorMessage("Something went wrong. Please try again or contact us directly.");
    }
  };

  const sendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || status === "thinking") return;

    const userMsg: AssistantMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: trimmed,
      isBot: false,
      timestamp: new Date().toISOString(),
    };

    setLastUserQuery(trimmed);
    setMessages((prev) => {
      const updated = [...prev, userMsg];
      respondToQuery(trimmed, updated);
      return updated;
    });
  };

  const handleRetry = () => {
    if (!lastUserQuery || status === "thinking") return;
    respondToQuery(lastUserQuery, messages);
  };

  const hasConversation = messages.length > 1;

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <motion.button
          type="button"
          onClick={openChat}
          aria-label="Open Algonimation AI Assistant"
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex items-center gap-2 rounded-full border border-[rgba(217,220,225,0.20)] bg-[#101114]/95 px-4 py-3 text-sm font-medium text-[#F5F5F7] shadow-[0_8px_30px_rgba(217,220,225,0.12)] backdrop-blur-md hover:border-[#D9DCE1]/55 hover:shadow-[0_8px_36px_rgba(217,220,225,0.18)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1]"
          whileHover={reducedMotion ? undefined : { scale: 1.04 }}
          whileTap={reducedMotion ? undefined : { scale: 0.96 }}
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_35%,#B4B7BE_65%,#71747C_100%)]">
            <MessageCircle className="h-3.5 w-3.5 text-[#08090B]" />
            {showNotification && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
              </span>
            )}
          </span>
          <span className="hidden sm:inline whitespace-nowrap">
            {hasConversation ? "Continue chat" : "Chat with us"}
          </span>
          {showNotification && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold"
            >
              1
            </motion.span>
          )}
        </motion.button>
      )}

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Algonimation AI Assistant"
            onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); minimizeChat(); } }}
            initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:right-5 z-50 flex flex-col w-auto sm:w-[min(410px,calc(100vw-2.5rem))] h-[min(82dvh,560px)] sm:h-[min(560px,calc(100dvh-5.5rem))] rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#08090B]/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            {/* Header */}
            <header className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-b border-[rgba(217,220,225,0.16)] bg-[#101114]">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/algonimation-logo.png"
                  alt="Algonimation"
                  width={1024}
                  height={864}
                  className="h-9 w-auto object-contain shrink-0"
                  loading="eager"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#F5F5F7] leading-tight truncate">
                    Algonimation Assistant
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                    <p className="text-[11px] text-[#B4B7BE] leading-tight truncate">
                      Powered by Gemini AI
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {hasConversation && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    aria-label="Reset conversation"
                    title="Reset conversation"
                    className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#B4B7BE] hover:text-[#F5F5F7] hover:bg-[#1C1D21] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={minimizeChat}
                  aria-label="Minimize"
                  className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#B4B7BE] hover:text-[#F5F5F7] hover:bg-[#1C1D21] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close"
                  className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#B4B7BE] hover:text-[#F5F5F7] hover:bg-[#1C1D21] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            <AssistantChat
              messages={messages}
              status={status}
              errorMessage={errorMessage}
              animateMessageId={animateMessageId}
              suggestedQuestions={SUGGESTED_QUESTIONS}
              onSend={sendMessage}
              onRetry={handleRetry}
              reducedMotion={reducedMotion}
            />
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
