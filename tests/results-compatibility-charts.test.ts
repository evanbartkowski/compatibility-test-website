import { describe, expect, it } from "vitest";
import {
  builtInAssessments as liveAssessments,
  getArchivedAssessmentBySlug,
  versionTwoAssessments as builtInAssessments,
} from "@/data/assessments/catalog";
import { intimacyPartnerPreferencesAssessment } from "@/data/assessments/intimacy-partner-preferences";
import { scoreAssessmentSubmission } from "@/lib/assessment/scoring";
import { computeCoupleCompatibility } from "@/lib/assessment/compatibility";
import {
  buildPersonalizedAnalysis,
  buildSpecializedAssessmentAnalysis,
} from "@/lib/assessment/personalized-analysis";
import {
  analyzeFilterImpacts,
  defaultFilters,
  estimate,
  unrestrictedFilters,
} from "@/components/standards/standards-model";
import { analyzePersonalVsCommunity } from "@/components/charts/PersonalVsCommunityChart";
import type { CommunityDimensionComparison } from "@/lib/assessment/community";
import type {
  AssessmentDefinition,
  QuestionAnswer,
  SharingPreferences,
} from "@/lib/assessment/types";

const fullSharing: SharingPreferences = {
  shareCategoryScores: true,
  shareAlignedHighlights: true,
  shareComplementaryHighlights: true,
  shareSharedCuriosities: true,
  shareHighLevelBoundariesWithoutDetails: true,
  neverExposeRawPrivateAnswers: true,
};

function makeAnswer(
  questionId: string,
  partial: Partial<QuestionAnswer>,
): QuestionAnswer {
  return {
    questionId,
    updatedAt: "2026-12-08T00:00:00.000Z",
    ...partial,
  };
}

function buildVariedAnswers(
  assessment: AssessmentDefinition,
  perDimension?: Record<string, number>,
): Record<string, QuestionAnswer> {
  const answers: Record<string, QuestionAnswer> = {};
  assessment.questions.forEach((q, idx) => {
    const dimKey = Object.keys(q.dimensionWeights || {})[0];
    const target = dimKey && perDimension?.[dimKey] !== undefined
      ? perDimension[dimKey]
      : idx % 3 === 0
        ? 5
        : idx % 3 === 1
          ? 4
          : 2;

    if (q.inputType === "rating_scale" || q.inputType === "slider") {
      const min = q.scaleConfig?.min ?? q.sliderConfig?.min ?? 1;
      const max = q.scaleConfig?.max ?? q.sliderConfig?.max ?? 5;
      const ratio = (target - 1) / 4;
      const val = Math.round(min + ratio * (max - min));
      answers[q.id] = makeAnswer(q.id, {
        customValue: val,
        importance: idx % 4 === 0 ? "essential" : "important",
      });
    } else if (q.inputType === "curiosity_map") {
      answers[q.id] = makeAnswer(q.id, {
        curiosityLevel:
          idx % 4 === 0
            ? "very_interested"
            : idx % 4 === 1
              ? "curious_uncertain"
              : idx % 4 === 2
                ? "not_interested"
                : "firm_boundary",
        importance: idx % 3 === 0 ? "essential" : "nice_to_have",
      });
    } else if (
      (q.inputType === "multiple_choice" ||
        q.inputType === "situational" ||
        q.inputType === "forced_choice") &&
      q.options?.length
    ) {
      const opt = q.options[idx % q.options.length];
      answers[q.id] = makeAnswer(q.id, {
        customValue: opt.value,
        importance: "important",
      });
    } else {
      answers[q.id] = makeAnswer(q.id, {
        enjoyment: target as 1 | 2 | 3 | 4 | 5,
        experienceFrequency: q.supportsExperienceFrequency ? 2 : undefined,
        importance: idx % 4 === 0 ? "essential" : "important",
        firmBoundary: target === 1,
      });
    }
  });
  return answers;
}

describe("Personalized Analysis & Specialized Per-Assessment Modules", () => {
  it("generates answer-backed contrast for Emotional Availability (high awareness vs. lower expressing needs)", () => {
    const assessment = builtInAssessments.find(
      (a) => a.slug === "emotional-availability-reflection",
    )!;
    const answers = buildVariedAnswers(assessment, {
      awareness: 5,
      presence: 5,
      reciprocity: 5,
      openness: 2,
      capacity: 4,
    });
    const scored = scoreAssessmentSubmission({
      resultId: "ea-1",
      assessment,
      mode: "complete",
      perspective: "primary",
      answers,
    });

    const analysis = buildPersonalizedAnalysis(scored);
    expect(analysis.subDimensions.length).toBeGreaterThan(0);
    expect(analysis.strongestPattern.citations.length).toBeGreaterThan(0);
    expect(analysis.interestingContrast.text.toLowerCase()).toContain(
      "listening",
    );
    expect(analysis.idealPartnerCharacteristics.length).toBeGreaterThanOrEqual(2);
    expect(analysis.personalRecommendation.length).toBeGreaterThan(20);

    const specialized = buildSpecializedAssessmentAnalysis(scored);
    expect(specialized.lensTitle).toMatch(/Friendship|Emotional/i);
    expect(specialized.cards.length).toBeGreaterThanOrEqual(3);
  });

  it("includes explicit non-validated-IQ guardrail on the IQ Test specialized analysis", () => {
    const assessment = builtInAssessments.find(
      (a) => a.slug === "big-five-personality-profile",
    )!;
    const scored = scoreAssessmentSubmission({
      resultId: "iq-1",
      assessment,
      mode: "complete",
      perspective: "primary",
      answers: buildVariedAnswers(assessment),
    });

    const specialized = buildSpecializedAssessmentAnalysis(scored);
    expect(specialized.disclaimerNote).toBeDefined();
    expect(specialized.disclaimerNote!.toLowerCase()).toContain("iq");
    expect(specialized.cards.length).toBeGreaterThanOrEqual(3);
  });

  it("produces specialized non-generic analyses across all active assessments", () => {
    for (const assessment of builtInAssessments) {
      const scored = scoreAssessmentSubmission({
        resultId: `res-${assessment.slug}`,
        assessment,
        mode: "complete",
        perspective: "primary",
        answers: buildVariedAnswers(assessment),
      });
      const analysis = buildPersonalizedAnalysis(scored);
      const specialized = buildSpecializedAssessmentAnalysis(scored);

      expect(analysis.headlineTitle.length, assessment.slug).toBeGreaterThan(2);
      expect(analysis.personalRecommendation.length, assessment.slug).toBeGreaterThan(15);
      expect(specialized.cards.length, assessment.slug).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("Compatibility Scoring: Enthusiasm vs. Willingness & Fundamental Incompatibilities", () => {
  it("scores supportive willingness strictly lower than genuine mutual enthusiasm and reports enthusiasmSummary", () => {
    const primaryAnswers: Record<string, QuestionAnswer> = {
      comm_ask_preferences_before: makeAnswer("comm_ask_preferences_before", {
        enjoyment: 5,
        importance: "essential",
      }),
      dyn_partner_takes_lead: makeAnswer("dyn_partner_takes_lead", {
        enjoyment: 5,
        importance: "essential",
      }),
      phys_receiving_oral_enthusiasm: makeAnswer(
        "phys_receiving_oral_enthusiasm",
        {
          enjoyment: 5,
          importance: "important",
        },
      ),
      pace_extended_foreplay: makeAnswer("pace_extended_foreplay", {
        enjoyment: 5,
        importance: "important",
      }),
      comm_verbal_checkin: makeAnswer("comm_verbal_checkin", {
        enjoyment: 5,
        importance: "important",
      }),
    };

    const mutualEagerPartner: Record<string, QuestionAnswer> = Object.fromEntries(
      Object.keys(primaryAnswers).map((id) => [
        id,
        makeAnswer(id, {
          partnerWillingness: "enthusiastically_enjoy",
          importance: "important",
        }),
      ]),
    );

    const accommodatingPartner: Record<string, QuestionAnswer> = Object.fromEntries(
      Object.keys(primaryAnswers).map((id) => [
        id,
        makeAnswer(id, {
          partnerWillingness: "willing_if_partner_enjoys",
          importance: "nice_to_have",
        }),
      ]),
    );

    const eagerReport = computeCoupleCompatibility({
      compatibilityId: "eager-1",
      inviteId: "inv-e",
      assessment: intimacyPartnerPreferencesAssessment,
      mode: "quick",
      primaryAnswers,
      partnerAnswers: mutualEagerPartner,
      creatorSharing: fullSharing,
      partnerSharing: fullSharing,
    });

    const willingReport = computeCoupleCompatibility({
      compatibilityId: "willing-1",
      inviteId: "inv-w",
      assessment: intimacyPartnerPreferencesAssessment,
      mode: "quick",
      primaryAnswers,
      partnerAnswers: accommodatingPartner,
      creatorSharing: fullSharing,
      partnerSharing: fullSharing,
    });

    expect(eagerReport.overallScore).toBeGreaterThan(
      willingReport.overallScore + 12,
    );
    expect(eagerReport.enthusiasmSummary?.mutualEnthusiasmCount).toBe(5);
    expect(eagerReport.enthusiasmSummary?.supportiveWillingnessCount).toBe(0);
    expect(willingReport.enthusiasmSummary?.supportiveWillingnessCount).toBe(5);
    expect(willingReport.enthusiasmSummary?.note.toLowerCase()).toContain(
      "supportive willingness",
    );
  });

  it("keeps essential mismatches and boundary conflicts visibly surfaced even when other items align", () => {
    const primaryAnswers: Record<string, QuestionAnswer> = {
      comm_ask_preferences_before: makeAnswer("comm_ask_preferences_before", {
        enjoyment: 5,
        importance: "essential",
      }),
      comm_verbal_checkin: makeAnswer("comm_verbal_checkin", {
        enjoyment: 5,
        importance: "important",
      }),
      pace_extended_foreplay: makeAnswer("pace_extended_foreplay", {
        enjoyment: 5,
        importance: "important",
      }),
      pace_aftercare_affection: makeAnswer("pace_aftercare_affection", {
        enjoyment: 5,
        importance: "important",
      }),
      dyn_partner_takes_lead: makeAnswer("dyn_partner_takes_lead", {
        enjoyment: 5,
        importance: "essential",
      }),
      phys_receiving_oral_enthusiasm: makeAnswer(
        "phys_receiving_oral_enthusiasm",
        {
          enjoyment: 5,
          importance: "essential",
        },
      ),
    };

    const partnerAnswers: Record<string, QuestionAnswer> = {
      comm_ask_preferences_before: makeAnswer("comm_ask_preferences_before", {
        partnerWillingness: "enthusiastically_enjoy",
        importance: "essential",
      }),
      comm_verbal_checkin: makeAnswer("comm_verbal_checkin", {
        partnerWillingness: "enthusiastically_enjoy",
        importance: "important",
      }),
      pace_extended_foreplay: makeAnswer("pace_extended_foreplay", {
        partnerWillingness: "enthusiastically_enjoy",
        importance: "important",
      }),
      pace_aftercare_affection: makeAnswer("pace_aftercare_affection", {
        partnerWillingness: "enthusiastically_enjoy",
        importance: "important",
      }),
      dyn_partner_takes_lead: makeAnswer("dyn_partner_takes_lead", {
        partnerWillingness: "prefer_not_to",
        importance: "essential",
      }),
      phys_receiving_oral_enthusiasm: makeAnswer(
        "phys_receiving_oral_enthusiasm",
        {
          partnerWillingness: "firm_boundary",
          firmBoundary: true,
          importance: "essential",
        },
      ),
    };

    const report = computeCoupleCompatibility({
      compatibilityId: "fund-1",
      inviteId: "inv-f",
      assessment: intimacyPartnerPreferencesAssessment,
      mode: "quick",
      primaryAnswers,
      partnerAnswers,
      creatorSharing: fullSharing,
      partnerSharing: fullSharing,
    });

    expect(report.fundamentalIncompatibilities?.length).toBeGreaterThanOrEqual(2);
    const boundaryItem = report.fundamentalIncompatibilities?.find(
      (i) => i.severity === "boundary_conflict",
    );
    const essentialItem = report.fundamentalIncompatibilities?.find(
      (i) => i.severity === "essential_mismatch",
    );
    expect(boundaryItem).toBeDefined();
    // Privacy check: boundary item must not leak raw prompt wording
    expect(boundaryItem!.topic.toLowerCase()).not.toContain("oral");
    expect(essentialItem).toBeDefined();
    expect(essentialItem!.questionId).toBe("dyn_partner_takes_lead");
  });
});

describe("Delusional Standards Filter Impact & Comparative Chart Analytics", () => {
  it("identifies the tightest active filter and confirms relaxing it widens the dating pool", () => {
    const strictFilters = {
      ...defaultFilters,
      heightMin: 74, // 6'2"+ is very restrictive
      incomeMin: 150000,
      education: "grad",
    };
    const baseline = estimate(strictFilters);
    const impacts = analyzeFilterImpacts(strictFilters);

    expect(impacts.length).toBeGreaterThanOrEqual(4);
    expect(impacts[0].share).toBeLessThanOrEqual(impacts[1].share);
    expect(impacts[0].relaxMultiplier).toBeGreaterThan(1.5);

    const relaxed = estimate(impacts[0].relaxedFilters);
    expect(relaxed.share).toBeGreaterThan(baseline.share);

    const open = estimate(unrestrictedFilters("men"));
    expect(open.share).toBeGreaterThan(0.9);
  });

  it("flags unusual outlier scores, strongest/weakest patterns, and previous-attempt shifts", () => {
    const dims: CommunityDimensionComparison[] = [
      {
        dimension: "openness",
        label: "Openness",
        userScore: 91,
        communityMean: 62,
        percentile: 92,
        higherThanPercent: 90,
        respondentCount: 84,
        available: true,
        isSyntheticDemo: true,
        histogram: null,
      },
      {
        dimension: "independence",
        label: "Independence",
        userScore: 34,
        communityMean: 58,
        percentile: 12,
        higherThanPercent: 10,
        respondentCount: 84,
        available: true,
        isSyntheticDemo: true,
        histogram: null,
      },
      {
        dimension: "empathy",
        label: "Empathy",
        userScore: 65,
        communityMean: 63,
        percentile: 54,
        higherThanPercent: 52,
        respondentCount: 84,
        available: true,
        isSyntheticDemo: true,
        histogram: null,
      },
    ];

    const previousMock = {
      createdAt: "2026-10-01T00:00:00.000Z",
      radar: [
        { dimension: "openness", label: "Openness", score: 75, answeredCount: 5, contributors: [] },
        { dimension: "independence", label: "Independence", score: 36, answeredCount: 5, contributors: [] },
        { dimension: "empathy", label: "Empathy", score: 64, answeredCount: 5, contributors: [] },
      ],
    } as unknown as Parameters<typeof analyzePersonalVsCommunity>[1];

    const analyzed = analyzePersonalVsCommunity(dims, previousMock);
    expect(analyzed.strongest?.dimension).toBe("openness");
    expect(analyzed.weakest?.dimension).toBe("independence");
    expect(analyzed.unusualRows.map((r) => r.dimension)).toEqual([
      "openness",
      "independence",
    ]);
    expect(analyzed.unusualRows[0].unusualExplanation).toContain("+29");
    expect(analyzed.biggestShift?.dimension).toBe("openness");
    expect(analyzed.biggestShift?.deltaFromPrevious).toBe(16);
  });

  it("differentiates two users who achieve the exact same 50% average via steady vs. context-dependent answers and preserves archived versions", () => {
    const mbti = liveAssessments.find(
      (a) => a.slug === "myers-briggs-type-test",
    )!;
    expect(mbti.version).toBe("2.0.0");
    const archivedMbti = getArchivedAssessmentBySlug(
      "myers-briggs-type-test",
      "1.0.0",
    );
    expect(archivedMbti?.version).toBe("1.0.0");
    expect(archivedMbti?.questions[0].id).not.toBe(mbti.questions[0].id);

    const archivedAttachment = getArchivedAssessmentBySlug(
      "attachment-style-discovery",
      "6.0.0",
    );
    const liveAttachment = liveAssessments.find(
      (a) => a.slug === "attachment-style-discovery",
    )!;
    expect(liveAttachment.version).toBe("7.0.0");
    expect(archivedAttachment?.version).toBe("6.0.0");
    expect(archivedAttachment?.questions[0].id).not.toBe(
      liveAttachment.questions[0].id,
    );

    const archivedMarriage = getArchivedAssessmentBySlug(
      "long-term-dynamic-vision",
      "3.0.0",
    );
    const liveMarriage = liveAssessments.find(
      (a) => a.slug === "long-term-dynamic-vision",
    )!;
    expect(liveMarriage.version).toBe("4.0.0");
    expect(archivedMarriage?.version).toBe("3.0.0");

    // Verify zero em-dashes in the 8 deeply revised banks
    const revisedSlugs = [
      "big-five-personality-profile",
      "emotional-availability-reflection",
      "attachment-style-discovery",
      "love-affection-preferences",
      "conflict-communication-personality",
      "relationship-dealbreakers-boundaries",
      "long-term-dynamic-vision",
      "myers-briggs-type-test",
    ];
    for (const slug of revisedSlugs) {
      const a = liveAssessments.find((item) => item.slug === slug)!;
      expect(
        a.questions.every((q) => !q.prompt.includes("—")),
        `${slug} should not contain em-dashes`,
      ).toBe(true);
    }

    // Two users with identical 50% average on extraversion:
    // User A answers 4 (middle) on every item; User B alternates 7 and 1 (polarized situational split)
    const extQs = mbti.questions.filter((q) => q.sectionId === "extraversion");
    const steadyAnswers: Record<string, QuestionAnswer> = {};
    const polarizedAnswers: Record<string, QuestionAnswer> = {};
    extQs.forEach((q, idx) => {
      steadyAnswers[q.id] = makeAnswer(q.id, { customValue: 4 });
      // Pick raw values so after reverse-scoring half score 100 and half score 0
      const targetHigh = idx % 2 === 0;
      const rawVal = q.reverseScored ? (targetHigh ? 1 : 7) : targetHigh ? 7 : 1;
      polarizedAnswers[q.id] = makeAnswer(q.id, { customValue: rawVal });
    });

    const steadyScored = scoreAssessmentSubmission({
      resultId: "steady-user",
      assessment: mbti,
      mode: "complete",
      perspective: "primary",
      answers: steadyAnswers,
    });
    const polarizedScored = scoreAssessmentSubmission({
      resultId: "polarized-user",
      assessment: mbti,
      mode: "complete",
      perspective: "primary",
      answers: polarizedAnswers,
    });

    const steadyAnalysis = buildPersonalizedAnalysis(steadyScored);
    const polarizedAnalysis = buildPersonalizedAnalysis(polarizedScored);

    expect(steadyAnalysis.withinCategoryPatterns[0]?.patternType).toBe(
      "consistent_baseline",
    );
    expect(polarizedAnalysis.withinCategoryPatterns[0]?.patternType).toBe(
      "context_dependent",
    );
    expect(polarizedAnalysis.interestingContrast.text).not.toBe(
      steadyAnalysis.interestingContrast.text,
    );
  });
});
