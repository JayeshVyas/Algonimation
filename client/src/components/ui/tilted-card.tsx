import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TiltedCardProps {
  children: ReactNode;
  className?: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  glare?: number;
  shadow?: number;
  perspective?: number;
  floating?: boolean;
  flipOnClick?: boolean;
  showTooltip?: boolean;
  gyroscope?: boolean;
}

/**
 * Reusable interactive 3D tilt container with glare highlight, restrained spring damping,
 * selectable interior text, and automatic fallback for touch devices and reduced motion.
 */
export function TiltedCard({
  children,
  className,
  rotateAmplitude = 9,
  scaleOnHover = 1.02,
  glare = 0.25,
  shadow = 0.4,
  perspective = 1100,
  floating = false,
  flipOnClick = false,
  showTooltip = false,
  gyroscope = false,
}: TiltedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const [finePointer, setFinePointer] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  const canTilt = finePointer && !reducedMotion;

  const rotateX = useSpring(useMotionValue(0), { stiffness: 220, damping: 24, mass: 0.6 });
  const rotateY = useSpring(useMotionValue(0), { stiffness: 220, damping: 24, mass: 0.6 });
  const scale = useSpring(useMotionValue(1), { stiffness: 260, damping: 26 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const py = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));

    rotateX.set((0.5 - py) * 2 * rotateAmplitude);
    rotateY.set((px - 0.5) * 2 * rotateAmplitude);
    scale.set(scaleOnHover);
    setGlarePos({ x: px * 100, y: py * 100 });
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTilt || e.pointerType === "touch") return;
    setIsHovered(true);
    scale.set(scaleOnHover);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    rotateX.set(0);
    rotateY.set(0);
    scale.set(1);
  };

  void floating;
  void flipOnClick;
  void showTooltip;
  void gyroscope;

  return (
    <div style={{ perspective: `${perspective}px` }} className="h-full">
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        style={{
          rotateX: canTilt ? rotateX : 0,
          rotateY: canTilt ? rotateY : 0,
          scale: canTilt ? scale : 1,
          transformStyle: "preserve-3d",
          boxShadow: isHovered
            ? `0 24px 64px rgba(0, 0, 0, ${Math.min(0.85, shadow + 0.25)}), 0 0 36px rgba(217, 220, 225, 0.14)`
            : `0 16px 48px rgba(0, 0, 0, ${shadow})`,
        }}
        className={cn(
          "relative h-full rounded-2xl transition-shadow duration-300 will-change-transform",
          className
        )}
      >
        {/* Subtle non-blocking edge glare overlay */}
        {canTilt && glare > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300 z-10"
            style={{
              opacity: isHovered ? glare : 0,
              background: `radial-gradient(420px circle at ${glarePos.x}% ${glarePos.y}%, rgba(245, 245, 247, 0.18), rgba(217, 220, 225, 0.1) 38%, transparent 72%)`,
            }}
          />
        )}
        <div className="relative z-20 h-full">{children}</div>
      </motion.div>
    </div>
  );
}
