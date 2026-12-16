import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Minus, RotateCcw, X } from "lucide-react";
import {
  AssistantChat,
  type AssistantMessage,
  type ChatStatus,
} from "@/components/ui/assistant-tabs";

const SUGGESTED_QUESTIONS = [
  "What services do you offer?",
  "Tell me about web development",
  "Tell me about app development",
  "What is PLM customization?",
  "Tell me about AI solutions",
  "Tell me about IT business consultation",
  "Tell me about desktop application development",
  "Tell me about game development",
  "Tell me about business procedure development",
  "What is the difference between KPO and BPO?",
  "How much do your services cost?",
  "How can I contact you?",
  "What technologies do you use?",
  "How long does a project take?",
] as const;

const CHATBOT_RESPONSES = {
  greetings: [
    "Hello! I'm here to help you learn about Algonimation's services. How can I assist you today?",
    "Hi there! Welcome to Algonimation. I can answer questions about our web development, app development, and AI solutions. What would you like to know?",
    "Welcome! I'm the Algonimation assistant. Feel free to ask me about our services, pricing, or how we can help your business grow.",
  ],
  services: {
    web: "We provide comprehensive web development services including modern React applications, responsive designs, e-commerce platforms, and custom web solutions. Our team specializes in creating fast, secure, and user-friendly websites.",
    app: "Our app development services cover both iOS and Android platforms. We build native and cross-platform mobile applications with modern UI/UX design, seamless performance, and integration with backend systems.",
    plm: "We offer PLM (Product Lifecycle Management) customizations to help businesses optimize their product development processes. Our solutions include custom workflows, integrations, and data management systems.",
    ai: "Our AI solutions include chatbots, machine learning models, data analysis, automation systems, and AI-powered business intelligence tools. We help businesses leverage AI to improve efficiency and decision-making.",
    kpo: "Our KPO (Knowledge Process Outsourcing) services include research and analytics, data processing, content creation, technical writing, and business intelligence support.",
    bpo: "We provide BPO (Business Process Outsourcing) services including customer support, data entry, virtual assistance, accounting support, and administrative tasks.",
    itConsult: "We offer IT business consultation to help you strategize, plan, and implement technology solutions for business growth and efficiency.",
    desktopApp: "We develop custom desktop applications for Windows, macOS, and Linux, designed to streamline your business operations.",
    gameDev: "We provide engaging and interactive game development for desktop and mobile platforms, from concept to launch.",
    businessProc: "We design and implement efficient business procedures to optimize workflow and productivity.",
  },
  pricing:
    "Our pricing is project-based and depends on your specific requirements. We offer competitive rates and can provide a detailed quote after understanding your needs. For pricing inquiries, you can reach out to us at contact@algonimation.com or use our contact form for a free consultation.",
  contact:
    "You can reach us through our contact form on this website, email us at contact@algonimation.com, or feel free to call us directly. We typically respond to inquiries within 24 hours and offer free initial consultations.",
  company:
    "Algonimation is a technology company specializing in innovative solutions for businesses. We combine expertise in web development, mobile apps, AI, and business process optimization to help companies grow and succeed in the digital age.",
};

function getResponse(message: string): string {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("consult")) return CHATBOT_RESPONSES.services.itConsult;
  if (lowerMessage.includes("desktop")) return CHATBOT_RESPONSES.services.desktopApp;
  if (lowerMessage.includes("game")) return CHATBOT_RESPONSES.services.gameDev;
  if (lowerMessage.includes("procedure")) return CHATBOT_RESPONSES.services.businessProc;

  if (lowerMessage.includes("hello") || lowerMessage.includes("hi") || lowerMessage.includes("hey")) {
    return CHATBOT_RESPONSES.greetings[Math.floor(Math.random() * CHATBOT_RESPONSES.greetings.length)];
  }

  if (lowerMessage.includes("web") || lowerMessage.includes("website")) return CHATBOT_RESPONSES.services.web;
  if (lowerMessage.includes("app") || lowerMessage.includes("mobile")) return CHATBOT_RESPONSES.services.app;
  if (lowerMessage.includes("plm")) return CHATBOT_RESPONSES.services.plm;
  if (
    lowerMessage.includes("ai") ||
    lowerMessage.includes("artificial intelligence") ||
    lowerMessage.includes("machine learning")
  ) {
    return CHATBOT_RESPONSES.services.ai;
  }
  if (lowerMessage.includes("kpo")) return CHATBOT_RESPONSES.services.kpo;
  if (lowerMessage.includes("bpo")) return CHATBOT_RESPONSES.services.bpo;

  if (lowerMessage.includes("price") || lowerMessage.includes("cost") || lowerMessage.includes("pricing")) {
    return CHATBOT_RESPONSES.pricing;
  }
  if (lowerMessage.includes("contact") || lowerMessage.includes("reach") || lowerMessage.includes("call")) {
    return CHATBOT_RESPONSES.contact;
  }
  if (lowerMessage.includes("company") || lowerMessage.includes("about") || lowerMessage.includes("algonimation")) {
    return CHATBOT_RESPONSES.company;
  }
  if (
    lowerMessage.includes("service") ||
    lowerMessage.includes("what do you do") ||
    lowerMessage.includes("help") ||
    lowerMessage.includes("offer")
  ) {
    return "We offer these services: Web Development, App Development, PLM Customizations, AI Solutions, KPO Services, BPO Services, IT Business Consultation, Desktop Application Development, Game Development, and Business Procedure Development. Which one would you like to know more about?";
  }
  if (lowerMessage.includes("difference") && (lowerMessage.includes("kpo") || lowerMessage.includes("bpo"))) {
    return "Great question! KPO (Knowledge Process Outsourcing) involves specialized knowledge work like research, analytics, and technical writing. BPO (Business Process Outsourcing) covers routine business tasks like customer support, data entry, and administrative work. We offer both depending on your needs.";
  }
  if (lowerMessage.includes("technology") || lowerMessage.includes("tools") || lowerMessage.includes("framework")) {
    return "We use modern technologies including React, Node.js, Python, AI/ML frameworks, cloud platforms, and the latest development tools. Our tech stack is chosen based on your project requirements for optimal performance and scalability.";
  }
  if (lowerMessage.includes("time") || lowerMessage.includes("duration") || lowerMessage.includes("how long")) {
    return "Project timelines vary based on complexity and requirements. Simple websites typically take 2-4 weeks, while complex applications can take 2-6 months. We'll provide a detailed timeline after understanding your specific needs.";
  }

  return "I don't have information about that specific query. For more detailed assistance, please contact us directly at contact@algonimation.com or use the contact form on our website.";
}

const HISTORY_STORAGE_KEY = "algonimation_assistant_history_v1";

function createInitialMessages(): AssistantMessage[] {
  return [
    {
      id: "welcome-1",
      text: "Hello! I'm here to help you learn about Algonimation's services. How can I assist you today?",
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

  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    // Show notification after 30 seconds instead of auto-opening
    if (!isOpen && !showNotification) {
      notificationTimerRef.current = setTimeout(() => {
        setShowNotification(true);
        // Play notification sound
        try {
          const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSlzxfPTgjMGHm7A7+OZURE');
          audio.volume = 0.3;
          audio.play().catch(() => {});
        } catch {}
      }, 30000); // 30 seconds
    }
    
    return () => {
      if (notificationTimerRef.current) clearTimeout(notificationTimerRef.current);
    };
  }, [isOpen, showNotification]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  const openChat = () => {
    setIsOpen(true);
    setIsMinimized(false);
    setShowNotification(false); // Hide notification when opening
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
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setStatus("idle");
    setErrorMessage(null);
    setAnimateMessageId(null);
    setMessages(createInitialMessages());
  };

  const respondToQuery = (queryText: string) => {
    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setStatus("thinking");
    setErrorMessage(null);

    const delayMs = reducedMotion ? 120 : 420;
    replyTimerRef.current = setTimeout(() => {
      try {
        const replyText = getResponse(queryText);
        const botMsg: AssistantMessage = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: replyText,
          isBot: true,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, botMsg]);
        setAnimateMessageId(botMsg.id);
        setStatus("answered");
      } catch {
        setStatus("error");
        setErrorMessage("Could not generate a response. Please try again.");
      }
    }, delayMs);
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
    setMessages((prev) => [...prev, userMsg]);
    respondToQuery(trimmed);
  };

  const handleRetry = () => {
    if (!lastUserQuery || status === "thinking") return;
    respondToQuery(lastUserQuery);
  };

  const hasConversation = messages.length > 1;

  return (
    <>
      {/* Floating Assistant Launcher */}
      {!isOpen && (
        <motion.button
          type="button"
          onClick={openChat}
          aria-label={isMinimized || hasConversation ? "Continue Algonimation Assistant chat" : "Open Algonimation Assistant"}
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
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            )}
          </span>
          <span className="hidden sm:inline whitespace-nowrap">
            {isMinimized || hasConversation ? "Continue chat" : "Chat with us"}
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

      {/* Floating Dark Assistant Window / Bottom Sheet */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Algonimation Assistant"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                minimizeChat();
              }
            }}
            initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:right-5 z-50 flex flex-col w-auto sm:w-[min(410px,calc(100vw-2.5rem))] h-[min(82dvh,560px)] sm:h-[min(560px,calc(100dvh-5.5rem))] rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#08090B]/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.75)] overflow-hidden"
          >
            {/* Header with static Algonimation Logo */}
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
                  <p className="text-[11px] text-[#B4B7BE] leading-tight truncate">
                    AI-powered assistance
                  </p>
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
                  aria-label="Minimize assistant"
                  title="Minimize assistant"
                  className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#B4B7BE] hover:text-[#F5F5F7] hover:bg-[#1C1D21] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close assistant"
                  title="Close assistant"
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
