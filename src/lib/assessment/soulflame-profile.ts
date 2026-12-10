import type { ScoredAssessmentResult } from "./types";

export type SoulFlameDimensionKey =
  | "emotional_depth"
  | "romantic_intensity"
  | "independence"
  | "adventurousness"
  | "need_for_reassurance"
  | "conflict_resilience"
  | "social_energy";

export interface SoulFlameDimensionSource {
  assessmentSlug: string;
  assessmentTitle: string;
  dimensionLabel: string;
  score: number;
  answeredCount: number;
  sampleAnswers: Array<{ prompt: string; answerLabel: string }>;
}

export interface SoulFlameDimensionScore {
  key: SoulFlameDimensionKey;
  label: string;
  shortDescription: string;
  score: number | null;
  measured: boolean;
  totalSignals: number;
  sources: SoulFlameDimensionSource[];
}

export interface SoulFlameArchetype {
  id: string;
  name: string;
  tagline: string;
  traits: [string, string, string];
  summary: string;
  vector: Record<SoulFlameDimensionKey, number>;
}

export interface InsightEvidenceItem {
  assessmentTitle: string;
  signal: string;
  score?: number;
  sampleAnswer?: string;
}

export type DeepInsightSectionId =
  | "core_identity"
  | "hidden_complexity"
  | "emotional_needs"
  | "attraction_patterns"
  | "relationship_needs"
  | "blind_spots"
  | "communication_guide"
  | "stress_response"
  | "growth_opportunities"
  | "ideal_partner_profile"
  | "personal_boundaries"
  | "personal_roadmap";

export interface DeepInsightSection {
  id: DeepInsightSectionId;
  title: string;
  category: "identity" | "dynamics" | "growth";
  whatItReveals: string;
  status: "measured" | "needs_more_data";
  headline: string;
  body: string;
  bullets: string[];
  evidence: InsightEvidenceItem[];
  unlockSuggestion?: string;
}

export interface UnifiedSoulFlameProfile {
  completedAssessmentsCount: number;
  measuredDimensionsCount: number;
  totalDimensionsCount: number;
  profileCoveragePercent: number;
  isIllustrative?: boolean;
  disclaimer: string;
  primaryArchetype: SoulFlameArchetype | null;
  secondaryArchetype: SoulFlameArchetype | null;
  combinationLabel: string;
  signatureTraits: string[];
  definingPattern: string;
  dimensions: SoulFlameDimensionScore[];
  sections: DeepInsightSection[];
}

export const SOULFLAME_DIMENSIONS: Array<{
  key: SoulFlameDimensionKey;
  label: string;
  shortDescription: string;
}> = [
  {
    key: "emotional_depth",
    label: "Emotional depth",
    shortDescription: "Depth of feeling, vulnerability, empathy, and emotional attunement.",
  },
  {
    key: "romantic_intensity",
    label: "Romantic intensity",
    shortDescription: "Desire for affection, devotion, passion, and physical warmth.",
  },
  {
    key: "independence",
    label: "Independence",
    shortDescription: "Need for personal space, self-direction, and individual identity.",
  },
  {
    key: "adventurousness",
    label: "Adventurousness",
    shortDescription: "Curiosity, novelty-seeking, playful experimentation, and boldness.",
  },
  {
    key: "need_for_reassurance",
    label: "Need for reassurance",
    shortDescription: "Sensitivity to consistency, verbal affirmation, and emotional clarity.",
  },
  {
    key: "conflict_resilience",
    label: "Conflict resilience",
    shortDescription: "Capacity to stay grounded, direct, and constructive during tension.",
  },
  {
    key: "social_energy",
    label: "Social energy",
    shortDescription: "Expressiveness, warmth with others, and outward conversational spark.",
  },
];

/**
 * 24 original, nonhierarchical SoulFlame archetypes.
 * Creative summaries of multi-test patterns, not clinical personality diagnoses.
 */
export const SOULFLAME_ARCHETYPES: SoulFlameArchetype[] = [
  {
    id: "passionate-guardian",
    name: "The Passionate Guardian",
    tagline: "Deeply devoted, fiercely protective, and grounded in lasting intimacy.",
    traits: ["Deeply affectionate", "Selectively vulnerable", "Loyal"],
    summary:
      "You invest deeply once trust is earned, pairing intense emotional warmth with quiet protective care.",
    vector: {
      emotional_depth: 90,
      romantic_intensity: 88,
      independence: 55,
      adventurousness: 68,
      need_for_reassurance: 82,
      conflict_resilience: 66,
      social_energy: 64,
    },
  },
  {
    id: "loyal-flame",
    name: "The Loyal Flame",
    tagline: "Warm, steady heat that deepens over time rather than burning out quickly.",
    traits: ["Devoted", "Emotionally steady", "Warm"],
    summary:
      "You bring dependable passion and consistency, showing love through both steady presence and physical closeness.",
    vector: {
      emotional_depth: 82,
      romantic_intensity: 84,
      independence: 46,
      adventurousness: 52,
      need_for_reassurance: 74,
      conflict_resilience: 80,
      social_energy: 62,
    },
  },
  {
    id: "independent-wanderer",
    name: "The Independent Wanderer",
    tagline: "Self-directed, curious, and energized by open horizons and personal autonomy.",
    traits: ["Self-directed", "Curious", "Space-valuing"],
    summary:
      "You thrive when relationships expand your freedom rather than shrink it, valuing trust without micromanagement.",
    vector: {
      emotional_depth: 62,
      romantic_intensity: 54,
      independence: 92,
      adventurousness: 86,
      need_for_reassurance: 30,
      conflict_resilience: 72,
      social_energy: 66,
    },
  },
  {
    id: "gentle-protector",
    name: "The Gentle Protector",
    tagline: "Calm, attuned, and deeply invested in making loved ones feel safe.",
    traits: ["Attentive", "Nurturing", "Calm under fire"],
    summary:
      "You notice subtle shifts in mood and lead with kindness, steady boundaries, and thoughtful care.",
    vector: {
      emotional_depth: 86,
      romantic_intensity: 72,
      independence: 52,
      adventurousness: 44,
      need_for_reassurance: 58,
      conflict_resilience: 86,
      social_energy: 50,
    },
  },
  {
    id: "magnetic-romantic",
    name: "The Magnetic Romantic",
    tagline: "Expressive, vivid, and drawn to undeniable chemistry and shared electricity.",
    traits: ["Expressive", "All-in affection", "Charismatic"],
    summary:
      "You bring unmistakable warmth and momentum to relationships, turning ordinary moments into vivid memories.",
    vector: {
      emotional_depth: 80,
      romantic_intensity: 94,
      independence: 48,
      adventurousness: 84,
      need_for_reassurance: 76,
      conflict_resilience: 62,
      social_energy: 88,
    },
  },
  {
    id: "curious-soul",
    name: "The Curious Soul",
    tagline: "Open-minded, imaginative, and endlessly fascinated by what makes people tick.",
    traits: ["Open-minded", "Playfully curious", "Reflective"],
    summary:
      "You love exploring new ideas, dynamics, and conversations, preferring honest discovery over rigid scripts.",
    vector: {
      emotional_depth: 78,
      romantic_intensity: 68,
      independence: 72,
      adventurousness: 92,
      need_for_reassurance: 54,
      conflict_resilience: 70,
      social_energy: 74,
    },
  },
  {
    id: "quiet-devotee",
    name: "The Quiet Devotee",
    tagline: "Private, deeply observant, and intensely loyal behind a calm exterior.",
    traits: ["Private depth", "Unshakable loyalty", "Observant"],
    summary:
      "You do not need loud gestures to feel deeply; your affection runs deep, focused, and unmistakably real.",
    vector: {
      emotional_depth: 88,
      romantic_intensity: 78,
      independence: 68,
      adventurousness: 42,
      need_for_reassurance: 66,
      conflict_resilience: 68,
      social_energy: 32,
    },
  },
  {
    id: "enigmatic-dreamer",
    name: "The Enigmatic Dreamer",
    tagline: "Imaginative, nuanced, and drawn to poetic intimacy and unspoken resonance.",
    traits: ["Imaginative", "Layered", "Intuitive"],
    summary:
      "You live richly inside your own thoughts and fantasies, opening your inner world to partners who slow down and listen.",
    vector: {
      emotional_depth: 90,
      romantic_intensity: 76,
      independence: 78,
      adventurousness: 80,
      need_for_reassurance: 64,
      conflict_resilience: 48,
      social_energy: 36,
    },
  },
  {
    id: "bold-catalyst",
    name: "The Bold Catalyst",
    tagline: "Direct, high-voltage, and unafraid to spark honest desires and momentum.",
    traits: ["Decisive", "High-energy", "Unfiltered"],
    summary:
      "You prefer clarity over tiptoeing, bringing kinetic energy, candor, and decisive initiative to intimacy and life.",
    vector: {
      emotional_depth: 58,
      romantic_intensity: 82,
      independence: 78,
      adventurousness: 92,
      need_for_reassurance: 36,
      conflict_resilience: 82,
      social_energy: 86,
    },
  },
  {
    id: "steadfast-anchor",
    name: "The Steadfast Anchor",
    tagline: "Grounded, transparent, and resilient when relationships hit rough weather.",
    traits: ["Grounded", "Reliable", "Direct"],
    summary:
      "You create stability without drama, valuing clear agreements, follow-through, and calm problem-solving.",
    vector: {
      emotional_depth: 66,
      romantic_intensity: 60,
      independence: 70,
      adventurousness: 40,
      need_for_reassurance: 38,
      conflict_resilience: 92,
      social_energy: 54,
    },
  },
  {
    id: "playful-alchemist",
    name: "The Playful Alchemist",
    tagline: "Flirtatious, lighthearted, and skilled at turning chemistry into joy.",
    traits: ["Playful", "Spontaneous", "Warmly social"],
    summary:
      "Laughter, banter, and shared novelty keep your spark alive; you connect best when curiosity stays light and electric.",
    vector: {
      emotional_depth: 64,
      romantic_intensity: 76,
      independence: 66,
      adventurousness: 88,
      need_for_reassurance: 52,
      conflict_resilience: 74,
      social_energy: 92,
    },
  },
  {
    id: "velvet-strategist",
    name: "The Velvet Strategist",
    tagline: "Composed, intentional, and intensely attuned to tension and pacing.",
    traits: ["Intentional", "Self-possessed", "Perceptive"],
    summary:
      "You appreciate deliberate pacing, clear consent, and thoughtful anticipation over rushed impulses.",
    vector: {
      emotional_depth: 74,
      romantic_intensity: 80,
      independence: 80,
      adventurousness: 74,
      need_for_reassurance: 42,
      conflict_resilience: 84,
      social_energy: 52,
    },
  },
  {
    id: "warm-collaborator",
    name: "The Warm Collaborator",
    tagline: "Balanced, communicative, and energized by true emotional partnership.",
    traits: ["Collaborative", "Communicative", "Balanced"],
    summary:
      "You treat love as something two people build side by side through openness, fairness, and everyday warmth.",
    vector: {
      emotional_depth: 78,
      romantic_intensity: 74,
      independence: 56,
      adventurousness: 62,
      need_for_reassurance: 60,
      conflict_resilience: 86,
      social_energy: 78,
    },
  },
  {
    id: "sovereign-heart",
    name: "The Sovereign Heart",
    tagline: "Deeply affectionate yet fiercely anchored in your own standards and space.",
    traits: ["Self-assured", "Affectionate", "Boundary-clear"],
    summary:
      "You can love generously without losing yourself, drawn to partners who bring equal independence and warmth.",
    vector: {
      emotional_depth: 76,
      romantic_intensity: 86,
      independence: 88,
      adventurousness: 70,
      need_for_reassurance: 38,
      conflict_resilience: 84,
      social_energy: 64,
    },
  },
  {
    id: "attentive-muse",
    name: "The Attentive Muse",
    tagline: "Sensory, responsive, and deeply inspired by emotional and aesthetic beauty.",
    traits: ["Sensory-focused", "Responsive", "Affectionate"],
    summary:
      "You pick up on tone, touch, and atmosphere immediately, blooming when a partner notices the small details too.",
    vector: {
      emotional_depth: 88,
      romantic_intensity: 90,
      independence: 42,
      adventurousness: 72,
      need_for_reassurance: 84,
      conflict_resilience: 54,
      social_energy: 70,
    },
  },
  {
    id: "slow-burn-devotee",
    name: "The Slow-Burn Devotee",
    tagline: "Unrushed, discerning, and deeply rewarding once connection takes root.",
    traits: ["Unrushed", "Discerning", "Deeply loyal"],
    summary:
      "You prefer trust that builds step by step; once you choose someone, your commitment and warmth run remarkably deep.",
    vector: {
      emotional_depth: 84,
      romantic_intensity: 74,
      independence: 72,
      adventurousness: 46,
      need_for_reassurance: 56,
      conflict_resilience: 78,
      social_energy: 42,
    },
  },
  {
    id: "radiant-explorer",
    name: "The Radiant Explorer",
    tagline: "Vibrant, adventurous, and eager to experience everything life offers together.",
    traits: ["Adventurous", "Outgoing", "Enthusiastic"],
    summary:
      "You bond through shared motion—new places, bold conversations, and fearless curiosity alongside someone you adore.",
    vector: {
      emotional_depth: 72,
      romantic_intensity: 84,
      independence: 64,
      adventurousness: 94,
      need_for_reassurance: 58,
      conflict_resilience: 76,
      social_energy: 92,
    },
  },
  {
    id: "grounded-realist",
    name: "The Grounded Realist",
    tagline: "Clear-eyed, practical, and deeply appreciative of honesty over illusions.",
    traits: ["Practical", "Honest", "Low-drama"],
    summary:
      "You value actions over promises and feel closest to partners who match real reliability with straightforward care.",
    vector: {
      emotional_depth: 54,
      romantic_intensity: 50,
      independence: 80,
      adventurousness: 42,
      need_for_reassurance: 30,
      conflict_resilience: 88,
      social_energy: 48,
    },
  },
  {
    id: "deep-listener",
    name: "The Deep Listener",
    tagline: "Empathetic, patient, and drawn to genuine soul-level conversation.",
    traits: ["Empathetic", "Patient", "Insightful"],
    summary:
      "Emotional fluency is your superpower; you crave mutual understanding where both people can speak without guarding.",
    vector: {
      emotional_depth: 94,
      romantic_intensity: 72,
      independence: 50,
      adventurousness: 56,
      need_for_reassurance: 72,
      conflict_resilience: 80,
      social_energy: 58,
    },
  },
  {
    id: "wild-horizon",
    name: "The Wild Horizon",
    tagline: "Untamed curiosity paired with fierce autonomy and electric intensity.",
    traits: ["Fearless", "Autonomous", "Magnetic"],
    summary:
      "Routine dulls your spark quickly; you shine with partners who celebrate novelty, bold desires, and plenty of room to breathe.",
    vector: {
      emotional_depth: 56,
      romantic_intensity: 82,
      independence: 92,
      adventurousness: 96,
      need_for_reassurance: 26,
      conflict_resilience: 66,
      social_energy: 78,
    },
  },
  {
    id: "tender-maverick",
    name: "The Tender Maverick",
    tagline: "Soft-hearted beneath an unconventional, independent streak.",
    traits: ["Unconventional", "Warm-hearted", "Independent"],
    summary:
      "You break traditional molds while caring deeply for the people you choose, balancing quirky freedom with real tenderness.",
    vector: {
      emotional_depth: 82,
      romantic_intensity: 74,
      independence: 84,
      adventurousness: 84,
      need_for_reassurance: 54,
      conflict_resilience: 64,
      social_energy: 54,
    },
  },
  {
    id: "candid-architect",
    name: "The Candid Architect",
    tagline: "Thoughtful, structured, and committed to designing intentional relationships.",
    traits: ["Clear-communicating", "Structured", "Intentional"],
    summary:
      "You like naming expectations out loud and building relationships deliberately rather than leaving connection to chance.",
    vector: {
      emotional_depth: 72,
      romantic_intensity: 64,
      independence: 72,
      adventurousness: 58,
      need_for_reassurance: 48,
      conflict_resilience: 90,
      social_energy: 64,
    },
  },
  {
    id: "midnight-confidant",
    name: "The Midnight Confidant",
    tagline: "Intimate, intense, and drawn to late-night honesty over surface chatter.",
    traits: ["Intense", "Selective", "Deeply intimate"],
    summary:
      "Small talk leaves you cold, but one-on-one depth, shared secrets, and strong chemistry pull you completely in.",
    vector: {
      emotional_depth: 90,
      romantic_intensity: 88,
      independence: 68,
      adventurousness: 76,
      need_for_reassurance: 70,
      conflict_resilience: 58,
      social_energy: 28,
    },
  },
  {
    id: "harmonious-spark",
    name: "The Harmonious Spark",
    tagline: "Optimistic, adaptive, and naturally tuned to emotional warmth and flow.",
    traits: ["Warm", "Adaptive", "Approachable"],
    summary:
      "You bring ease and genuine goodwill into relationships, adapting smoothly while keeping affection alive.",
    vector: {
      emotional_depth: 74,
      romantic_intensity: 76,
      independence: 54,
      adventurousness: 68,
      need_for_reassurance: 66,
      conflict_resilience: 74,
      social_energy: 84,
    },
  },
];

interface DimensionRule {
  target: SoulFlameDimensionKey;
  invert?: boolean;
  weight?: number;
}

function classifyDimensionSignal(
  dimensionKey: string,
  label: string,
  assessmentSlug: string,
): DimensionRule[] {
  const hay = `${dimensionKey} ${label} ${assessmentSlug}`.toLowerCase();
  const rules: DimensionRule[] = [];

  if (
    /emotional|empathy|attune|intimacy|closeness|depth|vulnerability|aftercare|support|care|warmth|connection|availab|heart/.test(
      hay,
    )
  ) {
    rules.push({ target: "emotional_depth", weight: 1 });
  }

  if (
    /romantic|sensual|affection|touch|desire|passion|devot|love_language|physical|chemistry|pleasure|lust|erotic|worship|foreplay|praise/.test(
      hay,
    )
  ) {
    rules.push({ target: "romantic_intensity", weight: 1 });
  }

  if (
    /independ|autonom|space|avoidan|self_direct|solo|freedom|boundar|sovereign|agency/.test(
      hay,
    )
  ) {
    rules.push({ target: "independence", weight: 1 });
  }

  if (
    /adventur|explor|novelty|openness|kink|fantasy|curios|experiment|bdsm|sensation|impact|restraint|roleplay|toy|spicy|wild|switch|dominant|primal|playful|spontan/.test(
      hay,
    )
  ) {
    rules.push({ target: "adventurousness", weight: 1 });
  }

  if (
    /reassur|anxiet|validation|affirm|security|clinging|jealous|vigilance|checking|attention|desired/.test(
      hay,
    )
  ) {
    rules.push({ target: "need_for_reassurance", weight: 1 });
  }

  if (
    /conflict|repair|accountab|regulat|conscientious|collaborat|calm|direct_communicat|listen|resilien|stability|maturity|fairness|clarity|communication/.test(
      hay,
    )
  ) {
    // Red flags test scores higher on avoidance/manipulation/chaos — invert those into conflict resilience
    if (assessmentSlug === "conflict-communication-personality") {
      rules.push({ target: "conflict_resilience", invert: true, weight: 1 });
    } else if (/neurotic|volatility|chaos|manipulation|stonewall/.test(hay)) {
      rules.push({ target: "conflict_resilience", invert: true, weight: 0.9 });
    } else {
      rules.push({ target: "conflict_resilience", weight: 1 });
    }
  }

  if (
    /extravers|social|flirt|verbal|expressive|humor|charm|playful|banter|outgoing|initiative|assertive|command/.test(
      hay,
    )
  ) {
    rules.push({ target: "social_energy", weight: 0.9 });
  }

  return rules;
}

function scoreMapFromDimensions(
  dimensions: SoulFlameDimensionScore[],
): Partial<Record<SoulFlameDimensionKey, number>> {
  const map: Partial<Record<SoulFlameDimensionKey, number>> = {};
  for (const d of dimensions) {
    if (d.measured && d.score !== null) {
      map[d.key] = d.score;
    }
  }
  return map;
}

export function matchSoulFlameArchetypes(
  scores: Partial<Record<SoulFlameDimensionKey, number>>,
): {
  primary: SoulFlameArchetype | null;
  secondary: SoulFlameArchetype | null;
} {
  const keys = Object.keys(scores) as SoulFlameDimensionKey[];
  if (keys.length === 0) return { primary: null, secondary: null };

  const ranked = SOULFLAME_ARCHETYPES.map((arch) => {
    let sqDist = 0;
    for (const k of keys) {
      const diff = (scores[k] ?? 50) - arch.vector[k];
      sqDist += diff * diff;
    }
    return { arch, dist: Math.sqrt(sqDist / keys.length) };
  }).sort((a, b) => a.dist - b.dist || a.arch.id.localeCompare(b.arch.id));

  return {
    primary: ranked[0]?.arch ?? null,
    secondary: ranked[1]?.arch ?? null,
  };
}

function buildEvidenceForKeys(
  dimensions: SoulFlameDimensionScore[],
  keys: SoulFlameDimensionKey[],
  maxItems = 5,
): InsightEvidenceItem[] {
  const items: InsightEvidenceItem[] = [];
  const seen = new Set<string>();
  for (const key of keys) {
    const dim = dimensions.find((d) => d.key === key);
    if (!dim || !dim.measured) continue;
    for (const src of dim.sources) {
      const id = `${src.assessmentSlug}:${src.dimensionLabel}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const sample = src.sampleAnswers[0];
      items.push({
        assessmentTitle: src.assessmentTitle,
        signal: `${src.dimensionLabel} (${src.score}/100)`,
        score: src.score,
        ...(sample
          ? { sampleAnswer: `"${sample.prompt}" → ${sample.answerLabel}` }
          : {}),
      });
      if (items.length >= maxItems) return items;
    }
  }
  return items;
}

function buildDefiningPattern(
  scores: Partial<Record<SoulFlameDimensionKey, number>>,
  primary: SoulFlameArchetype | null,
): string {
  const ed = scores.emotional_depth;
  const ri = scores.romantic_intensity;
  const ind = scores.independence;
  const adv = scores.adventurousness;
  const reas = scores.need_for_reassurance;
  const res = scores.conflict_resilience;

  if (ed !== undefined && ind !== undefined && ed >= 70 && ind >= 65) {
    return "You value deep emotional connection while protecting a clear sense of personal autonomy. You open up most fully when closeness feels freely chosen rather than pressured.";
  }
  if (ri !== undefined && ind !== undefined && ri >= 75 && ind >= 68) {
    return "You appear to value both personal freedom and strong affection. You thrive in relationships where emotional intensity and personal space reinforce each other.";
  }
  if (ed !== undefined && reas !== undefined && ed >= 75 && reas >= 70) {
    return "You value deep emotional connection and notice consistency closely. You enjoy spontaneity and vulnerability most when the foundation of your relationship feels stable.";
  }
  if (adv !== undefined && res !== undefined && adv >= 75 && res >= 70) {
    return "You combine bold curiosity with grounded communication, making it easier to explore new territory while keeping trust intact.";
  }
  if (primary) {
    return primary.summary;
  }
  return "Complete your first assessment to start mapping your defining emotional, romantic, and communication patterns.";
}

function buildTwelveInsights(
  dimensions: SoulFlameDimensionScore[],
  results: ScoredAssessmentResult[],
  primary: SoulFlameArchetype | null,
  secondary: SoulFlameArchetype | null,
): DeepInsightSection[] {
  const s = scoreMapFromDimensions(dimensions);
  const measured = dimensions
    .filter((d) => d.measured && d.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const top1 = measured[0];
  const top2 = measured[1];

  const allBoundaries = results.flatMap((r) =>
    (r.whatYouAreInto?.dealbreakersAndLimits || []).slice(0, 3).map((b) => ({
      title: b.shortLabel,
      assessmentTitle: r.assessmentTitle || r.assessmentSlug,
      detail: b.detail || b.answerLabel,
    })),
  );
  const allTurnOns = results.flatMap((r) =>
    (r.whatYouAreInto?.coreTurnOns || []).slice(0, 3).map((t) => ({
      title: t.shortLabel,
      assessmentTitle: r.assessmentTitle || r.assessmentSlug,
      answerLabel: t.answerLabel,
    })),
  );
  const allCuriosities = results.flatMap((r) =>
    (r.whatYouAreInto?.curiousExplorations || []).slice(0, 2).map((c) => ({
      title: c.shortLabel,
      assessmentTitle: r.assessmentTitle || r.assessmentSlug,
    })),
  );

  // 1. Core identity
  const coreIdentity: DeepInsightSection = top1
    ? {
        id: "core_identity",
        title: "Core identity",
        category: "identity",
        whatItReveals: "Your strongest recurring personality traits",
        status: "measured",
        headline: top2
          ? `Anchored in ${top1.label.toLowerCase()} (${top1.score}/100) and ${top2.label.toLowerCase()} (${top2.score}/100)`
          : `Led by ${top1.label.toLowerCase()} (${top1.score}/100)`,
        body: primary
          ? `Across ${results.length} completed assessment${results.length === 1 ? "" : "s"}, your answers converge closest to ${primary.name}${secondary ? ` with strong currents of ${secondary.name}` : ""}. ${primary.summary}`
          : `Your strongest recurring signal so far is ${top1.label} (${top1.score}/100).`,
        bullets: measured.slice(0, 3).map((d) => `${d.label}: ${d.score}/100 — ${d.shortDescription}`),
        evidence: buildEvidenceForKeys(
          dimensions,
          measured.slice(0, 3).map((d) => d.key),
        ),
      }
    : {
        id: "core_identity",
        title: "Core identity",
        category: "identity",
        whatItReveals: "Your strongest recurring personality traits",
        status: "needs_more_data",
        headline: "Complete any test to reveal your core traits",
        body: "We never invent traits from empty data. Finish one personality or relationship test to unlock this section.",
        bullets: [],
        evidence: [],
        unlockSuggestion: "Start with Big Five Personality or Emotional Availability.",
      };

  // 2. Hidden complexity (explicit contrast detection!)
  const contrasts: Array<{
    headline: string;
    body: string;
    bullets: string[];
    keys: SoulFlameDimensionKey[];
  }> = [];

  if ((s.independence ?? 0) >= 65 && (s.romantic_intensity ?? 0) >= 70) {
    contrasts.push({
      headline: `High independence (${s.independence}/100) alongside strong affection (${s.romantic_intensity}/100)`,
      body: "You appear to value both personal freedom and frequent affection. You may enjoy relationships where emotional closeness does not come at the expense of individual hobbies, friendships, or personal space.",
      bullets: [
        "Name your recharge time clearly so a partner does not misread independence as distance.",
        "Pair solo time with intentional reconnection rituals when you come back together.",
      ],
      keys: ["independence", "romantic_intensity"],
    });
  }
  if ((s.emotional_depth ?? 0) >= 75 && (s.need_for_reassurance ?? 0) >= 70 && (s.independence ?? 0) >= 58) {
    contrasts.push({
      headline: `Deep longing for closeness (${s.emotional_depth}/100) paired with protective guardrails`,
      body: "You want real emotional intimacy and clear reassurance, yet you also hold back until you know someone is dependable. Once trust feels steady, you open much more freely.",
      bullets: [
        "Share early what reliability looks like to you rather than testing for it silently.",
        "Notice when a minor delay triggers self-protection even when intent is warm.",
      ],
      keys: ["emotional_depth", "need_for_reassurance", "independence"],
    });
  }
  if ((s.adventurousness ?? 0) >= 72 && (s.need_for_reassurance ?? 0) >= 68) {
    contrasts.push({
      headline: `High adventurousness (${s.adventurousness}/100) powered by emotional safety (${s.need_for_reassurance}/100)`,
      body: "Your playful, experimental side comes alive most when you feel emotionally secure. Spontaneity works best for you on top of clear check-ins and mutual trust.",
      bullets: [
        "Agree on simple check-in phrases before trying something new together.",
        "Build aftercare and affirmation into adventurous nights so excitement feels grounding.",
      ],
      keys: ["adventurousness", "need_for_reassurance"],
    });
  }
  if ((s.emotional_depth ?? 0) >= 72 && (s.social_energy ?? 100) <= 48) {
    contrasts.push({
      headline: `Intense inner depth (${s.emotional_depth}/100) with selective social energy (${s.social_energy}/100)`,
      body: "You feel deeply and care intensely, but crowds and surface chatter drain you. One-on-one connection is where your warmth becomes unmistakable.",
      bullets: [
        "Choose intimate one-on-one dates over loud group settings when building trust.",
        "Let partners know quiet presence is comfort for you, not disinterest.",
      ],
      keys: ["emotional_depth", "social_energy"],
    });
  }

  const hiddenComplexity: DeepInsightSection =
    contrasts.length > 0
      ? {
          id: "hidden_complexity",
          title: "Hidden complexity",
          category: "identity",
          whatItReveals: "Contrasting preferences you may not have noticed",
          status: "measured",
          headline: contrasts[0].headline,
          body: contrasts[0].body,
          bullets: contrasts[0].bullets,
          evidence: buildEvidenceForKeys(dimensions, contrasts[0].keys),
        }
      : measured.length >= 2
        ? {
            id: "hidden_complexity",
            title: "Hidden complexity",
            category: "identity",
            whatItReveals: "Contrasting preferences you may not have noticed",
            status: "measured",
            headline: `Balancing ${top1!.label.toLowerCase()} (${top1!.score}/100) with ${measured[measured.length - 1].label.toLowerCase()} (${measured[measured.length - 1].score}/100)`,
            body: `Your highest signal (${top1!.label}) and most selective signal (${measured[measured.length - 1].label}) create a distinct rhythm: you lean heavily into ${top1!.label.toLowerCase()} while staying deliberate about where you spend energy on ${measured[measured.length - 1].label.toLowerCase()}.`,
            bullets: [
              `Use ${top1!.label.toLowerCase()} as your bridge while being upfront about lower appetite for ${measured[measured.length - 1].label.toLowerCase()}.`,
            ],
            evidence: buildEvidenceForKeys(dimensions, [
              top1!.key,
              measured[measured.length - 1].key,
            ]),
          }
        : {
            id: "hidden_complexity",
            title: "Hidden complexity",
            category: "identity",
            whatItReveals: "Contrasting preferences you may not have noticed",
            status: "needs_more_data",
            headline: "Complete two different tests to reveal hidden contrasts",
            body: "Hidden complexity emerges when we compare dimensions across multiple tests (for example, Attachment + Personality or Intimacy).",
            bullets: [],
            evidence: [],
            unlockSuggestion: "Take Attachment Style Discovery alongside Big Five or The BDSM Test.",
          };

  // 3. Emotional needs
  const emotionalNeedsKeys: SoulFlameDimensionKey[] = ["emotional_depth", "need_for_reassurance"];
  const hasEmotionalNeeds = s.emotional_depth !== undefined || s.need_for_reassurance !== undefined;
  const emotionalNeeds: DeepInsightSection = hasEmotionalNeeds
    ? {
        id: "emotional_needs",
        title: "Emotional needs",
        category: "identity",
        whatItReveals: "What makes you feel secure and understood",
        status: "measured",
        headline:
          (s.need_for_reassurance ?? 50) >= 68
            ? "Consistency, explicit reassurance, and feeling genuinely heard"
            : "Emotional honesty without clinginess or guessing games",
        body:
          (s.need_for_reassurance ?? 50) >= 68
            ? "You feel safest when words and follow-through line up. Clear verbal affirmation and predictable check-ins calm uncertainty much faster than vague assumptions."
            : "You feel secure when a partner communicates plainly, respects your emotional pacing, and lets trust show through consistent actions.",
        bullets: [
          (s.emotional_depth ?? 50) >= 70
            ? "Unhurried conversations where feelings are taken seriously rather than brushed off."
            : "Warm, practical support without forcing overly heavy debriefs every day.",
          (s.need_for_reassurance ?? 50) >= 65
            ? "Direct reassurance during busy or stressful stretches so silence never feels like withdrawal."
            : "Trust that stays calm even when schedules temporarily get busy.",
        ],
        evidence: buildEvidenceForKeys(dimensions, emotionalNeedsKeys),
      }
    : {
        id: "emotional_needs",
        title: "Emotional needs",
        category: "identity",
        whatItReveals: "What makes you feel secure and understood",
        status: "needs_more_data",
        headline: "Needs an attachment or emotional depth assessment",
        body: "Complete an emotional or attachment test to map what creates security for you.",
        bullets: [],
        evidence: [],
        unlockSuggestion: "Take Attachment Style Discovery or Emotional Availability.",
      };

  // 4. Attraction patterns
  const attractionKeys: SoulFlameDimensionKey[] = ["romantic_intensity", "adventurousness", "social_energy"];
  const hasAttraction = attractionKeys.some((k) => s[k] !== undefined) || allTurnOns.length > 0;
  const attractionPatterns: DeepInsightSection = hasAttraction
    ? {
        id: "attraction_patterns",
        title: "Attraction patterns",
        category: "dynamics",
        whatItReveals: "What qualities draw you toward someone",
        status: "measured",
        headline:
          (s.romantic_intensity ?? 0) >= 75 && (s.adventurousness ?? 0) >= 70
            ? "Drawn to vivid chemistry, confident curiosity, and unmistakable warmth"
            : (s.adventurousness ?? 0) >= 72
              ? "Drawn to playful boldness, originality, and shared curiosity"
              : "Drawn to sincere warmth, emotional presence, and steady chemistry",
        body:
          allTurnOns.length > 0
            ? `Your direct preferences highlight strong pull toward ${allTurnOns.slice(0, 3).map((t) => t.title.toLowerCase()).join(", ")}. You respond most strongly when attraction feels intentional and mutual.`
            : "Your measured romantic and curiosity scores suggest you are drawn to partners who combine genuine presence with matching energy.",
        bullets: [
          ...allTurnOns.slice(0, 3).map((t) => `Strong draw: ${t.title} (${t.answerLabel})`),
          ...(allTurnOns.length === 0
            ? [
                `Romantic intensity: ${s.romantic_intensity ?? "Unmeasured"}/100`,
                `Adventurousness: ${s.adventurousness ?? "Unmeasured"}/100`,
              ]
            : []),
        ],
        evidence: [
          ...allTurnOns.slice(0, 3).map((t) => ({
            assessmentTitle: t.assessmentTitle,
            signal: `High-rated preference: ${t.title}`,
            sampleAnswer: t.answerLabel,
          })),
          ...buildEvidenceForKeys(dimensions, attractionKeys, 3),
        ].slice(0, 5),
      }
    : {
        id: "attraction_patterns",
        title: "Attraction patterns",
        category: "dynamics",
        whatItReveals: "What qualities draw you toward someone",
        status: "needs_more_data",
        headline: "Take a romance or intimacy test to map your pull",
        body: "We map attraction patterns strictly from your rated desires, flirting cues, and romantic priorities.",
        bullets: [],
        evidence: [],
        unlockSuggestion: "Take The Freak Test, The BDSM Test, or Love & Affection Preferences.",
      };

  // 5. Relationship needs
  const relKeys: SoulFlameDimensionKey[] = ["romantic_intensity", "independence", "emotional_depth"];
  const hasRelNeeds = relKeys.some((k) => s[k] !== undefined);
  const relationshipNeeds: DeepInsightSection = hasRelNeeds
    ? {
        id: "relationship_needs",
        title: "Relationship needs",
        category: "dynamics",
        whatItReveals: "What helps you maintain a connection",
        status: "measured",
        headline:
          (s.independence ?? 50) >= 65
            ? "Warm rituals balanced with respected solo autonomy"
            : "Frequent quality time, affection, and shared emotional rhythm",
        body:
          "Long-term closeness stays vibrant for you when everyday habits match your measured pace of togetherness, affection, and check-ins.",
        bullets: [
          (s.romantic_intensity ?? 50) >= 70
            ? "Keep physical warmth and verbal appreciation visible in everyday routines, not only on special occasions."
            : "Anchor connection in reliable shared activities and thoughtful follow-through.",
          (s.independence ?? 50) >= 65
            ? "Protect uninterrupted personal projects and friendships alongside couple time."
            : "Prioritize regular shared rituals—meals, evening check-ins, and planned time together.",
        ],
        evidence: buildEvidenceForKeys(dimensions, relKeys),
      }
    : {
        id: "relationship_needs",
        title: "Relationship needs",
        category: "dynamics",
        whatItReveals: "What helps you maintain a connection",
        status: "needs_more_data",
        headline: "Complete a relationship test to unlock connection needs",
        body: "Finish Love Languages or Long-Term Dynamic Vision to see what sustains connection for you.",
        bullets: [],
        evidence: [],
        unlockSuggestion: "Take Love & Affection Preferences or Long-Term Dynamic Vision.",
      };

  // 6. Blind spots
  const blindSpotsBullets: string[] = [];
  const blindKeys: SoulFlameDimensionKey[] = [];
  if ((s.need_for_reassurance ?? 0) >= 74) {
    blindSpotsBullets.push(
      "High reassurance sensitivity can make brief partner distraction feel like emotional distance before the facts are clear.",
    );
    blindKeys.push("need_for_reassurance");
  }
  if ((s.independence ?? 0) >= 76) {
    blindSpotsBullets.push(
      "Strong autonomy can accidentally look like emotional detachment if you do not narrate when you just need recharge time.",
    );
    blindKeys.push("independence");
  }
  if ((s.conflict_resilience ?? 100) <= 52) {
    blindSpotsBullets.push(
      "Under friction, avoiding hard topics or reacting defensively can let small misunderstandings snowball.",
    );
    blindKeys.push("conflict_resilience");
  }
  if ((s.adventurousness ?? 0) >= 82) {
    blindSpotsBullets.push(
      "Fast-moving curiosity can sometimes outpace a slower-warming partner unless you check in on pacing.",
    );
    blindKeys.push("adventurousness");
  }
  if (blindSpotsBullets.length === 0 && top1) {
    blindSpotsBullets.push(
      `Over-relying on ${top1.label.toLowerCase()} can occasionally crowd out balancing habits when a partner operates differently.`,
    );
    blindKeys.push(top1.key);
  }
  const blindSpots: DeepInsightSection =
    measured.length > 0
      ? {
          id: "blind_spots",
          title: "Blind spots",
          category: "growth",
          whatItReveals: "Potential difficulties suggested by your answers",
          status: "measured",
          headline: "Predictable friction edges to watch gently",
          body: "Every strong preference carries a flip side. Spotting these early turns recurring misunderstandings into quick conversations.",
          bullets: blindSpotsBullets.slice(0, 3),
          evidence: buildEvidenceForKeys(dimensions, blindKeys.length ? blindKeys : [top1!.key]),
        }
      : {
          id: "blind_spots",
          title: "Blind spots",
          category: "growth",
          whatItReveals: "Potential difficulties suggested by your answers",
          status: "needs_more_data",
          headline: "Complete a test to surface potential friction points",
          body: "We derive blind spots strictly from your measured patterns and tensions.",
          bullets: [],
          evidence: [],
          unlockSuggestion: "Take The Red Flags Test or Attachment Style Discovery.",
        };

  // 7. Communication guide
  const commKeys: SoulFlameDimensionKey[] = ["conflict_resilience", "emotional_depth", "need_for_reassurance", "social_energy"];
  const hasComm = commKeys.some((k) => s[k] !== undefined);
  const communicationGuide: DeepInsightSection = hasComm
    ? {
        id: "communication_guide",
        title: "Communication guide",
        category: "dynamics",
        whatItReveals: "How someone can communicate effectively with you",
        status: "measured",
        headline:
          (s.conflict_resilience ?? 50) >= 70
            ? "Direct, respectful, and specific — skip hints and get to the real point"
            : "Warm, reassuring tone first, then one clear topic at a time",
        body: "Share these cues with a partner so hard conversations land cleanly instead of triggering unnecessary defense.",
        bullets: [
          (s.need_for_reassurance ?? 50) >= 65
            ? "Lead tough feedback with reassurance of commitment before diving into what needs to change."
            : "State requests plainly and specifically without over-explaining or walking on eggshells.",
          (s.independence ?? 50) >= 68
            ? "Allow short cool-down breaks with a set time to return rather than forcing instant resolution."
            : "Stay engaged through the repair step so loose ends do not linger overnight.",
        ],
        evidence: buildEvidenceForKeys(dimensions, commKeys),
      }
    : {
        id: "communication_guide",
        title: "Communication guide",
        category: "dynamics",
        whatItReveals: "How someone can communicate effectively with you",
        status: "needs_more_data",
        headline: "Needs a communication or conflict test",
        body: "Take a communication or attachment test to generate your personal partner communication guide.",
        bullets: [],
        evidence: [],
        unlockSuggestion: "Take The Red Flags Test or Emotional Availability.",
      };

  // 8. Stress response
  const stressKeys: SoulFlameDimensionKey[] = ["conflict_resilience", "independence", "need_for_reassurance"];
  const hasStress = stressKeys.some((k) => s[k] !== undefined);
  const stressResponse: DeepInsightSection = hasStress
    ? {
        id: "stress_response",
        title: "Stress response",
        category: "growth",
        whatItReveals: "How your preferences change under pressure",
        status: "measured",
        headline:
          (s.need_for_reassurance ?? 50) >= 70
            ? "Under stress, you seek clarity and closeness quickly"
            : (s.independence ?? 50) >= 70
              ? "Under stress, you pull inward to decompress and regain footing"
              : "Under stress, you lean toward steady problem-solving and calm structure",
        body:
          (s.need_for_reassurance ?? 50) >= 70
            ? "Ambiguity spikes stress faster than bad news does. A short honest update ('busy until 7, love you, let's talk tonight') lowers pressure dramatically."
            : (s.independence ?? 50) >= 70
              ? "When overwhelmed, extra emotional demands can make you shut down. Naming a brief solo reset ('I need 30 minutes to clear my head, then I am all yours') protects both of you."
              : "Pressure tends to make you focus on practical fixes; remembering to validate feelings before solving keeps partners feeling close.",
        bullets: [
          `Conflict resilience signal: ${s.conflict_resilience !== undefined ? `${s.conflict_resilience}/100` : "Not yet measured"}`,
          `Reassurance vs. autonomy under load: ${s.need_for_reassurance ?? "—"} reassurance / ${s.independence ?? "—"} independence`,
        ],
        evidence: buildEvidenceForKeys(dimensions, stressKeys),
      }
    : {
        id: "stress_response",
        title: "Stress response",
        category: "growth",
        whatItReveals: "How your preferences change under pressure",
        status: "needs_more_data",
        headline: "Complete an attachment or conflict test to map stress habits",
        body: "We map stress responses from your measured attachment, conflict, and regulation patterns.",
        bullets: [],
        evidence: [],
        unlockSuggestion: "Take Attachment Style Discovery or The Red Flags Test.",
      };

  // 9. Growth opportunities
  const growthBullets: string[] = [];
  if ((s.conflict_resilience ?? 100) < 68 && s.conflict_resilience !== undefined) {
    growthBullets.push(
      "Practice naming one uncomfortable need early in calm moments before frustration builds.",
    );
  }
  if ((s.need_for_reassurance ?? 0) >= 72) {
    growthBullets.push(
      "Build a quick self-check separating observed facts from anxious assumptions during quiet stretches.",
    );
  }
  if ((s.independence ?? 0) >= 74) {
    growthBullets.push(
      "Experiment with asking for small forms of help or comfort even when you could handle things alone.",
    );
  }
  if (allCuriosities.length > 0) {
    growthBullets.push(
      `Bring one open curiosity (${allCuriosities[0].title}) into a relaxed, zero-pressure conversation.`,
    );
  }
  if (growthBullets.length === 0 && measured.length > 0) {
    growthBullets.push(
      "Explore an unmeasured dimension (such as intimacy, personality, or long-term goals) to sharpen your full picture.",
    );
  }
  const growthOpportunities: DeepInsightSection =
    measured.length > 0
      ? {
          id: "growth_opportunities",
          title: "Growth opportunities",
          category: "growth",
          whatItReveals: "Specific areas you may want to develop",
          status: "measured",
          headline: "Practical edges with the highest relationship payoff",
          body: "Small, repeatable adjustments around your sharpest patterns create outsized ease in dating and long-term partnership.",
          bullets: growthBullets.slice(0, 3),
          evidence: buildEvidenceForKeys(
            dimensions,
            measured.slice(0, 3).map((d) => d.key),
          ),
        }
      : {
          id: "growth_opportunities",
          title: "Growth opportunities",
          category: "growth",
          whatItReveals: "Specific areas you may want to develop",
          status: "needs_more_data",
          headline: "Finish a test to unlock tailored growth areas",
          body: "Your growth notes are generated directly from your completed assessments.",
          bullets: [],
          evidence: [],
          unlockSuggestion: "Complete any assessment to begin.",
        };

  // 10. Ideal partner profile
  const idealPartnerTraits: string[] = [];
  if ((s.emotional_depth ?? 0) >= 70) {
    idealPartnerTraits.push("Emotionally fluent and willing to engage in honest, unhurried conversations.");
  }
  if ((s.romantic_intensity ?? 0) >= 72) {
    idealPartnerTraits.push("Generous with physical affection, compliments, and unmistakable enthusiasm.");
  }
  if ((s.independence ?? 0) >= 65) {
    idealPartnerTraits.push("Self-sufficient with their own passions so closeness never feels suffocating.");
  }
  if ((s.adventurousness ?? 0) >= 70) {
    idealPartnerTraits.push("Curious, playful, and open to exploring fresh experiences together.");
  }
  if ((s.need_for_reassurance ?? 0) >= 68) {
    idealPartnerTraits.push("Consistent with words and follow-through, offering warmth without hot-and-cold signals.");
  }
  if (idealPartnerTraits.length === 0 && top1) {
    idealPartnerTraits.push(`Appreciates and complements your ${top1.label.toLowerCase()} while communicating openly.`);
  }
  const idealPartnerProfile: DeepInsightSection =
    measured.length > 0
      ? {
          id: "ideal_partner_profile",
          title: "Ideal partner profile",
          category: "dynamics",
          whatItReveals: "Complementary traits and relationship habits",
          status: "measured",
          headline: "Traits and everyday habits that tend to fit your rhythm",
          body: "Compatibility is rarely about finding an identical clone—it comes from aligned core values plus habits that soothe rather than trigger each other.",
          bullets: idealPartnerTraits.slice(0, 4),
          evidence: buildEvidenceForKeys(
            dimensions,
            measured.slice(0, 4).map((d) => d.key),
          ),
        }
      : {
          id: "ideal_partner_profile",
          title: "Ideal partner profile",
          category: "dynamics",
          whatItReveals: "Complementary traits and relationship habits",
          status: "needs_more_data",
          headline: "Complete a test to map complementary partner traits",
          body: "We build your partner profile strictly from your rated needs and priorities.",
          bullets: [],
          evidence: [],
          unlockSuggestion: "Take Partner Compatibility or Love & Affection Preferences.",
        };

  // 11. Personal boundaries
  const personalBoundaries: DeepInsightSection =
    allBoundaries.length > 0 || results.length > 0
      ? {
          id: "personal_boundaries",
          title: "Personal boundaries",
          category: "identity",
          whatItReveals: "What is flexible and what is non-negotiable",
          status: allBoundaries.length > 0 ? "measured" : "needs_more_data",
          headline:
            allBoundaries.length > 0
              ? `${allBoundaries.length} clear limit${allBoundaries.length === 1 ? "" : "s"} identified and protected`
              : "No hard dealbreakers flagged yet",
          body:
            allBoundaries.length > 0
              ? "Your firm boundaries stay protected in every partner comparison—a high overall alignment score never overrides a boundary."
              : "Take Dealbreakers & Boundaries or an intimacy assessment to explicitly separate flexible preferences from firm non-negotiables.",
          bullets: allBoundaries
            .slice(0, 4)
            .map((b) => `${b.title} (${b.detail})`),
          evidence: allBoundaries.slice(0, 4).map((b) => ({
            assessmentTitle: b.assessmentTitle,
            signal: `Boundary / Avoid: ${b.title}`,
            sampleAnswer: b.detail,
          })),
          ...(allBoundaries.length === 0
            ? { unlockSuggestion: "Take The Icks & Dealbreakers Test or The Freak Test." }
            : {}),
        }
      : {
          id: "personal_boundaries",
          title: "Personal boundaries",
          category: "identity",
          whatItReveals: "What is flexible and what is non-negotiable",
          status: "needs_more_data",
          headline: "Map what is flexible vs. non-negotiable",
          body: "Finish a boundary or intimacy test to clearly document your hard limits.",
          bullets: [],
          evidence: [],
          unlockSuggestion: "Take The Icks & Dealbreakers Test.",
        };

  // 12. Personal roadmap
  const roadmapBullets: string[] = [];
  if (top1) {
    roadmapBullets.push(
      `Name your lead strength (${top1.label}): Write down two concrete moments where a partner made you feel truly seen here.`,
    );
  }
  if (contrasts.length > 0) {
    roadmapBullets.push(
      "Draft a 2-sentence 'owner's manual' explaining your main contrast so future conversations start with clarity.",
    );
  }
  if (measured.length < 7) {
    const missing = dimensions
      .filter((d) => !d.measured)
      .slice(0, 2)
      .map((d) => d.label.toLowerCase())
      .join(" and ");
    roadmapBullets.push(
      `Fill your remaining profile map (${missing}) by completing one more test from a different category.`,
    );
  }
  roadmapBullets.push(
    "Invite a partner (or compare using an offline SF1 code) to turn individual insight into a shared Relationship Map.",
  );

  const personalRoadmap: DeepInsightSection = {
    id: "personal_roadmap",
    title: "Personal roadmap",
    category: "growth",
    whatItReveals: "Practical reflection exercises",
    status: measured.length > 0 ? "measured" : "needs_more_data",
    headline: "Your next practical reflection exercises",
    body: "Turn self-awareness into better dates, clearer boundaries, and calmer repair with these concrete next steps.",
    bullets: roadmapBullets.slice(0, 4),
    evidence: buildEvidenceForKeys(
      dimensions,
      measured.slice(0, 2).map((d) => d.key),
      3,
    ),
  };

  return [
    coreIdentity,
    hiddenComplexity,
    emotionalNeeds,
    attractionPatterns,
    relationshipNeeds,
    blindSpots,
    communicationGuide,
    stressResponse,
    growthOpportunities,
    idealPartnerProfile,
    personalBoundaries,
    personalRoadmap,
  ];
}

/**
 * Builds the unified SoulFlame Profile from all unique latest completed assessments.
 * Purely deterministic and strictly grounded in actual measured answers.
 */
export function buildUnifiedSoulFlameProfile(
  results: ScoredAssessmentResult[],
): UnifiedSoulFlameProfile {
  // Keep latest result per unique assessment slug
  const latestBySlug = new Map<string, ScoredAssessmentResult>();
  for (const r of results) {
    const existing = latestBySlug.get(r.assessmentSlug);
    if (!existing || r.createdAt >= existing.createdAt) {
      latestBySlug.set(r.assessmentSlug, r);
    }
  }
  const uniqueResults = [...latestBySlug.values()];

  const buckets: Record<
    SoulFlameDimensionKey,
    { weightedSum: number; weightTotal: number; sources: SoulFlameDimensionSource[] }
  > = {
    emotional_depth: { weightedSum: 0, weightTotal: 0, sources: [] },
    romantic_intensity: { weightedSum: 0, weightTotal: 0, sources: [] },
    independence: { weightedSum: 0, weightTotal: 0, sources: [] },
    adventurousness: { weightedSum: 0, weightTotal: 0, sources: [] },
    need_for_reassurance: { weightedSum: 0, weightTotal: 0, sources: [] },
    conflict_resilience: { weightedSum: 0, weightTotal: 0, sources: [] },
    social_energy: { weightedSum: 0, weightTotal: 0, sources: [] },
  };

  for (const res of uniqueResults) {
    const title = res.assessmentTitle || res.assessmentSlug;
    for (const dim of res.radar) {
      if (dim.answeredCount <= 0) continue;
      const rules = classifyDimensionSignal(
        dim.dimension,
        dim.label,
        res.assessmentSlug,
      );
      const sampleAnswers = dim.contributors.slice(0, 2).map((c) => ({
        prompt: c.prompt,
        answerLabel: c.enjoymentLabel,
      }));
      for (const rule of rules) {
        const effectiveScore = rule.invert ? 100 - dim.score : dim.score;
        const w = (rule.weight ?? 1) * Math.min(3, Math.max(1, dim.answeredCount / 2));
        const bucket = buckets[rule.target];
        bucket.weightedSum += effectiveScore * w;
        bucket.weightTotal += w;
        bucket.sources.push({
          assessmentSlug: res.assessmentSlug,
          assessmentTitle: title,
          dimensionLabel: dim.label,
          score: Math.round(effectiveScore),
          answeredCount: dim.answeredCount,
          sampleAnswers,
        });
      }
    }

    // Also pull attachment coordinates directly if present
    if (res.attachmentCoordinates) {
      const anx = Math.round(res.attachmentCoordinates.anxiety);
      const avd = Math.round(res.attachmentCoordinates.avoidance);
      buckets.need_for_reassurance.weightedSum += anx * 2;
      buckets.need_for_reassurance.weightTotal += 2;
      buckets.need_for_reassurance.sources.push({
        assessmentSlug: res.assessmentSlug,
        assessmentTitle: title,
        dimensionLabel: "Attachment Reassurance Signal",
        score: anx,
        answeredCount: res.answeredCount,
        sampleAnswers: [],
      });

      buckets.independence.weightedSum += avd * 1.5;
      buckets.independence.weightTotal += 1.5;
      buckets.independence.sources.push({
        assessmentSlug: res.assessmentSlug,
        assessmentTitle: title,
        dimensionLabel: "Attachment Autonomy Signal",
        score: avd,
        answeredCount: res.answeredCount,
        sampleAnswers: [],
      });
    }
  }

  const dimensions: SoulFlameDimensionScore[] = SOULFLAME_DIMENSIONS.map((meta) => {
    const b = buckets[meta.key];
    const measured = b.weightTotal > 0;
    return {
      key: meta.key,
      label: meta.label,
      shortDescription: meta.shortDescription,
      score: measured ? Math.round(b.weightedSum / b.weightTotal) : null,
      measured,
      totalSignals: b.sources.length,
      sources: b.sources,
    };
  });

  const measuredCount = dimensions.filter((d) => d.measured).length;
  const coverage = Math.round((measuredCount / dimensions.length) * 100);
  const scores = scoreMapFromDimensions(dimensions);
  const { primary, secondary } =
    measuredCount >= 2 ? matchSoulFlameArchetypes(scores) : { primary: null, secondary: null };

  const combinationLabel =
    primary && secondary
      ? `${primary.name} × ${secondary.name}`
      : primary
        ? primary.name
        : "Building Your SoulFlame Profile";

  const signatureTraits = primary
    ? [
        ...primary.traits,
        ...(secondary ? [secondary.traits[0]] : []),
      ].filter((v, idx, arr) => arr.indexOf(v) === idx).slice(0, 3)
    : [];

  const definingPattern = buildDefiningPattern(scores, primary);
  const sections = buildTwelveInsights(dimensions, uniqueResults, primary, secondary);

  return {
    completedAssessmentsCount: uniqueResults.length,
    measuredDimensionsCount: measuredCount,
    totalDimensionsCount: dimensions.length,
    profileCoveragePercent: coverage,
    disclaimer:
      "Creative summary of your completed answers across tests — not a scientifically established personality type or clinical diagnosis.",
    primaryArchetype: primary,
    secondaryArchetype: secondary,
    combinationLabel,
    signatureTraits,
    definingPattern,
    dimensions,
    sections,
  };
}

/**
 * Clearly labeled illustrative preview shown ONLY when a visitor has zero completed tests yet.
 */
export function buildIllustrativeSoulFlameProfile(): UnifiedSoulFlameProfile {
  const sampleScores: Record<SoulFlameDimensionKey, number> = {
    emotional_depth: 92,
    romantic_intensity: 87,
    independence: 64,
    adventurousness: 78,
    need_for_reassurance: 85,
    conflict_resilience: 62,
    social_energy: 71,
  };
  const primary = SOULFLAME_ARCHETYPES[0]; // The Passionate Guardian
  const secondary = SOULFLAME_ARCHETYPES[5]; // The Curious Soul
  const dimensions: SoulFlameDimensionScore[] = SOULFLAME_DIMENSIONS.map((meta) => ({
    key: meta.key,
    label: meta.label,
    shortDescription: meta.shortDescription,
    score: sampleScores[meta.key],
    measured: true,
    totalSignals: 2,
    sources: [
      {
        assessmentSlug: "illustrative",
        assessmentTitle: "Illustrative example profile",
        dimensionLabel: meta.label,
        score: sampleScores[meta.key],
        answeredCount: 8,
        sampleAnswers: [],
      },
    ],
  }));

  return {
    completedAssessmentsCount: 0,
    measuredDimensionsCount: 7,
    totalDimensionsCount: 7,
    profileCoveragePercent: 64,
    isIllustrative: true,
    disclaimer:
      "Illustrative example profile for preview only — complete any assessment to replace this with your real measured scores.",
    primaryArchetype: primary,
    secondaryArchetype: secondary,
    combinationLabel: `${primary.name} × ${secondary.name}`,
    signatureTraits: [...primary.traits],
    definingPattern:
      "You value deep emotional connection but may hesitate to express vulnerability until you feel secure. You enjoy spontaneity when the foundation of your relationship feels stable.",
    dimensions,
    sections: buildTwelveInsights(dimensions, [], primary, secondary),
  };
}
