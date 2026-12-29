import React from "react";

interface SMWALogoProps {
  variant?: "light" | "dark" | "mono";
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  iconOnly?: boolean;
  fixedTealCoral?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: "w-10 h-10", shortText: "text-base", title: "text-sm", sub: "text-[10px]" },
  md: { icon: "w-12 h-12 sm:w-14 sm:h-14", shortText: "text-lg", title: "text-[15px] sm:text-base", sub: "text-[10px] sm:text-[11px]" },
  lg: { icon: "w-16 h-16 sm:w-[72px] sm:h-[72px]", shortText: "text-xl", title: "text-lg sm:text-xl", sub: "text-xs" },
};

/**
 * Official Option 3 Brand Mark: "The Modern Torch"
 * Styled strictly in the official SMWA Teal Coral palette:
 * Navy #0B1B3A, Teal #0F766E, Light Teal #5EEAD4, Coral #FF6B5E, Light #F5FBFA.
 */
export function SMWALogo({
  variant = "dark",
  size = "md",
  showText = true,
  iconOnly = false,
  className = "",
}: SMWALogoProps) {
  const s = SIZE_MAP[size];

  const isLight = variant === "light";
  const isMono = variant === "mono";

  const navy = "#0B1B3A";
  const brand = "#0F766E";
  const brandLight = "#5EEAD4";
  const button = "#FF6B5E";
  const bgLight = "#F5FBFA";

  const bookLeft = isMono ? "currentColor" : isLight ? bgLight : navy;
  const bookRight = isMono ? "currentColor" : isLight ? brandLight : brand;
  const sunStroke = isMono ? "currentColor" : isLight ? brandLight : brand;
  const rayFill = isMono ? "currentColor" : isLight ? brandLight : brand;
  const penFill = isMono ? "currentColor" : isLight ? brandLight : navy;
  const flameOuter = isMono ? "currentColor" : button;
  const flameInner = isMono ? "#FFFFFF" : isLight ? "#FFFFFF" : brandLight;
  const slitStroke = isMono ? "#FFFFFF" : isLight ? navy : "#FFFFFF";
  const baseLine = isMono ? "currentColor" : button;

  const titleClass = isMono
    ? "text-current"
    : isLight
    ? "text-white"
    : "smwa-brand-title";
  const subClass = isMono
    ? "text-current opacity-80"
    : isLight
    ? "text-[var(--smwa-brand-light)]"
    : "smwa-brand-sub";

  return (
    <div
      className={`inline-flex items-center gap-2.5 sm:gap-3 select-none shrink-0 ${className}`}
      aria-label="Shaheed Muhammad Wazir Academy (SMWA)"
    >
      <svg
        viewBox="0 0 100 100"
        className={`${s.icon} shrink-0`}
        role="img"
        aria-hidden="true"
      >
        <g fill={rayFill}>
          <path d="M50 10 L51.8 18 L48.2 18 Z" />
          <path d="M29 19 L36 25 L33.5 27.5 Z" />
          <path d="M71 19 L66.5 27.5 L64 25 Z" />
          <path d="M18 37 L27 39.5 L26 42.5 Z" />
          <path d="M82 37 L74 42.5 L73 39.5 Z" />
        </g>
        <path
          d="M26 57 A24 24 0 0 1 74 57"
          fill="none"
          stroke={sunStroke}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M48.5 64 C38 55 24 55 10 61 L14 78 C27 72 39 72 48.5 80 Z"
          fill={bookLeft}
        />
        <path
          d="M51.5 64 C62 55 76 55 90 61 L86 78 C73 72 61 72 51.5 80 Z"
          fill={bookRight}
        />
        <path
          d="M18 85 Q50 92 82 85"
          fill="none"
          stroke={baseLine}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path d="M50 40 L57.5 55 L53 66 L47 66 L42.5 55 Z" fill={penFill} />
        <line
          x1="50"
          y1="45"
          x2="50"
          y2="57.5"
          stroke={slitStroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="50" cy="58.5" r="1.7" fill={slitStroke} />
        <path
          d="M50 18 C57 26.5 58 33.5 50 41 C42 33.5 43 26.5 50 18 Z"
          fill={flameOuter}
        />
        <path
          d="M50 26 C53.2 30 53.5 34.2 50 38 C46.5 34.2 46.8 30 50 26 Z"
          fill={flameInner}
        />
      </svg>

      {showText && !iconOnly && (
        <div className="flex flex-col leading-tight">
          <span
            className={`sm:hidden font-heading font-extrabold tracking-wide whitespace-nowrap ${s.shortText} ${titleClass}`}
          >
            SMWA
          </span>
          <span
            className={`sm:hidden font-extrabold uppercase tracking-[0.18em] whitespace-nowrap text-[9px] ${subClass}`}
          >
            Academy
          </span>

          <span
            className={`hidden sm:block font-heading font-extrabold tracking-tight whitespace-nowrap ${s.title} ${titleClass}`}
          >
            Shaheed Muhammad Wazir
          </span>
          <span
            className={`hidden sm:block font-extrabold uppercase tracking-[0.26em] whitespace-nowrap mt-0.5 ${s.sub} ${subClass}`}
          >
            ACADEMY
          </span>
        </div>
      )}
    </div>
  );
}

export const SkillNovaLogo = SMWALogo;
