import { MARQUEE_ITEMS } from "@/data/studio";
import { cn } from "@/lib/utils";

interface RibbonProps {
  direction: "left" | "right";
  duration: "65s" | "78s";
  className?: string;
  textClassName?: string;
  starClassName?: string;
}

function TickerRibbon({
  direction,
  duration,
  className,
  textClassName,
  starClassName,
}: RibbonProps) {
  // Repeat enough items in each identical half to keep ultrawide viewports gap-free.
  const sequence = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  const animationName = direction === "left" ? "marquee-left" : "marquee-right";
  const trackClass = direction === "left" ? "marquee-track-left" : "marquee-track-right";

  return (
    <div className={cn("overflow-hidden py-3 sm:py-3.5 md:py-5", className)}>
      <div
        className={trackClass}
        style={{
          display: "flex",
          width: "max-content",
          willChange: "transform",
          animation: `${animationName} ${duration} linear infinite`,
        }}
      >
        {[0, 1].map((half) => (
          <div
            key={half}
            aria-hidden={half === 1}
            className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8 md:gap-10 md:pr-10"
          >
            {sequence.map((item, idx) => (
              <span
                key={`${half}-${item}-${idx}`}
                className={cn(
                  "inline-flex items-center gap-6 whitespace-nowrap font-display text-base font-bold tracking-[0.06em] uppercase sm:gap-8 sm:text-lg md:gap-10 md:text-2xl",
                  textClassName,
                )}
              >
                <span>{item}</span>
                <span aria-hidden="true" className={cn("text-sm md:text-base", starClassName)}>
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Dual continuous CSS marquee ribbons:
 * - Orange (accent) ribbon: right-to-left (`marquee-left`, 65s linear infinite)
 * - Dark grey (surface) ribbon: left-to-right (`marquee-right`, 78s linear infinite)
 */
export function VelocityMarquee() {
  return (
    <section
      aria-label="Core studio disciplines marquee"
      className="relative overflow-x-clip bg-[var(--bg)] py-8 transition-colors duration-300 ease-out sm:py-10 md:py-14"
    >
      <div className="relative flex flex-col gap-2.5 overflow-hidden sm:gap-3">
        <div className="-mx-8 -rotate-[1.5deg] bg-[var(--accent)] shadow-[0_14px_32px_-16px_rgba(230,63,18,0.45)]">
          <TickerRibbon
            direction="left"
            duration="65s"
            textClassName="text-[var(--accent-fg)]"
            starClassName="text-[var(--accent-fg)]/80"
          />
        </div>
        <div className="-mx-8 rotate-[1.1deg] border-y border-[var(--border)] bg-[var(--surface)] transition-colors duration-300 ease-out">
          <TickerRibbon
            direction="right"
            duration="78s"
            textClassName="text-[var(--fg)]"
            starClassName="text-[var(--accent)]"
          />
        </div>
      </div>
    </section>
  );
}
