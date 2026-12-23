import { useEffect, useRef } from "react";
import type Lenis from "lenis";

import { LENIS_CONFIG, LENIS_EASING } from "@/components/motion/tokens";

/**
 * Client-initialized Lenis smooth scrolling hook.
 * Preserves native touch scrolling, dialog scrolling, anchor offsets,
 * teardown on unmount, and prefers-reduced-motion opt-out.
 */
export function useSmoothScroll(paused: boolean) {
  const instance = useRef<Lenis | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) instance.current?.stop();
    else instance.current?.start();
  }, [paused]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let version = 0;

    const configure = async () => {
      const currentVersion = ++version;
      instance.current?.destroy();
      instance.current = null;
      if (motion.matches) return;

      const { default: Lenis } = await import("lenis");
      if (disposed || motion.matches || currentVersion !== version) return;

      const lenis = new Lenis({
        autoRaf: true,
        duration: LENIS_CONFIG.duration,
        easing: LENIS_EASING,
        smoothWheel: true,
        syncTouch: false,
        anchors: {
          offset: LENIS_CONFIG.anchorOffset,
          force: true,
          duration: LENIS_CONFIG.anchorDuration,
          easing: LENIS_EASING,
        },
        prevent: (node) =>
          node.getAttribute("role") === "dialog" || Boolean(node.closest("[data-lenis-prevent]")),
      });

      instance.current = lenis;
      if (pausedRef.current) lenis.stop();
    };

    void configure();
    motion.addEventListener("change", configure);
    return () => {
      disposed = true;
      version++;
      motion.removeEventListener("change", configure);
      instance.current?.destroy();
      instance.current = null;
    };
  }, []);
}
