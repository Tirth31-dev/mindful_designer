import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, MessageCircle, X } from "lucide-react";
import { useEffect, useRef, type PointerEvent } from "react";

import { EDITORIAL_EASE, MOTION_DURATION } from "@/components/motion/tokens";
import { STUDIO_CONTACT, type ProjectItem } from "@/data/studio";

interface PortfolioLightboxProps {
  projects: readonly ProjectItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
  onRequestSimilar: (serviceTitle: string) => void;
}

/**
 * Fullscreen Case Study Modal styled with semantic Light & Dark theme variables.
 * Edge-to-edge 100dvh sheet on mobile with sticky header + sticky bottom CTA.
 */
export function PortfolioLightbox({
  projects,
  activeIndex,
  onClose,
  onSelectIndex,
  onRequestSimilar,
}: PortfolioLightboxProps) {
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const total = projects.length;
  const hasMultiple = total > 1;
  const project =
    activeIndex !== null && activeIndex >= 0 && activeIndex < total
      ? (projects[activeIndex] ?? null)
      : null;

  useEffect(() => {
    if (activeIndex === null || typeof window === "undefined") return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight" && hasMultiple) {
        event.preventDefault();
        onSelectIndex((activeIndex + 1) % total);
      } else if (event.key === "ArrowLeft" && hasMultiple) {
        event.preventDefault();
        onSelectIndex((activeIndex - 1 + total) % total);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex, hasMultiple, onClose, onSelectIndex, total]);

  const goPrevious = () => {
    if (activeIndex === null || !hasMultiple) return;
    onSelectIndex((activeIndex - 1 + total) % total);
  };

  const goNext = () => {
    if (activeIndex === null || !hasMultiple) return;
    onSelectIndex((activeIndex + 1) % total);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) {
      dragStart.current = null;
      return;
    }
    dragStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current || !hasMultiple || !event.isPrimary) return;
    const dx = event.clientX - dragStart.current.x;
    const dy = event.clientY - dragStart.current.y;
    dragStart.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx > 0) goPrevious();
      else goNext();
    }
  };

  const whatsappHref = project
    ? `${STUDIO_CONTACT.whatsappUrl}?text=${encodeURIComponent(`Hi Mindful Designer! I loved your "${project.title}" case study and would like to discuss a similar project.`)}`
    : STUDIO_CONTACT.whatsappUrl;

  return (
    <AnimatePresence>
      {project && activeIndex !== null && (
        <motion.div
          key="case-study-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
          onClick={onClose}
          style={{ backgroundColor: "var(--scrim)" }}
          className="fixed inset-0 z-[95] flex items-center justify-center md:p-6 md:backdrop-blur-md lg:p-10"
        >
          <motion.div
            key="case-study-panel"
            initial={{ opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 12 }}
            transition={{ duration: MOTION_DURATION.ui, ease: EDITORIAL_EASE }}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            style={{ boxShadow: "var(--shadow-card)" }}
            className="relative flex h-[100dvh] w-full max-w-[1380px] flex-col overflow-hidden bg-[var(--surface)] text-[var(--fg)] transition-colors duration-300 ease-out md:h-auto md:max-h-[92dvh] md:rounded-3xl md:border md:border-[var(--border)]"
          >
            {/* Sticky Header Bar */}
            <div
              style={{ paddingTop: "max(env(safe-area-inset-top), 0.75rem)" }}
              className="sticky top-0 z-20 flex shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 pb-3 md:px-8 md:py-4"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="size-2 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span className="truncate text-[11px] font-semibold tracking-[0.16em] uppercase text-[var(--fg-muted)]">
                  Case {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={goPrevious}
                      aria-label="Previous case study"
                      className="grid min-h-[44px] min-w-[44px] cursor-pointer place-items-center rounded-full border border-[var(--border)] text-[var(--fg)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] active:scale-95"
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next case study"
                      className="grid min-h-[44px] min-w-[44px] cursor-pointer place-items-center rounded-full border border-[var(--border)] text-[var(--fg)] transition-all hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] active:scale-95"
                    >
                      <ArrowRight size={16} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="ml-0.5 grid min-h-[44px] min-w-[44px] cursor-pointer place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] transition-transform hover:scale-105 active:scale-95"
                >
                  <X size={18} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <AnimatePresence mode="wait">
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                  className="grid min-h-full lg:grid-cols-[1.2fr_0.8fr]"
                >
                  <div className="flex items-center justify-center bg-[var(--bg-alt)] p-4 sm:p-6 lg:p-10">
                    <img
                      src={project.image}
                      alt={`${project.title} case study`}
                      width={project.width}
                      height={project.height}
                      decoding="async"
                      className="max-h-[48dvh] w-full rounded-xl object-contain sm:rounded-2xl md:max-h-[60dvh] lg:max-h-[70dvh]"
                    />
                  </div>

                  <div className="flex flex-col justify-between p-5 sm:p-7 md:p-10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)]">
                          {project.category}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--bg-alt)] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--fg-muted)]">
                          {project.year}
                        </span>
                        {hasMultiple && (
                          <span className="ml-auto text-[10px] font-medium tracking-[0.12em] uppercase text-[var(--fg-muted)] md:hidden">
                            Swipe &larr; &rarr;
                          </span>
                        )}
                      </div>

                      <h2
                        id="case-study-title"
                        className="display-grotesk mt-4 pb-[0.14em] text-[clamp(2rem,5vw,3.3rem)] font-bold leading-[1.08] text-[var(--fg)]"
                      >
                        {project.title}
                      </h2>

                      <p className="mt-4 text-[15px] leading-7 font-normal text-[var(--fg)]">
                        {project.description}
                      </p>
                      <p className="mt-3 text-sm leading-7 font-normal text-[var(--fg-muted)]">
                        {project.story}
                      </p>

                      <dl className="mt-7 grid grid-cols-1 gap-4 border-t border-[var(--border)] pt-5 sm:grid-cols-2">
                        <div>
                          <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--accent)]">
                            Scope
                          </dt>
                          <dd className="mt-1.5 text-sm font-medium text-[var(--fg)]">
                            {project.scope}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--accent)]">
                            Outcome
                          </dt>
                          <dd className="mt-1.5 text-sm font-medium text-[var(--fg)]">
                            {project.outcome}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-7 border-t border-[var(--border)] pt-5 pb-4">
                        <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[var(--fg-muted)]">
                          Deliverables
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {project.deliverables.map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-[var(--border)] bg-[var(--bg-alt)] px-3.5 py-1.5 text-[11px] font-medium text-[var(--fg)]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Desktop inline actions */}
                    <div className="mt-6 hidden flex-wrap items-center gap-3 border-t border-[var(--border)] pt-6 md:flex">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onRequestSimilar(project.category);
                        }}
                        className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full bg-[var(--accent)] px-6 text-xs font-bold tracking-[0.12em] uppercase text-[var(--accent-fg)] transition-transform hover:scale-[1.02] active:scale-[0.97]"
                      >
                        <span>Request Similar Project</span>
                        <ArrowRight size={15} />
                      </button>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-alt)] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97]"
                      >
                        <MessageCircle size={15} />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Mobile Sticky Bottom CTA Bar */}
            <div
              style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0.75rem)" }}
              className="sticky bottom-0 z-20 flex shrink-0 items-center gap-2.5 border-t border-[var(--border)] bg-[var(--surface)]/95 px-4 pt-3 md:hidden"
            >
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestSimilar(project.category);
                }}
                className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--accent-fg)] transition-transform active:scale-[0.97]"
              >
                <span>Request Similar</span>
                <ArrowRight size={14} />
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                aria-label="Chat on WhatsApp about this project"
                className="grid min-h-[48px] min-w-[48px] shrink-0 place-items-center rounded-full border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--fg)] transition-transform active:scale-[0.95]"
              >
                <MessageCircle size={18} />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
