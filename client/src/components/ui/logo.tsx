import * as React from "react";

export interface LogoProps {
  /** Kept for component API compatibility; renders the official Algonimation logo asset. */
  variant?: "animated" | "static";
  className?: string;
  alt?: string;
}

export default function Logo({
  variant = "static",
  className = "",
  alt = "Algonimation",
}: LogoProps) {
  const defaultSize =
    variant === "animated"
      ? "h-[54px] sm:h-[62px] lg:h-[68px] aspect-[1024/864]"
      : "w-[136px] sm:w-[152px] aspect-[1024/864]";

  return (
    <span className={`inline-flex items-center shrink-0 select-none ${defaultSize} ${className}`}>
      <img
        src="/algonimation-logo.png"
        alt={alt}
        width={1024}
        height={864}
        className="w-full h-full object-contain block"
        loading="eager"
        decoding="async"
        draggable={false}
      />
    </span>
  );
}
