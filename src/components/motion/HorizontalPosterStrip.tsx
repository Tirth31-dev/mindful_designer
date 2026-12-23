import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { PROJECTS, STUDIO_MEDIA } from "@/data/studio";

interface HorizontalPosterStripProps {
  onSelectProject: (projectId: string) => void;
}

interface ReelItem {
  key: string;
  targetId: string;
  title: string;
  tag: string;
  image: string;
  width: number;
  height: number;
  clickable: boolean;
}

/**
 * Dual-mode visual showcase strip (swipe+snap on touch/mobile, scroll-linked glide on desktop).
 * Styled with semantic Light & Dark theme variables.
 */
export function HorizontalPosterStrip({ onSelectProject }: HorizontalPosterStripProps) {
  const trackRef = useRef<HTMLElement | null>(null);
  const [desktopGlide, setDesktopGlide] = useState(false);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start end", "end start"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["4%", "-24%"]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Use native touch swipe + snap on mobile/tablet (< 1024px) and scroll-linked glide on desktop.
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");

    const update = () => setDesktopGlide(desktopQuery.matches && !coarseQuery.matches);
    update();
    desktopQuery.addEventListener("change", update);
    coarseQuery.addEventListener("change", update);
    return () => {
      desktopQuery.removeEventListener("change", update);
      coarseQuery.removeEventListener("change", update);
    };
  }, []);

  const items: ReelItem[] = [
    ...PROJECTS.map((project) => ({
      key: project.id,
      targetId: project.id,
      title: project.title,
      tag: project.category,
      image: project.image,
      width: project.width,
      height: project.height,
      clickable: true,
    })),
    {
      key: "studio-portrait",
      targetId: "studio-portrait",
      title: "Studio Direction",
      tag: "Fine Art",
      image: STUDIO_MEDIA.founderPortrait,
      width: 1200,
      height: 1600,
      clickable: false,
    },
    ...PROJECTS.slice(0, 2).map((project) => ({
      key: `${project.id}-reel`,
      targetId: project.id,
      title: project.title,
      tag: project.category,
      image: project.image,
      width: project.width,
      height: project.height,
      clickable: true,
    })),
  ];

  const cardClasses =
    "group relative h-[300px] w-[76vw] max-w-[300px] shrink-0 snap-start cursor-pointer overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-left transition-all duration-300 active:scale-[0.98] disabled:cursor-default sm:h-[340px] sm:w-[290px] md:h-[380px] md:w-[330px]";

  const renderCard = (item: ReelItem) => (
    <button
      key={item.key}
      type="button"
      disabled={!item.clickable}
      {...(item.clickable ? { "data-cursor": "VIEW CASE ↗" } : {})}
      onClick={() => item.clickable && onSelectProject(item.targetId)}
      style={{ boxShadow: "var(--shadow-card)" }}
      className={cardClasses}
    >
      <img
        src={item.image}
        alt={`${item.title} visual showcase`}
        width={item.width}
        height={item.height}
        loading="lazy"
        decoding="async"
        className="size-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4">
        <span className="inline-block rounded-full bg-[var(--accent)] px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] uppercase text-[var(--accent-fg)]">
          {item.tag}
        </span>
        <p className="mt-2 font-display text-lg font-bold text-[#F5F3EE]">{item.title}</p>
      </div>
    </button>
  );

  return (
    <section
      ref={trackRef}
      aria-label="Visual studio reel"
      className="relative overflow-x-clip bg-[var(--bg-alt)] py-12 transition-colors duration-300 ease-out sm:py-14 md:py-20"
    >
      <div className="mx-auto mb-5 flex max-w-[1440px] items-center justify-between px-4 sm:mb-7 sm:px-6 lg:px-10">
        <span className="flex items-center gap-2.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[var(--fg-muted)]">
          <span className="size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span>{desktopGlide ? "Visual Reel — Scroll to glide" : "Visual Reel — Swipe"}</span>
        </span>
        <span className="hidden text-[11px] font-medium tracking-[0.18em] uppercase text-[var(--fg-muted)] sm:inline">
          Selected Archive &copy; 2026
        </span>
      </div>

      {desktopGlide ? (
        <motion.div
          style={{ x }}
          className="flex w-max gap-5 px-6 will-change-transform lg:gap-6 lg:px-10"
        >
          {items.map(renderCard)}
        </motion.div>
      ) : (
        <div
          data-lenis-prevent
          className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 scroll-pl-4 sm:gap-4 sm:px-6 sm:scroll-pl-6"
        >
          {items.map(renderCard)}
          <span aria-hidden="true" className="w-1 shrink-0" />
        </div>
      )}
    </section>
  );
}
