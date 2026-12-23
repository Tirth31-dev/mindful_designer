import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

interface StampBadgeProps {
  onClick?: () => void;
  className?: string;
}

// High specificity (0,2,2) beats the global prefers-reduced-motion selector (0,2,0)
// without touching src/styles.css.
const STAMP_SPIN_CSS = `
@keyframes md-stamp-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

button.md-stamp-button > svg.md-stamp-ring {
  transform-box: border-box;
  transform-origin: 50% 50%;
  will-change: transform;
  animation-name: md-stamp-spin !important;
  animation-duration: 14s !important;
  animation-timing-function: linear !important;
  animation-iteration-count: infinite !important;
}

button.md-stamp-button:hover > svg.md-stamp-ring {
  animation-duration: 7s !important;
}
`;

/**
 * Circular stamp badge with a continuously rotating outer SVG text ring
 * (14s linear infinite, 7s on hover) and a completely stationary center
 * orange circle + white arrow.
 */
export function StampBadge({ onClick, className }: StampBadgeProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor="LET'S TALK"
      aria-label="Book a project with Mindful Designer"
      className={cn(
        "md-stamp-button relative grid size-32 cursor-pointer place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] backdrop-blur-md transition-colors duration-300 hover:border-[var(--accent)] md:size-36",
        className,
      )}
    >
      <style>{STAMP_SPIN_CSS}</style>
      <svg
        viewBox="0 0 120 120"
        className="md-stamp-ring pointer-events-none size-full p-2"
        aria-hidden="true"
      >
        <defs>
          <path
            id="mindful-stamp-circle"
            d="M 60, 60 m -43, 0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="9.2"
          fontWeight="700"
          letterSpacing="2.45"
          className="font-sans uppercase"
        >
          <textPath href="#mindful-stamp-circle">
            MINDFUL DESIGNER • BOOK A PROJECT •
          </textPath>
        </text>
      </svg>

      <span className="pointer-events-none absolute grid size-10 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
        <ArrowUpRight size={18} strokeWidth={2.2} />
      </span>
    </button>
  );
}
