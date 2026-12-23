import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";

import { MagneticButton } from "@/components/motion/MagneticButton";
import { MaskedLine, Reveal } from "@/components/motion/Reveal";
import { StampBadge } from "@/components/motion/StampBadge";
import { TiltCard3D } from "@/components/motion/TiltCard3D";
import { CLIENT_NAMES, STUDIO_MEDIA, TESTIMONIAL } from "@/data/studio";

interface ViralPhilosophyProps {
  onBook: () => void;
}

/**
 * Founder & Philosophy split styled with semantic Light & Dark CSS tokens.
 */
export function ViralPhilosophy({ onBook }: ViralPhilosophyProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const lineOneX = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const lineTwoX = useTransform(scrollYProgress, [0, 1], [16, -14]);
  const lineThreeX = useTransform(scrollYProgress, [0, 1], [-10, 16]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[var(--bg)] px-4 py-14 text-[var(--fg)] transition-colors duration-300 ease-out sm:px-6 md:py-24 lg:px-10 lg:py-32"
    >
      {/* Theme-aware subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 size-[280px] rounded-full blur-[70px] md:size-[440px] md:blur-[120px]"
        style={{
          backgroundColor: "rgba(var(--spotlight-rgb), var(--spotlight-alpha))",
        }}
      />

      <div className="relative mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Reveal
            className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.18em] uppercase text-[var(--accent)]"
            y={14}
          >
            <span className="size-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span>Founder &amp; Philosophy</span>
          </Reveal>
          <StampBadge
            onClick={onBook}
            className="size-28 shrink-0 active:scale-95 sm:size-32 md:size-36"
          />
        </div>

        <h2 className="display-grotesk mt-8 text-[clamp(2.15rem,7.2vw,6.6rem)] font-bold uppercase leading-[1.06] sm:mt-10 md:mt-12">
          <motion.span style={{ x: lineOneX }} className="block will-change-transform">
            <MaskedLine>Art-trained.</MaskedLine>
          </motion.span>
          <motion.span style={{ x: lineTwoX }} className="block will-change-transform">
            <MaskedLine delay={0.07}>
              Strategy-
              <span className="display-serif text-[1.08em] font-normal text-[var(--fg-muted)]">
                led.
              </span>
            </MaskedLine>
          </motion.span>
          <motion.span style={{ x: lineThreeX }} className="block will-change-transform">
            <MaskedLine delay={0.14}>
              Impossible to{" "}
              <span className="display-serif text-[1.08em] font-normal text-[var(--accent)]">
                ignore.
              </span>
            </MaskedLine>
          </motion.span>
        </h2>

        <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:items-center md:gap-10 lg:gap-16">
          <div className="md:col-span-5">
            <TiltCard3D maxTilt={6} className="mx-auto max-w-[440px] md:mx-0">
              <div
                style={{ boxShadow: "var(--shadow-card)" }}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 transition-colors duration-300 ease-out sm:rounded-3xl sm:p-3"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[var(--bg-alt)] sm:rounded-2xl">
                  <img
                    src={STUDIO_MEDIA.founderPortrait}
                    alt="Founder and creative designer of Mindful Designer"
                    width={1200}
                    height={1600}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-top"
                  />
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/70 px-3.5 py-2.5 backdrop-blur-sm sm:inset-x-4 sm:bottom-4 sm:rounded-2xl sm:px-4 sm:py-3 sm:backdrop-blur-md">
                    <div className="min-w-0">
                      <span className="block truncate text-[9px] font-semibold tracking-[0.16em] uppercase text-[#FF4D1C]">
                        Fine Art &times; Design
                      </span>
                      <strong className="block truncate text-xs font-semibold text-[#F5F3EE] sm:text-sm">
                        Founder &amp; Creative Designer
                      </strong>
                    </div>
                    <span className="size-2.5 shrink-0 rounded-full bg-emerald-400 animate-status-pulse" />
                  </div>
                </div>
              </div>
            </TiltCard3D>
          </div>

          <div className="md:col-span-7">
            <Reveal className="space-y-5 text-[15px] leading-7 font-normal text-[var(--fg-muted)] sm:text-base sm:leading-8 md:text-lg">
              <p className="text-lg font-medium leading-relaxed text-[var(--fg)] sm:text-xl md:text-2xl">
                A Fine Art education taught our founder to look beyond the surface—to understand
                rhythm, tension, material, and meaning.
              </p>
              <p>
                Mindful Designer combines Fine Art instincts with the clarity of modern graphic
                design. We use typography, composition, color, and material with intent—so every
                choice earns its place and turns heads in the first two seconds.
              </p>
              <p>
                The studio stays intentionally independent, close to every idea and every detail.
              </p>
            </Reveal>

            <Reveal delay={0.12} className="mt-8 sm:mt-10">
              <MagneticButton className="w-full sm:w-auto">
                <button
                  type="button"
                  data-cursor="LET'S TALK"
                  onClick={onBook}
                  className="btn-liquid-wipe inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[var(--accent)] bg-[var(--accent)] px-7 text-xs font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)] transition-all hover:border-[var(--fg)] hover:bg-[var(--fg)] hover:text-[var(--bg)] active:scale-[0.97] sm:w-auto"
                >
                  <span>Work With the Founder</span>
                  <ArrowRight size={15} />
                </button>
              </MagneticButton>
            </Reveal>
          </div>
        </div>

        {/* Client Trust + Pull Quote */}
        <div
          style={{ boxShadow: "var(--shadow-card)" }}
          className="mt-16 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors duration-300 ease-out sm:mt-20 sm:rounded-3xl sm:p-10 md:mt-24 md:p-14"
        >
          <p className="text-center text-[10px] font-bold tracking-[0.2em] uppercase text-[var(--fg-muted)]">
            Trusted by curious teams at
          </p>
          <div className="mt-7 grid grid-cols-2 items-center gap-x-4 gap-y-5 text-center font-display text-lg font-bold tracking-[0.06em] uppercase text-[var(--fg)]/75 sm:grid-cols-3 md:grid-cols-5 md:text-2xl">
            {CLIENT_NAMES.map((client) => (
              <span key={client} className="transition-colors hover:text-[var(--accent)]">
                {client}
              </span>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-3xl border-t border-[var(--border)] pt-9 text-center sm:mt-14 sm:pt-12">
            <blockquote className="display-serif text-[clamp(1.5rem,3.6vw,3rem)] leading-[1.26] text-[var(--fg)]">
              &ldquo;{TESTIMONIAL.quote}&rdquo;
            </blockquote>
            <p className="mt-5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[var(--accent)] sm:mt-6">
              {TESTIMONIAL.author}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
