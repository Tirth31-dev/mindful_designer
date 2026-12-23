import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";

import { EDITORIAL_EASE } from "@/components/motion/tokens";

interface MobileActionBarProps {
  whatsappUrl: string;
  hidden: boolean;
}

/**
 * Sleek mobile-only floating bottom conversion bar, theme-aware in Light and Dark.
 */
export function MobileActionBar({ whatsappUrl, hidden }: MobileActionBarProps) {
  const [pastHero, setPastHero] = useState(false);
  const [contactVisible, setContactVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleScroll = () => {
      setPastHero(window.scrollY > window.innerHeight * 0.65);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    const contactEl = document.getElementById("contact");
    let observer: IntersectionObserver | null = null;
    if (contactEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setContactVisible(entry.isIntersecting);
        },
        { threshold: 0.12 },
      );
      observer.observe(contactEl);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer?.disconnect();
    };
  }, []);

  const show = pastHero && !contactVisible && !hidden;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="mobile-floating-bar"
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
          style={{ paddingBottom: "max(env(safe-area-inset-bottom), 0.75rem)" }}
          className="fixed inset-x-0 bottom-0 z-[55] px-4 pt-2 md:hidden"
        >
          <div
            style={{
              backgroundColor: "var(--glass)",
              boxShadow: "var(--shadow-pill)",
            }}
            className="mx-auto flex max-w-md items-center gap-2 rounded-full border border-[var(--border)] p-1.5 backdrop-blur-md"
          >
            <a
              href="#portfolio"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--fg)] transition-transform active:scale-[0.97]"
            >
              <span>View Work</span>
              <ArrowDownRight size={14} />
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--accent-fg)] transition-transform active:scale-[0.97]"
            >
              <MessageCircle size={15} strokeWidth={2.2} />
              <span>WhatsApp Now</span>
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
