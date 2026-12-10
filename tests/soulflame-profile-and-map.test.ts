import { describe, expect, it } from "vitest";
import { getAssessmentBySlug } from "@/data/assessments/catalog";
import { computeCoupleCompatibility } from "@/lib/assessment/compatibility";
import {
  buildIllustrativeRelationshipMap,
  buildRelationshipMapFromReport,
  buildRelationshipMapFromRoleCompare,
} from "@/lib/assessment/relationship-map";
import { compareRoleSets } from "@/lib/assessment/role-rankings";
import { scoreAssessmentSubmission } from "@/lib/assessment/scoring";
import {
  buildIllustrativeSoulFlameProfile,
  buildUnifiedSoulFlameProfile,
  SOULFLAME_ARCHETYPES,
  SOULFLAME_DIMENSIONS,
} from "@/lib/assessment/soulflame-profile";

describe("Signature SoulFlame Profile & 12-Part Personalized Insights", () => {
  it("defines 24 unique nonhierarchical archetypes across all 7 unified dimensions", () => {
    expect(SOULFLAME_ARCHETYPES.length).toBe(24);
    expect(SOULFLAME_DIMENSIONS.length).toBe(7);

    const ids = new Set(SOULFLAME_ARCHETYPES.map((a) => a.id));
    const names = new Set(SOULFLAME_ARCHETYPES.map((a) => a.name));
    expect(ids.size).toBe(24);
    expect(names.size).toBe(24);

    for (const arch of SOULFLAME_ARCHETYPES) {
      expect(arch.traits).toHaveLength(3);
      for (const dim of SOULFLAME_DIMENSIONS) {
        expect(arch.vector[dim.key]).toBeGreaterThanOrEqual(0);
        expect(arch.vector[dim.key]).toBeLessThanOrEqual(100);
      }
    }
  });

  it("synthesizes primary + secondary archetypes, coverage %, and all 12 traceable sections from real completed tests", () => {
    const attachment = getAssessmentBySlug("attachment-style-discovery")!;
    const love = getAssessmentBySlug("love-affection-preferences")!;
    const bigFive = getAssessmentBySlug("big-five-personality-profile")!;

    const scoreFull = (def: typeof attachment, val: number) =>
      scoreAssessmentSubmission({
        assessment: def,
        resultId: `sub_${def.slug}`,
        mode: "complete",
        perspective: "primary",
        createdAt: "2026-12-08T00:00:00Z",
        answers: Object.fromEntries(
          def.questions.map((q) => [
            q.id,
            { questionId: q.id, customValue: val, updatedAt: "" },
          ]),
        ),
      });

    const profile = buildUnifiedSoulFlameProfile([
      scoreFull(attachment, 6),
      scoreFull(love, 7),
      scoreFull(bigFive, 6),
    ]);

    expect(profile.completedAssessmentsCount).toBe(3);
    expect(profile.profileCoveragePercent).toBeGreaterThan(50);
    expect(profile.primaryArchetype).not.toBeNull();
    expect(profile.secondaryArchetype).not.toBeNull();
    expect(profile.combinationLabel).toContain("×");
    expect(profile.sections).toHaveLength(12);

    const sectionIds = profile.sections.map((s) => s.id);
    expect(sectionIds).toEqual([
      "core_identity",
      "hidden_complexity",
      "emotional_needs",
      "attraction_patterns",
      "relationship_needs",
      "blind_spots",
      "communication_guide",
      "stress_response",
      "growth_opportunities",
      "ideal_partner_profile",
      "personal_boundaries",
      "personal_roadmap",
    ]);

    // Every measured section must expose traceable "Why am I seeing this?" evidence
    const measuredSections = profile.sections.filter((s) => s.status === "measured");
    expect(measuredSections.length).toBeGreaterThanOrEqual(8);
    for (const sec of measuredSections) {
      expect(sec.evidence.length).toBeGreaterThan(0);
    }
  });

  it("never fabricates dimension scores or archetypes when no assessments are completed", () => {
    const empty = buildUnifiedSoulFlameProfile([]);
    expect(empty.completedAssessmentsCount).toBe(0);
    expect(empty.profileCoveragePercent).toBe(0);
    expect(empty.primaryArchetype).toBeNull();
    expect(empty.dimensions.every((d) => !d.measured && d.score === null)).toBe(true);

    const preview = buildIllustrativeSoulFlameProfile();
    expect(preview.isIllustrative).toBe(true);
    expect(preview.primaryArchetype?.name).toBe("The Passionate Guardian");
  });
});

describe("Comprehensive Relationship Map", () => {
  it("builds a full 7-module relationship map from a live CompatibilityReport", () => {
    const def = getAssessmentBySlug("attachment-style-discovery")!;
    const makeAnswers = (val: number) =>
      Object.fromEntries(
        def.questions.slice(0, 12).map((q) => [
          q.id,
          { questionId: q.id, customValue: val, updatedAt: "" },
        ]),
      );

    const sharing = {
      shareCategoryScores: true,
      shareAlignedHighlights: true,
      shareComplementaryHighlights: true,
      shareSharedCuriosities: true,
      shareHighLevelBoundariesWithoutDetails: true,
      neverExposeRawPrivateAnswers: true,
    };

    const report = computeCoupleCompatibility({
      compatibilityId: "cmp_map_test",
      inviteId: "inv_map_test",
      assessment: def,
      mode: "complete",
      primaryAnswers: makeAnswers(6),
      partnerAnswers: makeAnswers(4),
      creatorSharing: sharing,
      partnerSharing: sharing,
      createdAt: "2026-12-08T00:00:00Z",
    });

    const map = buildRelationshipMapFromReport(report);
    expect(map.isIllustrative).toBe(false);
    expect(map.partnerA.archetypeName).toBeTruthy();
    expect(map.partnerB.archetypeName).toBeTruthy();
    expect(map.mutualAttractionMap.length).toBeGreaterThan(0);
    expect(map.relationshipScenarios.length).toBeGreaterThanOrEqual(3);
    expect(map.conflictSimulations.length).toBeGreaterThanOrEqual(3);
    expect(map.futureAlignment.length).toBeGreaterThanOrEqual(4);
    expect(map.conversationGenerator.length).toBeGreaterThanOrEqual(4);
    expect(map.privateMutualReveals.consentProtected).toBe(true);
  });

  it("builds a local relationship map from offline SF1 role comparison and illustrative preview", () => {
    const mine = [
      { key: "romantic", label: "Romantic intensity", group: "Core", percent: 88, answeredCount: 5, you: "", try: [] },
      { key: "autonomy", label: "Independence", group: "Core", percent: 55, answeredCount: 5, you: "", try: [] },
    ];
    const theirs = [
      { key: "romantic", label: "Romantic intensity", group: "Core", percent: 72, answeredCount: 5, you: "", try: [] },
      { key: "autonomy", label: "Independence", group: "Core", percent: 82, answeredCount: 5, you: "", try: [] },
    ];
    const compare = compareRoleSets(mine, theirs);
    const localMap = buildRelationshipMapFromRoleCompare({
      mine,
      theirs,
      compareReport: compare,
      partnerTitle: "Partner B",
    });
    expect(localMap.isIllustrative).toBe(false);
    expect(localMap.counts.sharedStrengths).toBe(1);

    const illustrative = buildIllustrativeRelationshipMap();
    expect(illustrative.isIllustrative).toBe(true);
    expect(illustrative.counts.sharedStrengths).toBe(12);
    expect(illustrative.counts.complementaryTraits).toBe(8);
    expect(illustrative.counts.discussionTopics).toBe(4);
    expect(illustrative.counts.boundaryConflicts).toBe(1);
  });
});
