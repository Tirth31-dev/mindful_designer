import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useRef } from "react";

import { cn } from "@/lib/utils";

import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  /** Compact circular icon button for navbar, or labeled pill for drawer. */
  variant?: "icon" | "pill";
  className?: string;
}

/**
 * Animated Sun <-> Moon morph toggle powered by Framer Motion and the
 * View Transitions API circular wipe from the button origin.
 */
export function ThemeToggle({ variant = "icon", className }: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  const handleClick = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    } else {
      toggleTheme();
    }
  };

  if (variant === "pill") {
    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={handleClick}
        aria-label={label}
        aria-pressed={!isDark}
        className={cn(
          "inline-flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-xs font-semibold tracking-[0.12em] uppercase text-[var(--fg)] transition-all duration-300 hover:border-[var(--accent)] active:scale-[0.98]",
          className,
        )}
      >
        <span>
          Theme: <strong className="text-[var(--accent)]">{mounted ? (isDark ? "Dark" : "Light") : "Dark"}</strong>
        </span>
        <span className="relative grid size-7 place-items-center overflow-hidden rounded-full bg-[var(--bg-alt)] text-[var(--fg)]">
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span
                key="moon-pill"
                initial={{ rotate: -65, scale: 0.5, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 65, scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                className="grid place-items-center"
              >
                <Moon size={14} strokeWidth={2} />
              </motion.span>
            ) : (
              <motion.span
                key="sun-pill"
                initial={{ rotate: 65, scale: 0.5, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: -65, scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                className="grid place-items-center text-[var(--accent)]"
              >
                <Sun size={14} strokeWidth={2} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </button>
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleClick}
      aria-label={label}
      aria-pressed={!isDark}
      title={label}
      className={cn(
        "relative grid min-h-[44px] min-w-[44px] shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)]/80 text-[var(--fg)] transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-[0_0_20px_-4px_var(--accent)] active:scale-95 md:min-h-[38px] md:min-w-[38px]",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon-icon"
            initial={{ rotate: -70, scale: 0.45, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 70, scale: 0.45, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            className="grid place-items-center"
          >
            <Moon size={16} strokeWidth={2} />
          </motion.span>
        ) : (
          <motion.span
            key="sun-icon"
            initial={{ rotate: 70, scale: 0.45, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -70, scale: 0.45, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            className="grid place-items-center"
          >
            <Sun size={16} strokeWidth={2} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
