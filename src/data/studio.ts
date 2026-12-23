import founderPortrait from "@/assets/founder-portrait.jpg";
import projectAera from "@/assets/project-aera.jpg";
import projectKinetic from "@/assets/project-kinetic.jpg";
import projectNoir from "@/assets/project-noir.jpg";

export const STUDIO_MEDIA = {
  founderPortrait,
} as const;

export const STUDIO_CONTACT = {
  brand: "Mindful Designer",
  email: "hello@mindfuldesigner.studio",
  whatsappUrl: "https://wa.me/",
  availability: "Available for Projects",
  year: "2026",
} as const;

export const PORTFOLIO_CATEGORIES = [
  "All",
  "Brand Identity",
  "Logo Design",
  "Packaging",
  "Social Media",
  "Poster",
  "Typography",
  "Creative Direction",
  "UI/UX",
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, "All">;
  disciplines: readonly Exclude<PortfolioCategory, "All">[];
  year: string;
  image: string;
  width: number;
  height: number;
  bentoSpan: "tall" | "wide" | "square";
  description: string;
  story: string;
  scope: string;
  outcome: string;
  deliverables: readonly string[];
}

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "river-beyond",
    title: "River / Beyond",
    category: "Creative Direction",
    disciplines: ["Creative Direction", "Poster", "Typography", "Social Media"],
    year: "2026",
    image: projectKinetic,
    width: 1600,
    height: 1104,
    bentoSpan: "wide",
    description:
      "A modular identity for a contemporary arts festival, built to move between stage, street, and screen.",
    story:
      "Designed as an expressive living poster system uniting bold grotesque headlines, vermilion focal suns, and cobalt linework inspired by moving water.",
    scope: "Creative Direction / Print / Campaign",
    outcome: "Unified festival language across 20+ surfaces",
    deliverables: ["Festival Identity", "Poster Series", "Ticket System", "Campaign Direction"],
  },
  {
    id: "aera-rituals",
    title: "Aera Rituals",
    category: "Packaging",
    disciplines: ["Packaging", "Brand Identity", "Logo Design", "Typography"],
    year: "2026",
    image: projectAera,
    width: 1200,
    height: 1200,
    bentoSpan: "square",
    description:
      "A quiet skincare identity balancing clinical clarity with the tactility of a daily ritual.",
    story:
      "Paired embossed uncoated cartons and frosted glass bottles with serene spacing and a single vermilion dot that anchors every touchpoint.",
    scope: "Strategy / Packaging / Identity",
    outcome: "Shelf-ready tactile minimalism",
    deliverables: ["Packaging Design", "Logo & Wordmark", "Bottle Typography", "Art Direction"],
  },
  {
    id: "noir-origins",
    title: "Noir Origins",
    category: "Brand Identity",
    disciplines: ["Brand Identity", "Packaging", "Logo Design"],
    year: "2025",
    image: projectNoir,
    width: 1104,
    height: 1504,
    bentoSpan: "tall",
    description:
      "An expressive luxury system rooted in cacao provenance, material depth, and restrained storytelling.",
    story:
      "Copper foil botanical engravings on deep matte charcoal stock evoke single-origin craft and reward holding the bar in natural light.",
    scope: "Brand Identity / Foil Packaging / Direction",
    outcome: "Tactile provenance with quiet luxury",
    deliverables: ["Brand Identity", "Foil Packaging", "Custom Emblem", "Photography Direction"],
  },
];

export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  relatedCategory: Exclude<PortfolioCategory, "All">;
  deliverables: readonly string[];
  previewImage: string;
  previewAlt: string;
}

export const SERVICES: readonly ServiceItem[] = [
  {
    number: "01",
    title: "Brand Identity",
    description: "Distinctive systems that turn strategy into an unforgettable visual world.",
    relatedCategory: "Brand Identity",
    deliverables: ["Visual System", "Color & Type", "Guidelines", "Art Direction"],
    previewImage: projectNoir,
    previewAlt: "Noir Origins brand identity",
  },
  {
    number: "02",
    title: "Logo Design",
    description: "Original marks engineered for instant recognition at every scale.",
    relatedCategory: "Logo Design",
    deliverables: ["Primary Mark", "Monogram", "Lockups", "Usage Rules"],
    previewImage: projectAera,
    previewAlt: "Aera Rituals wordmark",
  },
  {
    number: "03",
    title: "Packaging Design",
    description: "Tactile, shelf-stopping experiences people actually want to keep.",
    relatedCategory: "Packaging",
    deliverables: ["Structural Concept", "Foil & Print", "Label System", "3D Proofing"],
    previewImage: projectAera,
    previewAlt: "Aera Rituals packaging",
  },
  {
    number: "04",
    title: "Social Media",
    description: "Flexible campaign systems built to stop thumbs and drive action.",
    relatedCategory: "Social Media",
    deliverables: ["Launch Kits", "Story Systems", "Carousel Grids", "Motion Frames"],
    previewImage: projectKinetic,
    previewAlt: "River / Beyond campaign",
  },
  {
    number: "05",
    title: "Poster Design",
    description: "High-impact compositions that earn attention and reward a second look.",
    relatedCategory: "Poster",
    deliverables: ["Exhibition Posters", "Print Series", "Grid Systems", "Pre-Press"],
    previewImage: projectKinetic,
    previewAlt: "River / Beyond festival poster",
  },
  {
    number: "06",
    title: "Typography",
    description: "Type-led identities, custom display treatments, and editorial systems.",
    relatedCategory: "Typography",
    deliverables: ["Type Pairing", "Editorial Scale", "Custom Display", "Layout Grids"],
    previewImage: projectNoir,
    previewAlt: "Noir Origins typography",
  },
  {
    number: "07",
    title: "Creative Direction",
    description: "One sharp visual language across photography, print, and campaigns.",
    relatedCategory: "Creative Direction",
    deliverables: ["Concept Decks", "Set Styling", "Campaign Lead", "Visual Review"],
    previewImage: founderPortrait,
    previewAlt: "Mindful Designer founder portrait",
  },
  {
    number: "08",
    title: "UI/UX Design",
    description: "Modern digital experiences shaped with speed, clarity, and edge.",
    relatedCategory: "UI/UX",
    deliverables: ["UX Architecture", "Design Systems", "Web Interfaces", "Interaction Specs"],
    previewImage: projectAera,
    previewAlt: "Mindful Designer digital direction",
  },
];

export const TRUST_STRIP = [
  { value: "07+", label: "Years of Fine Art Practice" },
  { value: "42+", label: "Projects Delivered" },
  { value: "08", label: "Core Disciplines" },
  { value: "48h", label: "Fast Kickoff Turnaround" },
] as const;

export const MARQUEE_ITEMS = [
  "Brand Identity",
  "Packaging",
  "Logo Design",
  "Posters",
  "Typography",
  "UI/UX",
  "Art Direction",
] as const;

export const CLIENT_NAMES = ["Forme", "Kindred", "Northline", "Serein", "Newmatter"] as const;

export const TESTIMONIAL = {
  quote:
    "Mindful Designer found the one clear idea inside a complex brief—and turned it into a world people instantly wanted to enter.",
  author: "Amelia Rhodes / Founder, Aera Rituals",
} as const;
