"use client";

import * as React from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThemePalette {
  surfaceGradient: string;
  ambientGlow: string;
  borderRest: string;
  borderHover: string;
  accentHex: string;
  badgeClass: string;
  iconClass: string;
  lineColor: string;
}

const METALLIC_THEMES: Record<"pearl" | "platinum" | "silver" | "steel", ThemePalette> = {
  pearl: {
    surfaceGradient:
      "linear-gradient(135deg, #101114 0%, #1C1D21 50%, #101114 100%)",
    ambientGlow:
      "radial-gradient(380px circle at 50% 0%, rgba(245, 245, 247, 0.16), rgba(217, 220, 225, 0.08) 45%, transparent 75%)",
    borderRest: "border-[rgba(217,220,225,0.20)]",
    borderHover: "group-hover:border-[#F5F5F7]/50 group-focus-visible:border-[#F5F5F7]/70",
    accentHex: "rgba(217, 220, 225, 0.15)",
    badgeClass: "text-[#F5F5F7] border-[rgba(217,220,225,0.22)] bg-[#1C1D21]",
    iconClass: "text-[#F5F5F7] border-[rgba(217,220,225,0.25)] bg-[#1C1D21] shadow-[0_8px_24px_rgba(217,220,225,0.1)]",
    lineColor: "bg-[#F5F5F7]",
  },
  platinum: {
    surfaceGradient:
      "linear-gradient(145deg, #101114 0%, #191B20 52%, #1C1D21 100%)",
    ambientGlow:
      "radial-gradient(380px circle at 50% 0%, rgba(217, 220, 225, 0.15), rgba(180, 183, 190, 0.07) 45%, transparent 75%)",
    borderRest: "border-[rgba(217,220,225,0.18)]",
    borderHover: "group-hover:border-[#D9DCE1]/55 group-focus-visible:border-[#D9DCE1]/70",
    accentHex: "rgba(217, 220, 225, 0.15)",
    badgeClass: "text-[#D9DCE1] border-[rgba(217,220,225,0.2)] bg-[#1C1D21]",
    iconClass: "text-[#D9DCE1] border-[rgba(217,220,225,0.22)] bg-[#1C1D21] shadow-[0_8px_24px_rgba(217,220,225,0.09)]",
    lineColor: "bg-[#D9DCE1]",
  },
  silver: {
    surfaceGradient:
      "linear-gradient(155deg, #101114 0%, #181A1E 50%, #1F2127 100%)",
    ambientGlow:
      "radial-gradient(380px circle at 50% 0%, rgba(180, 183, 190, 0.15), rgba(113, 116, 124, 0.08) 45%, transparent 75%)",
    borderRest: "border-[rgba(217,220,225,0.16)]",
    borderHover: "group-hover:border-[#B4B7BE]/55 group-focus-visible:border-[#D9DCE1]/70",
    accentHex: "rgba(180, 183, 190, 0.15)",
    badgeClass: "text-[#B4B7BE] border-[rgba(217,220,225,0.2)] bg-[#1C1D21]",
    iconClass: "text-[#D9DCE1] border-[rgba(217,220,225,0.2)] bg-[#1C1D21] shadow-[0_8px_24px_rgba(217,220,225,0.08)]",
    lineColor: "bg-[#B4B7BE]",
  },
  steel: {
    surfaceGradient:
      "linear-gradient(155deg, #0E0F12 0%, #1C1D21 55%, #121317 100%)",
    ambientGlow:
      "radial-gradient(380px circle at 50% 0%, rgba(217, 220, 225, 0.14), rgba(52, 54, 59, 0.16) 45%, transparent 75%)",
    borderRest: "border-[rgba(217,220,225,0.16)]",
    borderHover: "group-hover:border-[#D9DCE1]/50 group-focus-visible:border-[#F5F5F7]/65",
    accentHex: "rgba(217, 220, 225, 0.14)",
    badgeClass: "text-[#D9DCE1] border-[#34363B] bg-[#1C1D21]",
    iconClass: "text-[#F5F5F7] border-[#34363B] bg-[#1C1D21] shadow-[0_8px_24px_rgba(0,0,0,0.4)]",
    lineColor: "bg-[#B4B7BE]",
  },
};

const THEMES = {
  ...METALLIC_THEMES,
  cyan: METALLIC_THEMES.pearl,
  blue: METALLIC_THEMES.silver,
  violet: METALLIC_THEMES.platinum,
  magenta: METALLIC_THEMES.steel,
  primary: METALLIC_THEMES.pearl,
  secondary: METALLIC_THEMES.silver,
  accent: METALLIC_THEMES.platinum,
  info: METALLIC_THEMES.platinum,
  neutral: METALLIC_THEMES.steel,
} as const;

export type ThemeType = keyof typeof THEMES;

export interface Card3DProps {
  title: string;
  description: string;
  badge?: string;
  image?: string;
  icon?: React.ReactNode;
  features?: readonly string[];
  actionLabel?: string;
  href?: string;
  theme?: ThemeType;
  gradient?: string;
  onClick?: () => void;
  className?: string;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "minimal" | "premium";
  disabled?: boolean;
  loading?: boolean;
  ariaLabel?: string;
}

export interface CardData {
  id: string;
  title: string;
  description: string;
  badge?: string;
  image?: string;
  icon?: React.ReactNode;
  features?: readonly string[];
  actionLabel?: string;
  href?: string;
  theme?: ThemeType;
  gradient?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  ariaLabel?: string;
}

export interface Card3DListProps {
  cards: CardData[];
  className?: string;
  columns?: 1 | 2 | 3 | 4;
  gap?: "sm" | "md" | "lg" | "xl";
  size?: "sm" | "md" | "lg";
  variant?: "default" | "minimal" | "premium";
  animated?: boolean;
  staggerDelay?: number;
}

const SIZES = {
  sm: "min-h-[260px]",
  md: "min-h-[316px]",
  lg: "min-h-[360px]",
} as const;

const VARIANTS = {
  default: "shadow-[0_16px_44px_rgba(0,0,0,0.5)] hover:shadow-[0_24px_64px_rgba(0,0,0,0.68)]",
  minimal: "shadow-[0_12px_32px_rgba(0,0,0,0.45)] hover:shadow-[0_18px_48px_rgba(0,0,0,0.62)]",
  premium: "shadow-[0_20px_56px_rgba(0,0,0,0.58)] hover:shadow-[0_28px_72px_rgba(0,0,0,0.75)]",
} as const;

const GRIDS = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
} as const;

const GAPS = {
  sm: "gap-4",
  md: "gap-6",
  lg: "gap-7",
  xl: "gap-9",
} as const;

const MAX_TILT_DEG = 10;

const containerVariants: Variants = {
  hidden: { opacity: 0.01 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.08,
      duration: 0.45,
      ease: [0.23, 1, 0.32, 1],
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 34, rotateX: -10, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 120, damping: 16, mass: 0.7 },
  },
};

const SPRING_CONFIG = { stiffness: 400, damping: 35, mass: 0.8 } as const;

/**
 * Interactive cursor-responsive 3D card adapted for Algonimation's dark cinematic system.
 * Uses Framer Motion values + springs (no per-frame React state updates) and separates the
 * outer `preserve-3d` transform stage from the clipped inner glass surface.
 */
export const Card3D = React.forwardRef<HTMLDivElement, Card3DProps>(
  (
    {
      title,
      description,
      badge,
      image,
      icon,
      features,
      actionLabel = "Explore",
      href,
      theme = "cyan",
      gradient,
      onClick,
      className,
      size = "md",
      variant = "premium",
      disabled = false,
      loading = false,
      ariaLabel,
    },
    ref
  ) => {
    const uid = React.useId().replace(/:/g, "");
    const patternId = `card3d-dots-${uid}`;
    const reducedMotion = Boolean(useReducedMotion());
    const [finePointer, setFinePointer] = React.useState(false);
    const [hovered, setHovered] = React.useState(false);

    React.useEffect(() => {
      if (typeof window === "undefined" || !window.matchMedia) return;
      const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
      const update = () => setFinePointer(mq.matches);
      update();
      mq.addEventListener?.("change", update);
      return () => mq.removeEventListener?.("change", update);
    }, []);

    const palette = THEMES[theme] ?? THEMES.cyan;
    const canTilt = finePointer && !disabled && !reducedMotion;
    const isInteractive = Boolean((onClick || href) && !disabled && !loading);

    // Motion values updated imperatively on pointer move for zero re-renders
    const rawRotateX = useMotionValue(0);
    const rawRotateY = useMotionValue(0);
    const rawLiftZ = useMotionValue(0);
    const glareX = useMotionValue(50);
    const glareY = useMotionValue(35);

    const rotateX = useSpring(rawRotateX, SPRING_CONFIG);
    const rotateY = useSpring(rawRotateY, SPRING_CONFIG);
    const liftZ = useSpring(rawLiftZ, SPRING_CONFIG);
    const smoothGlareX = useSpring(glareX, { stiffness: 260, damping: 30 });
    const smoothGlareY = useSpring(glareY, { stiffness: 260, damping: 30 });

    const glareAngle = useTransform(smoothGlareX, [0, 100], [115, 165]);
    const dynamicGlareBg = useMotionTemplate`radial-gradient(340px circle at ${smoothGlareX}% ${smoothGlareY}%, ${palette.accentHex}, rgba(245, 245, 247, 0.08) 38%, transparent 72%), linear-gradient(${glareAngle}deg, transparent 36%, rgba(255, 255, 255, 0.08) 50%, transparent 64%)`;

    const handlePointerMove = React.useCallback(
      (e: React.PointerEvent<HTMLElement>) => {
        if (!canTilt || e.pointerType === "touch") return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));

        rawRotateX.set((0.5 - py) * 2 * MAX_TILT_DEG);
        rawRotateY.set((px - 0.5) * 2 * MAX_TILT_DEG);
        glareX.set(px * 100);
        glareY.set(py * 100);
      },
      [canTilt, rawRotateX, rawRotateY, glareX, glareY]
    );

    const handlePointerEnter = React.useCallback(
      (e: React.PointerEvent<HTMLElement>) => {
        if (disabled || e.pointerType === "touch") return;
        setHovered(true);
        if (canTilt) rawLiftZ.set(24);
      },
      [disabled, canTilt, rawLiftZ]
    );

    const handlePointerLeave = React.useCallback(() => {
      setHovered(false);
      rawRotateX.set(0);
      rawRotateY.set(0);
      rawLiftZ.set(0);
      glareX.set(50);
      glareY.set(35);
    }, [rawRotateX, rawRotateY, rawLiftZ, glareX, glareY]);

    const activate = React.useCallback(() => {
      if (disabled || loading) return;
      onClick?.();
    }, [disabled, loading, onClick]);

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent<HTMLElement>) => {
        if (disabled || loading || !onClick) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      },
      [disabled, loading, onClick]
    );

    const cardSurfaceStyle: React.CSSProperties = {
      background: gradient || palette.surfaceGradient,
    };

    const innerContent = (
      <>
        {/* Subtle hovered outer bloom under card */}
        {!disabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 rounded-[24px] blur-2xl transition-opacity duration-300"
            style={{
              background: gradient || palette.ambientGlow,
              opacity: hovered ? 0.65 : 0,
              transform: "translateZ(-12px)",
            }}
          />
        )}

        {/* Layer 1: Clipped dark glass visual surface (isolated so overflow-hidden never flattens foreground 3D) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden rounded-[22px] border backdrop-blur-sm transition-colors duration-300",
            palette.borderRest,
            !disabled && palette.borderHover,
            VARIANTS[variant]
          )}
          style={cardSurfaceStyle}
        >
          {/* Optional image background if provided by a reusable consumer */}
          {image && (
            <img
              src={image}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          )}

          {/* Subtle top specular edge line */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" />

          {/* Restrained decorative geometric SVG textures with unique instance IDs */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25">
            <svg
              className="absolute -top-3 -right-3 h-32 w-32 text-white/25"
              viewBox="0 0 100 100"
            >
              <defs>
                <pattern
                  id={patternId}
                  x="0"
                  y="0"
                  width="18"
                  height="18"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="9" cy="9" r="0.9" fill="currentColor" opacity="0.4" />
                </pattern>
              </defs>
              <rect width="100" height="100" fill={`url(#${patternId})`} />
            </svg>

            <motion.div
              className="absolute -bottom-5 -right-5 h-24 w-24 opacity-25"
              animate={
                reducedMotion
                  ? undefined
                  : { rotate: hovered ? 45 : 0 }
              }
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              <svg viewBox="0 0 100 100" className="h-full w-full text-white/30">
                <rect
                  x="18"
                  y="18"
                  width="64"
                  height="64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  rx="10"
                />
                <rect
                  x="34"
                  y="34"
                  width="32"
                  height="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.7"
                  rx="5"
                />
              </svg>
            </motion.div>
          </div>

          {/* Cursor-following reflective glare overlay */}
          {canTilt && (
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
              style={{
                opacity: hovered ? 0.9 : 0,
                background: dynamicGlareBg,
              }}
            />
          )}
        </div>

        {/* Layer 2: True translateZ elevated foreground content (not inside overflow-hidden) */}
        <div
          className={cn(
            "relative z-20 flex h-full w-full flex-col justify-between gap-5 p-6 sm:p-7",
            SIZES[size]
          )}
          style={canTilt ? { transform: "translateZ(24px)" } : undefined}
        >
          {/* Top Bar: Service Icon, Index Badge, and Restrained Decorative Indicator */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              {icon && (
                <motion.div
                  className={cn(
                    "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300",
                    palette.iconClass
                  )}
                  animate={
                    reducedMotion
                      ? undefined
                      : {
                          y: hovered ? -2 : 0,
                          rotateZ: hovered ? 4 : 0,
                          scale: hovered ? 1.06 : 1,
                        }
                  }
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  aria-hidden="true"
                >
                  {icon}
                </motion.div>
              )}

              {badge && (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] tabular-nums",
                    palette.badgeClass
                  )}
                >
                  {badge}
                </span>
              )}
            </div>

              {/* Minimal non-misleading decorative corner node */}
              <div
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(217,220,225,0.20)] bg-[#1C1D21]/90"
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full transition-transform duration-300",
                    palette.lineColor,
                    hovered ? "scale-125 opacity-100" : "opacity-65"
                  )}
                />
              </div>
            </div>

            {/* Middle Area: Full Readable Title, Description, and Highlights */}
            <div className="my-auto space-y-3">
              <h3 className="text-xl font-bold tracking-tight text-[#F5F5F7] leading-snug">
                {title}
              </h3>

              <p className="text-sm text-[#B4B7BE] leading-relaxed">
                {description}
              </p>

              {features && features.length > 0 && (
                <ul className="pt-1 flex flex-wrap gap-1.5">
                  {features.map((feat) => (
                    <li
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(217,220,225,0.16)] bg-[#1C1D21]/85 px-2.5 py-1 text-[11px] font-medium text-[#F5F5F7]/90"
                    >
                      <Check size={11} className="text-[#D9DCE1] shrink-0" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Bottom Action Cue: Discoverable on touch/keyboard and animated on desktop hover */}
            {isInteractive && (
              <div className="pt-2 border-t border-[rgba(217,220,225,0.14)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block h-0.5 rounded-full transition-all duration-300",
                      palette.lineColor,
                      hovered ? "w-6 opacity-100" : "w-4 opacity-70"
                    )}
                  />
                  <span className="text-xs font-semibold tracking-wide text-[#D9DCE1] group-hover:text-[#F5F5F7] transition-colors">
                    {loading ? "Loading..." : actionLabel}
                  </span>
                </div>
                <ArrowRight
                  size={15}
                  aria-hidden="true"
                  className="text-[#B4B7BE] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#F5F5F7]"
                />
              </div>
            )}

          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-30 flex items-center justify-center rounded-[22px] bg-[#08090B]/70 backdrop-blur-sm"
            >
              <div
                aria-hidden="true"
                className="h-6 w-6 animate-spin rounded-full border-2 border-[#34363B] border-t-[#F5F5F7]"
              />
            </div>
          )}
        </div>
      </>
    );

    const motionTransformStyle: React.CSSProperties | Record<string, unknown> = canTilt
      ? {
          rotateX,
          rotateY,
          z: liftZ,
          transformStyle: "preserve-3d" as const,
        }
      : {};

    const wrapperClasses = cn(
      "group relative h-full w-full rounded-[22px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090B]",
      isInteractive && "cursor-pointer",
      disabled && "opacity-50 cursor-not-allowed",
      loading && "pointer-events-none",
      className
    );

    if (href && !disabled && !loading) {
      return (
        <div ref={ref} style={{ perspective: "1200px" }} className="h-full">
          <motion.a
            href={href}
            aria-label={ariaLabel || `${title} — ${actionLabel}`}
            onPointerMove={handlePointerMove}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            whileTap={reducedMotion ? undefined : { scale: 0.985 }}
            style={motionTransformStyle}
            className={cn(wrapperClasses, "block")}
          >
            {innerContent}
          </motion.a>
        </div>
      );
    }

    return (
      <div ref={ref} style={{ perspective: "1200px" }} className="h-full">
        <motion.div
          role={onClick ? "button" : "article"}
          tabIndex={onClick && !disabled && !loading ? 0 : undefined}
          aria-disabled={disabled || undefined}
          aria-busy={loading || undefined}
          aria-label={ariaLabel || (onClick ? `${title} — ${actionLabel}` : undefined)}
          onPointerMove={handlePointerMove}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onClick={isInteractive ? activate : undefined}
          onKeyDown={onClick ? handleKeyDown : undefined}
          whileTap={isInteractive && !reducedMotion ? { scale: 0.985 } : undefined}
          style={motionTransformStyle}
          className={wrapperClasses}
        >
          {innerContent}
        </motion.div>
      </div>
    );
  }
);

Card3D.displayName = "Card3D";

export const Card3DList: React.FC<Card3DListProps> = ({
  cards,
  className,
  columns = 3,
  gap = "lg",
  size = "md",
  variant = "premium",
  animated = true,
  staggerDelay = 0.08,
}) => {
  const reducedMotion = Boolean(useReducedMotion());
  const shouldAnimate = animated && !reducedMotion;

  const customContainerVariants = React.useMemo<Variants>(
    () => ({
      ...containerVariants,
      visible: {
        ...containerVariants.visible,
        transition: {
          staggerChildren: staggerDelay,
          delayChildren: 0.06,
          duration: 0.45,
          ease: [0.23, 1, 0.32, 1],
        },
      },
    }),
    [staggerDelay]
  );

  return (
    <motion.div
      className={cn("relative grid w-full items-stretch", GRIDS[columns], GAPS[gap], className)}
      variants={shouldAnimate ? customContainerVariants : undefined}
      initial={shouldAnimate ? "hidden" : false}
      whileInView={shouldAnimate ? "visible" : undefined}
      viewport={shouldAnimate ? { once: true, amount: 0.1 } : undefined}
      style={{ perspective: "1500px", transformStyle: "preserve-3d" }}
    >
      {cards.map((card) => (
        <motion.div
          key={card.id}
          variants={shouldAnimate ? itemVariants : undefined}
          className="h-full"
          style={{ transformStyle: "preserve-3d" }}
        >
          <Card3D
            title={card.title}
            description={card.description}
            badge={card.badge}
            image={card.image}
            icon={card.icon}
            features={card.features}
            actionLabel={card.actionLabel}
            href={card.href}
            theme={card.theme}
            gradient={card.gradient}
            onClick={card.onClick}
            size={size}
            variant={variant}
            disabled={card.disabled}
            loading={card.loading}
            ariaLabel={card.ariaLabel}
          />
        </motion.div>
      ))}
    </motion.div>
  );
};
