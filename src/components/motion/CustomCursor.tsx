import { useEffect, useRef, useState } from "react";

import { useTheme } from "@/components/theme/ThemeProvider";

const INK_LIFETIME_MS = 350;

type HoverKind = "default" | "interactive" | "input";

interface InkPoint {
  x: number;
  y: number;
  t: number;
}

const CURSOR_STYLE_CSS = `
@media (hover: hover) and (pointer: fine) {
  html,
  body,
  a,
  button,
  [role="button"],
  [role="tab"],
  label {
    cursor: none !important;
  }

  input,
  textarea {
    cursor: text !important;
  }

  select {
    cursor: auto !important;
  }
}
`;

function resolveHover(target: EventTarget | null): HoverKind {
  if (!(target instanceof Element)) return "default";
  if (target.closest("input, textarea, select, [contenteditable='true']")) return "input";
  if (target.closest("a, button, [role='button'], [role='tab'], [data-cursor]")) {
    return "interactive";
  }
  return "default";
}

/**
 * Permanent Fine-Art Ink Brushstroke Cursor (desktop `pointer: fine` only).
 * - Tapered continuous Canvas ink ribbon fading smoothly over ~0.35s.
 * - `#FF4D1C` in Dark mode, `#E63F12` in Light mode for crisp contrast.
 * - Subtle nib dot at the pointer tip with smooth hover scale pulse on buttons/links.
 * - Pure `window` pointermove + `requestAnimationFrame` (zero React re-renders on move).
 */
export function CustomCursor() {
  const { theme } = useTheme();
  const [enabled, setEnabled] = useState(false);

  const themeRef = useRef(theme);
  themeRef.current = theme;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nibRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => setEnabled(fine.matches && !coarse.matches);
    update();
    fine.addEventListener("change", update);
    coarse.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const pointer = { x: -160, y: -160 };
    const inkPoints: InkPoint[] = [];

    let hasMoved = false;
    let hoverKind: HoverKind = "default";
    let clickDown = false;
    let currentScale = 1;
    let pulsePhase = 0;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const getAccent = () => (themeRef.current === "dark" ? "#FF4D1C" : "#E63F12");
    const getAccentRgb = () => (themeRef.current === "dark" ? "255, 77, 28" : "230, 63, 18");

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const syncNib = () => {
      const nib = nibRef.current;
      if (!nib) return;
      const visible = hasMoved && hoverKind !== "input";
      const accent = getAccent();
      const rgb = getAccentRgb();
      nib.style.opacity = visible ? "1" : "0";
      nib.style.backgroundColor = accent;
      nib.style.boxShadow =
        hoverKind === "interactive"
          ? `0 0 12px rgba(${rgb}, 0.65)`
          : `0 0 6px rgba(${rgb}, 0.35)`;
    };

    const drawRibbon = (now: number): boolean => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      while (inkPoints.length > 0 && now - (inkPoints[0]?.t ?? now) > INK_LIFETIME_MS) {
        inkPoints.shift();
      }

      if (inkPoints.length < 2) return inkPoints.length > 0;

      const rgb = getAccentRgb();
      const maxWidth = hoverKind === "interactive" ? 8.5 : 6.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 1; i < inkPoints.length; i++) {
        const prev = inkPoints[i - 1];
        const curr = inkPoints[i];
        if (!prev || !curr) continue;

        const life = Math.max(0, 1 - (now - curr.t) / INK_LIFETIME_MS);
        const taper = (i / (inkPoints.length - 1)) * life;

        ctx.beginPath();
        if (i === 1) {
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
        } else {
          const midX = (prev.x + curr.x) * 0.5;
          const midY = (prev.y + curr.y) * 0.5;
          ctx.moveTo(prev.x, prev.y);
          ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
          ctx.lineTo(curr.x, curr.y);
        }

        ctx.strokeStyle = `rgba(${rgb}, ${(life * 0.92).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.8, maxWidth * taper);
        ctx.stroke();
      }

      return true;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let keepAlive = false;

      if (drawRibbon(now)) keepAlive = true;

      const nib = nibRef.current;
      if (nib) {
        let desiredScale = 1;
        if (clickDown) {
          desiredScale = 0.72;
        } else if (hoverKind === "interactive") {
          pulsePhase += dt * 5.2;
          desiredScale = 1.55 + Math.sin(pulsePhase) * 0.16;
          if (hasMoved) keepAlive = true;
        } else {
          pulsePhase = 0;
        }

        currentScale += (desiredScale - currentScale) * 0.22;
        if (Math.abs(desiredScale - currentScale) > 0.01) keepAlive = true;

        nib.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate3d(-50%, -50%, 0) scale(${currentScale.toFixed(3)})`;
      }

      rafId = keepAlive ? window.requestAnimationFrame(tick) : null;
    };

    const wake = () => {
      if (rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      hasMoved = true;

      hoverKind = resolveHover(event.target);
      if (hoverKind !== "input") {
        inkPoints.push({ x: pointer.x, y: pointer.y, t: performance.now() });
      }
      syncNib();
      wake();
    };

    const handlePointerDown = () => {
      clickDown = true;
      wake();
    };

    const handlePointerUp = () => {
      clickDown = false;
      wake();
    };

    const handlePointerLeave = () => {
      hasMoved = false;
      clickDown = false;
      syncNib();
    };

    const handleScroll = () => {
      if (!hasMoved) return;
      hoverKind = resolveHover(document.elementFromPoint(pointer.x, pointer.y));
      syncNib();
      wake();
    };

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [enabled]);

  // Refresh nib color immediately when switching Dark <-> Light
  useEffect(() => {
    if (!enabled || !nibRef.current) return;
    nibRef.current.style.backgroundColor = theme === "dark" ? "#FF4D1C" : "#E63F12";
  }, [theme, enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[9999]">
      <style>{CURSOR_STYLE_CSS}</style>

      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-screen w-screen"
      />

      <div
        ref={nibRef}
        style={{
          width: 6,
          height: 6,
          opacity: 0,
          backgroundColor: theme === "dark" ? "#FF4D1C" : "#E63F12",
          willChange: "transform, opacity",
          transition: "opacity 120ms ease-out, background-color 180ms ease-out, box-shadow 180ms ease-out",
        }}
        className="pointer-events-none fixed top-0 left-0 rounded-full"
      />
    </div>
  );
}
