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
        variant === "muted" && "bg-[#1c1b28] border border-[#292632] text-[#f5f5f7]",
        variant === "ghost" && "bg-transparent text-[#f5f5f7]",
        variant === "default" && "bg-[#7951e8] text-[#f5f5f7]",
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
                className="text-[#f050ff] hover:text-[#f5f5f7] underline underline-offset-2 transition-colors"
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
                  className="text-[#f050ff] hover:text-[#f5f5f7] underline underline-offset-2 transition-colors"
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

const ChatInput = memo(({ onSend, disabled }: { onSend: (v: string) => void; disabled: boolean }) => {
  const [input, setInput] = useState("");

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <InputGroup className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#292632] bg-[#1c1b28] px-3.5 py-2.5 h-auto shadow-sm focus-within:border-[#7951e8]/80">
      <InputGroupInput
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask about Algonimation services..."
        aria-label="Message Algonimation Assistant"
        disabled={disabled}
        className="w-full h-auto p-0 text-sm text-[#f5f5f7] placeholder:text-[#9995a6] disabled:opacity-60"
      />
      <InputGroupButton
        type="button"
        onClick={handleSend}
        disabled={!input.trim() || disabled}
        size="icon-xs"
        className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-r from-[#3b2cff] to-[#7951e8] text-[#f5f5f7] hover:brightness-110 disabled:opacity-40 cursor-pointer transition-all"
        aria-label="Send message"
      >
        {disabled ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#f5f5f7]" />
        ) : (
          <ArrowUp className="h-3.5 w-3.5 text-[#f5f5f7]" />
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
    <div className="flex flex-1 min-h-0 w-full flex-col p-3 bg-[#06070a]">
      <div className="flex flex-1 min-h-0 w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#292632] bg-[#101017]">
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3 [scrollbar-width:thin] [scrollbar-color:#292632_transparent]"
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
                          msg.isBot ? "px-1 py-0.5 text-[#f5f5f7]" : "px-3.5 py-2 text-[#f5f5f7]"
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
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#7951e8]" />
                  <MarkerContent>
                    {reducedMotion ? (
                      <span className="text-xs font-medium text-[#9995a6]">Thinking...</span>
                    ) : (
                      <motion.span
                        className="bg-clip-text text-xs font-medium text-transparent"
                        style={{
                          backgroundImage:
                            "linear-gradient(90deg, #9995a6 35%, #f5f5f7 50%, #9995a6 65%)",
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
                  className="h-7 px-2 text-xs text-[#f5f5f7] hover:bg-white/10 shrink-0"
                >
                  <RotateCcw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              </div>
            )}
          </MessageGroup>

          {messages.length <= 1 && (
            <div className="pt-2 space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#9995a6] px-1">
                Suggested topics
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => onSend(question)}
                    disabled={status === "thinking"}
                    className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-[#1c1b28] border border-[#292632] text-[#f5f5f7]/90 hover:border-[#7951e8]/70 hover:text-[#f5f5f7] transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7951e8]"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="shrink-0 p-3 pt-2 border-t border-[#292632] bg-[#101017]">
          <ChatInput onSend={onSend} disabled={status === "thinking"} />
        </div>
      </div>
    </div>
  );
}
