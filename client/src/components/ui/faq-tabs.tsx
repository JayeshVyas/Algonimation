"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FAQEntry {
  id: string;
  question: string;
  answer: string;
}

export type FAQCategories = Record<string, string>;
export type FAQDataMap = Record<string, FAQEntry[]>;

export interface FAQProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  title?: ReactNode;
  subtitle?: string;
  description?: string;
  categories: FAQCategories;
  faqData: FAQDataMap;
  footer?: ReactNode;
  onContentHeightChange?: () => void;
}

/**
 * Animated category-tabbed FAQ component (inspired by shadcn/21st faq-tabs)
 * adapted to Algonimation dark tokens, WaveMesh transparency, and ARIA tabs/accordion semantics.
 */
export function FAQ({
  title = "Frequently Asked Questions",
  subtitle = "Answers & Clarity",
  description,
  categories,
  faqData,
  footer,
  onContentHeightChange,
  className,
  ...props
}: FAQProps) {
  const categoryKeys = Object.keys(categories);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryKeys[0] ?? "");
  const prefersReducedMotion = Boolean(useReducedMotion());
  const baseId = useId();

  const activeCategory = categoryKeys.includes(selectedCategory)
    ? selectedCategory
    : (categoryKeys[0] ?? "");

  return (
    <section
      className={cn(
        "relative overflow-hidden bg-transparent px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-[#F5F5F7]",
        className
      )}
      {...props}
    >
      <div className="relative z-10 mx-auto max-w-[960px]">
        <FAQHeader title={title} subtitle={subtitle} description={description} />

        {categoryKeys.length > 0 && (
          <FAQTabs
            baseId={baseId}
            categories={categories}
            selected={activeCategory}
            setSelected={setSelectedCategory}
            reducedMotion={prefersReducedMotion}
          />
        )}

        <FAQList
          baseId={baseId}
          faqData={faqData}
          selected={activeCategory}
          reducedMotion={prefersReducedMotion}
          onContentHeightChange={onContentHeightChange}
        />

        {footer && <div className="mt-10 sm:mt-12">{footer}</div>}
      </div>
    </section>
  );
}

interface FAQHeaderProps {
  title: ReactNode;
  subtitle?: string;
  description?: string;
}

export function FAQHeader({ title, subtitle, description }: FAQHeaderProps) {
  return (
    <div className="relative z-10 flex flex-col items-center justify-center text-center">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 left-1/2 z-0 h-[360px] w-[min(640px,95vw)] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#3B2CFF]/15 via-[#7951E8]/15 to-[#F050FF]/10 blur-3xl"
      />
      {subtitle && (
        <span className="relative z-10 mb-3 inline-flex items-center rounded-full border border-[#292632] bg-[#111119]/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#00DCFF]">
          {subtitle}
        </span>
      )}
      <h2 className="relative z-10 text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7]">
        {title}
      </h2>
      {description && (
        <p className="relative z-10 mt-4 max-w-2xl text-base sm:text-lg text-[#B3B0C2]">
          {description}
        </p>
      )}
    </div>
  );
}

interface FAQTabsProps {
  baseId: string;
  categories: FAQCategories;
  selected: string;
  setSelected: (key: string) => void;
  reducedMotion: boolean;
}

export function FAQTabs({
  baseId,
  categories,
  selected,
  setSelected,
  reducedMotion,
}: FAQTabsProps) {
  const entries = Object.entries(categories);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = entries.length;
    if (count === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % count;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + count) % count;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = count - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const [nextKey] = entries[nextIndex];
      setSelected(nextKey);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label="FAQ categories"
      className="relative z-10 mt-8 sm:mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
    >
      {entries.map(([key, label], index) => {
        const isSelected = selected === key;
        return (
          <button
            key={key}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={`${baseId}-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-controls={`${baseId}-panel-${key}`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => setSelected(key)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              "relative overflow-hidden whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00DCFF]",
              isSelected
                ? "border-[#7951E8] text-[#F5F5F7] shadow-[0_8px_28px_rgba(121,81,232,0.32)]"
                : "border-[#292632] bg-[#111119]/85 text-[#B3B0C2] hover:border-[#7951E8]/60 hover:text-[#F5F5F7]"
            )}
          >
            <span className="relative z-10">{label}</span>
            <AnimatePresence initial={false}>
              {isSelected && (
                <motion.span
                  aria-hidden="true"
                  initial={reducedMotion ? false : { y: "100%" }}
                  animate={{ y: "0%" }}
                  exit={reducedMotion ? undefined : { y: "100%" }}
                  transition={reducedMotion ? { duration: 0 } : { duration: 0.5, ease: "backIn" }}
                  className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-r from-[#3B2CFF] via-[#7951E8] to-[#F050FF]"
                />
              )}
            </AnimatePresence>
          </button>
        );
      })}
    </div>
  );
}

interface FAQListProps {
  baseId: string;
  faqData: FAQDataMap;
  selected: string;
  reducedMotion: boolean;
  onContentHeightChange?: () => void;
}

export function FAQList({
  baseId,
  faqData,
  selected,
  reducedMotion,
  onContentHeightChange,
}: FAQListProps) {
  const activeQuestions = faqData[selected] ?? [];

  return (
    <div className="mx-auto mt-10 sm:mt-12 w-full">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={selected}
          id={`${baseId}-panel-${selected}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${selected}`}
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: 20 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.5, ease: "backIn" }}
          onAnimationComplete={() => onContentHeightChange?.()}
          className="space-y-3.5 sm:space-y-4"
        >
          {activeQuestions.length === 0 ? (
            <div className="rounded-2xl border border-[#292632] bg-[#111119]/90 p-6 text-center text-sm text-[#B3B0C2]">
              No questions are currently available in this category.
            </div>
          ) : (
            activeQuestions.map((faq) => (
              <FAQItem
                key={faq.id}
                entry={faq}
                reducedMotion={reducedMotion}
                onToggleComplete={onContentHeightChange}
              />
            ))
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

interface FAQItemProps {
  entry: FAQEntry;
  reducedMotion: boolean;
  onToggleComplete?: () => void;
}

export function FAQItem({ entry, reducedMotion, onToggleComplete }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const itemId = useId();
  const triggerId = `${itemId}-trigger`;
  const panelId = `${itemId}-content`;

  return (
    <motion.div
      animate={isOpen ? "open" : "closed"}
      className={cn(
        "group rounded-2xl border backdrop-blur-md transition-colors duration-200",
        isOpen
          ? "border-[#7951E8]/65 bg-[#1E192E]/95 shadow-[0_12px_36px_rgba(59,44,255,0.14)]"
          : "border-[#292632] bg-[#111119]/92 hover:border-[#7951E8]/40"
      )}
    >
      <button
        id={triggerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00DCFF]"
      >
        <span
          className={cn(
            "text-base sm:text-lg font-medium leading-snug transition-colors",
            isOpen ? "text-[#F5F5F7]" : "text-[#E4E2EC] group-hover:text-[#F5F5F7]"
          )}
        >
          {entry.question}
        </span>
        <motion.span
          aria-hidden="true"
          className="shrink-0 flex h-8 w-8 items-center justify-center rounded-full border border-[#292632] bg-[#06070A]/60"
          variants={{
            open: { rotate: "45deg" },
            closed: { rotate: "0deg" },
          }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
        >
          <Plus
            className={cn(
              "h-4 w-4 transition-colors",
              isOpen ? "text-[#00DCFF]" : "text-[#B3B0C2] group-hover:text-[#F5F5F7]"
            )}
          />
        </motion.span>
      </button>

      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!isOpen}
        initial={false}
        animate={{
          height: isOpen ? "auto" : "0px",
          marginBottom: isOpen ? "20px" : "0px",
        }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.3, ease: "easeInOut" }}
        onAnimationComplete={() => onToggleComplete?.()}
        className="overflow-hidden px-5 sm:px-6"
      >
        <p className="text-sm sm:text-base leading-relaxed text-[#B3B0C2] border-t border-[#292632]/80 pt-3.5">
          {entry.answer}
        </p>
      </motion.div>
    </motion.div>
  );
}
