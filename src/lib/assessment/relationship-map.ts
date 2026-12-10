import type { CompatibilityReport } from "./types";
import type { compareRoleSets, RoleScore } from "./role-rankings";

type RoleCompareSummary = ReturnType<typeof compareRoleSets>;
import {
  matchSoulFlameArchetypes,
  SOULFLAME_ARCHETYPES,
  type SoulFlameArchetype,
  type SoulFlameDimensionKey,
} from "./soulflame-profile";

export interface PartnerSnapshot {
  label: string;
  archetypeName: string;
  archetypeTagline: string;
  traits: string[];
  topStrength: string;
  dimensions: Partial<Record<SoulFlameDimensionKey, number>>;
}

export interface MutualAttractionRow {
  topic: string;
  partnerADesire: string;
  partnerBOffer: string;
  fitLabel: "Strong match" | "Complementary" | "Worth discussing";
}

export interface RelationshipScenario {
  id: string;
  title: string;
  situation: string;
  partnerAResponse: string;
  partnerBResponse: string;
  bridgeTip: string;
}

export interface ConflictSimulation {
  id: string;
  trigger: string;
  patternName: string;
  likelyLoop: string;
  deescalationScript: string;
}

export interface FutureAlignmentItem {
  pillar: string;
  status: "aligned" | "complementary" | "discuss" | "unmeasured";
  summary: string;
}

export interface PerceptionRealityBlock {
  available: boolean;
  accuracyPercent?: number;
  summary: string;
  highlights: string[];
}

export interface ConversationCard {
  id: string;
  theme: "Strengths" | "Differences" | "Complements" | "Future" | "Intimacy";
  prompt: string;
  whyItMatters: string;
}

export interface PrivateMutualRevealsBlock {
  consentProtected: boolean;
  revealedCount: number;
  items: Array<{ topic: string; note: string }>;
  privacyNote: string;
}

export interface ComprehensiveRelationshipMap {
  isIllustrative: boolean;
  disclaimer: string;
  partnerA: PartnerSnapshot;
  partnerB: PartnerSnapshot;
  counts: {
    sharedStrengths: number;
    complementaryTraits: number;
    discussionTopics: number;
    boundaryConflicts: number;
  };
  potentialDynamic: string;
  mutualAttractionMap: MutualAttractionRow[];
  relationshipScenarios: RelationshipScenario[];
  conflictSimulations: ConflictSimulation[];
  futureAlignment: FutureAlignmentItem[];
  perceptionVsReality: PerceptionRealityBlock;
  conversationGenerator: ConversationCard[];
  privateMutualReveals: PrivateMutualRevealsBlock;
}

function mapOverlayToUnified(
  items: Array<{ label: string; key?: string; score: number }>,
): Partial<Record<SoulFlameDimensionKey, number>> {
  const buckets: Partial<Record<SoulFlameDimensionKey, number[]>> = {};
  const push = (k: SoulFlameDimensionKey, v: number) => {
    if (!buckets[k]) buckets[k] = [];
    buckets[k]!.push(v);
  };
  for (const item of items) {
    const hay = `${item.key || ""} ${item.label}`.toLowerCase();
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
  const out: Partial<Record<SoulFlameDimensionKey, number>> = {};
  for (const [k, vals] of Object.entries(buckets) as Array<
    [SoulFlameDimensionKey, number[]]
  >) {
    if (vals.length > 0) {
      out[k] = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    }
  }
  return out;
}

function buildPartnerSnapshot(
  label: string,
  scores: Partial<Record<SoulFlameDimensionKey, number>>,
  fallbackArchetype: SoulFlameArchetype,
  topFallback: string,
): PartnerSnapshot {
  const { primary } = matchSoulFlameArchetypes(scores);
  const arch = primary || fallbackArchetype;
  const entries = (Object.entries(scores) as Array<[SoulFlameDimensionKey, number]>).sort(
    (a, b) => b[1] - a[1],
  );
  const topKey = entries[0]?.[0];
  const topLabelMap: Record<SoulFlameDimensionKey, string> = {
    emotional_depth: "Emotional depth",
    romantic_intensity: "Romantic intensity",
    independence: "Independence",
    adventurousness: "Adventurousness",
    need_for_reassurance: "Need for reassurance",
    conflict_resilience: "Conflict resilience",
    social_energy: "Social energy",
  };
  return {
    label,
    archetypeName: arch.name,
    archetypeTagline: arch.tagline,
    traits: [...arch.traits],
    topStrength: topKey ? `${topLabelMap[topKey]} (${entries[0][1]}/100)` : topFallback,
    dimensions: scores,
  };
}

function buildDynamicModules(
  partnerA: PartnerSnapshot,
  partnerB: PartnerSnapshot,
  extraPrompts: string[],
  mutualItems: Array<{ topic: string; note: string }>,
  consentProtected: boolean,
  predictionAccuracy?: number,
  predictionNotes?: string[],
): Omit<
  ComprehensiveRelationshipMap,
  "isIllustrative" | "disclaimer" | "partnerA" | "partnerB" | "counts" | "potentialDynamic"
> {
  const a = partnerA.dimensions;
  const b = partnerB.dimensions;

  // 1. Mutual attraction map
  const mutualAttractionMap: MutualAttractionRow[] = [
    {
      topic: "Affection & warmth",
      partnerADesire:
        (a.romantic_intensity ?? 60) >= 70 ? "High physical & verbal warmth" : "Steady, unhurried affection",
      partnerBOffer:
        (b.romantic_intensity ?? 60) >= 70 ? "Enthusiastic, frequent warmth" : "Thoughtful, grounded gestures",
      fitLabel:
        Math.abs((a.romantic_intensity ?? 60) - (b.romantic_intensity ?? 60)) <= 18
          ? "Strong match"
          : "Worth discussing",
    },
    {
      topic: "Initiative & novelty",
      partnerADesire:
        (a.adventurousness ?? 60) >= 70 ? "Playful exploration & variety" : "Familiar, unhurried pacing",
      partnerBOffer:
        (b.adventurousness ?? 60) >= 70 ? "Eager to suggest & try new things" : "Brings calm consistency",
      fitLabel:
        Math.abs((a.adventurousness ?? 60) - (b.adventurousness ?? 60)) <= 20
          ? "Strong match"
          : "Complementary",
    },
    {
      topic: "Closeness vs. personal space",
      partnerADesire:
        (a.independence ?? 55) >= 68 ? "Protected solo recharge time" : "Frequent shared togetherness",
      partnerBOffer:
        (b.independence ?? 55) >= 68 ? "Respects autonomy naturally" : "Loves staying closely connected",
      fitLabel:
        Math.abs((a.independence ?? 55) - (b.independence ?? 55)) <= 16
          ? "Strong match"
          : "Worth discussing",
    },
    {
      topic: "Emotional attunement & reassurance",
      partnerADesire:
        (a.need_for_reassurance ?? 55) >= 68 ? "Explicit verbal reassurance" : "Low-pressure steady trust",
      partnerBOffer:
        (b.emotional_depth ?? 60) >= 70 ? "Deeply empathetic listener" : "Practical, steady support",
      fitLabel:
        (b.emotional_depth ?? 60) >= 70 || (a.need_for_reassurance ?? 55) < 68
          ? "Complementary"
          : "Worth discussing",
    },
  ];

  // 2. Relationship scenarios
  const relationshipScenarios: RelationshipScenario[] = [
    {
      id: "scenario-weekend",
      title: "Unplanned Free Weekend",
      situation: "Both of you suddenly have Saturday completely open with zero obligations.",
      partnerAResponse:
        (a.adventurousness ?? 60) >= 70
          ? `${partnerA.label} likely pitches a spontaneous outing or fresh date idea.`
          : (a.independence ?? 55) >= 68
            ? `${partnerA.label} appreciates a slow morning with solo recharge before regrouping.`
            : `${partnerA.label} gravitates toward cozy, uninterrupted quality time together.`,
      partnerBResponse:
        (b.adventurousness ?? 60) >= 70
          ? `${partnerB.label} gets energized by turning the day into an adventure.`
          : (b.independence ?? 55) >= 68
            ? `${partnerB.label} enjoys splitting the day between personal hobbies and evening connection.`
            : `${partnerB.label} loves settling into relaxed closeness and conversation.`,
      bridgeTip:
        "Agree on one shared anchor (brunch or evening date) while leaving a clear guilt-free window for solo or spontaneous choices.",
    },
    {
      id: "scenario-disagreement",
      title: "Late-Night Tension After a Long Week",
      situation: "A minor comment lands wrong at 10:30 PM when both of you are exhausted.",
      partnerAResponse:
        (a.need_for_reassurance ?? 55) >= 68
          ? `${partnerA.label} wants quick reassurance that you are still solid before going to sleep.`
          : `${partnerA.label} prefers keeping things calm and revisiting details with a clear head.`,
      partnerBResponse:
        (b.independence ?? 55) >= 68
          ? `${partnerB.label} benefits from brief breathing room so frustration does not escalate.`
          : `${partnerB.label} leans toward talking it through directly until tension lifts.`,
      bridgeTip:
        "Use a two-step pause: offer a 10-second reassurance ('I care about you and we are okay') plus a specific time tomorrow to finish the talk.",
    },
    {
      id: "scenario-intimacy",
      title: "Initiating Intimacy on Different Schedules",
      situation: "One partner is feeling spontaneous energy while the other is still unwinding from stress.",
      partnerAResponse:
        (a.romantic_intensity ?? 60) >= 72
          ? `${partnerA.label} responds strongly to enthusiastic affection and clear desire.`
          : `${partnerA.label} warms up best through relaxed conversation and gradual pacing.`,
      partnerBResponse:
        (b.emotional_depth ?? 60) >= 72
          ? `${partnerB.label} opens up fastest when emotional closeness and check-ins come first.`
          : `${partnerB.label} enjoys playful, low-pressure initiation without overthinking.`,
      bridgeTip:
        "Separate affectionate touch (cuddling, massage, flirting) from expectations so saying 'not tonight, let's connect slowly' feels safe for both.",
    },
  ];

  // 3. Conflict simulator
  const conflictSimulations: ConflictSimulation[] = [
    {
      id: "sim-reassurance-space",
      trigger: "Unclear silence or delayed replies during stress",
      patternName:
        Math.abs((a.need_for_reassurance ?? 55) - (b.independence ?? 55)) >= 15
          ? "Reassurance-Seeking × Space-Needing Loop"
          : "Parallel Pacing Check",
      likelyLoop:
        "One partner seeks quick confirmation to calm uncertainty while the other steps back to avoid saying something sharp—making both feel misunderstood.",
      deescalationScript:
        "\"I am not pulling away from us. I need 30 minutes to decompress, and then I want to hear what you are feeling.\"",
    },
    {
      id: "sim-directness",
      trigger: "Different conflict temperatures",
      patternName:
        ((a.conflict_resilience ?? 65) + (b.conflict_resilience ?? 65)) / 2 >= 72
          ? "High-Clarity Direct Repair"
          : "Guarded Defense vs. Escalation",
      likelyLoop:
        "When feedback sounds like character criticism instead of a concrete request, even well-meaning partners shift into defense.",
      deescalationScript:
        "\"Here is one specific thing that felt hard for me today, and here is what would help next time—how did it land on your side?\"",
    },
    {
      id: "sim-expectations",
      trigger: "Unspoken expectations around quality time or novelty",
      patternName: "Assumed Mind-Reading Drift",
      likelyLoop:
        "Assuming your partner automatically shares your ideal frequency of affection, solo time, or adventure creates quiet resentment over months.",
      deescalationScript:
        "\"This week I am craving a little more [affection / solo recharge / spontaneous fun]. What are you craving most right now?\"",
    },
  ];

  // 4. Future alignment
  const futureAlignment: FutureAlignmentItem[] = [
    {
      pillar: "Commitment & emotional foundation",
      status:
        (a.emotional_depth ?? 60) >= 65 && (b.emotional_depth ?? 60) >= 65
          ? "aligned"
          : "complementary",
      summary:
        (a.emotional_depth ?? 60) >= 65 && (b.emotional_depth ?? 60) >= 65
          ? "Both signals point toward high investment in lasting emotional depth and trust."
          : "Different expressions of emotional investment — align explicitly on what commitment looks like day to day.",
    },
    {
      pillar: "Living rhythm & personal space",
      status:
        Math.abs((a.independence ?? 55) - (b.independence ?? 55)) <= 16
          ? "aligned"
          : "discuss",
      summary:
        Math.abs((a.independence ?? 55) - (b.independence ?? 55)) <= 16
          ? "Compatible expectations around shared routines versus solo personal time."
          : "Noticeable gap in preferred solo time vs. togetherness — talk through home space and weekend rhythms early.",
    },
    {
      pillar: "Travel, lifestyle & novelty",
      status:
        Math.abs((a.adventurousness ?? 60) - (b.adventurousness ?? 60)) <= 18
          ? "aligned"
          : "complementary",
      summary:
        Math.abs((a.adventurousness ?? 60) - (b.adventurousness ?? 60)) <= 18
          ? "Well-matched appetite for shared adventures, new experiences, and variety."
          : "One partner brings fresh momentum while the other grounds routines — alternate who plans trips and date nights.",
    },
    {
      pillar: "Marriage, children & finances",
      status: "unmeasured",
      summary:
        "Complete Long-Term Dynamic Vision together to measure concrete alignment on marriage, children, career, and money.",
    },
  ];

  // 5. Perception vs. reality
  const perceptionVsReality: PerceptionRealityBlock =
    typeof predictionAccuracy === "number"
      ? {
          available: true,
          accuracyPercent: predictionAccuracy,
          summary: `Partner prediction accuracy reached ${predictionAccuracy}% across mutually revealed items.`,
          highlights:
            predictionNotes && predictionNotes.length > 0
              ? predictionNotes
              : [
                  "Review missed predictions together — they highlight places where intentions and perception diverge.",
                ],
        }
      : {
          available: false,
          summary:
            "Perception vs. reality compares how each partner sees themselves against how their partner experiences them, only when both explicitly consent.",
          highlights: [
            "Try asking each other: 'Which of my top 3 traits did you expect, and which one surprised you?'",
            "Revisit this layer after completing a mutual partner prediction or feedback exercise.",
          ],
        };

  // 6. Conversation generator
  const conversationGenerator: ConversationCard[] = [
    ...extraPrompts.slice(0, 3).map((prompt, idx) => ({
      id: `report-prompt-${idx}`,
      theme: (idx === 0 ? "Differences" : idx === 1 ? "Complements" : "Strengths") as ConversationCard["theme"],
      prompt,
      whyItMatters: "Generated directly from your measured comparison signals.",
    })),
    {
      id: "conv-quality-time",
      theme: "Differences",
      prompt: "What does a truly restorative weekend look like for each of us—how much shared time versus solo recharge feels ideal?",
      whyItMatters: "Prevents everyday independence differences from feeling like emotional rejection.",
    },
    {
      id: "conv-reassurance",
      theme: "Strengths",
      prompt: "When one of us is stressed or overwhelmed, what is the single fastest signal that helps you feel supported?",
      whyItMatters: "Builds an explicit repair shortcut before tension ever hits.",
    },
    {
      id: "conv-intimacy",
      theme: "Intimacy",
      prompt: "What is one affectionate gesture or playful idea you love receiving that we could invite more often?",
      whyItMatters: "Turns private preferences into relaxed, mutual curiosity.",
    },
    {
      id: "conv-future",
      theme: "Future",
      prompt: "Picture our ideal ordinary Tuesday two years from now — what feels non-negotiable about home, work, and connection?",
      whyItMatters: "Surfaces long-term lifestyle expectations concretely instead of abstractly.",
    },
  ];

  // 7. Private mutual reveals
  const privateMutualReveals: PrivateMutualRevealsBlock = {
    consentProtected,
    revealedCount: mutualItems.length,
    items: mutualItems,
    privacyNote:
      "Only preferences that BOTH partners explicitly consented to reveal appear here. One-sided or unshared private selections remain strictly hidden.",
  };

  return {
    mutualAttractionMap,
    relationshipScenarios,
    conflictSimulations,
    futureAlignment,
    perceptionVsReality,
    conversationGenerator,
    privateMutualReveals,
  };
}

/**
 * Builds a Comprehensive Relationship Map from a live server CompatibilityReport.
 */
export function buildRelationshipMapFromReport(
  report: CompatibilityReport,
): ComprehensiveRelationshipMap {
  const aScores = mapOverlayToUnified(
    report.radarOverlay.map((r) => ({
      key: r.dimension,
      label: r.label,
      score: r.primaryScore,
    })),
  );
  const bScores = mapOverlayToUnified(
    report.radarOverlay.map((r) => ({
      key: r.dimension,
      label: r.label,
      score: r.partnerScore,
    })),
  );

  const partnerA = buildPartnerSnapshot(
    "Partner A",
    aScores,
    SOULFLAME_ARCHETYPES[4],
    report.radarOverlay[0]?.label || "Shared alignment",
  );
  const partnerB = buildPartnerSnapshot(
    "Partner B",
    bScores,
    SOULFLAME_ARCHETYPES[3],
    report.radarOverlay[1]?.label || "Complementary pacing",
  );

  const sharedStrengths = report.whereYouAlign.length;
  const complementaryTraits = report.whereYouComplement.length;
  const discussionTopics = report.whereYouDiffer.length;
  const boundaryConflicts = report.boundaryConsiderations.length;

  const potentialDynamic =
    report.coupleInsights[0] ||
    `${partnerA.archetypeName} and ${partnerB.archetypeName} share ${sharedStrengths} clear strengths alongside ${complementaryTraits} complementary traits. Talking openly through ${discussionTopics} pacing or preference differences will turn contrast into clarity.`;

  const mutualItems = report.sharedCuriosities.map((c) => ({
    topic: c.promptSummary,
    note: c.explanation,
  }));

  const modules = buildDynamicModules(
    partnerA,
    partnerB,
    report.conversationStarters,
    mutualItems,
    true,
    report.predictionSummary?.accuracyPercent,
    report.predictionSummary?.surprises.map((s) => s.prompt),
  );

  return {
    isIllustrative: false,
    disclaimer:
      "Exploratory reflection generated from both participants' submitted answers — not a prediction of long-term relationship success.",
    partnerA,
    partnerB,
    counts: {
      sharedStrengths,
      complementaryTraits,
      discussionTopics,
      boundaryConflicts,
    },
    potentialDynamic,
    ...modules,
  };
}

/**
 * Builds a Comprehensive Relationship Map from client-side SF1 Compare Code matching.
 */
export function buildRelationshipMapFromRoleCompare(params: {
  mine: RoleScore[];
  theirs: RoleScore[];
  compareReport: RoleCompareSummary;
  partnerTitle?: string;
}): ComprehensiveRelationshipMap {
  const aScores = mapOverlayToUnified(
    params.mine.map((r) => ({ key: r.key, label: r.label, score: r.percent })),
  );
  const bScores = mapOverlayToUnified(
    params.theirs.map((r) => ({ key: r.key, label: r.label, score: r.percent })),
  );

  const partnerA = buildPartnerSnapshot(
    "You (Partner A)",
    aScores,
    SOULFLAME_ARCHETYPES[0],
    params.mine[0]?.label || "Top preference",
  );
  const partnerB = buildPartnerSnapshot(
    params.partnerTitle ? `Partner (${params.partnerTitle})` : "Partner B",
    bScores,
    SOULFLAME_ARCHETYPES[3],
    params.theirs[0]?.label || "Top preference",
  );

  const sharedStrengths = params.mine.filter((m) => {
    const t = params.theirs.find((x) => x.key === m.key || x.label === m.label);
    return t && m.percent >= 65 && t.percent >= 65;
  }).length;
  const complementaryTraits = params.compareReport.complements.length;
  const discussionTopics = params.compareReport.friction.length;

  const mutualItems = params.mine
    .filter((m) => {
      const t = params.theirs.find((x) => x.key === m.key || x.label === m.label);
      return t && m.percent >= 70 && t.percent >= 70;
    })
    .slice(0, 6)
    .map((m) => ({
      topic: m.label,
      note: "Both partners scored high (70%+) in their summary compare codes.",
    }));

  const modules = buildDynamicModules(
    partnerA,
    partnerB,
    [
      ...params.compareReport.friction.map(
        (f) => `How can we honor both sides around: ${f}?`,
      ),
    ],
    mutualItems,
    true,
  );

  return {
    isIllustrative: false,
    disclaimer:
      "Computed locally from your saved summary and your partner's offline SF1 compare code — raw answers were never shared.",
    partnerA,
    partnerB,
    counts: {
      sharedStrengths,
      complementaryTraits,
      discussionTopics,
      boundaryConflicts: 0,
    },
    potentialDynamic: params.compareReport.summary,
    ...modules,
  };
}

/**
 * Clearly labeled illustrative Couples Report preview for /couples discovery.
 */
export function buildIllustrativeRelationshipMap(): ComprehensiveRelationshipMap {
  const partnerA: PartnerSnapshot = {
    label: "Partner A",
    archetypeName: "The Magnetic Romantic",
    archetypeTagline: "Expressive, affectionate, and energized by deep emotional connection.",
    traits: ["Expressive", "All-in affection", "Loyal"],
    topStrength: "Romantic intensity (91/100)",
    dimensions: {
      emotional_depth: 88,
      romantic_intensity: 91,
      independence: 52,
      adventurousness: 78,
      need_for_reassurance: 82,
      conflict_resilience: 68,
      social_energy: 80,
    },
  };
  const partnerB: PartnerSnapshot = {
    label: "Partner B",
    archetypeName: "The Gentle Protector",
    archetypeTagline: "Calm, dependable, and deeply committed with strong personal grounding.",
    traits: ["Attentive", "Calm under fire", "Independent"],
    topStrength: "Conflict resilience (88/100)",
    dimensions: {
      emotional_depth: 84,
      romantic_intensity: 70,
      independence: 79,
      adventurousness: 64,
      need_for_reassurance: 48,
      conflict_resilience: 88,
      social_energy: 56,
    },
  };

  const modules = buildDynamicModules(
    partnerA,
    partnerB,
    [
      "How do we balance Partner A's love for frequent affection with Partner B's need for quiet recharge windows?",
      "What small daily signal tells each of us that our commitment is rock solid even during busy weeks?",
    ],
    [
      {
        topic: "Unhurried weekend intimacy & extended foreplay",
        note: "Mutually consented reveal — both partners rated high interest.",
      },
      {
        topic: "Spontaneous romantic weekend getaways",
        note: "Mutually consented reveal — shared adventure priority.",
      },
    ],
    true,
  );

  return {
    isIllustrative: true,
    disclaimer:
      "Fictional data for design illustration, not a relationship-success prediction.",
    partnerA,
    partnerB,
    counts: {
      sharedStrengths: 12,
      complementaryTraits: 8,
      discussionTopics: 4,
      boundaryConflicts: 1,
    },
    potentialDynamic:
      "Both partners value trust and long-term commitment, but Partner A reports a greater need for affection while Partner B values more independent time. Discussing expectations around quality time could be particularly useful.",
    ...modules,
  };
}
