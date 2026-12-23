import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { EDITORIAL_EASE, MOTION_DURATION, VIEWPORT_CONFIG } from "./tokens";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  immediate?: boolean;
}

/** Subtle fade + translate reveal for sections, cards, and copy. */
export function Reveal({
  children,
  className,
  delay = 0,
  duration = MOTION_DURATION.reveal,
  y = 22,
  immediate = false,
}: RevealProps) {
  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration, delay, ease: EDITORIAL_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MaskedLineProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  immediate?: boolean;
}

/**
 * Masked line-by-line upward reveal for display headlines.
 * CRITICAL: Includes `pb-[0.22em] -mb-[0.12em]` and `leading-[1.1]` so italic
 * descenders (g, y, f, p, j, q) are NEVER clipped on any screen size.
 */
export function MaskedLine({
  children,
  className,
  delay = 0,
  duration = MOTION_DURATION.lineReveal,
  immediate = false,
}: MaskedLineProps) {
  return (
    <span
      className={cn(
        "block overflow-hidden pb-[0.22em] -mb-[0.12em] pr-[0.06em] leading-[1.1]",
        className,
      )}
    >
      {immediate ? (
        <motion.span
          className="block will-change-transform"
          initial={{ y: "108%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration, delay, ease: EDITORIAL_EASE }}
        >
          {children}
        </motion.span>
      ) : (
        <motion.span
          className="block will-change-transform"
          initial={{ y: "108%", opacity: 0 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={VIEWPORT_CONFIG}
          transition={{ duration, delay, ease: EDITORIAL_EASE }}
        >
          {children}
        </motion.span>
      )}
    </span>
  );
}

interface HairlineRuleProps {
  className?: string;
  delay?: number;
  immediate?: boolean;
}

/** Architectural horizontal hairline divider drawing from left to right. */
export function HairlineRule({ className, delay = 0, immediate = false }: HairlineRuleProps) {
  if (immediate) {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: MOTION_DURATION.reveal, delay, ease: EDITORIAL_EASE }}
        className={cn("h-px w-full origin-left bg-border", className)}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={VIEWPORT_CONFIG}
      transition={{ duration: MOTION_DURATION.reveal, delay, ease: EDITORIAL_EASE }}
      className={cn("h-px w-full origin-left bg-border", className)}
    />
  );
}
