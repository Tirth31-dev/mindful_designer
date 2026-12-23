import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Menu,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent, type PointerEvent } from "react";

import { MobileActionBar } from "@/components/MobileActionBar";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { HorizontalPosterStrip } from "@/components/motion/HorizontalPosterStrip";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { PreloaderCurtain } from "@/components/motion/PreloaderCurtain";
import { MaskedLine, Reveal } from "@/components/motion/Reveal";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SpotlightCard } from "@/components/motion/SpotlightCard";
import { TiltCard3D } from "@/components/motion/TiltCard3D";
import { EDITORIAL_EASE, HERO_DELAY, MOTION_DURATION } from "@/components/motion/tokens";
import { VelocityMarquee } from "@/components/motion/VelocityMarquee";
import { PortfolioLightbox } from "@/components/PortfolioLightbox";
import { StackedServices } from "@/components/StackedServices";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { ViralPhilosophy } from "@/components/ViralPhilosophy";
import {
  PORTFOLIO_CATEGORIES,
  PROJECTS,
  SERVICES,
  STUDIO_CONTACT,
  STUDIO_MEDIA,
  TRUST_STRIP,
  type PortfolioCategory,
} from "@/data/studio";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mindful Designer — Creative Design Agency" },
      {
        name: "description",
        content:
          "A Fine Art–led graphic design agency crafting bold brand identities, packaging, campaigns, and digital experiences.",
      },
      { property: "og:title", content: "Mindful Designer — Creative Design Agency" },
      {
        property: "og:description",
        content: "Thoughtful ideas, refined visuals, and unforgettable graphic design.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV_LINKS = [
  { label: "Work", href: "#portfolio" },
  { label: "Services", href: "#services" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState<PortfolioCategory>("All");
  const [activeProjectIndex, setActiveProjectIndex] = useState<number | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  const [drawerSent, setDrawerSent] = useState(false);
  const [inlineSent, setInlineSent] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [heroSpot, setHeroSpot] = useState({ x: 52, y: 38, active: false });

  const filteredProjects =
    filter === "All"
      ? PROJECTS
      : PROJECTS.filter(
          (project) => project.category === filter || project.disciplines.includes(filter),
        );

  const isOverlayOpen = menuOpen || contactOpen || activeProjectIndex !== null;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const update = () => setCanHover(fine.matches);
    update();
    fine.addEventListener("change", update);
    return () => fine.removeEventListener("change", update);
  }, []);

  const openBookingDrawer = useCallback((service = "") => {
    const matched = SERVICES.find((s) => s.title === service || s.relatedCategory === service);
    setSelectedService(matched ? matched.title : service);
    setDrawerSent(false);
    setContactOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setActiveProjectIndex(null);
  }, []);

  const handleOpenProjectById = useCallback((projectId: string) => {
    setFilter("All");
    const idx = PROJECTS.findIndex((p) => p.id === projectId);
    if (idx !== -1) setActiveProjectIndex(idx);
  }, []);

  const handleViewRelatedWork = useCallback((category: Exclude<PortfolioCategory, "All">) => {
    setFilter(category);
    setActiveProjectIndex(null);
    if (typeof window === "undefined") return;
    const target = document.getElementById("portfolio");
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }, []);

  const handleHeroPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!canHover || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    setHeroSpot({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_CONTACT.email);
      setCopiedEmail(true);
    } catch {
      setCopiedEmail(true);
    }
  };

  useEffect(() => {
    if (!copiedEmail) return;
    const timer = window.setTimeout(() => setCopiedEmail(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copiedEmail]);

  useEffect(() => {
    if (!isOverlayOpen || typeof window === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOverlayOpen]);

  useEffect(() => {
    if ((!menuOpen && !contactOpen) || typeof window === "undefined") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setContactOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, contactOpen]);

  const submitDrawerForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setDrawerSent(true);
  };

  const submitInlineForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setInlineSent(true);
  };

  const whatsappDirect = `${STUDIO_CONTACT.whatsappUrl}?text=${encodeURIComponent("Hi Mindful Designer! I'd love to start a project with you.")}`;

  return (
    <SmoothScroll paused={isOverlayOpen}>
      <div className="film-grain-overlay" aria-hidden="true" />
      <PreloaderCurtain />
      <CustomCursor />

      {/* Copy-to-clipboard toast */}
      <AnimatePresence>
        {copiedEmail && (
          <motion.div
            key="copy-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            style={{ boxShadow: "var(--shadow-pill)" }}
            className="fixed bottom-24 left-1/2 z-[130] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--accent)] bg-[var(--surface)] px-5 py-2.5 text-xs font-semibold text-[var(--fg)] md:bottom-6"
          >
            <Check size={14} className="text-[var(--accent)]" />
            <span>Copied! {STUDIO_CONTACT.email}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING GLASS PILL NAVBAR */}
      <header
        style={{ top: "max(env(safe-area-inset-top), 0.75rem)" }}
        className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-3 sm:px-4 md:top-5"
      >
        <div
          style={{
            backgroundColor: "var(--glass)",
            boxShadow: "var(--shadow-pill)",
          }}
          className="pointer-events-auto flex h-14 w-full max-w-[1100px] items-center justify-between gap-2 rounded-full border border-[var(--border)] px-3 transition-colors duration-300 ease-out backdrop-blur-sm sm:px-4 md:backdrop-blur-md lg:px-5"
        >
          {/* Brand */}
          <a
            href="#home"
            className="flex min-h-[44px] items-center gap-2 whitespace-nowrap pl-1 font-display text-[15px] font-bold tracking-[-0.03em] text-[var(--fg)] sm:text-base lg:text-lg"
          >
            <span className="size-2 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span>Mindful</span>
            <sup className="-ml-1.5 font-sans text-[9px] font-semibold text-[var(--fg-muted)]">
              &reg;
            </sup>
          </a>

          {/* Desktop Links */}
          <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex lg:gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs font-medium tracking-[0.06em] text-[var(--fg-muted)] transition-colors hover:text-[var(--fg)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Controls: Theme Toggle + Status + Book + Hamburger */}
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/70 px-3 py-1.5 text-[10px] font-semibold tracking-[0.08em] text-[var(--fg)] xl:inline-flex">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-status-pulse" />
              <span>{STUDIO_CONTACT.availability}</span>
            </span>

            <ThemeToggle variant="icon" />

            <button
              type="button"
              onClick={() => openBookingDrawer()}
              data-cursor="LET'S TALK"
              className="hidden h-9 min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-[11px] font-bold tracking-[0.1em] uppercase text-[var(--accent-fg)] transition-transform hover:scale-[1.04] active:scale-95 sm:inline-flex"
            >
              <span className="lg:hidden">Book</span>
              <span className="hidden lg:inline">Book Now</span>
              <ArrowUpRight size={13} strokeWidth={2.4} />
            </button>

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
              className="grid min-h-[44px] min-w-[44px] cursor-pointer place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95 lg:hidden"
            >
              <Menu size={17} />
            </button>
          </div>
        </div>
      </header>

      {/* Root wrapper uses overflow-x-clip so sticky elements keep working */}
      <div className="min-h-[100dvh] overflow-x-clip bg-[var(--bg)] text-[var(--fg)] transition-colors duration-300 ease-out">
        <main>
          {/* 1. SCROLL-STOPPING HERO */}
          <section
            id="home"
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={() =>
              canHover && setHeroSpot((prev) => ({ ...prev, active: false }))
            }
            className="relative overflow-x-clip bg-[var(--bg)] pt-24 pb-12 transition-colors duration-300 ease-out sm:pt-28 sm:pb-16 md:pt-32 md:pb-20"
          >
            {canHover && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{
                  opacity: heroSpot.active ? 1 : 0.7,
                  background: `radial-gradient(640px circle at ${heroSpot.x}% ${heroSpot.y}%, rgba(var(--spotlight-rgb), var(--spotlight-alpha)), transparent 62%)`,
                }}
              />
            )}

            <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-4 sm:gap-12 sm:px-6 md:grid-cols-12 md:gap-8 lg:gap-10 lg:px-10">
              {/* Left Copy & Fluid Headline */}
              <div className="md:col-span-6 lg:col-span-7">
                <Reveal
                  immediate
                  delay={HERO_DELAY.eyebrow}
                  y={12}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--fg)] transition-colors duration-300 ease-out sm:gap-2.5 sm:px-4 sm:text-[11px]"
                >
                  <Sparkles size={12} className="shrink-0 text-[var(--accent)]" />
                  <span>Independent Graphic Design Agency</span>
                </Reveal>

                <h1 className="display-grotesk mt-5 text-[clamp(2.55rem,9.2vw,8rem)] font-extrabold uppercase text-[var(--fg)] sm:mt-7">
                  <MaskedLine immediate delay={HERO_DELAY.headlineLine1}>
                    Mindful
                  </MaskedLine>
                  <MaskedLine immediate delay={HERO_DELAY.headlineLine2}>
                    <span className="display-serif text-[1.08em] font-normal lowercase tracking-[-0.02em] text-[var(--accent)]">
                      Designer
                    </span>
                    <sup className="ml-0.5 font-sans text-base font-bold text-[var(--fg-muted)] sm:ml-1 sm:text-xl md:text-2xl lg:text-3xl">
                      &reg;
                    </sup>
                  </MaskedLine>
                </h1>

                <Reveal immediate delay={HERO_DELAY.copy} y={16}>
                  <p className="mt-5 max-w-xl text-[15px] leading-7 font-normal text-[var(--fg-muted)] sm:mt-6 sm:text-base md:text-lg md:leading-8">
                    We shape thoughtful ideas into refined, visually powerful identities—combining
                    Fine Art depth with modern design engineered to stop the scroll.
                  </p>
                </Reveal>

                <Reveal
                  immediate
                  delay={HERO_DELAY.ctas}
                  y={16}
                  className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
                >
                  <MagneticButton className="w-full sm:w-auto">
                    <a
                      href="#portfolio"
                      data-cursor="EXPLORE"
                      className="btn-liquid-wipe inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-[var(--fg)] bg-[var(--fg)] px-7 text-xs font-bold tracking-[0.14em] uppercase text-[var(--bg)] transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent-fg)] active:scale-[0.97] sm:w-auto"
                    >
                      <span>Explore Work</span>
                      <ArrowDownRight size={16} strokeWidth={2.2} />
                    </a>
                  </MagneticButton>

                  <MagneticButton className="w-full sm:w-auto">
                    <a
                      href={whatsappDirect}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="LET'S TALK"
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-7 text-xs font-bold tracking-[0.14em] uppercase text-[var(--fg)] transition-all hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] sm:w-auto"
                    >
                      <MessageCircle size={15} />
                      <span>WhatsApp Us</span>
                    </a>
                  </MagneticButton>
                </Reveal>
              </div>

              {/* Right Founder Portrait Card */}
              <div className="md:col-span-6 lg:col-span-5">
                <TiltCard3D maxTilt={7} className="mx-auto max-w-[440px] md:ml-auto md:mr-0">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      duration: MOTION_DURATION.portraitSettle,
                      delay: HERO_DELAY.portrait,
                      ease: EDITORIAL_EASE,
                    }}
                    style={{ boxShadow: "var(--shadow-card)" }}
                    className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 transition-colors duration-300 ease-out sm:rounded-3xl sm:p-3"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[var(--bg-alt)] sm:rounded-2xl">
                      <img
                        src={STUDIO_MEDIA.founderPortrait}
                        alt="Founder and creative designer of Mindful Designer"
                        width={1200}
                        height={1600}
                        fetchPriority="high"
                        className="size-full object-cover object-top"
                      />

                      <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/65 px-3 py-1 text-[9px] font-semibold tracking-[0.14em] uppercase text-[#F5F3EE] backdrop-blur-sm sm:left-4 sm:top-4 sm:px-3.5 sm:py-1.5 sm:text-[10px]">
                        Fine Art &times; Graphic Design
                      </div>

                      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2.5 rounded-xl border border-white/15 bg-black/72 p-3 backdrop-blur-sm sm:inset-x-4 sm:bottom-4 sm:rounded-2xl sm:p-4 sm:backdrop-blur-md">
                        <div className="min-w-0">
                          <span className="block truncate text-[9px] font-semibold tracking-[0.15em] uppercase text-[#FF4D1C] sm:text-[10px]">
                            Founder / Creative Director
                          </span>
                          <strong className="mt-0.5 block truncate font-display text-sm font-bold text-[#F5F3EE] sm:text-base">
                            Let&apos;s make it matter.
                          </strong>
                        </div>
                        <button
                          type="button"
                          aria-label="Book a project"
                          onClick={() => openBookingDrawer()}
                          className="grid min-h-[42px] min-w-[42px] shrink-0 cursor-pointer place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] transition-transform hover:scale-105 active:scale-95"
                        >
                          <ArrowUpRight size={17} strokeWidth={2.2} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </TiltCard3D>
              </div>
            </div>

            {/* Quick Client-Trust Strip */}
            <div className="relative mx-auto mt-10 max-w-[1440px] px-4 sm:mt-14 sm:px-6 md:mt-16 lg:px-10">
              <div className="grid grid-cols-2 divide-x divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-colors duration-300 ease-out md:grid-cols-4 md:divide-y-0">
                {TRUST_STRIP.map((item, index) => (
                  <Reveal
                    key={item.label}
                    immediate
                    delay={0.44 + index * 0.05}
                    y={12}
                    className="px-4 py-5 sm:px-6 sm:py-6 md:px-7 md:py-7"
                  >
                    <strong className="font-display text-2xl font-bold text-[var(--fg)] sm:text-3xl md:text-4xl">
                      {item.value}
                    </strong>
                    <span className="mt-1 block text-[11px] font-medium leading-snug text-[var(--fg-muted)]">
                      {item.label}
                    </span>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* 2. DUAL VELOCITY-REACTIVE MARQUEE RIBBONS */}
          <VelocityMarquee />

          {/* 3. HORIZONTAL POSTER STRIP */}
          <HorizontalPosterStrip onSelectProject={handleOpenProjectById} />

          {/* 4. ASYMMETRIC BENTO GRID PORTFOLIO SHOWCASE */}
          <section
            id="portfolio"
            className="relative bg-[var(--bg)] px-4 py-14 transition-colors duration-300 ease-out sm:px-6 md:py-20 lg:px-10 lg:py-28"
          >
            <div className="mx-auto max-w-[1440px]">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <Reveal
                    className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.18em] uppercase text-[var(--accent)]"
                    y={14}
                  >
                    <span className="size-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                    <span>Selected Work &mdash; Bento Showcase</span>
                  </Reveal>
                  <h2 className="display-grotesk mt-4 text-[clamp(2.25rem,6.5vw,5.8rem)] font-bold uppercase text-[var(--fg)] sm:mt-5">
                    <MaskedLine>Work that</MaskedLine>
                    <MaskedLine delay={0.08}>
                      stops the{" "}
                      <span className="display-serif text-[1.08em] font-normal text-[var(--accent)]">
                        scroll.
                      </span>
                    </MaskedLine>
                  </h2>
                </div>

                <Reveal delay={0.12} className="max-w-sm lg:pb-3">
                  <p className="text-[15px] leading-7 font-normal text-[var(--fg-muted)]">
                    A curated selection of brand worlds, packaging, and creative direction built to
                    stand out online and in print.
                  </p>
                </Reveal>
              </div>

              {/* Horizontally scrollable category filter pills */}
              <div
                role="tablist"
                data-lenis-prevent
                aria-label="Filter projects by category"
                className="no-scrollbar -mx-4 mt-8 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-2 snap-x snap-mandatory sm:mx-0 sm:mt-10 sm:px-0 lg:flex-wrap"
              >
                {PORTFOLIO_CATEGORIES.map((category) => {
                  const active = filter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setFilter(category);
                        setActiveProjectIndex(null);
                      }}
                      className={cn(
                        "relative min-h-[42px] shrink-0 snap-start cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase transition-all active:scale-95",
                        active
                          ? "text-[var(--accent-fg)]"
                          : "border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--fg)]",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="bento-filter-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 -z-0 rounded-full bg-[var(--accent)]"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>

              {/* Asymmetric Bento Grid */}
              <div className="mt-8 sm:mt-10">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.length > 0 ? (
                    <motion.div
                      layout
                      className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-12 lg:gap-6"
                    >
                      {filteredProjects.map((project, index) => {
                        const isAll = filter === "All";
                        const spanClass = isAll
                          ? project.bentoSpan === "wide"
                            ? "sm:col-span-2 lg:col-span-8"
                            : project.bentoSpan === "tall"
                              ? "sm:col-span-1 lg:col-span-4"
                              : "sm:col-span-1 lg:col-span-5"
                          : "sm:col-span-1 lg:col-span-6";

                        const aspectClass = isAll
                          ? project.bentoSpan === "wide"
                            ? "aspect-[4/3] sm:aspect-[16/9] lg:aspect-[16/10]"
                            : project.bentoSpan === "tall"
                              ? "aspect-[4/5]"
                              : "aspect-[4/3] sm:aspect-square"
                          : "aspect-[4/3] sm:aspect-[4/4]";

                        return (
                          <motion.div
                            layout
                            key={project.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{
                              duration: MOTION_DURATION.ui + 0.06,
                              delay: index * 0.04,
                              ease: EDITORIAL_EASE,
                            }}
                            className={spanClass}
                          >
                            <SpotlightCard className="group h-full transition-transform active:scale-[0.985]">
                              <button
                                type="button"
                                data-cursor="VIEW CASE ↗"
                                onClick={() => setActiveProjectIndex(index)}
                                aria-label={`View ${project.title} case study`}
                                className="flex h-full w-full cursor-pointer flex-col text-left"
                              >
                                <div
                                  className={cn(
                                    "relative w-full overflow-hidden bg-[var(--bg-alt)]",
                                    aspectClass,
                                  )}
                                >
                                  <img
                                    src={project.image}
                                    alt={`${project.title} design project`}
                                    width={project.width}
                                    height={project.height}
                                    loading="lazy"
                                    decoding="async"
                                    className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                                  />

                                  <span className="absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-black/75 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#F5F3EE] transition-transform duration-300 group-hover:-translate-y-1 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-fg)]">
                                    {project.category}
                                  </span>

                                  <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/88 via-black/48 to-transparent p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block">
                                    <p className="max-w-md translate-y-2 text-sm leading-6 font-normal text-[#F5F3EE] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
                                      {project.description}
                                    </p>
                                  </div>
                                </div>

                                <div className="mt-auto flex items-start justify-between gap-3 p-4 sm:items-center sm:p-5 lg:p-6">
                                  <div className="min-w-0">
                                    <h3 className="display-grotesk pb-[0.06em] text-xl font-bold text-[var(--fg)] sm:text-2xl lg:text-3xl">
                                      {project.title}
                                    </h3>
                                    <p className="mt-1 text-xs font-medium text-[var(--fg-muted)]">
                                      {project.scope} &bull; {project.year}
                                    </p>
                                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--fg-muted)] md:hidden">
                                      {project.description}
                                    </p>
                                  </div>
                                  <span className="grid min-h-[42px] min-w-[42px] shrink-0 place-items-center rounded-full border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--fg)] transition-all duration-300 group-hover:rotate-12 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-fg)]">
                                    <ArrowUpRight size={17} strokeWidth={2} />
                                  </span>
                                </div>
                              </button>
                            </SpotlightCard>
                          </motion.div>
                        );
                      })}

                      {/* Accent Studio CTA Bento Tile */}
                      {filter === "All" && (
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.42, delay: 0.14, ease: EDITORIAL_EASE }}
                          className="sm:col-span-2 lg:col-span-7"
                        >
                          <button
                            type="button"
                            onClick={() => openBookingDrawer()}
                            data-cursor="LET'S TALK"
                            className="group flex h-full min-h-[230px] w-full cursor-pointer flex-col justify-between rounded-2xl bg-[var(--accent)] p-6 text-left text-[var(--accent-fg)] transition-transform duration-300 hover:scale-[1.01] active:scale-[0.985] sm:min-h-[260px] sm:p-8 lg:p-11"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <span className="rounded-full bg-white/18 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.16em] uppercase">
                                Your Brand Next
                              </span>
                              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-[#0D0D0F] transition-transform duration-300 group-hover:rotate-45 sm:size-12">
                                <ArrowUpRight size={20} strokeWidth={2.2} />
                              </span>
                            </div>

                            <div className="mt-8 sm:mt-12">
                              <h3 className="display-grotesk pb-[0.14em] text-[clamp(1.85rem,4.5vw,3.9rem)] font-extrabold leading-[1.05] uppercase">
                                Ready to stand out?
                              </h3>
                              <p className="mt-2.5 max-w-md text-sm leading-6 font-medium text-white/90 sm:text-[15px]">
                                Slots open for {STUDIO_CONTACT.year}. Let&apos;s craft a visual
                                world your audience can&apos;t scroll past.
                              </p>
                            </div>
                          </button>
                        </motion.div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`archive-${filter}`}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: MOTION_DURATION.ui, ease: EDITORIAL_EASE }}
                      className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:rounded-3xl sm:p-8 md:flex-row md:items-center md:p-12"
                    >
                      <div>
                        <span className="rounded-full bg-[var(--accent)]/12 px-3 py-1 text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                          Private Deck Available
                        </span>
                        <h3 className="display-grotesk mt-4 pb-[0.1em] text-2xl font-bold text-[var(--fg)] sm:text-3xl md:text-4xl">
                          {filter}
                        </h3>
                        <p className="mt-2.5 max-w-md text-sm leading-6 font-normal text-[var(--fg-muted)] sm:leading-7">
                          Recent {filter.toLowerCase()} work is shared privately upon request. Drop
                          a note and we&apos;ll send tailored examples right away.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openBookingDrawer(filter)}
                        data-cursor="LET'S TALK"
                        className="inline-flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 text-xs font-bold tracking-[0.12em] uppercase text-[var(--accent-fg)] transition-transform hover:scale-[1.03] active:scale-[0.97] md:w-auto"
                      >
                        <span>Request Deck</span>
                        <ArrowRight size={15} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* 5. STICKY STACKED SERVICE CARDS */}
          <StackedServices
            onViewRelatedWork={handleViewRelatedWork}
            onInquire={(serviceTitle) => openBookingDrawer(serviceTitle)}
          />

          {/* 6. FOUNDER & PHILOSOPHY SPLIT */}
          <ViralPhilosophy onBook={() => openBookingDrawer()} />
        </main>

        {/* 7. CONVERSION-FOCUSED CONTACT FOOTER */}
        <footer
          id="contact"
          className="relative overflow-x-clip border-t border-[var(--border)] bg-[var(--bg-alt)] px-4 pt-16 pb-24 text-[var(--fg)] transition-colors duration-300 ease-out sm:px-6 md:pt-24 md:pb-12 lg:px-10 lg:pt-28"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/2 h-[260px] w-[420px] -translate-x-1/2 rounded-full blur-[75px] md:h-[400px] md:w-[740px] md:blur-[125px]"
            style={{ backgroundColor: "rgba(var(--spotlight-rgb), var(--spotlight-alpha))" }}
          />

          <div className="relative mx-auto max-w-[1440px]">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
              <div className="lg:col-span-7">
                <Reveal
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-[var(--fg)] sm:px-4 sm:text-[11px]"
                  y={12}
                >
                  <span className="size-2 shrink-0 rounded-full bg-emerald-500 animate-status-pulse" />
                  <span>
                    {STUDIO_CONTACT.availability} &bull; {STUDIO_CONTACT.year}
                  </span>
                </Reveal>

                <h2 className="display-grotesk mt-6 text-[clamp(2.45rem,8vw,6.8rem)] font-extrabold uppercase leading-[1.04] text-[var(--fg)] sm:mt-7">
                  <MaskedLine>Let&apos;s build</MaskedLine>
                  <MaskedLine delay={0.07}>something</MaskedLine>
                  <MaskedLine delay={0.14}>
                    <span className="display-serif text-[1.08em] font-normal lowercase tracking-[-0.02em] text-[var(--accent)]">
                      iconic.
                    </span>
                  </MaskedLine>
                </h2>

                <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                  <MagneticButton className="w-full sm:w-auto">
                    <a
                      href={whatsappDirect}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="LET'S TALK"
                      className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-[var(--accent)] px-7 text-xs font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)] transition-transform hover:scale-[1.02] active:scale-[0.97] sm:w-auto"
                    >
                      <MessageCircle size={16} strokeWidth={2.2} />
                      <span>WhatsApp Direct Chat</span>
                    </a>
                  </MagneticButton>

                  <MagneticButton className="w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => void handleCopyEmail()}
                      className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--fg)] transition-all hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97] sm:w-auto"
                    >
                      {copiedEmail ? (
                        <>
                          <Check size={15} className="text-[var(--accent)]" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={15} className="shrink-0" />
                          <span className="truncate">{STUDIO_CONTACT.email}</span>
                        </>
                      )}
                    </button>
                  </MagneticButton>
                </div>

                <p className="mt-5 text-sm font-normal text-[var(--fg-muted)]">
                  Prefer direct email?{" "}
                  <a
                    href={`mailto:${STUDIO_CONTACT.email}`}
                    className="font-medium text-[var(--fg)] underline decoration-[var(--accent)] underline-offset-4 transition-colors hover:text-[var(--accent)]"
                  >
                    Open mail app &rarr;
                  </a>
                </p>
              </div>

              {/* Right Inline Inquiry Form */}
              <div
                style={{ boxShadow: "var(--shadow-card)" }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors duration-300 ease-out sm:rounded-3xl sm:p-7 md:p-9 lg:col-span-5"
              >
                {inlineSent ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="grid min-h-[300px] place-items-center text-center"
                  >
                    <div>
                      <span className="mx-auto grid size-14 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                        <Check size={22} strokeWidth={2.4} />
                      </span>
                      <h3 className="display-grotesk mt-5 text-2xl font-bold text-[var(--fg)]">
                        Message Ready!
                      </h3>
                      <p className="mt-2 max-w-xs text-sm leading-6 text-[var(--fg-muted)]">
                        Thanks for reaching out. We usually respond within two working days.
                      </p>
                      <button
                        type="button"
                        onClick={() => setInlineSent(false)}
                        className="mt-6 min-h-[44px] cursor-pointer rounded-full border border-[var(--border)] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.97]"
                      >
                        Send Another
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <form onSubmit={submitInlineForm} className="space-y-4">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="font-display text-xl font-bold text-[var(--fg)]">
                        Start a Project
                      </h3>
                      <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[var(--accent)]">
                        48h Reply
                      </span>
                    </div>

                    <input
                      required
                      maxLength={100}
                      name="name"
                      autoComplete="name"
                      placeholder="Your name"
                      className="min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-normal text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                    <input
                      required
                      type="email"
                      maxLength={255}
                      name="email"
                      autoComplete="email"
                      placeholder="Email address"
                      className="min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-normal text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                    <select
                      required
                      name="service"
                      defaultValue=""
                      className="min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-normal text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
                    >
                      <option value="" disabled>
                        What are we building?
                      </option>
                      {SERVICES.map((service) => (
                        <option key={service.number} value={service.title}>
                          {service.title}
                        </option>
                      ))}
                    </select>
                    <textarea
                      required
                      minLength={15}
                      maxLength={1000}
                      name="message"
                      rows={4}
                      placeholder="Share your vision, timeline, and goals…"
                      className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-base font-normal text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                    <button
                      type="submit"
                      data-cursor="LET'S TALK"
                      className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-xs font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)] transition-transform hover:scale-[1.02] active:scale-[0.97]"
                    >
                      <span>Send Inquiry</span>
                      <ArrowRight size={15} />
                    </button>
                  </form>
                )}
              </div>
            </div>

            <div className="mt-14 flex flex-col gap-3 border-t border-[var(--border)] pt-7 text-[11px] font-medium tracking-[0.14em] uppercase text-[var(--fg-muted)] sm:mt-20 sm:flex-row sm:items-center sm:justify-between">
              <span>
                &copy; {STUDIO_CONTACT.year} {STUDIO_CONTACT.brand}
              </span>
              <span>Fine Art &times; Modern Graphic Design</span>
              <a
                href="#home"
                className="inline-flex min-h-[40px] items-center gap-2 text-[var(--fg)] transition-colors hover:text-[var(--accent)]"
              >
                Back to top <ArrowUp size={13} />
              </a>
            </div>
          </div>
        </footer>
      </div>

      {/* MOBILE-ONLY FLOATING CONVERSION BAR */}
      <MobileActionBar whatsappUrl={whatsappDirect} hidden={isOverlayOpen} />

      {/* FULLSCREEN MOBILE / TABLET NAVIGATION DRAWER */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="mobile-fullscreen-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            data-lenis-prevent
            initial={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            style={{
              paddingTop: "max(env(safe-area-inset-top), 1.25rem)",
              paddingBottom: "max(env(safe-area-inset-bottom), 1.25rem)",
            }}
            className="fixed inset-0 z-[100] flex h-[100dvh] flex-col justify-between overflow-y-auto bg-[var(--bg)] px-5 text-[var(--fg)] transition-colors duration-300 ease-out sm:px-8"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
              <span className="flex items-center gap-2 font-display text-xl font-bold">
                <span className="size-2 rounded-full bg-[var(--accent)]" />
                Mindful<sup className="-ml-1 text-[10px] text-[var(--fg-muted)]">&reg;</sup>
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="grid min-h-[44px] min-w-[44px] cursor-pointer place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] transition-transform active:scale-95"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="my-auto flex flex-col py-4">
              {[{ label: "Home", href: "#home" }, ...NAV_LINKS].map((item, i) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 + i * 0.04, duration: 0.28, ease: EDITORIAL_EASE }}
                  onClick={() => setMenuOpen(false)}
                  className="display-grotesk flex min-h-[58px] items-center justify-between border-b border-[var(--border)] py-4 text-[clamp(1.9rem,8vw,3.1rem)] font-bold uppercase transition-colors hover:text-[var(--accent)] active:text-[var(--accent)]"
                >
                  <span>{item.label}</span>
                  <span className="font-sans text-xs font-semibold text-[var(--fg-muted)]">
                    0{i + 1}
                  </span>
                </motion.a>
              ))}
            </nav>

            <div className="space-y-3 border-t border-[var(--border)] pt-5">
              {/* Labeled Theme Toggle inside Mobile Drawer */}
              <ThemeToggle variant="pill" />

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openBookingDrawer();
                  }}
                  className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-xs font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)] active:scale-[0.97]"
                >
                  Book Now <ArrowUpRight size={15} />
                </button>
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-xs font-bold tracking-[0.12em] uppercase text-[var(--fg)] active:scale-[0.97]"
                >
                  <MessageCircle size={15} />
                  WhatsApp
                </a>
              </div>
              <a
                href={`mailto:${STUDIO_CONTACT.email}`}
                className="block text-center text-xs font-medium text-[var(--fg-muted)] underline underline-offset-4"
              >
                {STUDIO_CONTACT.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CASE STUDY LIGHTBOX MODAL */}
      <PortfolioLightbox
        projects={filteredProjects}
        activeIndex={activeProjectIndex}
        onClose={closeLightbox}
        onSelectIndex={setActiveProjectIndex}
        onRequestSimilar={(serviceTitle) => openBookingDrawer(serviceTitle)}
      />

      {/* QUICK BOOKING DRAWER */}
      <AnimatePresence>
        {contactOpen && (
          <motion.div
            key="booking-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-drawer-title"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={() => setContactOpen(false)}
            style={{ backgroundColor: "var(--scrim)" }}
            className="fixed inset-0 z-[105] flex justify-end md:backdrop-blur-md"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: "0%" }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
              onClick={(event) => event.stopPropagation()}
              style={{
                paddingTop: "max(env(safe-area-inset-top), 1.25rem)",
                paddingBottom: "max(env(safe-area-inset-bottom), 1.5rem)",
              }}
              className="h-[100dvh] w-full max-w-lg overflow-y-auto overscroll-contain border-l border-[var(--border)] bg-[var(--surface)] px-5 text-[var(--fg)] transition-colors duration-300 ease-out sm:px-8 md:p-10"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-5">
                <div>
                  <span className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] uppercase text-[var(--accent)]">
                    <span className="size-1.5 rounded-full bg-[var(--accent)]" />
                    Project Inquiry
                  </span>
                  <h2
                    id="booking-drawer-title"
                    className="display-grotesk mt-3 pb-[0.1em] text-[clamp(1.75rem,6vw,2.5rem)] font-bold leading-[1.1] text-[var(--fg)]"
                  >
                    Tell us what you&apos;re{" "}
                    <span className="display-serif font-normal text-[var(--accent)]">
                      building.
                    </span>
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close booking drawer"
                  onClick={() => setContactOpen(false)}
                  className="grid min-h-[44px] min-w-[44px] shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--border)] bg-[var(--bg-alt)] text-[var(--fg)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-95"
                >
                  <X size={18} />
                </button>
              </div>

              {drawerSent ? (
                <div className="grid min-h-[55dvh] place-items-center text-center">
                  <div>
                    <span className="mx-auto grid size-14 place-items-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                      <Check size={22} strokeWidth={2.4} />
                    </span>
                    <h3 className="display-grotesk mt-5 text-3xl font-bold text-[var(--fg)]">
                      Thank you!
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--fg-muted)]">
                      Your project note is ready. We&apos;ll reply within two working days.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactOpen(false)}
                      className="mt-7 min-h-[48px] cursor-pointer rounded-full bg-[var(--accent)] px-8 text-xs font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)] active:scale-[0.97]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitDrawerForm} className="mt-7 space-y-5">
                  <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--fg-muted)]">
                    Your Name
                    <input
                      required
                      maxLength={100}
                      name="name"
                      autoComplete="name"
                      placeholder="Name"
                      className="mt-2 min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-normal normal-case tracking-normal text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </label>
                  <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--fg-muted)]">
                    Email Address
                    <input
                      required
                      type="email"
                      maxLength={255}
                      name="email"
                      autoComplete="email"
                      placeholder="you@company.com"
                      className="mt-2 min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-normal normal-case tracking-normal text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </label>
                  <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--fg-muted)]">
                    Service
                    <select
                      required
                      name="service"
                      value={selectedService}
                      onChange={(event) => setSelectedService(event.target.value)}
                      className="mt-2 min-h-[48px] w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-base font-normal normal-case tracking-normal text-[var(--fg)] outline-none transition-colors focus:border-[var(--accent)]"
                    >
                      <option value="" disabled>
                        Select a discipline
                      </option>
                      {SERVICES.map((service) => (
                        <option key={service.number} value={service.title}>
                          {service.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--fg-muted)]">
                    Project Details
                    <textarea
                      required
                      minLength={15}
                      maxLength={1000}
                      name="message"
                      rows={5}
                      placeholder="Share the vision, timing, and what success looks like…"
                      className="mt-2 w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-base font-normal normal-case tracking-normal text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none transition-colors focus:border-[var(--accent)]"
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-xs font-bold tracking-[0.14em] uppercase text-[var(--accent-fg)] transition-transform hover:scale-[1.02] active:scale-[0.97]"
                  >
                    <span>Send Inquiry</span>
                    <ArrowRight size={15} />
                  </button>
                  <p className="text-center text-xs text-[var(--fg-muted)]">
                    Or{" "}
                    <a
                      href={whatsappDirect}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[var(--accent)] underline underline-offset-4"
                    >
                      chat directly on WhatsApp
                    </a>
                  </p>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SmoothScroll>
  );
}
