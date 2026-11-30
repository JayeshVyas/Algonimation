import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';

export interface BusinessCardChromeProps {
  animateLogo?: boolean;
}

export function BusinessCardChrome({ animateLogo = false }: BusinessCardChromeProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );
  const [videoFallback, setVideoFallback] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReducedMotion(mq.matches);
    onChange();
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const playAnimated = animateLogo && !reducedMotion && !videoFallback;

  useEffect(() => {
    if (!playAnimated) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let raf = 0;
    let disposed = false;

    const paintFrame = () => {
      raf = 0;
      if (disposed) return;
      if (video.readyState >= 2) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.drawImage(video, 368, 330, 700, 438, 0, 0, w, h);
        const img = ctx.getImageData(0, 0, w, h);
        const d = img.data;
        // Key out opaque dark backdrop rgb(13..19) smoothly so only illuminated logo pixels appear over the metallic card
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const peak = r > g ? (r > b ? r : b) : (g > b ? g : b);
          if (peak <= 20) {
            d[i + 3] = 0;
          } else if (peak < 52) {
            d[i + 3] = Math.round(((peak - 20) / 32) * 255);
          }
        }
        ctx.putImageData(img, 0, 0);
      }
      if (!video.paused && !video.ended) {
        raf = requestAnimationFrame(paintFrame);
      }
    };

    const onPlay = () => {
      if (!raf && !disposed) raf = requestAnimationFrame(paintFrame);
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('loadeddata', onPlay);

    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => setVideoFallback(true));
    }
    if (!video.paused) onPlay();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('loadeddata', onPlay);
    };
  }, [playAnimated]);

  return (
    <>
      <div className="algonimation-card-matte-veil" aria-hidden="true" />
      <svg
        className="algonimation-card-svg"
        viewBox="0 0 320 559"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Left metallic steel-silver accent strip */}
        <path d="M 0 0 L 29.5 0 L 29.5 245.5 L 0 259 Z" fill="#8C909A" fillOpacity="0.93" />
        {/* Left platinum angled band */}
        <path d="M 0 259 L 29.5 245.5 L 29.5 297.5 L 0 313 Z" fill="#D9DCE1" fillOpacity="0.94" />
        {/* Bottom platinum angled strip */}
        <path d="M 69 528 L 320 528 L 320 559 L 54.5 559 Z" fill="#D9DCE1" fillOpacity="0.95" />
        {/* Metallic silver horizontal divider */}
        <rect x="49" y="244.5" width="242" height="1.75" fill="#B4B7BE" />
      </svg>

      <div className="algonimation-card-logo-crop" aria-hidden="true">
        {playAnimated ? (
          <>
            <canvas
              ref={canvasRef}
              width={292}
              height={184}
              className="algonimation-card-logo-img"
            />
            <video
              ref={videoRef}
              src="/algonimation-logo.webm"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              disablePictureInPicture
              onError={() => setVideoFallback(true)}
              style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
            />
          </>
        ) : (
          <img
            src="/algonimation-logo.svg"
            alt=""
            width={431}
            height={283}
            className="algonimation-card-logo-img"
            loading="eager"
            decoding="async"
          />
        )}
      </div>

      <h3 className="algonimation-card-brand">ALGONIMATION</h3>
      <p className="algonimation-card-tagline">
        <span>Engineering Intelligence</span>
        <span>Delivering Innovation</span>
      </p>
    </>
  );
}

export interface BusinessCardFrontProps {
  scale: number;
  isHidden: boolean;
  animateLogo?: boolean;
}

export function BusinessCardFront({ scale, isHidden, animateLogo = false }: BusinessCardFrontProps) {
  const stopLinkBubble = (event: MouseEvent<HTMLAnchorElement>) => {
    event.stopPropagation();
  };

  const stopLinkKeyBubble = (event: KeyboardEvent<HTMLAnchorElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.stopPropagation();
    }
  };

  const tabIndex = isHidden ? -1 : 0;

  return (
    <div
      className="algonimation-card-stage"
      style={{ transform: scale === 1 ? undefined : `scale(${scale})` }}
    >
      <BusinessCardChrome animateLogo={animateLogo} />

      <p className="algonimation-card-person-name">Jayesh Vyas</p>
      <p className="algonimation-card-person-role">
        <span>Founder &amp; Senior Solution</span>
        <span>Architect</span>
      </p>

      <p className="algonimation-card-phone-wrap">
        <a
          href="tel:7976204815"
          className="algonimation-card-link algonimation-card-link--phone"
          tabIndex={tabIndex}
          onClick={stopLinkBubble}
          onKeyDown={stopLinkKeyBubble}
        >
          7976204815
        </a>
      </p>

      <div className="algonimation-card-links">
        <a
          href="mailto:algonimation@gmail.com"
          className="algonimation-card-link"
          tabIndex={tabIndex}
          onClick={stopLinkBubble}
          onKeyDown={stopLinkKeyBubble}
        >
          algonimation@gmail.com
        </a>
        <a
          href="http://www.algonimation.com"
          target="_blank"
          rel="noopener noreferrer"
          className="algonimation-card-link"
          tabIndex={tabIndex}
          onClick={stopLinkBubble}
          onKeyDown={stopLinkKeyBubble}
        >
          www.algonimation.com
        </a>
      </div>
    </div>
  );
}
