import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

import { useTheme } from "@/components/theme/ThemeProvider";

import { CURSOR_SPRING } from "./tokens";

type CursorState = "VIEW CASE ↗" | "LET'S TALK" | "EXPLORE" | null;

/**
 * Smart desktop-only spring cursor pill (`pointer: fine` and `hover: hover`).
 * Theme-aware across Light and Dark modes using CSS variables.
 */
export function CustomCursor() {
  const { theme } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<CursorState>(null);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, CURSOR_SPRING);
  const y = useSpring(rawY, CURSOR_SPRING);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const pointerQuery = window.matchMedia("(pointer: fine) and (hover: hover)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const evaluate = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };

    evaluate();
    pointerQuery.addEventListener("change", evaluate);
    motionQuery.addEventListener("change", evaluate);

    return () => {
      pointerQuery.removeEventListener("change", evaluate);
      motionQuery.removeEventListener("change", evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const resolveLabel = (target: EventTarget | null): CursorState => {
      if (!(target instanceof Element)) return null;
      const tagged = target.closest("[data-cursor]");
      const value = tagged?.getAttribute("data-cursor");
      if (value === "VIEW CASE ↗" || value === "LET'S TALK" || value === "EXPLORE") {
        return value;
      }
      return null;
    };

    const handleMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);
      setLabel(resolveLabel(event.target));
    };

    const handleLeave = () => {
      setVisible(false);
      setLabel(null);
    };

    const handleScroll = () => {
      setLabel(null);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    window.addEventListener("blur", handleLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const isExpanded = label !== null;
  const accentHex = theme === "dark" ? "#FF4D1C" : "#E63F12";
  const idleBorder = theme === "dark" ? "rgba(245, 243, 238, 0.45)" : "rgba(13, 13, 15, 0.45)";
  const pillWidth = label === "VIEW CASE ↗" ? 116 : label === "LET'S TALK" ? 104 : 90;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center md:flex"
    >
      <motion.div
        animate={{
          width: isExpanded ? pillWidth : 24,
          height: isExpanded ? 34 : 24,
          opacity: visible ? 1 : 0,
          backgroundColor: isExpanded ? accentHex : "rgba(0, 0, 0, 0)",
          borderColor: isExpanded ? accentHex : idleBorder,
        }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-center rounded-full border"
      >
        <AnimatePresence mode="wait">
          {label && (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.14 }}
              className="whitespace-nowrap text-[10px] font-bold tracking-[0.14em] text-white"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
