"use client";

/**
 * Multi-layer GSAP + ScrollTrigger parallax composition (adapted from Osmo Supply).
 * Preserves the four differential scroll-speed layers (yPercent: 70, 55, 40, 10)
 * scoped safely with gsap.context() and gsap.matchMedia() so sibling scroll triggers
 * such as WarpCarousel remain untouched.
 */
import { useEffect, useId, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./parallax-scrolling.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const DESKTOP_PARALLAX_LAYERS = [
  { layer: "1", yPercent: 70 },
  { layer: "2", yPercent: 55 },
  { layer: "3", yPercent: 40 },
  { layer: "4", yPercent: 10 },
] as const;

const MOBILE_PARALLAX_LAYERS = [
  { layer: "1", yPercent: 28 },
  { layer: "2", yPercent: 20 },
  { layer: "3", yPercent: 14 },
  { layer: "4", yPercent: 4 },
] as const;

/** Exact standalone Algonimation emblem path sourced from /algonimation-favicon.svg without background fill. */
const ALGONIMATION_EMBLEM_PATH =
  "M604.95 252.3c11.33 0 12.25 .4 12.25 12.01c0 9.36-.6 11.08-10.17 11.08c-14.09 0-13.83 .61-13.83-13.5c0-10.43 2.46-9.59 11.75-9.59ZM504.17 264.8c10.4 0 19.24 7.37 24.16 15.96l40.85 71.29c9.54-4.28 32.99-18.61 32.99-30.38c0-13.01-20.67-12.94-29.36-13.95c12.96-2.9 53.92-8.46 53.92 13.13c0 17.49-29.23 31.64-42.73 37.72c-3.62 1.63-5.13 2.01-8.56 4.66c5.26 9.55 37.43 63.98 37.43 69.54c0 9.6-7.77 9.39-14.85 9.39c-17.58 0-20.3 1.11-33.24-11.81c-18.2-18.18-40.54-39.29-67.91-39.29c-22.22 0-34.4 16.87-45.17 33.74c-9.97 15.63-12.26 17.09-30.61 17.09c-7.53 0-21.89 2.44-21.89-9.03c0-3.36 7.49-16.33 9.03-21.51c-12.77 .23-33.41-2.13-30.9-20.13c2.46-17.59 22.56-22.51 36.39-26.73c4.46-1.36 17.29-7.3 5.01 .15c-4.28 2.6-7.49 5.06-11.17 8.47c-7.06 6.54-9.23 8.82-9.02 18.23c6 6.44 10.24 6.33 18.19 6.2l30.44-56.47c5.39-10 9.87-20.48 15.08-30.62c8.22-15.97 20.98-45.65 41.92-45.65Zm76.14 8.68c9.7 0 10.03 .14 10.03 9.86c0 9.44-.55 9.66-9.88 9.66c-10.68 0-9.95-.69-9.95-10.68c0-9.31 .63-8.84 9.8-8.84Zm-12.75 19.23v12.66H555.03c-.27-14.46-1.9-12.96 12.53-12.66Zm-27.84 18.32c-22.7-11.26-31.61 1.18-42.61 19.37c-8.44 13.95-19.49 30.66-26.59 44.87c20.16-11 47.81-4.44 63.16-12.3c-1.51-3.69-17.18-32.12-17.18-32.16c0-3.02 2.55 3.72 4.55 3.72c1.76 0 9.87-12.04 12.2-14.43c3.23-3.31 4.87-4.07 6.47-9.07Zm1.63 70.89c0 .76 1.2 2.61 1.2 1.01c0-.54-1.2-2.51-1.2-1.01Zm4.09 5.81c-1.32 0-.44 3.84 .77 3.84c1.61 0-.76-3.84-.77-3.84Zm-88.85 14.13c0 1.85 1.64 .76 1.64-.48c0-2.22-1.64-.43-1.64 .48Zm95.58-.52c-.96 0-1.05 1.7 .03 1.7c.67 0 .67-1.7-.03-1.7Z";

export interface ParallaxHeroProps {
  /** Primary display wordmark rendered inside Parallax Layer 3 (yPercent: 40). */
  wordmark?: string;
  /** Optional foreground content overlay anchored inside the Hero viewport. */
  children?: ReactNode;
  id?: string;
  className?: string;
}

export function ParallaxComponent({
  wordmark = "Algonimation",
  children,
  id,
  className = "",
}: ParallaxHeroProps) {
  const parallaxRef = useRef<HTMLDivElement>(null);
  const gridPatternId = useId();
  const emblemGradientId = useId();
  const ringGradientId = useId();

  useEffect(() => {
    const rootEl = parallaxRef.current;
    const triggerElement = rootEl?.querySelector<HTMLElement>("[data-parallax-layers]");
    if (!rootEl || !triggerElement) return;

    const mm = gsap.matchMedia();

    const buildTimeline = (layers: readonly { layer: string; yPercent: number }[]) => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerElement,
          start: "0% 0%",
          end: "100% 0%",
          scrub: 0,
          invalidateOnRefresh: true,
        },
      });

      layers.forEach((layerObj, idx) => {
        const targets = triggerElement.querySelectorAll(`[data-parallax-layer="${layerObj.layer}"]`);
        if (targets.length === 0) return;
        tl.to(
          targets,
          {
            yPercent: layerObj.yPercent,
            ease: "none",
          },
          idx === 0 ? undefined : "<"
        );
      });
    };

    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          isMobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isDesktop, isMobile } = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
          };
          if (isDesktop) {
            buildTimeline(DESKTOP_PARALLAX_LAYERS);
          } else if (isMobile) {
            buildTimeline(MOBILE_PARALLAX_LAYERS);
          }
        }
      );
    }, rootEl);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section id={id} className={`parallax ${className}`.trim()} ref={parallaxRef}>
      <div className="parallax__header">
        <div className="parallax__visuals">
          <div data-parallax-layers className="parallax__layers" aria-hidden="true">
            {/* Layer 1 (yPercent: 70): Deep cinematic atmosphere blending transparently over WaveMesh */}
            <div
              data-parallax-layer="1"
              className="parallax__layer-img parallax__layer-backdrop"
              style={{
                background: [
                  "radial-gradient(68% 54% at 50% 34%, rgba(59, 44, 255, 0.24) 0%, rgba(121, 81, 232, 0.11) 38%, rgba(6, 7, 10, 0) 76%)",
                  "radial-gradient(52% 40% at 24% 26%, rgba(0, 220, 255, 0.14) 0%, rgba(6, 7, 10, 0) 72%)",
                  "radial-gradient(50% 42% at 78% 28%, rgba(240, 80, 255, 0.14) 0%, rgba(6, 7, 10, 0) 74%)",
                  "linear-gradient(180deg, rgba(6, 7, 10, 0.65) 0%, rgba(10, 15, 36, 0.34) 45%, rgba(6, 7, 10, 0.18) 100%)",
                ].join(", "),
              }}
            />

            {/* Layer 2 (yPercent: 55): Translucent precision tech matrix & orbital horizon geometry */}
            <div data-parallax-layer="2" className="parallax__layer-img parallax__layer-backdrop">
              <svg
                className="w-full h-full opacity-75"
                viewBox="0 0 1440 1000"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
              >
                <defs>
                  <pattern id={gridPatternId} width="72" height="72" patternUnits="userSpaceOnUse">
                    <path
                      d="M 72 0 L 0 0 0 72"
                      stroke="rgba(153, 149, 166, 0.12)"
                      strokeWidth="1"
                    />
                  </pattern>
                  <linearGradient id={ringGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#00DCFF" stopOpacity="0" />
                    <stop offset="30%" stopColor="#00DCFF" stopOpacity="0.45" />
                    <stop offset="55%" stopColor="#7951E8" stopOpacity="0.55" />
                    <stop offset="80%" stopColor="#F050FF" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#F050FF" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <rect width="1440" height="1000" fill={`url(#${gridPatternId})`} />
                <ellipse
                  cx="720"
                  cy="410"
                  rx="540"
                  ry="200"
                  stroke={`url(#${ringGradientId})`}
                  strokeWidth="1.25"
                />
                <ellipse
                  cx="720"
                  cy="410"
                  rx="360"
                  ry="130"
                  stroke="rgba(0, 220, 255, 0.2)"
                  strokeWidth="1"
                  strokeDasharray="6 10"
                />
                <line
                  x1="120"
                  y1="410"
                  x2="1320"
                  y2="410"
                  stroke={`url(#${ringGradientId})`}
                  strokeWidth="0.9"
                  opacity="0.6"
                />
                <circle cx="360" cy="410" r="3.5" fill="#00DCFF" opacity="0.7" />
                <circle cx="1080" cy="410" r="3.5" fill="#F050FF" opacity="0.7" />
              </svg>
            </div>

            {/* Layer 3 (yPercent: 40): Oversized Algonimation brand typography */}
            <div data-parallax-layer="3" className="parallax__layer-title">
              <p className="parallax__title">{wordmark}</p>
            </div>

            {/* Layer 4 (yPercent: 10): Foreground standalone Algonimation symbol (replaces human subject) */}
            <div data-parallax-layer="4" className="parallax__layer-foreground">
              <div className="parallax__emblem-wrap">
                <div
                  className="absolute inset-0 scale-125 rounded-full pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(6, 7, 10, 0.72) 0%, rgba(59, 44, 255, 0.22) 44%, rgba(6, 7, 10, 0) 74%)",
                  }}
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="392 246 240 202"
                  className="parallax__emblem-svg relative z-[1]"
                  role="img"
                  aria-label="Algonimation emblem"
                >
                  <defs>
                    <linearGradient id={emblemGradientId} x1="400" y1="250" x2="625" y2="445" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="28%" stopColor="#00DCFF" />
                      <stop offset="68%" stopColor="#7951E8" />
                      <stop offset="100%" stopColor="#F050FF" />
                    </linearGradient>
                  </defs>
                  <path
                    d={ALGONIMATION_EMBLEM_PATH}
                    fill={`url(#${emblemGradientId})`}
                    fillRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Foreground Interactive Hero Content & Metrics */}
          <div className="parallax__content-overlay">{children}</div>

          <div className="parallax__fade" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

export default ParallaxComponent;
