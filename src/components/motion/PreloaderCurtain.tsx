import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { CURTAIN_EASE, EDITORIAL_EASE, MOTION_DURATION } from "./tokens";

const PRELOADER_STORAGE_KEY = "mindful-designer:preloader-v2";
let playedInMemory = false;

interface PreloaderCurtainProps {
  onComplete?: () => void;
}

/**
 * Fast kinetic preloader (<= 1.1s): 0 -> 100 percentage counter +
 * wordmark wipe reveal on first load only. Theme-aware & SSR-safe.
 */
export function PreloaderCurtain({ onComplete }: PreloaderCurtainProps) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alreadyShown = playedInMemory;

    try {
      alreadyShown = alreadyShown || window.sessionStorage.getItem(PRELOADER_STORAGE_KEY) === "1";
    } catch {
      // Ignore storage access errors.
    }

    if (prefersReduced || alreadyShown) {
      onCompleteRef.current?.();
      return;
    }

    playedInMemory = true;
    try {
      window.sessionStorage.setItem(PRELOADER_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors.
    }

    setVisible(true);
    const totalMs = MOTION_DURATION.preloaderCount * 1000;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(elapsed / totalMs, 1);
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setVisible(false);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const doneTimer = window.setTimeout(
      () => onCompleteRef.current?.(),
      (MOTION_DURATION.preloaderCount + MOTION_DURATION.preloaderWipe) * 1000,
    );

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="kinetic-preloader"
          data-preloader
          aria-hidden="true"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: MOTION_DURATION.preloaderWipe, ease: CURTAIN_EASE },
          }}
          className="pointer-events-none fixed inset-0 z-[110] flex flex-col justify-between bg-[var(--bg)] px-6 py-8 text-[var(--fg)] md:px-12 md:py-10"
        >
          <div className="flex items-center justify-between text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--fg-muted)]">
            <span>Mindful Studio</span>
            <span>Fine Art &times; Design</span>
          </div>

          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
              className="display-grotesk text-[clamp(2.4rem,6vw,5.2rem)] font-bold uppercase leading-[1.05]"
            >
              Mindful <span className="display-serif text-[var(--accent)]">Designer</span>
              <sup className="ml-1 font-sans text-sm font-semibold text-[var(--fg-muted)]">
                &reg;
              </sup>
            </motion.p>

            <span className="font-display text-[clamp(3.2rem,9vw,7.5rem)] leading-none font-bold tabular-nums text-[var(--fg)]">
              {String(progress).padStart(2, "0")}
              <span className="text-[var(--accent)]">%</span>
            </span>
          </div>

          <div className="relative h-[2px] w-full overflow-hidden bg-[var(--border)]">
            <motion.div
              className="absolute inset-0 origin-left bg-[var(--accent)]"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
