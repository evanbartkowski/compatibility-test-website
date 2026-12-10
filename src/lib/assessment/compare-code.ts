import type { ScoredAssessmentResult } from "./types";
import type { RoleScore } from "./role-rankings";

export const COMPARE_CODE_PREFIX = "SF1.";
const MAX_COMPARE_CODE_LENGTH = 4096;

export interface CompareCodePayload {
  v: 1;
  slug: string;
  title: string;
  version: string;
  archetype?: string;
  items: Array<{
    key: string;
    label: string;
    group: string;
    score: number;
    answeredCount: number;
  }>;
}

export interface EncodeCompareCodeOptions {
  allowSensitive?: boolean;
  includeArchetype?: boolean;
  maxItems?: number;
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === "function"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded: string): string {
  const padded = encoded
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
  if (typeof atob === "function") {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return Buffer.from(padded, "base64").toString("utf-8");
}

/**
 * Encodes ONLY summary category or role percentages into a portable offline compare code.
 * Never includes raw answers, notes, boundaries, result IDs, or personal identifiers.
 */
export function encodeCompareCode(
  result: ScoredAssessmentResult,
  options: EncodeCompareCodeOptions = {},
): string {
  const sensitive =
    Boolean(result.adultsOnly) ||
    result.assessmentCategory === "sexuality-intimacy";
  if (sensitive && !options.allowSensitive) {
    throw new Error(
      "Confirm that you want to include selected sensitive summary scores in this compare code.",
    );
  }

  const maxItems = Math.max(1, Math.min(24, options.maxItems ?? 18));
  const rawItems =
    result.roleRankings && result.roleRankings.length > 0
      ? result.roleRankings
          .filter((r) => r.answeredCount > 0)
          .slice(0, maxItems)
          .map((r) => ({
            key: r.key.slice(0, 48),
            label: r.label.slice(0, 64),
            group: (r.group || "Role").slice(0, 40),
            score: Math.round(Math.max(0, Math.min(100, r.percent))),
            answeredCount: Math.max(1, Math.round(r.answeredCount)),
          }))
      : result.radar
          .filter((d) => d.answeredCount > 0)
          .slice(0, maxItems)
          .map((d) => ({
            key: d.dimension.slice(0, 48),
            label: d.label.slice(0, 64),
            group: "Category",
            score: Math.round(Math.max(0, Math.min(100, d.score))),
            answeredCount: Math.max(1, Math.round(d.answeredCount)),
          }));

  if (rawItems.length === 0) {
    throw new Error(
      "Answer at least one scored question before generating a compare code.",
    );
  }

  const payload: CompareCodePayload = {
    v: 1,
    slug: result.assessmentSlug.slice(0, 80),
    title: (result.assessmentTitle || result.assessmentSlug).slice(0, 90),
    version: result.assessmentVersion.slice(0, 24),
    ...(options.includeArchetype && result.profile?.archetypeName
      ? { archetype: result.profile.archetypeName.slice(0, 80) }
      : {}),
    items: rawItems,
  };

  return `${COMPARE_CODE_PREFIX}${toBase64Url(JSON.stringify(payload))}`;
}

export function extractCompareCodeToken(raw: string): string | null {
  const match = raw.trim().match(/SF1\.[A-Za-z0-9_-]{16,4096}/);
  return match ? match[0] : null;
}

export function decodeCompareCode(raw: string): CompareCodePayload | null {
  const token = extractCompareCodeToken(raw);
  if (!token || token.length > MAX_COMPARE_CODE_LENGTH) {
    return null;
  }
  try {
    const json = fromBase64Url(token.slice(COMPARE_CODE_PREFIX.length));
    const parsed = JSON.parse(json) as Partial<CompareCodePayload>;
    if (
      parsed.v !== 1 ||
      typeof parsed.slug !== "string" ||
      !parsed.slug ||
      typeof parsed.title !== "string" ||
      !parsed.title ||
      typeof parsed.version !== "string" ||
      !Array.isArray(parsed.items) ||
      parsed.items.length === 0 ||
      parsed.items.length > 32
    ) {
      return null;
    }

    const items: CompareCodePayload["items"] = [];
    for (const item of parsed.items) {
      if (
        !item ||
        typeof item.key !== "string" ||
        typeof item.label !== "string" ||
        typeof item.score !== "number" ||
        !Number.isFinite(item.score)
      ) {
        return null;
      }
      items.push({
        key: item.key.slice(0, 48),
        label: item.label.slice(0, 64),
        group: typeof item.group === "string" ? item.group.slice(0, 40) : "Category",
        score: Math.round(Math.max(0, Math.min(100, item.score))),
        answeredCount:
          typeof item.answeredCount === "number" && item.answeredCount > 0
            ? Math.round(item.answeredCount)
            : 1,
      });
    }

    return {
      v: 1,
      slug: parsed.slug.slice(0, 80),
      title: parsed.title.slice(0, 90),
      version: parsed.version.slice(0, 24),
      ...(typeof parsed.archetype === "string" && parsed.archetype
        ? { archetype: parsed.archetype.slice(0, 80) }
        : {}),
      items,
    };
  } catch {
    return null;
  }
}

export function compareCodeToRoleScores(payload: CompareCodePayload): RoleScore[] {
  return payload.items.map((item) => ({
    key: item.key,
    label: item.label,
    group: item.group,
    percent: item.score,
    answeredCount: item.answeredCount,
    you: "",
    try: [],
  }));
}
