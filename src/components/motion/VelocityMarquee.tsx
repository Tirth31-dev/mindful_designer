import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { MARQUEE_ITEMS } from "@/data/studio";
import { cn } from "@/lib/utils";

interface RibbonProps {
  baseVelocity: number;
  className?: string;
  textClassName?: string;
  starClassName?: string;
}

function TickerRibbon({ baseVelocity, className, textClassName, starClassName }: RibbonProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [-2000, 0, 2000], [-3, 0, 3], {
    clamp: true,
  });

  const [reduced, setReduced] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const directionRef = useRef(baseVelocity < 0 ? -1 : 1);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 639px)");
    const update = () => {
      setReduced(motionQuery.matches);
      setIsMobile(mobileQuery.matches);
    };
    update();
    motionQuery.addEventListener("change", update);
    mobileQuery.addEventListener("change", update);
    return () => {
      motionQuery.removeEventListener("change", update);
      mobileQuery.removeEventListener("change", update);
    };
  }, []);

  useAnimationFrame((_time, delta) => {
    if (reduced) return;
    const speedScale = isMobile ? 0.72 : 1;
    const v = velocityFactor.get();
    if (v < -0.1) directionRef.current = -1;
    else if (v > 0.1) directionRef.current = 1;

    const speedBoost = 1 + Math.abs(v) * (isMobile ? 0.45 : 0.9);
    let moveBy =
      directionRef.current * Math.abs(baseVelocity) * speedScale * speedBoost * (delta / 1000);
    if (Math.abs(v) < 0.05) {
      moveBy = baseVelocity * speedScale * (delta / 1000);
    }

    let next = baseX.get() + moveBy;
    if (next <= -50) next += 50;
    if (next >= 0) next -= 50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (val) => `${val}%`);
  const sequence = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className={cn("overflow-hidden py-3 sm:py-3.5 md:py-5", className)}>
      <motion.div style={{ x }} className="flex w-max will-change-transform">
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
      </motion.div>
    </div>
  );
}

/**
 * Dual velocity-reactive infinite ticker ribbons safely clipped inside
 * an `overflow-hidden` container. Adapts cleanly to Light and Dark themes.
 */
export function VelocityMarquee() {
  return (
    <section
      aria-label="Core studio disciplines marquee"
      className="relative overflow-hidden bg-[var(--bg)] py-8 transition-colors duration-300 ease-out sm:py-10 md:py-14"
    >
      <div className="relative flex flex-col gap-2.5 sm:gap-3">
        <div className="-mx-8 -rotate-[1.5deg] bg-[var(--accent)] shadow-[0_14px_32px_-16px_rgba(230,63,18,0.45)]">
          <TickerRibbon
            baseVelocity={-3.4}
            textClassName="text-[var(--accent-fg)]"
            starClassName="text-[var(--accent-fg)]/80"
          />
        </div>
        <div className="-mx-8 rotate-[1.1deg] border-y border-[var(--border)] bg-[var(--surface)] transition-colors duration-300 ease-out">
          <TickerRibbon
            baseVelocity={2.9}
            textClassName="text-[var(--fg)]"
            starClassName="text-[var(--accent)]"
          />
        </div>
      </div>
    </section>
  );
}
