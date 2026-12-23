import { useEffect, useRef, useState } from "react";

import { useTheme } from "@/components/theme/ThemeProvider";

const ORB_SIZE = 620;
const ORB_HALF = ORB_SIZE / 2;
const LERP_FACTOR = 0.14;

/**
 * Single global mouse-following spotlight glow mounted once in `__root.tsx`.
 * Uses `requestAnimationFrame` lerp directly on a DOM ref (zero React re-renders
 * on pointermove) and renders strictly on non-touch desktop screens.
 */
export function GlobalCursorGlow() {
  const { theme } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const orbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(finePointer.matches);
    update();
    finePointer.addEventListener("change", update);
    return () => finePointer.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.35 };
    const current = { x: target.x, y: target.y };
    let rafId: number | null = null;
    let active = false;

    const renderOrb = () => {
      const node = orbRef.current;
      if (!node) {
        rafId = null;
        return;
      }

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      current.x += dx * LERP_FACTOR;
      current.y += dy * LERP_FACTOR;

      node.style.transform = `translate3d(${current.x - ORB_HALF}px, ${current.y - ORB_HALF}px, 0)`;

      if (Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
        rafId = window.requestAnimationFrame(renderOrb);
      } else {
        rafId = null;
      }
    };

    const scheduleFrame = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderOrb);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!active && orbRef.current) {
        active = true;
        orbRef.current.style.opacity = "1";
      }
      scheduleFrame();
    };

    const handleLeave = () => {
      active = false;
      if (orbRef.current) {
        orbRef.current.style.opacity = "0";
      }
    };

    // Place orb initially without flashing before first pointermove
    if (orbRef.current) {
      orbRef.current.style.transform = `translate3d(${current.x - ORB_HALF}px, ${current.y - ORB_HALF}px, 0)`;
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);
    window.addEventListener("blur", handleLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isDark = theme === "dark";

  return (
    <div
      aria-hidden="true"
      className={
        isDark
          ? "pointer-events-none fixed inset-0 z-[1] overflow-hidden mix-blend-screen"
          : "pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      }
    >
      <div
        ref={orbRef}
        style={{
          width: ORB_SIZE,
          height: ORB_SIZE,
          opacity: 0,
          willChange: "transform, opacity",
          transition: "opacity 280ms ease-out",
          background: isDark
            ? "radial-gradient(circle, rgba(255,77,28,0.16) 0%, rgba(255,77,28,0.06) 35%, transparent 70%)"
            : "radial-gradient(circle, rgba(230,63,18,0.06) 0%, rgba(230,63,18,0.025) 35%, transparent 70%)",
        }}
        className="absolute left-0 top-0 rounded-full"
      />
    </div>
  );
}
