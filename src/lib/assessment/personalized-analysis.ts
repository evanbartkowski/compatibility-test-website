import type {
  RadarDimensionScore,
  ScoredAssessmentResult,
} from "./types";

export interface AnswerCitation {
  prompt: string;
  answerLabel: string;
  dimensionLabel: string;
  score: number;
}

export interface WithinCategoryNuance {
  dimensionKey: string;
  dimensionLabel: string;
  score: number;
  patternType: "context_dependent" | "consistent_baseline";
  title: string;
  summary: string;
  highAnswer?: AnswerCitation;
  lowAnswer?: AnswerCitation;
}

export interface PersonalizedAnalysisReport {
  headlineTitle: string;
  tendencyLabel: string;
  overallScore: number | null;
  subDimensions: Array<{
    key: string;
    label: string;
    score: number;
    answeredCount: number;
    band: "high" | "balanced" | "low";
  }>;
  withinCategoryPatterns: WithinCategoryNuance[];
  strongestPattern: {
    text: string;
    citations: AnswerCitation[];
  };
  interestingContrast: {
    text: string;
    citations: AnswerCitation[];
  };
  potentialChallenge: {
    text: string;
    citations: AnswerCitation[];
  };
  relationshipImplications: {
    text: string;
    citations: AnswerCitation[];
  };
  idealPartnerCharacteristics: string[];
  personalRecommendation: string;
}

export interface SpecializedAnalysisBlock {
  lensTitle: string;
  lensSubtitle: string;
  disclaimerNote?: string;
  cards: Array<{
    title: string;
    badge?: string;
    summary: string;
    bullets: string[];
  }>;
}

function getCitationsForDim(
  dim: RadarDimensionScore | undefined,
  preferLowest = false,
  limit = 2,
): AnswerCitation[] {
  if (!dim || dim.contributors.length === 0) return [];
  const sorted = [...dim.contributors].sort((a, b) =>
    preferLowest
      ? a.normalizedContribution - b.normalizedContribution
      : b.normalizedContribution - a.normalizedContribution,
  );
  return sorted.slice(0, limit).map((c) => ({
    prompt: c.prompt,
    answerLabel: c.enjoymentLabel,
    dimensionLabel: dim.label,
    score: Math.round(c.normalizedContribution),
  }));
}

function tendencyBadge(score: number, slug: string): string {
  if (slug === "big-five-personality-profile") {
    return "Exploratory reasoning reflection (not a clinical IQ score)";
  }
  if (score >= 78) return "Strong self-reported tendency";
  if (score >= 58) return "Balanced-to-high pattern";
  if (score >= 40) return "Context-dependent tendency";
  return "Selective or low-intensity pattern";
}

/**
 * Generates an answer-grounded personalized analysis for ANY completed assessment.
 * Always connects specific highest vs. lowest answered statements and dimensions.
 */
export function buildPersonalizedAnalysis(
  result: ScoredAssessmentResult,
): PersonalizedAnalysisReport {
  const measured = result.radar
    .filter((d) => d.answeredCount > 0)
    .sort((a, b) => b.score - a.score || a.dimension.localeCompare(b.dimension));

  const subDimensions = result.radar
    .filter((d) => d.answeredCount > 0)
    .map((d) => ({
      key: d.dimension,
      label: d.label,
      score: Math.round(d.score),
      answeredCount: d.answeredCount,
      band: (d.score >= 68
        ? "high"
        : d.score <= 38
          ? "low"
          : "balanced") as "high" | "balanced" | "low",
    }));

  const overallScore =
    measured.length > 0
      ? Math.round(
          measured.reduce((sum, d) => sum + d.score, 0) / measured.length,
        )
      : null;

  const highest = measured[0];
  const second = measured[1];
  const lowest = measured.length > 1 ? measured[measured.length - 1] : undefined;
  const spread = highest && lowest ? highest.score - lowest.score : 0;

  const highCitations = getCitationsForDim(highest, false, 2);
  const lowCitations = getCitationsForDim(lowest, true, 2);

  // 1.5 Within-category answer pattern differentiation (separates context-dependent splits from steady baselines)
  const withinCategoryPatterns: WithinCategoryNuance[] = [];
  for (const dim of measured) {
    if (dim.contributors.length < 2) continue;
    const sortedItems = [...dim.contributors].sort(
      (a, b) => b.normalizedContribution - a.normalizedContribution,
    );
    const topItem = sortedItems[0];
    const bottomItem = sortedItems[sortedItems.length - 1];
    const internalSpread = Math.round(
      topItem.normalizedContribution - bottomItem.normalizedContribution,
    );
    if (internalSpread >= 55 && topItem.questionId !== bottomItem.questionId) {
      const highAnswer: AnswerCitation = {
        prompt: topItem.prompt,
        answerLabel: topItem.enjoymentLabel,
        dimensionLabel: dim.label,
        score: Math.round(topItem.normalizedContribution),
      };
      const lowAnswer: AnswerCitation = {
        prompt: bottomItem.prompt,
        answerLabel: bottomItem.enjoymentLabel,
        dimensionLabel: dim.label,
        score: Math.round(bottomItem.normalizedContribution),
      };
      withinCategoryPatterns.push({
        dimensionKey: dim.dimension,
        dimensionLabel: dim.label,
        score: dim.score,
        patternType: "context_dependent",
        title: `Context-dependent split inside ${dim.label}`,
        summary: `Your ${dim.score}% average on ${dim.label.toLowerCase()} reflects a real situational contrast rather than a flat middle answer: you leaned strongly toward "${topItem.prompt.slice(0, 74)}${topItem.prompt.length > 74 ? "..." : ""}" (${topItem.enjoymentLabel}) while answering the opposite way on "${bottomItem.prompt.slice(0, 74)}${bottomItem.prompt.length > 74 ? "..." : ""}" (${bottomItem.enjoymentLabel}).`,
        highAnswer,
        lowAnswer,
      });
    } else if (internalSpread <= 25 && dim.contributors.length >= 3) {
      withinCategoryPatterns.push({
        dimensionKey: dim.dimension,
        dimensionLabel: dim.label,
        score: dim.score,
        patternType: "consistent_baseline",
        title: `Steady, consistent baseline on ${dim.label}`,
        summary: `Your ${dim.score}% score on ${dim.label.toLowerCase()} stayed remarkably consistent across ${dim.contributors.length} different situations (${internalSpread}-point internal range), signaling a stable habit rather than a mood-driven preference.`,
      });
    }
  }
  const topContextSplit = withinCategoryPatterns.find(
    (p) => p.patternType === "context_dependent",
  );

  // 1. Strongest pattern grounded in actual top answers
  let strongestText =
    "Answer a few more statements to reveal a clear recurring pattern across your responses.";
  if (highest && lowest && spread >= 14) {
    strongestText = `Your answers point much more strongly toward ${highest.label.toLowerCase()} (${highest.score}%) than ${lowest.label.toLowerCase()} (${lowest.score}%). In everyday situations, ${highest.label.toLowerCase()} tends to lead first.`;
  } else if (highest && second) {
    strongestText = `Your responses consistently emphasize ${highest.label.toLowerCase()} (${highest.score}%) alongside ${second.label.toLowerCase()} (${second.score}%), creating a clear, recognizable signature across this test.`;
  } else if (highest) {
    strongestText = `Your answers cluster most clearly around ${highest.label.toLowerCase()} (${highest.score}%).`;
  }

  // Specific rich copy for Emotional Availability / Friendship reflection when awareness > expressing needs
  const awareness = result.radar.find((d) =>
    /awareness|empathy|presence/i.test(d.dimension),
  );
  const opennessOrReciprocity = result.radar.find((d) =>
    /openness|reciprocity|capacity/i.test(d.dimension),
  );
  if (
    result.assessmentSlug === "emotional-availability-reflection" &&
    awareness &&
    opennessOrReciprocity &&
    awareness.answeredCount > 0 &&
    opennessOrReciprocity.answeredCount > 0 &&
    awareness.score - opennessOrReciprocity.score >= 10
  ) {
    strongestText = `Your answers suggest that you recognize other people's emotions (${awareness.label}: ${awareness.score}%) more readily than you communicate your own personal needs (${opennessOrReciprocity.label}: ${opennessOrReciprocity.score}%).`;
  }

  // 2. Meaningful contrast
  let contrastText =
    "Your scores sit in a relatively even band, suggesting flexibility across contexts rather than sharp extremes.";
  if (
    result.assessmentSlug === "emotional-availability-reflection" &&
    awareness &&
    opennessOrReciprocity &&
    awareness.score - opennessOrReciprocity.score >= 12
  ) {
    contrastText = `You value vulnerability and emotional depth, yet your answers suggest you are more comfortable listening to someone else's struggles (${awareness.label}: ${awareness.score}%) than sharing your own (${opennessOrReciprocity.label}: ${opennessOrReciprocity.score}%).`;
    if (
      highCitations[0] &&
      lowCitations[0] &&
      highCitations[0].prompt !== lowCitations[0].prompt
    ) {
      contrastText += ` For example, you strongly endorsed "${highCitations[0].prompt.slice(0, 72)}${highCitations[0].prompt.length > 72 ? "..." : ""}" while rating "${lowCitations[0].prompt.slice(0, 72)}${lowCitations[0].prompt.length > 72 ? "..." : ""}" lower.`;
    }
  } else if (highest && lowest && spread >= 15) {
    contrastText = `While you scored high on ${highest.label.toLowerCase()} (${highest.score}%), your responses on ${lowest.label.toLowerCase()} (${lowest.score}%) are noticeably more selective — a ${spread}-point split that shapes how others experience you.`;
    if (
      highCitations[0] &&
      lowCitations[0] &&
      highCitations[0].prompt !== lowCitations[0].prompt
    ) {
      contrastText += ` For example, you strongly endorsed "${highCitations[0].prompt.slice(0, 72)}${highCitations[0].prompt.length > 72 ? "..." : ""}" while rating "${lowCitations[0].prompt.slice(0, 72)}${lowCitations[0].prompt.length > 72 ? "..." : ""}" much lower.`;
    }
  } else if (topContextSplit) {
    contrastText = topContextSplit.summary;
  } else if (
    result.whatYouAreInto &&
    result.whatYouAreInto.wantMoreOf.length > 0
  ) {
    const gap = result.whatYouAreInto.wantMoreOf[0];
    contrastText = `You reported strong desire for "${gap.shortLabel}" while experiencing it far less often than you would like — an immediate gap between preference and lived reality.`;
  } else if (highest && highCitations[0]) {
    contrastText = `Your scores cluster steadily across categories, anchored most clearly by "${highCitations[0].prompt.slice(0, 82)}${highCitations[0].prompt.length > 82 ? "..." : ""}" (${highCitations[0].answerLabel}).`;
  }

  // 3. Potential challenge
  const challengeText =
    highest?.interpretation?.possibleTradeoff ||
    (lowest && spread >= 18
      ? `Leaning heavily on ${highest!.label.toLowerCase()} while holding back on ${lowest.label.toLowerCase()} can occasionally create mismatched expectations if a partner assumes both sit at the same level.`
      : "Even balanced profiles can hit friction when a partner expects more explicit vocalization of what you actually want.");

  // 4. What this means for relationships
  const relationshipText =
    result.assessmentSlug === "emotional-availability-reflection" &&
    awareness &&
    opennessOrReciprocity &&
    awareness.score > opennessOrReciprocity.score
      ? "You may appreciate a partner or close friend who actively invites you to share your feelings without pressuring you to open up on the spot."
      : highest && lowest && spread >= 14
        ? `Partners who celebrate your ${highest.label.toLowerCase()} while offering patience and gentle clarity around ${lowest.label.toLowerCase()} will feel much easier to relax with.`
        : highest
          ? `Your strongest signal (${highest.label}) sets the tone for how you bond; naming what feels natural here early in dating helps align expectations fast.`
          : "Complete more items to unlock relationship implications tied to your responses.";

  // 5. Ideal partner characteristics
  const idealPartnerCharacteristics =
    result.idealPartner.characteristics.length > 0
      ? result.idealPartner.characteristics.slice(0, 4)
      : [
          highest
            ? `Matches or appreciates your ${highest.label.toLowerCase()} without taking it for granted.`
            : "Communicates preferences openly and respects pacing.",
          lowest
            ? `Approaches ${lowest.label.toLowerCase()} with curiosity and zero pressure.`
            : "Checks in regularly about comfort and shared expectations.",
          "Separates supportive willingness from genuine enthusiasm so both people feel genuinely wanted.",
        ];

  // 6. Personal recommendation
  const personalRecommendation =
    highest?.interpretation?.experiment ||
    (result.advice?.status === "ready" && result.advice.experiments[0]?.steps[0]) ||
    (lowest
      ? `Pick one small, low-stakes moment this week to voice what feels right around ${lowest.label.toLowerCase()} before frustration builds.`
      : "Share one standout finding from this test with someone you trust to spark a candid conversation.");

  return {
    headlineTitle: result.assessmentTitle || result.assessmentSlug,
    tendencyLabel:
      overallScore !== null
        ? tendencyBadge(overallScore, result.assessmentSlug)
        : "Early reading — answer more items",
    overallScore,
    subDimensions,
    withinCategoryPatterns: withinCategoryPatterns.slice(0, 4),
    strongestPattern: {
      text: strongestText,
      citations: highCitations,
    },
    interestingContrast: {
      text: contrastText,
      citations:
        topContextSplit && topContextSplit.highAnswer && topContextSplit.lowAnswer && spread < 15
          ? [topContextSplit.highAnswer, topContextSplit.lowAnswer]
          : [...highCitations.slice(0, 1), ...lowCitations.slice(0, 1)],
    },
    potentialChallenge: {
      text: challengeText,
      citations: lowCitations.length > 0 ? lowCitations : highCitations.slice(0, 1),
    },
    relationshipImplications: {
      text: relationshipText,
      citations: highCitations.slice(0, 1),
    },
    idealPartnerCharacteristics,
    personalRecommendation,
  };
}

/**
 * Generates a dedicated, test-specific specialized breakdown for every active test family.
 */
export function buildSpecializedAssessmentAnalysis(
  result: ScoredAssessmentResult,
): SpecializedAnalysisBlock {
  const slug = result.assessmentSlug;
  const dims = result.radar.filter((d) => d.answeredCount > 0);
  const byKey = (k: string) => dims.find((d) => d.dimension === k);
  const sorted = [...dims].sort((a, b) => b.score - a.score);
  const top = sorted[0];
  const bottom = sorted[sorted.length - 1];

  // 1. Personality Type Test
  if (slug === "myers-briggs-type-test") {
    const e = byKey("extraversion")?.score ?? 50;
    const n = byKey("intuition")?.score ?? 50;
    const t = byKey("thinking")?.score ?? 50;
    const j = byKey("judging")?.score ?? 50;
    const code = `${e >= 50 ? "E" : "I"}${n >= 50 ? "N" : "S"}${t >= 50 ? "T" : "F"}${j >= 50 ? "J" : "P"}`;
    return {
      lensTitle: `Personality Combination Analysis (${code} Lean)`,
      lensSubtitle: "Four-letter tendency blend, situational behavior, strengths, and trade-offs",
      disclaimerNote: "Self-report preference lean, not a rigid clinical type.",
      cards: [
        {
          title: "Energy & Information Blend",
          badge: `${e >= 50 ? "Outward" : "Inward"} × ${n >= 50 ? "Big-Picture" : "Concrete"}`,
          summary: `Social energy (${e}%) paired with abstract intuition (${n}%) shows whether you brainstorm out loud or process patterns quietly first.`,
          bullets: [
            e >= 50 ? "Gains momentum from lively back-and-forth conversations." : "Recharges best with quiet solo reflection before big group plans.",
            n >= 50 ? "Naturally drawn to future possibilities and hidden patterns." : "Anchors trust in concrete evidence and observable follow-through.",
          ],
        },
        {
          title: "Decision Style & Structure Trade-offs",
          badge: `${t >= 50 ? "Analytical" : "Values-Led"} × ${j >= 50 ? "Structured" : "Adaptive"}`,
          summary: `Logic-vs-empathy (${t}%) and structure-vs-spontaneity (${j}%) govern how you resolve disagreements and plan shared life.`,
          bullets: [
            t >= 50 ? "Strength: clear, objective problem-solving. Trade-off: remember to validate feelings before fixing." : "Strength: warm relational empathy. Trade-off: keep boundaries crisp when saying no.",
            j >= 50 ? "Strength: reliable planning and closure. Trade-off: leave room for unplanned detours." : "Strength: playful adaptability. Trade-off: confirm key logistics early for structured partners.",
          ],
        },
      ],
    };
  }

  // 2. IQ / Reasoning Test
  if (slug === "big-five-personality-profile") {
    return {
      lensTitle: "Reasoning & Cognitive Trait Breakdown",
      lensSubtitle: "Separate reasoning tendencies, response breakdown, and transparent scope limits",
      disclaimerNote:
        "This assessment measures self-reported cognitive and temperament tendencies — it is NOT a standardized or clinically validated IQ score.",
      cards: [
        {
          title: "Strongest Cognitive & Behavioral Tendencies",
          badge: top ? `${top.label} ${top.score}%` : undefined,
          summary:
            "Inspecting each reasoning and temperament band separately reveals where you lean into pattern exploration, structured execution, or emotional steadiness.",
          bullets: sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}% (${d.answeredCount} items answered)`),
        },
        {
          title: "Accuracy & Interpretation Guardrails",
          badge: `${result.coveragePercent}% coverage`,
          summary:
            "Self-report reasoning quizzes reflect habits and curiosity rather than timed psychometric intelligence testing.",
          bullets: [
            "Not a validated clinical IQ score: use these bands to understand thinking preferences rather than cognitive ranking.",
            bottom ? `Lowest self-reported band: ${bottom.label} (${bottom.score}%) — often a deliberate trade-off rather than a weakness.` : "Complete all items for full category coverage.",
          ],
        },
        {
          title: "Answer Explanations & Item Evidence",
          badge: `${result.answeredCount} items scored`,
          summary:
            "Each category score comes directly from how strongly you endorsed or pushed back against specific reasoning and habit statements.",
          bullets: [
            ...(top?.contributors.slice(0, 2).map((c) => `High signal (${c.enjoymentLabel}): "${c.prompt.slice(0, 72)}${c.prompt.length > 72 ? "..." : ""}"`) ?? []),
            "Open the Full Question & Answer Breakdown below to review every individual item explanation and weight.",
          ],
        },
      ],
    };
  }

  // 3. Partner Compatibility & Attachment
  if (slug === "attachment-style-discovery") {
    const reas = byKey("reassurance")?.score;
    const auto = byKey("autonomy")?.score;
    const trust = byKey("trust")?.score;
    const comm = byKey("sexual_communication")?.score ?? byKey("direct_needs")?.score;
    return {
      lensTitle: "Attachment Triggers & Partner Blueprint",
      lensSubtitle: "Emotional triggers, reassurance vs. autonomy patterns, and essential vs. flexible partner needs",
      cards: [
        {
          title: "Triggers, Reassurance & Independence",
          badge:
            reas !== undefined && auto !== undefined
              ? `${reas}% Reassurance · ${auto}% Autonomy`
              : undefined,
          summary:
            "How you react to silence, mixed signals, or sudden closeness shapes early dating chemistry and long-term trust.",
          bullets: [
            reas !== undefined && reas >= 65
              ? "Emotional trigger: unexplained distance or inconsistent texting spikes stress quickly — explicit reassurance calms the loop."
              : "Emotional trigger: feeling pressured or micromanaged drains attraction faster than occasional quiet stretches.",
            auto !== undefined && auto >= 65
              ? "Independence pattern: you stay most affectionate when personal hobbies and solo time stay protected."
              : "Closeness pattern: frequent check-ins and shared routines deepen trust naturally.",
            trust !== undefined ? `Trust baseline: ${trust}% self-reported comfort leaning on a partner.` : "Openness and predictable follow-through anchor your trust.",
          ],
        },
        {
          title: "Essential Needs vs. Flexible Preferences",
          badge: comm !== undefined ? `${comm}% Communication` : undefined,
          summary:
            "Separating non-negotiable relationship needs from flexible preferences makes partner matching far more accurate.",
          bullets: [
            ...(result.idealPartner.whatMattersMost.slice(0, 2).map((m) => `Priority: ${m.title}`) || []),
            "Complementary fit: look for a partner whose pacing soothes your triggers rather than mirroring them.",
          ],
        },
      ],
    };
  }

  // 4. Love Language Test
  if (slug === "love-affection-preferences") {
    return {
      lensTitle: "Giving vs. Receiving Affection Map",
      lensSubtitle: "Preferred affection channels, frequency expectations, and situational warmth",
      cards: [
        {
          title: "Primary Affection Channels",
          badge: top ? `Lead: ${top.label} (${top.score}%)` : undefined,
          summary:
            "How you feel most loved does not always match how you naturally show love — naming both prevents missed signals.",
          bullets: sorted.slice(0, 3).map((d, i) => `#${i + 1} ${d.label}: ${d.score}%`),
        },
        {
          title: "Frequency & Situational Preferences",
          summary:
            "Stress, public settings, and quiet weekends shift which kind of affection lands best.",
          bullets: [
            top ? `Everyday signal: small, frequent doses of ${top.label.toLowerCase()} matter more than rare grand gestures.` : "Ask your partner which small daily gesture means the most.",
            bottom ? `Lower priority channel (${bottom.label}: ${bottom.score}%): clarify if this is neutral or something you prefer less often.` : "Compare giving vs. receiving preferences directly with your partner.",
          ],
        },
      ],
    };
  }

  // 5. BDSM & Bondage Test
  if (slug === "bdsm-power-dynamics-test") {
    const roles = (result.roleRankings || []).slice(0, 4);
    const limits = result.whatYouAreInto?.dealbreakersAndLimits || [];
    const curious = result.whatYouAreInto?.curiousExplorations || [];
    return {
      lensTitle: "BDSM Roles, Intensity, Curiosity & Boundary Matrix",
      lensSubtitle: "Separates preferred roles, intensity appetite, open curiosities, lived experience, and firm limits",
      cards: [
        {
          title: "Preferred Roles & Control Polarity",
          badge: roles[0] ? `${roles[0].label} ${roles[0].percent}%` : undefined,
          summary:
            "Power dynamics work best when role preferences (guiding, following, switching) are kept distinct from intensity or experience.",
          bullets:
            roles.length > 0
              ? roles.map((r) => `${r.label}: ${r.percent}%`)
              : sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}%`),
        },
        {
          title: "Curiosity, Check-Ins & Hard Boundaries",
          badge: `${limits.length} boundary · ${curious.length} curious`,
          summary:
            "Curiosity never implies automatic consent, and firm boundaries stay strictly protected in every partner match.",
          bullets: [
            `Open curiosities flagged for calm discussion: ${curious.length}`,
            `Firm limits / low-interest guardrails: ${limits.length}`,
            byKey("checkins") ? `Communication & check-in priority: ${byKey("checkins")!.score}%` : "Agree on safewords and aftercare before raising intensity.",
          ],
        },
      ],
    };
  }

  // 6. Freak Test (Kinks)
  if (slug === "sexual-interests-curiosity-map") {
    const turnOns = result.whatYouAreInto?.coreTurnOns || [];
    const wantMore = result.whatYouAreInto?.wantMoreOf || [];
    const limits = result.whatYouAreInto?.dealbreakersAndLimits || [];
    return {
      lensTitle: "Kink Distribution & Desire-vs-Experience Analysis",
      lensSubtitle: "Maps preference clusters, standout turn-ons, untapped desires, and clear limits",
      cards: [
        {
          title: "Preference Distribution & Top Interests",
          badge: `${turnOns.length} standout interests`,
          summary:
            "Instead of a single 'kinky vs. vanilla' score, your answers reveal exact clusters where curiosity and excitement concentrate.",
          bullets:
            turnOns.length > 0
              ? turnOns.slice(0, 4).map((t) => `${t.shortLabel} (${t.answerLabel})`)
              : sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}%`),
        },
        {
          title: "Desire vs. Lived Experience Gaps",
          badge: `${wantMore.length} untapped · ${limits.length} limits`,
          summary:
            "Separating what you crave from what you have already tried highlights the easiest, highest-reward ideas to discuss next.",
          bullets: [
            ...(wantMore.slice(0, 2).map((w) => `Want more of: ${w.shortLabel}`) || []),
            wantMore.length === 0 ? "Your rated interests align closely with your reported comfort zone." : "Treat high-desire / low-experience items as invitations for playful talk, never obligations.",
          ],
        },
      ],
    };
  }

  // 7. Secret Sex Fantasies Test
  if (slug === "fantasy-catalog") {
    return {
      lensTitle: "Fantasy Themes: Imagination vs. Real-World Comfort",
      lensSubtitle: "Distinguishes recurring mental themes from activities you actually want to try offline",
      cards: [
        {
          title: "Recurring Fantasy Themes",
          badge: top ? `${top.label} (${top.score}%)` : undefined,
          summary:
            "Fantasies often reflect emotional themes (attention, novelty, surrender, storytelling) more than literal checklists.",
          bullets: sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}% resonance`),
        },
        {
          title: "Mind vs. Reality Boundary",
          summary:
            "Enjoying a fantasy in your head does not mean you have to want it in real life — keeping that distinction explicit makes sharing fantasies much safer.",
          bullets: [
            "Bucket fantasies into: 'Keep in imagination', 'Talk about during intimacy', and 'Interested in trying safely'.",
            `Private mutual reveals protect every fantasy until both partners explicitly opt in.`,
          ],
        },
      ],
    };
  }

  // 8. Husband / Wife Test (Long-Term Dynamic Vision)
  if (slug === "long-term-dynamic-vision") {
    return {
      lensTitle: "Long-Term Partnership & Domestic Alignment",
      lensSubtitle: "Emotional support, shared responsibility, reliability, and day-to-day life expectations",
      cards: [
        {
          title: "Household Rhythm, Roles & Reliability",
          badge: top ? `${top.label} ${top.score}%` : undefined,
          summary:
            "Long-term happiness relies less on peak romance and more on how two people handle ordinary weekdays, responsibilities, and stress.",
          bullets: sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}%`),
        },
        {
          title: "Long-Term Expectations to Align Early",
          summary:
            "Compare this report with a partner to check practical fit around autonomy, shared workload, and flexibility when life plans shift.",
          bullets: [
            byKey("independence") ? `Independence within partnership: ${byKey("independence")!.score}%` : "Clarify solo time vs. couple routines.",
            byKey("flexibility") ? `Adaptability during life changes: ${byKey("flexibility")!.score}%` : "Discuss how you divide emotional and logistical load.",
          ],
        },
      ],
    };
  }

  // 9. Icks & Dealbreakers Test
  if (slug === "relationship-dealbreakers-boundaries") {
    const limits = result.whatYouAreInto?.dealbreakersAndLimits || [];
    return {
      lensTitle: "Mild Icks vs. True Relationship Dealbreakers",
      lensSubtitle: "Separates surface turn-offs from underlying value and boundary non-negotiables",
      cards: [
        {
          title: "Core Boundary Drivers",
          badge: top ? `Top sensitivity: ${top.label}` : undefined,
          summary:
            "Most strong 'icks' trace back to deeper values like reliability, autonomy, privacy, or respect for effort.",
          bullets: sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}% sensitivity`),
        },
        {
          title: "Mild Dislikes vs. Walk-Away Non-Negotiables",
          badge: `${limits.length} firm limits`,
          summary:
            "Knowing which reactions are negotiable quirks versus hard character boundaries saves months of second-guessing.",
          bullets: [
            ...(limits.slice(0, 2).map((l) => `Firm guardrail: ${l.shortLabel}`) || []),
            "Ask yourself: 'Is this a solvable communication habit, or a core values clash?'",
          ],
        },
      ],
    };
  }

  // 10. Fight / Red Flags Test
  if (slug === "conflict-communication-personality") {
    return {
      lensTitle: "Conflict Triggers, Escalation & Repair Profile",
      lensSubtitle: "Examines escalation habits, avoidance vs. accountability, apology style, and cool-down needs",
      cards: [
        {
          title: "Primary Friction Triggers & Escalation Habits",
          badge: top ? `Highest risk: ${top.label} (${top.score}%)` : undefined,
          summary:
            "Pinpointing your highest-scoring defensive habit lets you catch escalation in the first 60 seconds of a disagreement.",
          bullets: sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}%`),
        },
        {
          title: "Apology & Recovery Rhythm",
          summary:
            "Clean repair combines specific ownership (without scorekeeping) with an agreed recovery window.",
          bullets: [
            "Name your preferred recovery window upfront (e.g., '20-minute breather, then reconnect').",
            "Focus apologies on observable impact and one concrete change next time.",
          ],
        },
      ],
    };
  }

  // 11. Friendship / Emotional Availability Test
  if (slug === "emotional-availability-reflection") {
    return {
      lensTitle: "Friendship, Loyalty & Emotional Availability Analysis",
      lensSubtitle: "Social energy, loyalty, reliability, emotional awareness, and reciprocal vulnerability",
      cards: [
        {
          title: "Presence, Loyalty & Emotional Reciprocity",
          badge: top ? `Lead: ${top.label} (${top.score}%)` : undefined,
          summary:
            "Measures how readily you show up for others compared with how comfortably you let others show up for you.",
          bullets: sorted.slice(0, 4).map((d) => `${d.label}: ${d.score}%`),
        },
        {
          title: "Communication Frequency & Energy Balance",
          summary:
            "Great friendships and partnerships align on both depth and sustainable check-in cadence.",
          bullets: [
            byKey("capacity") ? `Emotional bandwidth & capacity: ${byKey("capacity")!.score}%` : "Notice when listening to everyone else leaves you drained.",
            "Practice initiating one honest ask for support instead of always playing the steady listener.",
          ],
        },
        {
          title: "Social Energy, Reliability & Warmth",
          badge: byKey("presence") ? `${byKey("presence")!.score}% Presence` : undefined,
          summary:
            "Steady reliability, light-hearted humor, and predictable follow-through build the safety that makes deeper sharing feel natural.",
          bullets: [
            byKey("reciprocity") ? `Reciprocal care balance: ${byKey("reciprocity")!.score}%` : "Balance checking in on friends with letting them check in on you.",
            "Signal your natural texting and hangout rhythm early so quiet stretches are never misread as distance.",
          ],
        },
      ],
    };
  }

  // 12. Tailored fallback for remaining active tests (Aftercare, Toys, Spicy WYR, Gay Test, Bias Check)
  return {
    lensTitle: `${result.assessmentTitle || "Specialized"} Deep-Dive Lens`,
    lensSubtitle: "Key dimensions, preference distribution, and practical takeaways grounded in your answers",
    cards: [
      {
        title: "Strongest Measured Signals",
        badge: top ? `${top.label} ${top.score}%` : undefined,
        summary:
          "Your highest-scoring themes highlight where your preferences are clearest and most consistent.",
        bullets: sorted.slice(0, 3).map((d) => `${d.label}: ${d.score}% (${d.answeredCount} items)`),
      },
      {
        title: "Most Selective or Context-Dependent Areas",
        badge: bottom ? `${bottom.label} ${bottom.score}%` : undefined,
        summary:
          "Lower or middle scores indicate boundaries, selectivity, or areas that depend heavily on trust and partner fit.",
        bullets: [
          bottom ? `${bottom.label}: ${bottom.score}%` : "Explore complementary tests to round out your profile.",
          "Use the Full Question & Answer Breakdown below to review every exact response.",
        ],
      },
    ],
  };
}
