import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { TILT_SPRING } from "./tokens";

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees. */
  maxTilt?: number;
}

/**
 * Interactive spring-based 3D perspective tilt card.
 * Active strictly on non-touch desktop (`pointer: fine` and `hover: hover`)
 * and disabled under prefers-reduced-motion.
 */
export function TiltCard3D({ children, className, maxTilt = 7 }: TiltCard3DProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const rotateYRaw = useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]);
  const rotateXRaw = useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]);
  const rotateX = useSpring(rotateXRaw, TILT_SPRING);
  const rotateY = useSpring(rotateYRaw, TILT_SPRING);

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

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    mouseX.set((event.clientX - rect.left) / rect.width);
    mouseY.set((event.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: 1100 }} className={cn("relative", className)}>
      <motion.div
        ref={ref}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        {...(active ? { style: { rotateX, rotateY, transformStyle: "preserve-3d" } } : {})}
        className="relative size-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
