"use client";

/**
 * SmoothCursor component adapted from Magic UI (credit: @Code_Parth).
 * Uses spring physics, directional rotation, RAF throttling, and desktop pointer
 * detection with Algonimation brand styling and controlled native-cursor handoff.
 */
import { useEffect, useId, useRef, useState, type FC, type ReactNode } from "react";
import { motion, useSpring } from "framer-motion";

interface Position {
  x: number;
  y: number;
}

export interface SmoothCursorSpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
  restDelta: number;
}

export interface SmoothCursorProps {
  cursor?: ReactNode;
  springConfig?: SmoothCursorSpringConfig;
  disabled?: boolean;
}

const DESKTOP_POINTER_QUERY = "(any-hover: hover) and (any-pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const NATIVE_CURSOR_SELECTOR = [
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"])',
  "textarea",
  "select",
  '[contenteditable="true"]',
  '[contenteditable=""]',
  "iframe",
  "video[controls]",
  "[disabled]",
  '[aria-disabled="true"]',
  "[data-native-cursor]",
].join(", ");

function isTrackablePointer(pointerType: string) {
  return pointerType !== "touch";
}

function shouldUseNativeCursor(e: PointerEvent): boolean {
  const docEl = document.documentElement;
  if (e.clientX >= docEl.clientWidth || e.clientY >= docEl.clientHeight) {
    return true;
  }

  const target = e.target;
  if (target instanceof Element && target.closest(NATIVE_CURSOR_SELECTOR)) {
    return true;
  }

  return false;
}

export const DefaultCursorSVG: FC = () => {
  const gradientId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={26}
      height={28}
      viewBox="0 0 50 54"
      fill="none"
      className="block w-[26px] h-[28px]"
      style={{
        filter:
          "drop-shadow(0 2px 6px rgba(121, 81, 232, 0.45)) drop-shadow(0 1px 2px rgba(6, 7, 10, 0.85))",
      }}
    >
      <defs>
        <linearGradient id={gradientId} x1="6" y1="4" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00DCFF" />
          <stop offset="36%" stopColor="#3B2CFF" />
          <stop offset="72%" stopColor="#7951E8" />
          <stop offset="100%" stopColor="#F050FF" />
        </linearGradient>
      </defs>
      <path
        d="M42.6817 41.1495L27.5103 6.79925C26.7269 5.02557 24.2082 5.02558 23.3927 6.79925L7.59814 41.1495C6.75833 42.9759 8.52712 44.8902 10.4125 44.1954L24.3757 39.0496C24.8829 38.8627 25.4385 38.8627 25.9422 39.0496L39.8121 44.1954C41.6849 44.8902 43.4884 42.9759 42.6817 41.1495Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M43.7146 40.6933L28.5431 6.34306C27.3556 3.65428 23.5772 3.69516 22.3668 6.32755L6.57226 40.6778C5.3134 43.4156 7.97238 46.298 10.803 45.2549L24.7662 40.109C25.0221 40.0147 25.2999 40.0156 25.5494 40.1082L39.4193 45.254C42.2261 46.2953 44.9254 43.4347 43.7146 40.6933Z"
        stroke="#FFFFFF"
        strokeWidth={2.25825}
      />
    </svg>
  );
};

const DEFAULT_SPRING_CONFIG: SmoothCursorSpringConfig = {
  damping: 45,
  stiffness: 400,
  mass: 1,
  restDelta: 0.001,
};

export function SmoothCursor({
  cursor = <DefaultCursorSVG />,
  springConfig = DEFAULT_SPRING_CONFIG,
  disabled = false,
}: SmoothCursorProps) {
  const lastMousePos = useRef<Position>({ x: 0, y: 0 });
  const velocity = useRef<Position>({ x: 0, y: 0 });
  const lastUpdateTime = useRef(0);
  const previousAngle = useRef(0);
  const accumulatedRotation = useRef(0);
  const hasInitializedPos = useRef(false);
  const lastTouchTimestamp = useRef(0);

  const [isEnabled, setIsEnabled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isNativeCursorActive, setIsNativeCursorActive] = useState(false);

  const cursorX = useSpring(0, springConfig);
  const cursorY = useSpring(0, springConfig);
  const rotation = useSpring(0, {
    ...springConfig,
    damping: 60,
    stiffness: 300,
  });
  const scale = useSpring(1, {
    ...springConfig,
    stiffness: 500,
    damping: 35,
  });

  useEffect(() => {
    if (disabled || typeof window === "undefined" || !window.matchMedia) {
      setIsEnabled(false);
      setIsVisible(false);
      return;
    }

    const pointerQuery = window.matchMedia(DESKTOP_POINTER_QUERY);
    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);

    const updateEnabled = () => {
      const nextIsEnabled = pointerQuery.matches && !motionQuery.matches;
      setIsEnabled(nextIsEnabled);
      if (!nextIsEnabled) {
        setIsVisible(false);
        setIsNativeCursorActive(false);
        hasInitializedPos.current = false;
      }
    };

    updateEnabled();
    pointerQuery.addEventListener("change", updateEnabled);
    motionQuery.addEventListener("change", updateEnabled);

    return () => {
      pointerQuery.removeEventListener("change", updateEnabled);
      motionQuery.removeEventListener("change", updateEnabled);
    };
  }, [disabled]);

  // Controlled root data attribute so native cursor hides strictly while custom cursor is active.
  useEffect(() => {
    const root = document.documentElement;
    const prevAttr = root.getAttribute("data-smooth-cursor");

    if (isEnabled && isVisible && !isNativeCursorActive) {
      root.setAttribute("data-smooth-cursor", "active");
    } else {
      root.removeAttribute("data-smooth-cursor");
    }

    return () => {
      if (prevAttr !== null) {
        root.setAttribute("data-smooth-cursor", prevAttr);
      } else {
        root.removeAttribute("data-smooth-cursor");
      }
    };
  }, [isEnabled, isVisible, isNativeCursorActive]);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let timeout: ReturnType<typeof setTimeout> | null = null;
    let rafId = 0;

    const hideCursor = () => {
      setIsVisible(false);
      setIsNativeCursorActive(false);
      hasInitializedPos.current = false;
      velocity.current = { x: 0, y: 0 };
      scale.set(1);
    };

    const updateVelocity = (currentPos: Position) => {
      const currentTime = performance.now();
      const deltaTime = currentTime - lastUpdateTime.current;

      if (deltaTime > 0) {
        velocity.current = {
          x: (currentPos.x - lastMousePos.current.x) / deltaTime,
          y: (currentPos.y - lastMousePos.current.y) / deltaTime,
        };
      }

      lastUpdateTime.current = currentTime;
      lastMousePos.current = currentPos;
    };

    const smoothPointerMove = (e: PointerEvent) => {
      if (!isTrackablePointer(e.pointerType)) {
        lastTouchTimestamp.current = performance.now();
        hideCursor();
        return;
      }

      // Ignore compatibility mouse/pointer events emitted right after touch interaction.
      if (performance.now() - lastTouchTimestamp.current < 700) {
        return;
      }

      if (document.visibilityState === "hidden") {
        hideCursor();
        return;
      }

      const nativeNeeded = shouldUseNativeCursor(e);
      setIsNativeCursorActive(nativeNeeded);

      const currentPos = { x: e.clientX, y: e.clientY };

      if (!hasInitializedPos.current) {
        hasInitializedPos.current = true;
        lastMousePos.current = currentPos;
        lastUpdateTime.current = performance.now();
        velocity.current = { x: 0, y: 0 };
        cursorX.jump(currentPos.x);
        cursorY.jump(currentPos.y);
        setIsVisible(true);
        return;
      }

      setIsVisible(true);
      updateVelocity(currentPos);

      const speed = Math.sqrt(
        velocity.current.x * velocity.current.x + velocity.current.y * velocity.current.y
      );

      cursorX.set(currentPos.x);
      cursorY.set(currentPos.y);

      if (!nativeNeeded && speed > 0.1) {
        const currentAngle =
          Math.atan2(velocity.current.y, velocity.current.x) * (180 / Math.PI) + 90;

        let angleDiff = currentAngle - previousAngle.current;
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        accumulatedRotation.current += angleDiff;
        rotation.set(accumulatedRotation.current);
        previousAngle.current = currentAngle;

        scale.set(0.95);

        if (timeout !== null) {
          clearTimeout(timeout);
        }

        timeout = setTimeout(() => {
          scale.set(1);
        }, 150);
      }
    };

    const throttledPointerMove = (e: PointerEvent) => {
      if (!isTrackablePointer(e.pointerType)) {
        lastTouchTimestamp.current = performance.now();
        hideCursor();
        return;
      }

      if (rafId) return;

      rafId = requestAnimationFrame(() => {
        smoothPointerMove(e);
        rafId = 0;
      });
    };

    const handleTouchStart = () => {
      lastTouchTimestamp.current = performance.now();
      hideCursor();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!isTrackablePointer(e.pointerType)) {
        lastTouchTimestamp.current = performance.now();
        hideCursor();
        return;
      }
      setIsNativeCursorActive(shouldUseNativeCursor(e));
    };

    const handleDocumentMouseLeave = () => {
      hideCursor();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        hideCursor();
      }
    };

    window.addEventListener("pointermove", throttledPointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("blur", hideCursor);
    document.documentElement.addEventListener("mouseleave", handleDocumentMouseLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pointermove", throttledPointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("blur", hideCursor);
      document.documentElement.removeEventListener("mouseleave", handleDocumentMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (rafId) cancelAnimationFrame(rafId);
      if (timeout !== null) {
        clearTimeout(timeout);
      }
    };
  }, [cursorX, cursorY, rotation, scale, isEnabled]);

  if (!isEnabled) {
    return null;
  }

  const shouldRenderVisible = isVisible && !isNativeCursorActive;

  return (
    <motion.div
      aria-hidden="true"
      data-testid="smooth-cursor"
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        x: cursorX,
        y: cursorY,
        rotate: rotation,
        scale: scale,
        zIndex: 9999,
        pointerEvents: "none",
        willChange: "transform",
      }}
    >
      <div
        data-testid="smooth-cursor-visual"
        className="-translate-x-1/2 -translate-y-1/2"
        style={{
          opacity: shouldRenderVisible ? 1 : 0,
        }}
      >
        {cursor}
      </div>
    </motion.div>
  );
}
