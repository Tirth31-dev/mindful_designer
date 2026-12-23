import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

interface StampBadgeProps {
  onClick?: () => void;
  className?: string;
}

/**
 * Bold slowly rotating circular SVG stamp badge
 * ("MINDFUL DESIGNER • BOOK A PROJECT •"), theme-aware across Light and Dark.
 */
export function StampBadge({ onClick, className }: StampBadgeProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor="LET'S TALK"
      aria-label="Book a project with Mindful Designer"
      className={cn(
        "group relative grid size-32 cursor-pointer place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] backdrop-blur-md transition-colors duration-300 hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] md:size-36",
        className,
      )}
    >
      <svg viewBox="0 0 120 120" className="animate-spin-slow size-full p-2" aria-hidden="true">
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

      <span className="pointer-events-none absolute grid size-10 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[var(--fg)] group-hover:text-[var(--bg)]">
        <ArrowUpRight size={18} strokeWidth={2.2} />
      </span>
    </button>
  );
}
