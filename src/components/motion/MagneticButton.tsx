import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { MAGNETIC_SPRING } from "./tokens";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  /** Maximum pull distance in pixels (clamped <= 7px). */
  strength?: number;
}

/**
 * Restrained cursor-follow magnetic wrapper (<= 7px) for primary CTAs.
 * Active strictly on fine-pointer desktop devices and respects reduced motion.
 */
export function MagneticButton({ children, className, strength = 7 }: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => setActive(fine.matches && !reduced.matches);
    update();
    fine.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  const maxPull = Math.min(Math.max(strength, 0), 7);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-maxPull, Math.min(maxPull, (offsetX / (rect.width / 2)) * maxPull)));
    rawY.set(Math.max(-maxPull, Math.min(maxPull, (offsetY / (rect.height / 2)) * maxPull)));
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn("inline-flex will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
