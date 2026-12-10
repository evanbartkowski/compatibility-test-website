import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  builtInAssessments,
  getArchivedAssessmentBySlug,
  getAssessmentBySlug,
} from "@/data/assessments/catalog";
import {
  compareCodeToRoleScores,
  decodeCompareCode,
  encodeCompareCode,
} from "@/lib/assessment/compare-code";
import { compareRoleSets } from "@/lib/assessment/role-rankings";
import { scoreAssessmentSubmission } from "@/lib/assessment/scoring";
import {
  buildShareCardSvg,
  projectResultForSharing,
} from "@/lib/assessment/sharing";
import { createStoreAdapter } from "@/lib/server/store-adapter";
import {
  getAdminTelemetrySummary,
  recordFunnelEvent,
} from "@/lib/server/store";
import manifest from "@/app/manifest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Offline Partner Compare Codes (SF1)", () => {
  const personality = getAssessmentBySlug("big-five-personality-profile")!;
  const intimacy = getAssessmentBySlug("bdsm-power-dynamics-test")!;

  it("encodes and decodes summary scores without leaking raw answers or result IDs", () => {
    const firstQuestion = personality.questions[0];
    const scored = scoreAssessmentSubmission({
      assessment: personality,
      resultId: "sub_secret_owner_12345",
      mode: "complete",
      perspective: "primary",
      createdAt: "2026-12-08T00:00:00Z",
      answers: {
        [firstQuestion.id]: {
          questionId: firstQuestion.id,
          customValue: 6,
          updatedAt: "",
        },
      },
    });

    const code = encodeCompareCode(scored, { includeArchetype: true });
    expect(code.startsWith("SF1.")).toBe(true);
    expect(code).not.toContain("sub_secret_owner_12345");

    const decoded = decodeCompareCode(`Here is my code: ${code} !!`);
    expect(decoded).not.toBeNull();
    expect(decoded!.slug).toBe(personality.slug);
    expect(decoded!.items.length).toBeGreaterThan(0);
    expect(JSON.stringify(decoded)).not.toContain(firstQuestion.prompt);
    expect(JSON.stringify(decoded)).not.toContain("sub_secret_owner_12345");

    const roles = compareCodeToRoleScores(decoded!);
    const comparison = compareRoleSets(roles, roles);
    expect(comparison.score).toBe(100);
  });

  it("requires explicit sensitive confirmation for 18+ intimacy compare codes", () => {
    const q = intimacy.questions[0];
    const scored = scoreAssessmentSubmission({
      assessment: intimacy,
      resultId: "sub_bdsm_1",
      mode: "complete",
      perspective: "primary",
      createdAt: "2026-12-08T00:00:00Z",
      answers: {
        [q.id]: { questionId: q.id, customValue: 6, updatedAt: "" },
      },
    });

    expect(() => encodeCompareCode(scored)).toThrow(/sensitive/i);
    const allowed = encodeCompareCode(scored, { allowSensitive: true });
    expect(decodeCompareCode(allowed)?.slug).toBe(intimacy.slug);
  });

  it("rejects malformed or tampered compare codes cleanly", () => {
    expect(decodeCompareCode("SF1.not-valid-base64!!!")).toBeNull();
    expect(decodeCompareCode("random text")).toBeNull();
  });
});

describe("Viral Share Cards (Landscape + 9:16 Story)", () => {
  it("renders SoulFlame branding by default and supports 9:16 vertical story layout", () => {
    const testDef = getAssessmentBySlug("big-five-personality-profile")!;
    const q = testDef.questions[0];
    const scored = scoreAssessmentSubmission({
      assessment: testDef,
      resultId: "sub_story_1",
      mode: "complete",
      perspective: "primary",
      createdAt: "2026-12-08T00:00:00Z",
      answers: {
        [q.id]: { questionId: q.id, customValue: 7, updatedAt: "" },
      },
    });

    const summary = projectResultForSharing(scored, {
      dimensionKeys: [Object.keys(q.dimensionWeights)[0]],
      includeArchetype: true,
      includeAssessmentTitle: true,
      allowSensitive: true,
    });

    const landscapeSvg = buildShareCardSvg(summary);
    expect(landscapeSvg).toContain("SoulFlame");
    expect(landscapeSvg).toContain('width="1200"');

    const storySvg = buildShareCardSvg(summary, "SoulFlame", "story");
    expect(storySvg).toContain('width="1080" height="1920"');
    expect(storySvg).toContain("SoulFlame");
  });
});

describe("Cookieless Funnel Metrics, Pluggable Storage Adapter & Lazy Archives", () => {
  it("records zero-PII funnel counts in isolated storage and exposes them in admin telemetry", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "soulflame-funnel-"));
    try {
      vi.stubEnv("BETWEEN_US_DATA_DIR", tmpDir);
      recordFunnelEvent({ event: "assessment_viewed", slug: "big-five-personality-profile" });
      recordFunnelEvent({ event: "assessment_started", slug: "big-five-personality-profile" });
      recordFunnelEvent({ event: "page_advanced", slug: "big-five-personality-profile", pageIndex: 1 });
      recordFunnelEvent({ event: "assessment_completed", slug: "big-five-personality-profile" });
      recordFunnelEvent({ event: "share_card_exported", slug: "big-five-personality-profile" });
      recordFunnelEvent({ event: "compare_code_copied", slug: "big-five-personality-profile" });

      const summary = getAdminTelemetrySummary();
      expect(summary.storageBackend).toBe("file");
      const entry = summary.funnelMetrics["big-five-personality-profile"];
      expect(entry.views).toBe(1);
      expect(entry.starts).toBe(1);
      expect(entry.completions).toBe(1);
      expect(entry.shareExports).toBe(1);
      expect(entry.compareCodes).toBe(1);
      expect(entry.pageAdvances["p1"]).toBe(1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("validates firestore storage adapter configuration eagerly when enabled", () => {
    vi.stubEnv("BETWEEN_US_STORAGE_BACKEND", "firestore");
    vi.stubEnv("FIREBASE_PROJECT_ID", "");
    vi.stubEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "");
    vi.stubEnv("GOOGLE_APPLICATION_CREDENTIALS", "");
    vi.stubEnv("FIREBASE_SERVICE_ACCOUNT_JSON", "");
    vi.stubEnv("FIRESTORE_EMULATOR_HOST", "");

    const adapter = createStoreAdapter<Record<string, unknown>>();
    expect(adapter.mode).toBe("firestore");
    expect(() => adapter.read(() => ({}), (x) => x)).toThrow(/FIREBASE_PROJECT_ID/i);
  });

  it("resolves active and lazy-loaded archived catalog definitions cleanly", () => {
    expect(builtInAssessments.length).toBeGreaterThanOrEqual(16);
    const archived = getArchivedAssessmentBySlug(
      "emotional-availability-reflection",
      "3.0.0",
    );
    expect(archived?.version).toBe("3.0.0");
  });
});

describe("SEO Metadata, Sitemap, Robots & Brand Icon Assets", () => {
  it("generates crawlable robots.txt and redirect-free sitemap.xml covering all active tests", () => {
    const r = robots();
    const firstRule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    const allowed = Array.isArray(firstRule.allow) ? firstRule.allow : [firstRule.allow];
    const disallowed = Array.isArray(firstRule.disallow) ? firstRule.disallow : [firstRule.disallow];
    expect(allowed).toContain("/standards");
    expect(allowed).toContain("/compare");
    expect(allowed).toContain("/assess/");
    expect(disallowed).toContain("/results");
    expect(disallowed).toContain("/api/");
    expect(r.sitemap).toMatch(/\/sitemap\.xml$/);

    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/assessments"))).toBe(false);
    expect(urls.some((u) => u.endsWith("/standards"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/compare"))).toBe(true);
    for (const assessment of builtInAssessments) {
      expect(urls.some((u) => u.endsWith(`/assess/${assessment.slug}`))).toBe(true);
    }
  });

  it("publishes valid multi-size favicon.ico, Google Search PNG icons, and updated manifest", () => {
    const m = manifest();
    const srcs = (m.icons || []).map((i) => i.src);
    expect(srcs).toContain("/icon-48.png");
    expect(srcs).toContain("/icon-96.png");
    expect(srcs).toContain("/icon-192.png");
    expect(srcs).toContain("/icon-512.png");
    expect(srcs).not.toContain("/icon.svg");

    const root = process.cwd();
    const ico = fs.readFileSync(path.join(root, "public", "favicon.ico"));
    expect(ico.readUInt16LE(2)).toBe(1); // ICO type
    expect(ico.readUInt16LE(4)).toBe(3); // 16, 32, 48 frames

    for (const rel of [
      "public/logo-mark.png",
      "public/icon-16.png",
      "public/icon-32.png",
      "public/icon-48.png",
      "public/icon-96.png",
      "public/icon-192.png",
      "public/icon-512.png",
      "public/apple-touch-icon.png",
      "public/og-image.png",
      "src/app/icon.png",
      "src/app/apple-icon.png",
    ]) {
      const buf = fs.readFileSync(path.join(root, rel));
      expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    }
    expect(fs.existsSync(path.join(root, "src", "app", "icon.svg"))).toBe(false);
  });
});
