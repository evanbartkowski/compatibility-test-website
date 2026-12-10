import {
  refineAssessment,
  emotionalAvailabilityAssessment,
} from "./refinements";
import type {
  AssessmentCategorySlug,
  AssessmentDefinition,
} from "@/lib/assessment/types";
import { categoryAIntimacyAssessments } from "./category-a-intimacy";
import { categoryBRomanceAssessments } from "./category-b-romance";
import { categoryCPersonalityAssessments } from "./category-c-personality";
import { categoryDCouplesAssessments } from "./category-d-couples";
import { intimacyPartnerPreferencesAssessment } from "./intimacy-partner-preferences";
import { curatedAssessments, versionThreeAssessments } from "./curated";
import { intimacyAssessments } from "./intimacy";
import { withAdviceProfile } from "./advice-profiles";
import { publishCandidRevision } from "./candid";
import { publishDeepRevision } from "./candid/deep-publish";
import { publishLegacyCandid } from "./candid/legacy-publish";
import { extraAssessments, legacyExtraAssessments } from "./extra-tests";

export interface AssessmentCategoryMeta {
  slug: AssessmentCategorySlug;
  title: string;
  description: string;
  subtopics: string[];
  accentVar: string;
  accentLabel: string;
  adultsOnlyDefault: boolean;
}

export const assessmentCategories: AssessmentCategoryMeta[] = [
  {
    slug: "sexuality-intimacy",
    title: "Sexuality & Intimacy",
    description:
      "The BDSM test, The Freak Test (kinks), the partner compatibility test, the fantasy test, and sensation play.",
    subtopics: [
      "Desire, sensory pacing and aftercare",
      "Initiative, chosen roles and negotiation",
      "Fantasy, sensory curiosity and comfort",
      "Dominance, submission, and initiative styles",
      "Sexual chemistry, arousal, and initiation",
      "Sensuality, touch, aftercare, and private fantasies",
    ],
    accentVar: "var(--accent-burgundy, #B31D4E)",
    accentLabel: "Noir Rose · 18+",
    adultsOnlyDefault: true,
  },
  {
    slug: "romance",
    title: "Romance & Attraction",
    description:
      "The partner compatibility test, the love language test, the friendship test, and emotional connection.",
    subtopics: [
      "Everyday affection and practical care",
      "Attachment rhythms (reassurance and autonomy)",
      "Emotional awareness and capacity",
      "Dating discernment, green and red flags",
      "Reassurance, trust and independence",
      "Romantic dates and shared dreaming",
    ],
    accentVar: "var(--accent-plum)",
    accentLabel: "Dusty Rose & Plum",
    adultsOnlyDefault: false,
  },
  {
    slug: "personality",
    title: "Personality & Temperament",
    description:
      "The IQ test, everyday habits, social energy, decision making, and cognitive patterns.",
    subtopics: [
      "Big Five (OCEAN) balanced trait profile",
      "How others see you vs. self view",
      "Emotional intelligence and repair habits",
      "Conflict tempo and cooling preferences",
      "Hidden relationship value tradeoffs",
    ],
    accentVar: "var(--accent-slate, #5c5470)",
    accentLabel: "Muted Slate Plum",
    adultsOnlyDefault: false,
  },
  {
    slug: "compatibility",
    title: "Couples & Compatibility",
    description:
      "The husband/wife test, the partner compatibility test, the icks test, the fight test, and long-term agreements.",
    subtopics: [
      "Listening, clarity and difficult conversations",
      "Long term money, home, and future alignment",
      "Couples communication and apology matching",
      "Shared growth and exploration",
      "Fairness, privacy and future expectations",
      "Need vs. offer emotional support match",
    ],
    accentVar: "var(--accent-sage)",
    accentLabel: "Warm Sage & Ochre",
    adultsOnlyDefault: false,
  },
];

export const legacyAssessments: AssessmentDefinition[] = [
  intimacyPartnerPreferencesAssessment,
  ...categoryAIntimacyAssessments,
  ...categoryBRomanceAssessments,
  ...categoryCPersonalityAssessments,
  ...categoryDCouplesAssessments,
];

export const versionTwoAssessments: AssessmentDefinition[] = [
  ...legacyAssessments.map(refineAssessment),
  emotionalAvailabilityAssessment,
];

let cachedArchivedAssessments: AssessmentDefinition[] | null = null;

export function getArchivedAssessments(): AssessmentDefinition[] {
  if (!cachedArchivedAssessments) {
    cachedArchivedAssessments = [
      ...legacyAssessments,
      ...versionTwoAssessments,
      ...versionThreeAssessments,
      ...curatedAssessments,
      ...intimacyAssessments,
      ...curatedAssessments.map(publishLegacyCandid),
      ...intimacyAssessments.map(publishLegacyCandid),
      ...curatedAssessments.map(publishCandidRevision).map(withAdviceProfile),
      ...intimacyAssessments.map(publishCandidRevision).map(withAdviceProfile),
      ...legacyExtraAssessments.map(withAdviceProfile),
    ];
  }
  return cachedArchivedAssessments;
}

export const activeIntimacySlugs = new Set([
  "aftercare-recovery-style",
  "toys-tools-gear-preferences",
  "fantasy-catalog",
  "long-term-dynamic-vision",
  "spicy-would-you-rather",
]);

export const activeIntimacyAssessments = intimacyAssessments.filter((a) =>
  activeIntimacySlugs.has(a.slug),
);

export const coreAssessments = curatedAssessments.map(publishDeepRevision);
export const builtInAssessments = [
  ...coreAssessments,
  ...activeIntimacyAssessments.map(publishDeepRevision),
  ...extraAssessments,
].map(withAdviceProfile);

export function getArchivedAssessmentBySlug(slug: string, version = "2.0.0") {
  return getArchivedAssessments().find(
    (a) => a.slug === slug && a.version === version,
  );
}

export function getAssessmentBySlug(
  slug: string,
): AssessmentDefinition | undefined {
  return builtInAssessments.find((a) => a.slug === slug);
}

export function getCategoryMeta(
  slug: AssessmentCategorySlug,
): AssessmentCategoryMeta | undefined {
  return assessmentCategories.find((c) => c.slug === slug);
}
