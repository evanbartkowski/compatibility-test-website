import type { AssessmentCategorySlug } from "./types";

export interface CategoryVisualTheme {
  slug: AssessmentCategorySlug;
  label: string;
  tagline: string;
  cssClass: string;
  accentVar: string;
  secondaryVar: string;
  hexPrimary: string;
  hexSecondary: string;
  hexTertiary: string;
  pdfRgbPrimary: [number, number, number];
  pdfRgbSecondary: [number, number, number];
  badgeClass: string;
}

const THEMES: Record<AssessmentCategorySlug, CategoryVisualTheme> = {
  "sexuality-intimacy": {
    slug: "sexuality-intimacy",
    label: "Intimacy & Desire",
    tagline: "Velvet rose & luminous violet signature",
    cssClass: "sf-cat-intimacy",
    accentVar: "var(--accent-rose)",
    secondaryVar: "var(--accent-plum)",
    hexPrimary: "#ff3b7f",
    hexSecondary: "#a855f7",
    hexTertiary: "#22d3ee",
    pdfRgbPrimary: [0.85, 0.17, 0.45],
    pdfRgbSecondary: [0.55, 0.28, 0.85],
    badgeClass: "score-tier-badge-peak",
  },
  romance: {
    slug: "romance",
    label: "Romance & Connection",
    tagline: "Warm rose-gold & violet aurora signature",
    cssClass: "sf-cat-romance",
    accentVar: "var(--accent-rose)",
    secondaryVar: "var(--accent-gold)",
    hexPrimary: "#fb7185",
    hexSecondary: "#c084fc",
    hexTertiary: "#f59e0b",
    pdfRgbPrimary: [0.78, 0.24, 0.48],
    pdfRgbSecondary: [0.65, 0.44, 0.14],
    badgeClass: "score-tier-badge-peak",
  },
  personality: {
    slug: "personality",
    label: "Personality & Self-Discovery",
    tagline: "Electric violet & starlight cyan signature",
    cssClass: "sf-cat-personality",
    accentVar: "var(--accent-plum)",
    secondaryVar: "var(--accent-cyan)",
    hexPrimary: "#a855f7",
    hexSecondary: "#22d3ee",
    hexTertiary: "#f476d3",
    pdfRgbPrimary: [0.46, 0.26, 0.82],
    pdfRgbSecondary: [0.06, 0.56, 0.72],
    badgeClass: "score-tier-badge-high",
  },
  compatibility: {
    slug: "compatibility",
    label: "Couples & Compatibility",
    tagline: "Dual-orbit cyan & rose fusion signature",
    cssClass: "sf-cat-compatibility",
    accentVar: "var(--accent-cyan)",
    secondaryVar: "var(--accent-rose)",
    hexPrimary: "#22d3ee",
    hexSecondary: "#f476d3",
    hexTertiary: "#a855f7",
    pdfRgbPrimary: [0.06, 0.54, 0.68],
    pdfRgbSecondary: [0.78, 0.24, 0.54],
    badgeClass: "score-tier-badge-mild",
  },
};

export function getCategoryTheme(
  category?: AssessmentCategorySlug | string | null,
): CategoryVisualTheme {
  if (category && category in THEMES) {
    return THEMES[category as AssessmentCategorySlug];
  }
  return THEMES.personality;
}
