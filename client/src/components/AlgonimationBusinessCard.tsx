import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import ReflectiveCard, { type ReflectiveCardController } from './ReflectiveCard';
import { BusinessCardFront } from './BusinessCardFront';
import { BusinessCardBack } from './BusinessCardBack';
import './AlgonimationBusinessCard.css';

const BASE_WIDTH = 320;
const BASE_HEIGHT = 559;
const BASE_RADIUS = 30;
const FLIP_DURATION_MS = 700;
const TILT_STRENGTH = 12;
const REST_TILT_X = 3;
const REST_TILT_Y = -6;

export interface AlgonimationBusinessCardProps {
  /** Disables idle perspective angle & floating animation (useful for flat inspection). */
  neutral?: boolean;
  className?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export default function AlgonimationBusinessCard({
  neutral = false,
  className = '',
}: AlgonimationBusinessCardProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const flipperRef = useRef<HTMLDivElement>(null);
  const frontControllerRef = useRef<ReflectiveCardController | null>(null);
  const backControllerRef = useRef<ReflectiveCardController | null>(null);

  const [cardWidth, setCardWidth] = useState(BASE_WIDTH);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isFlippedRef = useRef(isFlipped);
  isFlippedRef.current = isFlipped;

  const neutralRef = useRef(neutral);
  neutralRef.current = neutral;

  const scale = cardWidth / BASE_WIDTH;
  const cardHeight = Math.round(BASE_HEIGHT * scale);
  const cardRadius = Math.round(BASE_RADIUS * scale);

  // Proportionally scale card dimensions when container narrows below 320px
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;
    const updateSize = () => {
      const parentWidth = slot.parentElement?.clientWidth || window.innerWidth;
      const available = Math.min(slot.clientWidth || BASE_WIDTH, parentWidth, window.innerWidth - 32);
      setCardWidth(Math.round(clamp(available, 220, BASE_WIDTH)));
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(slot);
    if (slot.parentElement) observer.observe(slot.parentElement);
    window.addEventListener('resize', updateSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Track flip transition so the hidden face pauses WebGL rendering after 700ms settle
  useEffect(() => {
    const flipper = flipperRef.current;
    if (!flipper) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsFlipping(false);
      return;
    }
    setIsFlipping(true);
    const timer = window.setTimeout(() => setIsFlipping(false), FLIP_DURATION_MS + 40);
    return () => window.clearTimeout(timer);
  }, [isFlipped]);

  // Shared outer spring tilt loop separated from the inner Y-flipper
  const springApiRef = useRef<{
    aim: (nx: number, ny: number, pointerOn: boolean) => void;
    release: () => void;
  } | null>(null);

  useEffect(() => {
    const tiltEl = tiltRef.current;
    if (!tiltEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const restX = neutral ? 0 : REST_TILT_X;
    const restY = neutral ? 0 : REST_TILT_Y;

    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    let pointerActive = false;
    let blend = 0; // 0 = rest angle, 1 = interactive pointer tilt
    let blendTarget = 0;
    let raf = 0;
    let last = 0;

    const writeTilt = () => {
      if (reduced) {
        tiltEl.style.setProperty('--card-tilt-x', `${restX.toFixed(3)}deg`);
        tiltEl.style.setProperty('--card-tilt-y', `${restY.toFixed(3)}deg`);
        return;
      }
      const rx = restX * (1 - blend) + y.p * TILT_STRENGTH * blend;
      const ry = restY * (1 - blend) + -x.p * TILT_STRENGTH * blend;
      tiltEl.style.setProperty('--card-tilt-x', `${rx.toFixed(3)}deg`);
      tiltEl.style.setProperty('--card-tilt-y', `${ry.toFixed(3)}deg`);
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const stiffness = 120;
      const damping = 16;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      blend += (blendTarget - blend) * (1 - Math.exp(-dt / 0.22));
      if (Math.abs(blendTarget - blend) < 0.002) blend = blendTarget;

      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(blendTarget - blend) > 0.002;
      if (!moving) {
        x.p = x.target;
        y.p = y.target;
        x.v = 0;
        y.v = 0;
      }
      writeTilt();

      if (moving && !reduced) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (raf || reduced) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    springApiRef.current = {
      aim: (nx: number, ny: number, on: boolean) => {
        const cx = clamp(nx, -1, 1);
        const cy = clamp(ny, -1, 1);
        pointerActive = on;
        x.target = cx;
        y.target = cy;
        blendTarget = on ? 1 : 0;
        wake();

        if (isFlippedRef.current) {
          backControllerRef.current?.aim(-cx, cy, pointerActive);
        } else {
          frontControllerRef.current?.aim(cx, cy, pointerActive);
        }
      },
      release: () => {
        pointerActive = false;
        x.target = 0;
        y.target = 0;
        blendTarget = 0;
        wake();
        frontControllerRef.current?.aim(0, 0, false);
        backControllerRef.current?.aim(0, 0, false);
      },
    };

    writeTilt();
    return () => {
      cancelAnimationFrame(raf);
      springApiRef.current = null;
    };
  }, [neutral]);

  const touchIdRef = useRef<number | null>(null);

  const aimFromEvent = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    springApiRef.current?.aim(nx, ny, true);
  };

  const handlePointerEnter = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      setIsHovered(true);
      aimFromEvent(event);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' || event.pointerId === touchIdRef.current) {
      aimFromEvent(event);
    }
  };

  const handlePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') {
      setIsHovered(false);
      springApiRef.current?.release();
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') return;
    touchIdRef.current = event.pointerId;
    aimFromEvent(event);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== touchIdRef.current) return;
    touchIdRef.current = null;
    springApiRef.current?.release();
  };

  const toggleFlip = () => {
    setIsFlipped(prev => {
      const next = !prev;
      if (next) {
        backControllerRef.current?.aim(0, 0, false);
      } else {
        frontControllerRef.current?.aim(0, 0, false);
      }
      return next;
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggleFlip();
    }
  };

  const sharedReflectiveProps = {
    theme: 'dark' as const,
    tint: '#ffffff',
    metalness: 0.85,
    roughness: 0.25,
    blurStrength: 6,
    grayscale: 1,
    warp: 0.25,
    warpScale: 1,
    shine: 0.7,
    bevel: 2,
    glare: 0.35,
    enableTilt: true,
    tiltStrength: TILT_STRENGTH,
    intro: !neutral,
    webcam: false,
    width: cardWidth,
    height: cardHeight,
    radius: cardRadius,
    contentPadding: 0,
    disableCssTilt: true,
  };

  const sizeStyle: CSSProperties = {
    width: `${cardWidth}px`,
    height: `${cardHeight}px`,
    ['--card-radius' as string]: `${cardRadius}px`,
  };

  return (
    <div ref={slotRef} className={`algonimation-card-slot ${className}`.trim()}>
      <div
        className={`algonimation-card-float ${neutral ? 'algonimation-card-float--flat' : ''}`.trim()}
        style={sizeStyle}
      >
        <div
          ref={tiltRef}
          className="algonimation-card-tilt"
          style={sizeStyle}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div
            ref={flipperRef}
            role="button"
            tabIndex={0}
            aria-pressed={isFlipped}
            aria-label={
              isFlipped
                ? 'Algonimation business card back showing Our Services. Activate to flip to front side.'
                : 'Algonimation business card front showing Jayesh Vyas contact details. Activate to flip to services side.'
            }
            className={`algonimation-card-flipper ${isFlipped ? 'algonimation-card-flipper--flipped' : ''}`.trim()}
            onClick={toggleFlip}
            onKeyDown={handleKeyDown}
          >
            <div
              className="algonimation-card-face algonimation-card-face--front"
              aria-hidden={isFlipped}
            >
              <ReflectiveCard
                {...sharedReflectiveProps}
                active={!isFlipped || isFlipping}
                controllerRef={frontControllerRef}
              >
                <BusinessCardFront scale={scale} isHidden={isFlipped} animateLogo={isHovered && !isFlipped} />
              </ReflectiveCard>
            </div>

            <div
              className="algonimation-card-face algonimation-card-face--back"
              aria-hidden={!isFlipped}
            >
              <ReflectiveCard
                {...sharedReflectiveProps}
                intro={false}
                active={isFlipped || isFlipping}
                controllerRef={backControllerRef}
              >
                <BusinessCardBack scale={scale} animateLogo={isHovered && isFlipped} />
              </ReflectiveCard>
            </div>
          </div>
        </div>
      </div>

      <p className="algonimation-card-hint">
        Hover to tilt &middot; Click card to flip ({isFlipped ? 'Back' : 'Front'})
      </p>
    </div>
  );
}
