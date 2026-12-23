import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { MaskedLine, Reveal } from "@/components/motion/Reveal";
import { EDITORIAL_EASE, VIEWPORT_CONFIG } from "@/components/motion/tokens";
import { SERVICES, type PortfolioCategory } from "@/data/studio";

interface StackedServicesProps {
  onViewRelatedWork: (category: Exclude<PortfolioCategory, "All">) => void;
  onInquire: (serviceTitle: string) => void;
}

/**
 * Sticky Stacked Service Cards ("What We Do", 01 -> 08).
 * Fully theme-aware in both Luxury Fine-Art Gallery (Light) and Viral Studio (Dark).
 */
export function StackedServices({ onViewRelatedWork, onInquire }: StackedServicesProps) {
  return (
    <section
      id="services"
      className="relative bg-[var(--bg-alt)] px-4 py-14 text-[var(--fg)] transition-colors duration-300 ease-out sm:px-6 md:py-20 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal
              className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.18em] uppercase text-[var(--accent)]"
              y={14}
            >
              <span className="size-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span>What We Do &mdash; 08 Capabilities</span>
            </Reveal>
            <h2 className="display-grotesk mt-4 text-[clamp(2.25rem,6.5vw,5.8rem)] font-bold uppercase text-[var(--fg)] sm:mt-5">
              <MaskedLine>Services built</MaskedLine>
              <MaskedLine delay={0.08}>
                to{" "}
                <span className="display-serif text-[1.08em] font-normal text-[var(--accent)]">
                  convert.
                </span>
              </MaskedLine>
            </h2>
          </div>

          <Reveal delay={0.12} className="max-w-sm lg:pb-3">
            <p className="text-[15px] leading-7 font-medium text-[var(--fg-muted)]">
              Scroll through our eight core disciplines. Every project pairs Fine Art composition
              with sharp commercial focus.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 space-y-4 sm:mt-14 sm:space-y-5 md:mt-16 md:space-y-6">
          {SERVICES.map((service, index) => {
            const topOffset = 84 + Math.min(index, 4) * 14;
            const useAltSurface = index % 2 === 1;
            return (
              <motion.article
                key={service.number}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                style={{
                  top: `${topOffset}px`,
                  zIndex: 10 + index,
                  boxShadow: "var(--shadow-card)",
                }}
                className={
                  useAltSurface
                    ? "rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5 text-[var(--fg)] transition-colors duration-300 ease-out sm:rounded-3xl sm:p-7 md:sticky lg:p-10"
                    : "rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--fg)] transition-colors duration-300 ease-out sm:rounded-3xl sm:p-7 md:sticky lg:p-10"
                }
              >
                <div className="grid gap-5 md:gap-7 lg:grid-cols-[0.6fr_1.5fr_0.9fr] lg:items-center lg:gap-10">
                  <div className="flex items-center justify-between lg:block">
                    <span className="font-display text-4xl font-bold leading-none text-[var(--accent)] sm:text-5xl lg:text-7xl">
                      {service.number}
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[var(--bg-alt)] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[var(--fg-muted)] lg:mt-4 lg:inline-block">
                      {service.relatedCategory}
                    </span>
                  </div>

                  <div>
                    <h3 className="display-grotesk pb-[0.12em] text-[clamp(1.6rem,3.6vw,3rem)] font-bold leading-[1.08] text-[var(--fg)]">
                      {service.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-6 font-normal text-[var(--fg-muted)] sm:text-[15px] sm:leading-7">
                      {service.description}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {service.deliverables.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-[var(--border)] bg-[var(--bg-alt)] px-3 py-1.5 text-[11px] font-medium text-[var(--fg)]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                      <button
                        type="button"
                        onClick={() => onViewRelatedWork(service.relatedCategory)}
                        data-cursor="VIEW CASE ↗"
                        className="btn-liquid-wipe inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-transparent px-5 text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--fg)] transition-all hover:border-[var(--accent)] hover:text-[var(--accent-fg)] active:scale-[0.97] sm:w-auto"
                      >
                        <span>View Work</span>
                        <ArrowRight size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onInquire(service.title)}
                        data-cursor="LET'S TALK"
                        className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)] transition-transform hover:scale-[1.02] active:scale-[0.97] sm:w-auto"
                      >
                        <span>Book Service</span>
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="hidden overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] lg:block">
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={service.previewImage}
                        alt={service.previewAlt}
                        width={640}
                        height={480}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover object-top transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
