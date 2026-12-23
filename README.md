# Mindful Designer

A Fine Art–led graphic design agency portfolio showcasing brand identities, packaging, posters, typography, creative direction, and digital design with editorial motion and full light/dark theming.

> **Live Preview:** [https://tirth31-dev.github.io/mindfull_designer/](https://tirth31-dev.github.io/mindfull_designer/)

## Key Features

- **Editorial Light & Dark Themes** — SSR-safe theme switcher with zero flash on reload, `localStorage` persistence, system preference detection, and circular View Transitions reveal.
- **Interactive Bento Portfolio Showcase** — Asymmetric Bento grid with category filter pills (`layoutId` spring transitions), hover spotlights, and a fullscreen Case Study modal supporting arrow keys and touch swipe.
- **Scroll-Linked Motion System** — Kinetic preloader, dual velocity-reactive marquee ribbons, horizontal visual reel (swipe-and-snap on mobile, scroll-linked glide on desktop), sticky stacked service cards, 3D-tilt founder portrait, magnetic CTAs, and desktop custom cursor pill.
- **Responsive Mobile & Tablet UX** — Fluid `clamp()` typography, safe-area support, `100dvh` drawers, `16px` mobile form inputs, and a floating mobile bottom conversion bar.
- **Direct Client Inquiry** — Built-in project inquiry drawer, inline contact form, one-click email copy toast, and prefilled WhatsApp links.

## Tech Stack

- **Framework:** [TanStack Start](https://tanstack.com/start) & [TanStack Router](https://tanstack.com/router)
- **UI & Language:** React 19, TypeScript
- **Styling:** Tailwind CSS v4, shadcn/ui (Radix UI primitives)
- **Motion & Scrolling:** Framer Motion, Lenis
- **Icons:** Lucide React
- **Build & Tooling:** Vite 8, ESLint, Prettier, Nitro

## Getting Started

**Prerequisites:** Node.js 20+ and npm.

```sh
git clone <your-repository-url>
cd MFD
npm install
npm run dev
```

To create a production build and preview it locally:

```sh
npm run build
npm run preview
```

## Project Structure

```text
src/
├── assets/                   # Real founder and portfolio photography
├── components/
│   ├── motion/               # Preloader, cursor, tilt, marquee, reel, reveal, smooth scroll
│   ├── theme/                # SSR-safe ThemeProvider & animated ThemeToggle
│   ├── ui/                   # Reusable UI primitives
│   ├── MobileActionBar.tsx   # Mobile floating bottom conversion bar
│   ├── PortfolioLightbox.tsx # Fullscreen Case Study modal with swipe & keyboard nav
│   ├── StackedServices.tsx   # Sticky stacked service cards (01–08)
│   └── ViralPhilosophy.tsx   # Founder profile, scroll-drifting quote & stamp badge
├── data/
│   └── studio.ts             # Projects, services, disciplines, copy & contact details
├── hooks/
│   └── use-smooth-scroll.ts  # Client-initialized Lenis smooth scrolling hook
├── lib/                      # Utilities and SSR error helpers
├── routes/
│   ├── __root.tsx            # Document shell, fonts, theme init script & metadata
│   └── index.tsx             # Single-route editorial portfolio page
├── router.tsx                # TanStack Router configuration
├── server.ts                 # SSR error handling wrapper
└── styles.css                # Semantic Light/Dark CSS tokens & utilities
```

## Customization

- **Portfolio projects & images:** Replace images in `src/assets/` and update `PROJECTS` in `src/data/studio.ts`.
- **Founder photo & studio details:** Update `STUDIO_MEDIA`, `TRUST_STRIP`, `SERVICES`, `CLIENT_NAMES`, and `TESTIMONIAL` in `src/data/studio.ts`.
- **WhatsApp & email links:** Edit `STUDIO_CONTACT` in `src/data/studio.ts`.
- **Accent & theme colors:** Adjust `--accent` and semantic tokens inside `:root` (Light) and `.dark` (Dark) in `src/styles.css`.
- **Motion timing:** Tune durations, easing curves, and springs in `src/components/motion/tokens.ts`.

---

Built for **Mindful Designer**
