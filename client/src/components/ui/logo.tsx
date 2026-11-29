import * as React from "react";

export interface LogoProps {
  /** "animated" uses the seamless WebM mark with SVG fallback/poster; "static" renders the crisp vector SVG. */
  variant?: "animated" | "static";
  className?: string;
  alt?: string;
}

export default function Logo({
  variant = "static",
  className = "",
  alt = "Algonimation",
}: LogoProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = React.useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false
  );
  const [videoFallback, setVideoFallback] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  React.useEffect(() => {
    if (variant !== "animated" || reducedMotion || videoFallback) return;
    const video = videoRef.current;
    if (!video) return;

    const tryPlay = () => {
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // If autoplay is strictly blocked by a browser policy, fall back cleanly to the static SVG
          setVideoFallback(true);
        });
      }
    };

    tryPlay();
  }, [variant, reducedMotion, videoFallback]);

  const showAnimated = variant === "animated" && !reducedMotion && !videoFallback;

  if (!showAnimated) {
    const fallbackSize =
      variant === "animated"
        ? "h-[54px] w-[86px] sm:h-[62px] sm:w-[99px] lg:h-[68px] lg:w-[109px]"
        : "w-[136px] sm:w-[152px] aspect-[431/283]";

    return (
      <span className={`inline-flex items-center shrink-0 select-none ${fallbackSize} ${className}`}>
        <img
          src="/algonimation-logo.svg"
          alt={alt}
          width={431}
          height={283}
          className="w-full h-full object-contain block"
          loading="eager"
          decoding="async"
        />
      </span>
    );
  }

  // Tightly crops 1440x1080 WebM to [368..1068, 330..768] (700x438, aspect 1.598:1)
  // keeping native 4:3 geometry and full corner/letter clearance without elliptical masking.
  return (
    <span className={`relative inline-block overflow-hidden shrink-0 select-none h-[54px] w-[86px] sm:h-[62px] sm:w-[99px] lg:h-[68px] lg:w-[109px] ${className}`}>
      <video
        ref={videoRef}
        src="/algonimation-logo.webm"
        poster="/algonimation-logo.svg"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        aria-hidden="true"
        onError={() => setVideoFallback(true)}
        className="max-w-none pointer-events-none select-none block"
        style={{
          position: "absolute",
          width: "205.71%",
          height: "246.58%",
          left: "-52.57%",
          top: "-75.34%",
        }}
      />
      <span className="sr-only">{alt}</span>
    </span>
  );
}
