import { useEffect, useRef, useState } from "react";

import { useTheme } from "@/components/theme/ThemeProvider";

export type CursorStyleMode =
  | "ink"
  | "calligraphy"
  | "watercolor"
  | "ribbon"
  | "stardust"
  | "pill"
  | "laser"
  | "sketch"
  | "ripple"
  | "glass";

interface CursorOption {
  id: CursorStyleMode;
  label: string;
}

const CURSOR_OPTIONS: readonly CursorOption[] = [
  { id: "ink", label: "Ink" },
  { id: "calligraphy", label: "Calligraphy" },
  { id: "watercolor", label: "Watercolor" },
  { id: "ribbon", label: "Double Ribbon" },
  { id: "stardust", label: "Stardust" },
  { id: "pill", label: "Context Pill" },
  { id: "laser", label: "Neon Laser" },
  { id: "sketch", label: "Sketch Trace" },
  { id: "ripple", label: "Water Ripple" },
  { id: "glass", label: "Inverted Glass" },
];

const STORAGE_KEY = "mindful-designer-cursor-10";
const INK_LIFE = 350;
const CALLIGRAPHY_LIFE = 460;
const WATERCOLOR_LIFE = 720;
const RIBBON_LIFE = 440;
const LASER_LIFE = 280;
const SKETCH_LIFE = 580;
const RIPPLE_LIFE = 650;
const STARDUST_LIFE = 620;
const NIB_ANGLE = (-42 * Math.PI) / 180; // Broad-edge calligraphy chisel angle

type HoverKind = "default" | "link" | "heading" | "view" | "drag" | "talk" | "input";

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

interface Bloom {
  x: number;
  y: number;
  r: number;
  maxR: number;
  t: number;
  hueShift: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  t: number;
  isAccent: boolean;
}

interface Ripple {
  x: number;
  y: number;
  maxR: number;
  t: number;
  strong: boolean;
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

function resolveHover(target: EventTarget | null): { kind: HoverKind; text: string } {
  if (!(target instanceof Element)) return { kind: "default", text: "" };
  if (target.closest("input, textarea, select, [contenteditable='true']")) {
    return { kind: "input", text: "" };
  }

  const tagged = target.closest("[data-cursor]");
  if (tagged) {
    const val = (tagged.getAttribute("data-cursor") ?? "").toUpperCase();
    if (val.includes("VIEW")) return { kind: "view", text: "VIEW ↗" };
    if (val.includes("DRAG")) return { kind: "drag", text: "DRAG" };
    if (val.includes("TALK") || val.includes("BOOK")) {
      return { kind: "talk", text: "LET'S TALK" };
    }
    if (val.includes("EXPLORE")) return { kind: "link", text: "" };
  }

  if (target.closest("[data-carousel]")) return { kind: "drag", text: "DRAG" };
  if (target.closest("a, button, [role='button'], [role='tab']")) {
    return { kind: "link", text: "" };
  }
  if (target.closest("h1, h2, h3")) return { kind: "heading", text: "" };

  return { kind: "default", text: "" };
}

function isInteractive(kind: HoverKind): boolean {
  return kind === "link" || kind === "view" || kind === "drag" || kind === "talk";
}

function isValidMode(value: string | null): value is CursorStyleMode {
  return CURSOR_OPTIONS.some((opt) => opt.id === value);
}

/**
 * 10-style creative-agency custom cursor studio (desktop `pointer: fine` only).
 * Pure `window` pointermove + `requestAnimationFrame` Canvas/DOM refs (60fps,
 * zero React re-renders on move, hidden on touch/mobile, native cursor restored
 * inside inputs/textareas/selects).
 */
export function CustomCursor() {
  const { theme } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [styleMode, setStyleMode] = useState<CursorStyleMode>("ink");
  const [menuOpen, setMenuOpen] = useState(false);

  const themeRef = useRef(theme);
  themeRef.current = theme;
  const modeRef = useRef<CursorStyleMode>(styleMode);
  modeRef.current = styleMode;

  const menuRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nibRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const pillLabelRef = useRef<HTMLSpanElement | null>(null);
  const lensRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => setEnabled(fine.matches && !coarse.matches);
    update();
    fine.addEventListener("change", update);
    coarse.addEventListener("change", update);

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidMode(saved)) setStyleMode(saved);
    } catch {
      // Ignore storage access errors.
    }

    return () => {
      fine.removeEventListener("change", update);
      coarse.removeEventListener("change", update);
    };
  }, []);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!menuOpen || typeof window === "undefined") return;
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && event.target instanceof Node && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleSelectMode = (next: CursorStyleMode) => {
    setStyleMode(next);
    setMenuOpen(false);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors.
      }
    }
  };

  useEffect(() => {
    if (!enabled) return;

    const pointer = { x: -160, y: -160 };
    const prevMove = { x: -160, y: -160 };
    const pillPos = { x: -160, y: -160 };
    const lensPos = { x: -160, y: -160 };
    const lastRipplePos = { x: -160, y: -160, t: 0 };

    const trail: TrailPoint[] = [];
    const blooms: Bloom[] = [];
    const sparks: Spark[] = [];
    const ripples: Ripple[] = [];

    let hasMoved = false;
    let hoverKind: HoverKind = "default";
    let hoverText = "";
    let clickDown = false;
    let nibScale = 1;
    let pulsePhase = 0;
    let lastTime = performance.now();
    let rafId: number | null = null;

    const getAccent = () => (themeRef.current === "dark" ? "#FF4D1C" : "#E63F12");
    const getAccentRgb = () => (themeRef.current === "dark" ? "255, 77, 28" : "230, 63, 18");
    const getInkRgb = () => (themeRef.current === "dark" ? "245, 243, 238" : "13, 13, 15");
    const getIdleBorder = () =>
      themeRef.current === "dark" ? "rgba(245, 243, 238, 0.55)" : "rgba(13, 13, 15, 0.48)";

    const clearHistory = () => {
      trail.length = 0;
      blooms.length = 0;
      sparks.length = 0;
      ripples.length = 0;
    };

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

    const syncOverlays = () => {
      const mode = modeRef.current;
      const visible = hasMoved && hoverKind !== "input";
      const accent = getAccent();
      const rgb = getAccentRgb();
      const interactive = isInteractive(hoverKind);

      // Nib dot (shown in canvas modes)
      const nib = nibRef.current;
      if (nib) {
        const showNib = visible && mode !== "glass" && !(mode === "pill" && hoverText !== "");
        nib.style.opacity = showNib ? "1" : "0";
        nib.style.backgroundColor =
          mode === "sketch" ? `rgb(${getInkRgb()})` : mode === "laser" ? "#FFFFFF" : accent;
        nib.style.boxShadow =
          mode === "laser"
            ? `0 0 12px 2px rgba(${rgb}, 0.95)`
            : interactive
              ? `0 0 12px rgba(${rgb}, 0.65)`
              : "none";
      }

      // Context Pill mode
      const pill = pillRef.current;
      const pillLabel = pillLabelRef.current;
      if (pill && pillLabel) {
        if (mode !== "pill" || !visible) {
          pill.style.opacity = "0";
        } else {
          const isLabeled = hoverKind === "view" || hoverKind === "drag" || hoverKind === "talk";
          pill.style.opacity = "1";
          if (isLabeled) {
            const w = hoverKind === "talk" ? 108 : hoverKind === "view" ? 86 : 72;
            pill.style.width = `${w}px`;
            pill.style.height = "34px";
            pill.style.backgroundColor = accent;
            pill.style.borderColor = accent;
            pillLabel.textContent = hoverText;
            pillLabel.style.opacity = "1";
            pillLabel.style.transform = "scale(1)";
          } else {
            const size = interactive ? 48 : 34;
            pill.style.width = `${size}px`;
            pill.style.height = `${size}px`;
            pill.style.backgroundColor = "transparent";
            pill.style.borderColor = interactive ? accent : getIdleBorder();
            pillLabel.style.opacity = "0";
            pillLabel.style.transform = "scale(0.8)";
          }
        }
      }

      // Inverted Glass mode
      const lens = lensRef.current;
      if (lens) {
        if (mode !== "glass" || !visible) {
          lens.style.opacity = "0";
        } else {
          const expand = interactive || hoverKind === "heading";
          const size = clickDown ? 42 : expand ? 88 : 52;
          lens.style.opacity = "1";
          lens.style.width = `${size}px`;
          lens.style.height = `${size}px`;
        }
      }
    };

    const drawCanvas = (now: number, dt: number): boolean => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const mode = modeRef.current;
      const rgb = getAccentRgb();
      const inkRgb = getInkRgb();
      const isDark = themeRef.current === "dark";

      if (mode === "ink") {
        while (trail.length > 0 && now - (trail[0]?.t ?? now) > INK_LIFE) trail.shift();
        if (trail.length < 2) return trail.length > 0;
        const maxW = isInteractive(hoverKind) ? 8.5 : 6.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          if (!prev || !curr) continue;
          const life = Math.max(0, 1 - (now - curr.t) / INK_LIFE);
          const midX = (prev.x + curr.x) * 0.5;
          const midY = (prev.y + curr.y) * 0.5;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(${rgb}, ${(life * 0.92).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, maxW * (i / (trail.length - 1)) * life);
          ctx.stroke();
        }
        return true;
      }

      if (mode === "calligraphy") {
        while (trail.length > 0 && now - (trail[0]?.t ?? now) > CALLIGRAPHY_LIFE) trail.shift();
        if (trail.length < 2) return trail.length > 0;
        const halfNib = isInteractive(hoverKind) ? 10 : 7.5;
        const ox = Math.cos(NIB_ANGLE) * halfNib;
        const oy = Math.sin(NIB_ANGLE) * halfNib;
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          if (!prev || !curr) continue;
          const life = Math.max(0, 1 - (now - curr.t) / CALLIGRAPHY_LIFE);
          const s = (i / (trail.length - 1)) * life;
          ctx.beginPath();
          ctx.moveTo(prev.x - ox * s, prev.y - oy * s);
          ctx.lineTo(prev.x + ox * s, prev.y + oy * s);
          ctx.lineTo(curr.x + ox * s, curr.y + oy * s);
          ctx.lineTo(curr.x - ox * s, curr.y - oy * s);
          ctx.closePath();
          ctx.fillStyle = `rgba(${rgb}, ${(life * 0.88).toFixed(3)})`;
          ctx.fill();
        }
        return true;
      }

      if (mode === "watercolor") {
        while (blooms.length > 0 && now - (blooms[0]?.t ?? now) > WATERCOLOR_LIFE) blooms.shift();
        if (blooms.length === 0) return false;
        for (const bloom of blooms) {
          const age = now - bloom.t;
          const progress = Math.min(1, age / WATERCOLOR_LIFE);
          const eased = 1 - Math.pow(1 - progress, 2);
          const radius = bloom.r + (bloom.maxR - bloom.r) * eased;
          const alpha = (1 - progress) * (isDark ? 0.28 : 0.2);
          const g = ctx.createRadialGradient(bloom.x, bloom.y, 0, bloom.x, bloom.y, radius);
          const color = bloom.hueShift > 0.5 ? (isDark ? "255, 118, 72" : "235, 92, 46") : rgb;
          g.addColorStop(0, `rgba(${color}, ${(alpha * 0.75).toFixed(3)})`);
          g.addColorStop(0.6, `rgba(${color}, ${(alpha * 0.42).toFixed(3)})`);
          g.addColorStop(0.88, `rgba(${color}, ${(alpha * 0.16).toFixed(3)})`);
          g.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bloom.x, bloom.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        return true;
      }

      if (mode === "ribbon") {
        while (trail.length > 0 && now - (trail[0]?.t ?? now) > RIBBON_LIFE) trail.shift();
        if (trail.length < 2) return trail.length > 0;
        const strands: readonly [string, number, number][] = [
          [rgb, 1, 2.2],
          [inkRgb, -1, 1.8],
        ];
        ctx.lineCap = "round";
        for (const [color, sign, width] of strands) {
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            if (!p0 || !p1) continue;
            const life = Math.max(0, 1 - (now - p1.t) / RIBBON_LIFE);
            const dx = p1.x - p0.x;
            const dy = p1.y - p0.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;
            const wave0 = Math.sin(p0.t * 0.012 + i * 0.42) * 8 * (1 - life * 0.65) * sign;
            const wave1 = Math.sin(p1.t * 0.012 + (i + 1) * 0.42) * 8 * (1 - life * 0.65) * sign;
            ctx.beginPath();
            ctx.moveTo(p0.x + nx * wave0, p0.y + ny * wave0);
            ctx.lineTo(p1.x + nx * wave1, p1.y + ny * wave1);
            ctx.strokeStyle = `rgba(${color}, ${(life * 0.85).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.6, width * life);
            ctx.stroke();
          }
        }
        return true;
      }

      if (mode === "stardust") {
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          if (!sp) continue;
          const age = now - sp.t;
          if (age > STARDUST_LIFE) {
            sparks.splice(i, 1);
            continue;
          }
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vx *= 0.94;
          sp.vy *= 0.94;
          sp.vy += 18 * dt;
          const life = 1 - age / STARDUST_LIFE;
          const twinkle = 0.72 + Math.sin(now * 0.02 + i) * 0.28;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${sp.isAccent ? rgb : inkRgb}, ${(life * twinkle * 0.95).toFixed(3)})`;
          ctx.fill();
        }
        return sparks.length > 0;
      }

      if (mode === "laser") {
        while (trail.length > 0 && now - (trail[0]?.t ?? now) > LASER_LIFE) trail.shift();
        if (trail.length < 2) return trail.length > 0;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          if (!prev || !curr) continue;
          const life = Math.max(0, 1 - (now - curr.t) / LASER_LIFE);
          // Outer soft glow
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(${rgb}, ${(life * 0.36).toFixed(3)})`;
          ctx.lineWidth = Math.max(2, 11 * life);
          ctx.stroke();
          // Crisp hot inner core
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = isDark
            ? `rgba(255, 232, 222, ${(life * 0.95).toFixed(3)})`
            : `rgba(${rgb}, ${(life * 0.98).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, 2.2 * life);
          ctx.stroke();
        }
        return true;
      }

      if (mode === "sketch") {
        while (trail.length > 0 && now - (trail[0]?.t ?? now) > SKETCH_LIFE) trail.shift();
        if (trail.length < 2) return trail.length > 0;
        ctx.lineCap = "round";
        ctx.save();
        ctx.setLineDash([4, 6]);
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          if (!prev || !curr) continue;
          const life = Math.max(0, 1 - (now - curr.t) / SKETCH_LIFE);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle = `rgba(${inkRgb}, ${(life * 0.65).toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        ctx.restore();
        return true;
      }

      if (mode === "ripple") {
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          if (!rp) continue;
          const age = now - rp.t;
          if (age > RIPPLE_LIFE) {
            ripples.splice(i, 1);
            continue;
          }
          const p = age / RIPPLE_LIFE;
          const eased = 1 - Math.pow(1 - p, 3);
          const radius = 4 + (rp.maxR - 4) * eased;
          const alpha = (1 - p) * (rp.strong ? 0.78 : 0.45);
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = rp.strong ? 1.8 : 1.1;
          ctx.stroke();
          if (rp.strong && p > 0.14) {
            const p2 = (p - 0.14) / 0.86;
            const r2 = 3 + (rp.maxR * 0.72 - 3) * (1 - Math.pow(1 - p2, 3));
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, r2, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${inkRgb}, ${((1 - p2) * 0.42).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
        return ripples.length > 0;
      }

      return false;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let keepAlive = drawCanvas(now, dt);
      const mode = modeRef.current;

      // Nib dot tracking + pulse
      const nib = nibRef.current;
      if (nib) {
        let targetScale = 1;
        if (clickDown) targetScale = 0.72;
        else if (isInteractive(hoverKind)) {
          pulsePhase += dt * 5.2;
          targetScale = 1.5 + Math.sin(pulsePhase) * 0.14;
          if (hasMoved && mode !== "glass") keepAlive = true;
        } else {
          pulsePhase = 0;
        }
        nibScale += (targetScale - nibScale) * 0.22;
        if (Math.abs(targetScale - nibScale) > 0.01) keepAlive = true;
        nib.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate3d(-50%, -50%, 0) scale(${nibScale.toFixed(3)})`;
      }

      // Context Pill lerp
      if (mode === "pill" && pillRef.current) {
        const dx = pointer.x - pillPos.x;
        const dy = pointer.y - pillPos.y;
        pillPos.x += dx * 0.18;
        pillPos.y += dy * 0.18;
        const pop = clickDown ? 0.85 : 1;
        pillRef.current.style.transform = `translate3d(${pillPos.x}px, ${pillPos.y}px, 0) translate3d(-50%, -50%, 0) scale(${pop})`;
        if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) keepAlive = true;
      }

      // Inverted Glass lerp
      if (mode === "glass" && lensRef.current) {
        const dx = pointer.x - lensPos.x;
        const dy = pointer.y - lensPos.y;
        lensPos.x += dx * 0.2;
        lensPos.y += dy * 0.2;
        lensRef.current.style.transform = `translate3d(${lensPos.x}px, ${lensPos.y}px, 0) translate3d(-50%, -50%, 0)`;
        if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) keepAlive = true;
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
      const now = performance.now();
      const prevX = prevMove.x;
      const prevY = prevMove.y;
      pointer.x = event.clientX;
      pointer.y = event.clientY;

      if (!hasMoved) {
        hasMoved = true;
        pillPos.x = pointer.x;
        pillPos.y = pointer.y;
        lensPos.x = pointer.x;
        lensPos.y = pointer.y;
        prevMove.x = pointer.x;
        prevMove.y = pointer.y;
      }

      const nextHover = resolveHover(event.target);
      hoverKind = nextHover.kind;
      hoverText = nextHover.text;

      if (hoverKind !== "input") {
        const mode = modeRef.current;
        const speed = Math.hypot(pointer.x - prevX, pointer.y - prevY);

        if (
          mode === "ink" ||
          mode === "calligraphy" ||
          mode === "ribbon" ||
          mode === "laser" ||
          mode === "sketch"
        ) {
          trail.push({ x: pointer.x, y: pointer.y, t: now });
          if (trail.length > 90) trail.shift();
        } else if (mode === "watercolor") {
          if (speed > 5 || blooms.length === 0) {
            blooms.push({
              x: pointer.x,
              y: pointer.y,
              r: 10,
              maxR: 30 + Math.min(speed * 0.85, 28),
              t: now,
              hueShift: Math.random(),
            });
            if (blooms.length > 34) blooms.shift();
          }
        } else if (mode === "stardust") {
          const count = Math.min(4, Math.max(1, Math.floor(speed / 9)));
          for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const drift = 16 + Math.random() * 44;
            sparks.push({
              x: pointer.x,
              y: pointer.y,
              vx: Math.cos(angle) * drift,
              vy: Math.sin(angle) * drift - 12,
              size: 1.8 + Math.random() * 2.6,
              t: now,
              isAccent: Math.random() > 0.34,
            });
          }
          if (sparks.length > 75) sparks.splice(0, sparks.length - 75);
        } else if (mode === "ripple") {
          const dist = Math.hypot(pointer.x - lastRipplePos.x, pointer.y - lastRipplePos.y);
          if (dist > 42 && now - lastRipplePos.t > 105) {
            lastRipplePos.x = pointer.x;
            lastRipplePos.y = pointer.y;
            lastRipplePos.t = now;
            ripples.push({ x: pointer.x, y: pointer.y, maxR: 36, t: now, strong: false });
            if (ripples.length > 18) ripples.shift();
          }
        }
      }

      prevMove.x = pointer.x;
      prevMove.y = pointer.y;
      syncOverlays();
      wake();
    };

    const handlePointerDown = (event: PointerEvent) => {
      clickDown = true;
      if (modeRef.current === "ripple" && hoverKind !== "input") {
        ripples.push({
          x: event.clientX,
          y: event.clientY,
          maxR: 64,
          t: performance.now(),
          strong: true,
        });
      }
      syncOverlays();
      wake();
    };

    const handlePointerUp = () => {
      clickDown = false;
      syncOverlays();
      wake();
    };

    const handlePointerLeave = () => {
      hasMoved = false;
      clickDown = false;
      syncOverlays();
    };

    const handleScroll = () => {
      if (!hasMoved) return;
      const nextHover = resolveHover(document.elementFromPoint(pointer.x, pointer.y));
      hoverKind = nextHover.kind;
      hoverText = nextHover.text;
      syncOverlays();
      wake();
    };

    const handleSync = () => {
      clearHistory();
      const ctx = canvasRef.current?.getContext("2d");
      ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
      syncOverlays();
      wake();
    };

    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("md-cursor-sync", handleSync);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("md-cursor-sync", handleSync);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    window.dispatchEvent(new Event("md-cursor-sync"));
  }, [styleMode, theme, enabled]);

  if (!enabled) return null;

  const activeOption = CURSOR_OPTIONS.find((opt) => opt.id === styleMode) ?? CURSOR_OPTIONS[0];

  return (
    <>
      <style>{CURSOR_STYLE_CSS}</style>

      {/* Main Cursor Layer — fixed top-0 left-0 z-[9999] pointer-events-none */}
      <div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[9999]">
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 h-screen w-screen"
        />

        {/* Shared Minimal Nib / Tip Dot */}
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

        {/* Mode 6: Context Pill */}
        <div
          ref={pillRef}
          style={{
            width: 34,
            height: 34,
            opacity: 0,
            backgroundColor: "transparent",
            borderColor: theme === "dark" ? "rgba(245, 243, 238, 0.55)" : "rgba(13, 13, 15, 0.48)",
            willChange: "transform, width, height, opacity",
            transition:
              "width 240ms cubic-bezier(0.22, 1, 0.36, 1), height 240ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease-out, border-color 180ms ease-out, opacity 140ms ease-out",
          }}
          className="pointer-events-none fixed top-0 left-0 flex items-center justify-center rounded-full border"
        >
          <span
            ref={pillLabelRef}
            style={{
              opacity: 0,
              transform: "scale(0.8)",
              transition: "opacity 150ms ease-out, transform 180ms ease-out",
            }}
            className="whitespace-nowrap text-[10px] font-bold tracking-[0.14em] text-white"
          />
        </div>

        {/* Mode 10: Inverted Glass Lens */}
        <div
          ref={lensRef}
          style={{
            width: 52,
            height: 52,
            opacity: 0,
            backgroundColor: "#FFFFFF",
            mixBlendMode: "difference",
            willChange: "transform, width, height, opacity",
            transition:
              "width 260ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease-out",
          }}
          className="pointer-events-none fixed top-0 left-0 rounded-full"
        />
      </div>

      {/* Compact Collapsible Bottom-Left Cursor Selector (desktop only) */}
      <div ref={menuRef} className="fixed bottom-5 left-5 z-[10000] hidden md:block">
        {menuOpen && (
          <div
            role="menu"
            aria-label="Select cursor style"
            style={{
              backgroundColor: "var(--glass)",
              boxShadow: "var(--shadow-pill)",
            }}
            className="mb-2 w-48 overflow-hidden rounded-2xl border border-[var(--border)] p-1.5 backdrop-blur-md"
          >
            {CURSOR_OPTIONS.map((option, idx) => {
              const isSelected = styleMode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectMode(option.id)}
                  className={
                    isSelected
                      ? "flex w-full cursor-pointer items-center justify-between rounded-xl bg-[var(--accent)] px-3 py-2 text-left text-[11px] font-bold tracking-[0.04em] text-[var(--accent-fg)] transition-colors"
                      : "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-[11px] font-medium tracking-[0.04em] text-[var(--fg)] transition-colors hover:bg-[var(--bg-alt)]"
                  }
                >
                  <span>
                    <span className={isSelected ? "mr-2 opacity-80" : "mr-2 text-[var(--fg-muted)]"}>
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    {option.label}
                  </span>
                  {isSelected && <span className="size-1.5 rounded-full bg-current" />}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={() => setMenuOpen((prev) => !prev)}
          style={{
            backgroundColor: "var(--glass)",
            boxShadow: "var(--shadow-pill)",
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] px-3.5 py-2 text-[11px] font-semibold tracking-[0.06em] text-[var(--fg)] backdrop-blur-md transition-colors hover:border-[var(--accent)]"
        >
          <span className="size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span>
            Cursor: <strong className="text-[var(--accent)]">{activeOption?.label ?? "Ink"}</strong>
          </span>
          <span
            aria-hidden="true"
            style={{ transform: menuOpen ? "rotate(180deg)" : "rotate(0deg)" }}
            className="text-[10px] text-[var(--fg-muted)] transition-transform duration-200"
          >
            ▾
          </span>
        </button>
      </div>
    </>
  );
}
