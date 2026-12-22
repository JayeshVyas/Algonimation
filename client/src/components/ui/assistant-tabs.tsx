import {
  Fragment,
  useEffect,
  useRef,
  useState,
  memo,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { motion } from "framer-motion";
import { ArrowUp, Loader2, RotateCcw } from "lucide-react";
import { InputGroup, InputGroupInput, InputGroupButton } from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Local message/bubble/marker primitives adapted for Tailwind v3 + dark Algonimation tokens.
function MessageGroup({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-3", className)} {...props} />;
}

function Message({
  align = "start",
  className,
  ...props
}: ComponentProps<"div"> & { align?: "start" | "end" }) {
  return (
    <div
      className={cn(
        "flex w-full",
        align === "end" ? "justify-end" : "justify-start",
        className
      )}
      {...props}
    />
  );
}

function MessageContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("max-w-[88%]", className)} {...props} />;
}

function Bubble({
  variant = "default",
  className,
  ...props
}: ComponentProps<"div"> & { variant?: "default" | "muted" | "ghost" }) {
  return (
    <div
      className={cn(
        "rounded-2xl",
        variant === "muted" && "bg-[#1C1D21] border border-[rgba(217,220,225,0.18)] text-[#F5F5F7]",
        variant === "ghost" && "bg-transparent text-[#F5F5F7]",
        variant === "default" && "bg-[#34363B] text-[#F5F5F7]",
        className
      )}
      {...props}
    />
  );
}

function BubbleContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={className} {...props} />;
}

function Marker({ className, ...props }: ComponentProps<"div">) {
  return <div className={className} {...props} />;
}

function MarkerContent({ className, ...props }: ComponentProps<"div">) {
  return <div className={className} {...props} />;
}

export interface AssistantMessage {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: string;
}

export type ChatStatus = "idle" | "thinking" | "answered" | "error";

export interface AssistantChatProps {
  messages: AssistantMessage[];
  status: ChatStatus;
  errorMessage: string | null;
  animateMessageId: string | null;
  suggestedQuestions: readonly string[];
  onSend: (text: string) => void;
  onRetry: () => void;
  reducedMotion: boolean;
}

const wordContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
    },
  },
};

const wordVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.14,
      ease: "easeOut",
    },
  },
};

/** Safely renders formatted assistant text, turning contact emails into clickable links without raw HTML. */
function FormattedResponseText({
  text,
  wordByWord,
}: {
  text: string;
  wordByWord: boolean;
}) {
  const email = "contact@algonimation.com";
  if (!wordByWord) {
    const parts = text.split(email);
    if (parts.length === 1) return <>{text}</>;
    return (
      <>
        {parts.map((part, idx) => (
          <Fragment key={idx}>
            {part}
            {idx < parts.length - 1 && (
              <a
                href={`mailto:${email}`}
                className="text-[#D9DCE1] hover:text-[#F5F5F7] underline underline-offset-2 transition-colors"
              >
                {email}
              </a>
            )}
          </Fragment>
        ))}
      </>
    );
  }

  const words = text.split(/\s+/);
  return (
    <motion.span
      variants={wordContainerVariants}
      initial="hidden"
      animate="visible"
      className="inline"
    >
      {words.map((word, index) => {
        const hasEmail = word.includes(email);
        return (
          <Fragment key={index}>
            <motion.span variants={wordVariants} className="inline-block">
              {hasEmail ? (
                <a
                  href={`mailto:${email}`}
                  className="text-[#D9DCE1] hover:text-[#F5F5F7] underline underline-offset-2 transition-colors"
                >
                  {word}
                </a>
              ) : (
                word
              )}
            </motion.span>{" "}
          </Fragment>
        );
      })}
    </motion.span>
  );
}

const ChatInput = memo(({ onSend, disabled, autoFocus }: { onSend: (v: string) => void; disabled: boolean; autoFocus?: boolean }) => {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus when component mounts or when disabled changes from true to false
  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRef.current?.focus();
    }
  }, [autoFocus, disabled]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput("");
    // Re-focus the input after sending
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <InputGroup className="flex w-full items-center justify-between gap-2 rounded-xl border border-[rgba(217,220,225,0.18)] bg-[#1C1D21] px-3.5 py-2.5 h-auto shadow-sm focus-within:border-[#D9DCE1]/65">
      <InputGroupInput
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask about Algonimation services..."
        aria-label="Message Algonimation Assistant"
        disabled={disabled}
        className="w-full h-auto p-0 text-sm text-[#F5F5F7] placeholder:text-[#71747C] disabled:opacity-60"
      />
      <InputGroupButton
        type="button"
        onClick={handleSend}
        disabled={!input.trim() || disabled}
        size="icon-xs"
        className="h-7 w-7 shrink-0 rounded-full bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_45%,#B4B7BE_100%)] text-[#08090B] hover:brightness-110 disabled:opacity-40 cursor-pointer transition-all"
        aria-label="Send message"
      >
        {disabled ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#08090B]" />
        ) : (
          <ArrowUp className="h-3.5 w-3.5 text-[#08090B]" />
        )}
      </InputGroupButton>
    </InputGroup>
  );
});

ChatInput.displayName = "ChatInput";

/** Dark conversational AI panel styled with Algonimation palette and animated response reveals. */
export function AssistantChat({
  messages,
  status,
  errorMessage,
  animateMessageId,
  suggestedQuestions,
  onSend,
  onRetry,
  reducedMotion,
}: AssistantChatProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [messages.length, status, reducedMotion]);

  return (
    <div className="flex flex-1 min-h-0 w-full flex-col p-3 bg-[#08090B]">
      <div className="flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden rounded-2xl border border-[rgba(217,220,225,0.18)] bg-[#101114]">
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3 [scrollbar-width:thin] [scrollbar-color:#34363B_transparent]"
        >
          <MessageGroup>
            {messages.map((msg) => {
              const isAnimatedBot = msg.isBot && msg.id === animateMessageId && !reducedMotion;
              return (
                <Message key={msg.id} align={msg.isBot ? "start" : "end"}>
                  <MessageContent>
                    <Bubble variant={msg.isBot ? "ghost" : "muted"}>
                      <BubbleContent
                        className={cn(
                          "text-[13px] leading-relaxed break-words",
                          msg.isBot ? "px-1 py-0.5 text-[#F5F5F7]" : "px-3.5 py-2 text-[#F5F5F7]"
                        )}
                      >
                        {msg.isBot ? (
                          <FormattedResponseText text={msg.text} wordByWord={isAnimatedBot} />
                        ) : (
                          msg.text
                        )}
                      </BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              );
            })}

            {status === "thinking" && (
              <motion.div
                key="thinking"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-1 px-1"
              >
                <Marker className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D9DCE1]" />
                  <MarkerContent>
                    {reducedMotion ? (
                      <span className="text-xs font-medium text-[#B4B7BE]">Thinking...</span>
                    ) : (
                      <motion.span
                        className="bg-clip-text text-xs font-medium text-transparent"
                        style={{
                          backgroundImage:
                            "linear-gradient(90deg, #71747C 35%, #F5F5F7 50%, #71747C 65%)",
                          backgroundSize: "200% 100%",
                          WebkitBackgroundClip: "text",
                        }}
                        animate={{ backgroundPosition: ["150% 0", "-50% 0"] }}
                        transition={{ duration: 1.25, repeat: Infinity, ease: "linear" }}
                      >
                        Thinking...
                      </motion.span>
                    )}
                  </MarkerContent>
                </Marker>
              </motion.div>
            )}

            {status === "error" && errorMessage && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200 flex items-center justify-between gap-2">
                <span>{errorMessage}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onRetry}
                  className="h-7 px-2 text-xs text-[#F5F5F7] hover:bg-white/10 shrink-0"
                >
                  <RotateCcw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              </div>
            )}
          </MessageGroup>

          {messages.length <= 1 && (
            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#B4B7BE] px-1">
                Suggested topics
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => onSend(question)}
                    disabled={status === "thinking"}
                    className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-[#1C1D21] border border-[rgba(217,220,225,0.16)] text-[#D9DCE1] hover:border-[#D9DCE1]/55 hover:text-[#F5F5F7] transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1]"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 p-3 pt-2 border-t border-[rgba(217,220,225,0.16)] bg-[#101114]">
          <ChatInput onSend={onSend} disabled={status === "thinking"} autoFocus={true} />
        </div>
      </div>
    </div>
  );
}
