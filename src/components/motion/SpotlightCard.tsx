import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Theme-aware elevated card with a subtle mouse-tracking radial spotlight glow.
 * Adjusts tint automatically via `--spotlight-rgb` and `--spotlight-alpha`.
 * Skipped on touch devices for lean mobile painting.
 */
export function SpotlightCard({ children, className }: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [canHover, setCanHover] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const update = () => setCanHover(fine.matches);
    update();
    fine.addEventListener("change", update);
    return () => fine.removeEventListener("change", update);
  }, []);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!canHover || !ref.current || event.pointerType !== "mouse") return;
    const rect = ref.current.getBoundingClientRect();
    setPos({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    if (!canHover) return;
    setPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ boxShadow: "var(--shadow-card)" }}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-colors duration-300 hover:border-[var(--accent)]",
        className,
      )}
    >
      {canHover && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${pos.x}% ${pos.y}%, rgba(var(--spotlight-rgb), var(--spotlight-alpha)), transparent 62%)`,
          }}
        />
      )}
      <div className="relative z-20 size-full">{children}</div>
    </div>
  );
}
