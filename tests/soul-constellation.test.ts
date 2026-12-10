import { describe, expect, it } from "vitest";
import { getAssessmentBySlug } from "@/data/assessments/catalog";
import { encodeCompareCode } from "@/lib/assessment/compare-code";
import {
  buildEvolutionTimeline,
  buildIllustrativePartnerOverlay,
  buildPartnerOverlayFromCompareCode,
  buildSoulConstellation,
  projectPoint3D,
} from "@/lib/assessment/constellation";
import { scoreAssessmentSubmission } from "@/lib/assessment/scoring";

describe("Your Soul Constellation", () => {
  const attachment = getAssessmentBySlug("attachment-style-discovery")!;
  const bigFive = getAssessmentBySlug("big-five-personality-profile")!;
  const love = getAssessmentBySlug("love-affection-preferences")!;

  const makeScored = (
    def: typeof attachment,
    val: number,
    createdAt: string,
  ) =>
    scoreAssessmentSubmission({
      assessment: def,
      resultId: `sub_${def.slug}_${createdAt}`,
      mode: "complete",
      perspective: "primary",
      createdAt,
      answers: Object.fromEntries(
        def.questions.map((q) => [
          q.id,
          { questionId: q.id, customValue: val, updatedAt: createdAt },
        ]),
      ),
    });

  it("illuminates more stars and filaments as additional assessments are completed", () => {
    const empty = buildSoulConstellation([]);
    expect(empty.illuminatedCount).toBe(0);
    expect(empty.totalStarCount).toBeGreaterThanOrEqual(17);

    const oneTest = buildSoulConstellation([
      makeScored(attachment, 6, "2026-11-01T00:00:00Z"),
    ]);
    const threeTests = buildSoulConstellation([
      makeScored(attachment, 6, "2026-11-01T00:00:00Z"),
      makeScored(bigFive, 6, "2026-11-15T00:00:00Z"),
      makeScored(love, 7, "2026-12-01T00:00:00Z"),
    ]);

    expect(oneTest.illuminatedCount).toBeGreaterThan(0);
    expect(threeTests.illuminatedCount).toBeGreaterThan(oneTest.illuminatedCount);
    expect(
      threeTests.stars.find((s) => s.id === "test:love-affection-preferences")
        ?.illuminated,
    ).toBe(true);
    expect(
      threeTests.stars.find((s) => s.id === "test:bdsm-power-dynamics-test")
        ?.illuminated,
    ).toBe(false);
  });

  it("builds a chronological evolution timeline and projects 3D coordinates cleanly", () => {
    const timeline = buildEvolutionTimeline([
      makeScored(love, 7, "2026-12-01T00:00:00Z"),
      makeScored(attachment, 6, "2026-11-01T00:00:00Z"),
    ]);

    expect(timeline).toHaveLength(2);
    expect(timeline[0].addedAssessmentSlug).toBe("attachment-style-discovery");
    expect(timeline[1].addedAssessmentSlug).toBe("love-affection-preferences");
    expect(timeline[1].constellation.illuminatedCount).toBeGreaterThanOrEqual(
      timeline[0].constellation.illuminatedCount,
    );

    for (const star of timeline[1].constellation.stars) {
      const pt = projectPoint3D(star.x3d, star.y3d, star.z3d, -0.3, 0.2, 300, 230, 175);
      expect(Number.isFinite(pt.x)).toBe(true);
      expect(Number.isFinite(pt.y)).toBe(true);
      expect(pt.scale).toBeGreaterThan(0);
    }
  });

  it("projects partner constellations from offline SF1 compare codes and illustrative overlays", () => {
    const partnerScored = makeScored(bigFive, 6, "2026-12-08T00:00:00Z");
    const code = encodeCompareCode(partnerScored, { includeArchetype: true });
    const overlay = buildPartnerOverlayFromCompareCode(code);

    expect(overlay).not.toBeNull();
    expect(overlay!.isIllustrative).toBe(false);
    expect(Object.keys(overlay!.dimensionScores).length).toBeGreaterThan(0);

    expect(buildPartnerOverlayFromCompareCode("invalid")).toBeNull();

    const illustrative = buildIllustrativePartnerOverlay();
    expect(illustrative.isIllustrative).toBe(true);
    expect(illustrative.dimensionScores.emotional_depth).toBe(84);
  });
});
