import {
  buildIllustrativeSoulFlameProfile,
  buildUnifiedSoulFlameProfile,
  SOULFLAME_DIMENSIONS,
  type SoulFlameDimensionKey,
  type UnifiedSoulFlameProfile,
} from "./soulflame-profile";
import type { ComprehensiveRelationshipMap } from "./relationship-map";
import { decodeCompareCode } from "./compare-code";
import type { ScoredAssessmentResult } from "./types";

export interface ConstellationStar {
  id: string;
  kind: "dimension" | "assessment";
  label: string;
  shortLabel: string;
  category: string;
  illuminated: boolean;
  score: number | null; // 0-100 when measured
  /** 3D unit-sphere coordinates before rotation */
  x3d: number;
  y3d: number;
  z3d: number;
  /** Semantic color band */
  tone: "rose" | "plum" | "cyan" | "gold" | "sage";
  /** Linked core dimension keys */
  linkedDimensionKeys: SoulFlameDimensionKey[];
  /** Human-readable details for the Star Inspector */
  summary: string;
  archetypeLabel?: string;
  assessmentSlug?: string;
  resultId?: string;
  completedAt?: string;
  sampleSignals: Array<{ title: string; detail: string }>;
  ctaHref: string;
  ctaLabel: string;
}

export interface ConstellationFilament {
  id: string;
  fromId: string;
  toId: string;
  illuminated: boolean;
  strength: number; // 0..1
}

export interface PartnerConstellationOverlay {
  label: string;
  archetypeName: string;
  isIllustrative: boolean;
  dimensionScores: Partial<Record<SoulFlameDimensionKey, number>>;
}

export interface SoulConstellationData {
  stars: ConstellationStar[];
  filaments: ConstellationFilament[];
  illuminatedCount: number;
  totalStarCount: number;
  coveragePercent: number;
  profile: UnifiedSoulFlameProfile;
  isIllustrative: boolean;
}

export interface ConstellationEvolutionStep {
  stepIndex: number;
  totalSteps: number;
  dateLabel: string;
  addedAssessmentTitle: string;
  addedAssessmentSlug: string;
  constellation: SoulConstellationData;
}

const CORE_STAR_CATALOG: Array<{
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  primaryDimensions: SoulFlameDimensionKey[];
}> = [
  {
    slug: "attachment-style-discovery",
    title: "Partner Compatibility Test",
    shortTitle: "Attachment",
    category: "Romance",
    primaryDimensions: ["emotional_depth", "need_for_reassurance", "independence"],
  },
  {
    slug: "love-affection-preferences",
    title: "The Love Language Test",
    shortTitle: "Affection",
    category: "Romance",
    primaryDimensions: ["romantic_intensity", "emotional_depth"],
  },
  {
    slug: "big-five-personality-profile",
    title: "Big Five Personality",
    shortTitle: "Big Five",
    category: "Personality",
    primaryDimensions: ["social_energy", "adventurousness", "conflict_resilience"],
  },
  {
    slug: "emotional-availability-reflection",
    title: "The Friendship & Depth Test",
    shortTitle: "Emotional Depth",
    category: "Personality",
    primaryDimensions: ["emotional_depth", "conflict_resilience"],
  },
  {
    slug: "conflict-communication-personality",
    title: "The Red Flags Test",
    shortTitle: "Conflict & Flags",
    category: "Couples",
    primaryDimensions: ["conflict_resilience", "need_for_reassurance"],
  },
  {
    slug: "bdsm-power-dynamics-test",
    title: "The BDSM Test",
    shortTitle: "BDSM & Dynamics",
    category: "Intimacy · 18+",
    primaryDimensions: ["adventurousness", "romantic_intensity", "independence"],
  },
  {
    slug: "sexual-interests-curiosity-map",
    title: "The Freak Test (kinks)",
    shortTitle: "Kink & Curiosity",
    category: "Intimacy · 18+",
    primaryDimensions: ["adventurousness", "romantic_intensity"],
  },
  {
    slug: "relationship-dealbreakers-boundaries",
    title: "The Icks & Dealbreakers Test",
    shortTitle: "Boundaries",
    category: "Romance",
    primaryDimensions: ["independence", "conflict_resilience"],
  },
  {
    slug: "long-term-dynamic-vision",
    title: "Long-Term Dynamic Vision",
    shortTitle: "Future Vision",
    category: "Couples",
    primaryDimensions: ["emotional_depth", "independence"],
  },
  {
    slug: "aftercare-recovery-style",
    title: "The Aftercare Test",
    shortTitle: "Aftercare",
    category: "Intimacy · 18+",
    primaryDimensions: ["emotional_depth", "need_for_reassurance"],
  },
];

const DIMENSION_TONES: Record<
  SoulFlameDimensionKey,
  ConstellationStar["tone"]
> = {
  emotional_depth: "rose",
  romantic_intensity: "rose",
  independence: "cyan",
  adventurousness: "gold",
  need_for_reassurance: "plum",
  conflict_resilience: "sage",
  social_energy: "cyan",
};

const DIMENSION_RECOMMENDED_TEST: Record<
  SoulFlameDimensionKey,
  { slug: string; label: string }
> = {
  emotional_depth: {
    slug: "emotional-availability-reflection",
    label: "Take Emotional Depth Test",
  },
  romantic_intensity: {
    slug: "love-affection-preferences",
    label: "Take Love Language Test",
  },
  independence: {
    slug: "attachment-style-discovery",
    label: "Take Partner Compatibility Test",
  },
  adventurousness: {
    slug: "sexual-interests-curiosity-map",
    label: "Take The Freak Test",
  },
  need_for_reassurance: {
    slug: "attachment-style-discovery",
    label: "Take Attachment Discovery",
  },
  conflict_resilience: {
    slug: "conflict-communication-personality",
    label: "Take The Red Flags Test",
  },
  social_energy: {
    slug: "big-five-personality-profile",
    label: "Take Big Five Personality",
  },
};

export function projectPoint3D(
  x3d: number,
  y3d: number,
  z3d: number,
  yaw: number,
  pitch: number,
  cx: number,
  cy: number,
  radius: number,
): { x: number; y: number; depth: number; scale: number } {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const rx = x3d * cosY + z3d * sinY;
  const rz = z3d * cosY - x3d * sinY;
  const ry = y3d * cosP - rz * sinP;
  const depth = rz * cosP + y3d * sinP;
  const perspective = 3.4 / (3.4 + depth * 0.9);

  return {
    x: cx + rx * radius * perspective,
    y: cy + ry * radius * perspective,
    depth,
    scale: perspective,
  };
}

/**
 * Builds the interactive Soul Constellation from completed assessments.
 * Every completed test illuminates its satellite star, filaments, and linked core dimension stars.
 */
export function buildSoulConstellation(
  results: ScoredAssessmentResult[],
  options: {
    useIllustrativeIfEmpty?: boolean;
    primaryDimensionOverrides?: Partial<Record<SoulFlameDimensionKey, number>>;
  } = {},
): SoulConstellationData {
  const hasOverrides = Boolean(
    options.primaryDimensionOverrides &&
      Object.keys(options.primaryDimensionOverrides).length > 0,
  );
  const isIllustrative =
    results.length === 0 &&
    !hasOverrides &&
    Boolean(options.useIllustrativeIfEmpty);
  const profile = isIllustrative
    ? buildIllustrativeSoulFlameProfile()
    : buildUnifiedSoulFlameProfile(results);

  const latestBySlug = new Map<string, ScoredAssessmentResult>();
  for (const r of results) {
    const prev = latestBySlug.get(r.assessmentSlug);
    if (!prev || r.createdAt >= prev.createdAt) {
      latestBySlug.set(r.assessmentSlug, r);
    }
  }

  const stars: ConstellationStar[] = [];
  const filaments: ConstellationFilament[] = [];

  // 1. Inner orbital ring: 7 unified SoulFlame Dimension core stars
  SOULFLAME_DIMENSIONS.forEach((meta, index) => {
    const dimScore = profile.dimensions.find((d) => d.key === meta.key)!;
    const overrideScore = options.primaryDimensionOverrides?.[meta.key];
    const effectiveMeasured =
      typeof overrideScore === "number" ? true : dimScore.measured;
    const effectiveScore =
      typeof overrideScore === "number" ? overrideScore : dimScore.score;
    const angle = (index / SOULFLAME_DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
    const scoreFactor =
      effectiveMeasured && effectiveScore !== null
        ? 0.42 + (effectiveScore / 100) * 0.34
        : 0.46;
    const elevation = Math.sin(index * 1.45) * 0.24;
    const rec = DIMENSION_RECOMMENDED_TEST[meta.key];

    stars.push({
      id: `dim:${meta.key}`,
      kind: "dimension",
      label: meta.label,
      shortLabel: meta.label,
      category: "SoulFlame Core Dimension",
      illuminated: effectiveMeasured,
      score: effectiveScore,
      x3d: Math.cos(angle) * scoreFactor,
      y3d: Math.sin(angle) * scoreFactor,
      z3d: elevation,
      tone: DIMENSION_TONES[meta.key],
      linkedDimensionKeys: [meta.key],
      summary: effectiveMeasured
        ? `${meta.shortDescription} Currently measured at ${effectiveScore}/100${dimScore.totalSignals > 0 ? ` from ${dimScore.totalSignals} signal${dimScore.totalSignals === 1 ? "" : "s"}` : ""}.`
        : `${meta.shortDescription} Complete a related assessment to illuminate this star.`,
      sampleSignals: dimScore.sources.slice(0, 4).map((s) => ({
        title: `${s.assessmentTitle} · ${s.dimensionLabel}`,
        detail: `${s.score}/100${s.sampleAnswers[0] ? ` — "${s.sampleAnswers[0].prompt}" (${s.sampleAnswers[0].answerLabel})` : ""}`,
      })),
      ctaHref: `/assess/${rec.slug}?mode=complete`,
      ctaLabel: dimScore.measured ? `Deepen with ${rec.label.replace(/^Take /, "")}` : rec.label,
    });
  });

  // Connect adjacent inner core stars into a celestial heptagon web
  for (let i = 0; i < SOULFLAME_DIMENSIONS.length; i++) {
    const a = profile.dimensions[i];
    const b = profile.dimensions[(i + 1) % SOULFLAME_DIMENSIONS.length];
    filaments.push({
      id: `ring:${a.key}-${b.key}`,
      fromId: `dim:${a.key}`,
      toId: `dim:${b.key}`,
      illuminated: a.measured && b.measured,
      strength:
        a.measured && b.measured
          ? ((a.score ?? 50) + (b.score ?? 50)) / 200
          : 0.15,
    });
  }

  // 2. Outer orbital ring: Satellite stars for assessments (completed + uncharted)
  const extraCompleted = [...latestBySlug.values()].filter(
    (r) => !CORE_STAR_CATALOG.some((c) => c.slug === r.assessmentSlug),
  );
  const satelliteSpecs = [
    ...CORE_STAR_CATALOG,
    ...extraCompleted.map((r) => ({
      slug: r.assessmentSlug,
      title: r.assessmentTitle || r.assessmentSlug,
      shortTitle: (r.assessmentTitle || r.assessmentSlug).slice(0, 18),
      category: r.assessmentCategory || "Discovery",
      primaryDimensions: ["emotional_depth", "adventurousness"] as SoulFlameDimensionKey[],
    })),
  ];

  satelliteSpecs.forEach((spec, idx) => {
    const completed = latestBySlug.get(spec.slug);
    const illuminated = Boolean(completed) || (isIllustrative && idx < 6);
    const angle =
      (idx / satelliteSpecs.length) * Math.PI * 2 + Math.PI / satelliteSpecs.length;
    const orbitR = illuminated ? 1.02 : 0.94;
    const z3d = Math.cos(idx * 1.9) * 0.34;
    const topDim = completed?.radar
      .filter((d) => d.answeredCount > 0)
      .sort((a, b) => b.score - a.score)[0];

    const starId = `test:${spec.slug}`;
    stars.push({
      id: starId,
      kind: "assessment",
      label: completed?.assessmentTitle || spec.title,
      shortLabel: spec.shortTitle,
      category: spec.category,
      illuminated,
      score: topDim ? topDim.score : illuminated && isIllustrative ? 82 - idx * 3 : null,
      x3d: Math.cos(angle) * orbitR,
      y3d: Math.sin(angle) * orbitR,
      z3d,
      tone:
        spec.category.includes("Intimacy")
          ? "rose"
          : spec.category.includes("Romance")
            ? "plum"
            : spec.category.includes("Couples")
              ? "cyan"
              : "gold",
      linkedDimensionKeys: spec.primaryDimensions,
      summary: completed
        ? `Completed (${completed.profile.archetypeName}). ${completed.profile.archetypeTagline}`
        : isIllustrative && illuminated
          ? "Illustrative illuminated star — take this test to replace with your real results."
          : "Uncharted star in your universe. Complete this assessment to illuminate its constellation links.",
      archetypeLabel: completed?.profile.archetypeName,
      assessmentSlug: spec.slug,
      resultId: completed?.resultId,
      completedAt: completed?.createdAt,
      sampleSignals: completed
        ? completed.radar
            .filter((d) => d.answeredCount > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 4)
            .map((d) => ({ title: d.label, detail: `${d.score}/100` }))
        : [],
      ctaHref: completed
        ? `/results?id=${encodeURIComponent(completed.resultId)}`
        : `/assess/${spec.slug}?mode=complete`,
      ctaLabel: completed ? "Open full test result" : "Illuminate this star",
    });

    for (const dimKey of spec.primaryDimensions.slice(0, 2)) {
      filaments.push({
        id: `link:${starId}-${dimKey}`,
        fromId: starId,
        toId: `dim:${dimKey}`,
        illuminated,
        strength: illuminated ? 0.8 : 0.12,
      });
    }
  });

  const illuminatedCount = stars.filter((s) => s.illuminated).length;
  return {
    stars,
    filaments,
    illuminatedCount,
    totalStarCount: stars.length,
    coveragePercent: Math.round((illuminatedCount / stars.length) * 100),
    profile,
    isIllustrative,
  };
}

/**
 * Builds chronological constellation snapshots so users can scrub how their universe
 * expanded and shifted with every assessment completed over time.
 */
export function buildEvolutionTimeline(
  results: ScoredAssessmentResult[],
): ConstellationEvolutionStep[] {
  if (results.length === 0) return [];
  const chronological = [...results].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );
  return chronological.map((entry, idx) => {
    const slice = chronological.slice(0, idx + 1);
    const dateLabel = entry.createdAt
      ? new Date(entry.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : `Step ${idx + 1}`;
    return {
      stepIndex: idx,
      totalSteps: chronological.length,
      dateLabel,
      addedAssessmentTitle: entry.assessmentTitle || entry.assessmentSlug,
      addedAssessmentSlug: entry.assessmentSlug,
      constellation: buildSoulConstellation(slice),
    };
  });
}

export function buildPartnerOverlayFromMap(
  map: ComprehensiveRelationshipMap,
): PartnerConstellationOverlay {
  return {
    label: map.partnerB.label,
    archetypeName: map.partnerB.archetypeName,
    isIllustrative: map.isIllustrative,
    dimensionScores: map.partnerB.dimensions,
  };
}

export function buildPartnerOverlayFromCompareCode(
  rawCode: string,
): PartnerConstellationOverlay | null {
  const decoded = decodeCompareCode(rawCode);
  if (!decoded) return null;

  const buckets: Partial<Record<SoulFlameDimensionKey, number[]>> = {};
  const push = (k: SoulFlameDimensionKey, v: number) => {
    if (!buckets[k]) buckets[k] = [];
    buckets[k]!.push(v);
  };
  for (const item of decoded.items) {
    const hay = `${item.key} ${item.label}`.toLowerCase();
    if (/emotional|empathy|aftercare|support|depth|care|warmth|connection/.test(hay))
      push("emotional_depth", item.score);
    if (/romantic|sensual|affection|touch|desire|passion|devot|pleasure|love/.test(hay))
      push("romantic_intensity", item.score);
    if (/independ|autonom|space|avoid|boundar|solo|freedom/.test(hay))
      push("independence", item.score);
    if (/adventur|explor|novelty|open|kink|fantasy|bdsm|curios|playful|switch|dominant|primal|toy/.test(hay))
      push("adventurousness", item.score);
    if (/reassur|anxiet|validat|affirm|security|attention|desired/.test(hay))
      push("need_for_reassurance", item.score);
    if (/conflict|repair|communicat|accountab|listen|clarity|resilien|calm/.test(hay))
      push("conflict_resilience", item.score);
    if (/social|extrav|flirt|verbal|expressive|initiative|humor|banter/.test(hay))
      push("social_energy", item.score);
  }

  const dimensionScores: Partial<Record<SoulFlameDimensionKey, number>> = {};
  for (const [k, vals] of Object.entries(buckets) as Array<
    [SoulFlameDimensionKey, number[]]
  >) {
    if (vals.length > 0) {
      dimensionScores[k] = Math.round(
        vals.reduce((a, b) => a + b, 0) / vals.length,
      );
    }
  }

  // Fallback mapping across core dimensions if custom category labels didn't match regex
  if (Object.keys(dimensionScores).length === 0) {
    decoded.items.slice(0, SOULFLAME_DIMENSIONS.length).forEach((it, idx) => {
      dimensionScores[SOULFLAME_DIMENSIONS[idx].key] = it.score;
    });
  }

  return {
    label: `Partner (${decoded.title})`,
    archetypeName: decoded.archetype || decoded.title,
    isIllustrative: false,
    dimensionScores,
  };
}

export function buildIllustrativePartnerOverlay(): PartnerConstellationOverlay {
  return {
    label: "Partner B (Illustrative)",
    archetypeName: "The Gentle Protector",
    isIllustrative: true,
    dimensionScores: {
      emotional_depth: 84,
      romantic_intensity: 70,
      independence: 79,
      adventurousness: 64,
      need_for_reassurance: 48,
      conflict_resilience: 88,
      social_energy: 56,
    },
  };
}
