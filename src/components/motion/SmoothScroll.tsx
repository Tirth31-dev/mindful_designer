import type { ReactNode } from "react";

import { useSmoothScroll } from "@/hooks/use-smooth-scroll";

interface SmoothScrollProps {
  /** Pause smooth scrolling when overlays, drawers, or lightboxes are open. */
  paused?: boolean;
  children: ReactNode;
}

export function SmoothScroll({ paused = false, children }: SmoothScrollProps) {
  useSmoothScroll(paused);
  return <>{children}</>;
}
