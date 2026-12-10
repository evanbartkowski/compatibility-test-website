"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  Flame,
  GitCompare,
  HeartHandshake,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { formatShortDate } from "@/lib/utils";
import { brandConfig } from "@/config/brand";
import {
  compareCodeToRoleScores,
  decodeCompareCode,
  encodeCompareCode,
} from "@/lib/assessment/compare-code";
import {
  buildRelationshipMapFromRoleCompare,
  type ComprehensiveRelationshipMap,
} from "@/lib/assessment/relationship-map";
import { RelationshipMapView } from "@/components/compatibility/RelationshipMapView";
import { trackFunnelEvent } from "@/lib/analytics/funnel";
import { compareRoleSets, type RoleScore } from "@/lib/assessment/role-rankings";
import { useSavedResults, type SavedResultEntry } from "@/lib/assessment/use-saved-results";
import { areHistoryResultsComparable } from "@/lib/assessment/definition";
import { PopulationComparison } from "./PopulationComparison";
import { CommunityAverages } from "./CommunityAverages";

interface ArchetypePreset {
  id: string;
  name: string;
  tagline: string;
  energy: string;
  scores: Record<string, number>;
  strengths: string[];
  growth: string[];
}

const ARCHETYPE_PRESETS: ArchetypePreset[] = [
  {
    id: "sensual-romantic",
    name: "The Sensual Romantic",
    tagline: "Slow-burn devotion, intense eye contact & full-body touch",
    energy: "Tender & Immersive",
    scores: {
      "Emotional Intimacy": 94,
      "Sensual Touch": 92,
      "Dirty Talk & Verbal": 68,
      "Power Dynamics": 45,
      "Adventure & Kink": 62,
    },
    strengths: [
      "Deep emotional safety and reassuring aftercare",
      "High attunement to partner breathing and non-verbal cues",
      "Unrushed pacing that turns ordinary touch into worship",
    ],
    growth: [
      "Can hesitate to initiate raw, unscripted primal urges",
      "Needs explicit verbal permission to explore darker kinks",
    ],
  },
  {
    id: "primal-switch",
    name: "The Primal Switch",
    tagline: "Fierce sexual energy, instinctive dominance & playful surrender",
    energy: "Raw & Electric",
    scores: {
      "Emotional Intimacy": 78,
      "Sensual Touch": 82,
      "Dirty Talk & Verbal": 88,
      "Power Dynamics": 95,
      "Adventure & Kink": 90,
    },
    strengths: [
      "High intensity, gripping physical connection and stamina",
      "Effortless transition between leading and being taken",
      "Zero embarrassment around breath control, hair pulling, or bondage",
    ],
    growth: [
      "Requires structured decompression after intense scenes",
      "Must calibrate force according to partner's sensitivity",
    ],
  },
  {
    id: "adventurous-explorer",
    name: "The Adventurous Explorer",
    tagline: "Curious, open-minded, excited by toys, scenes & wild fantasies",
    energy: "Playful & Bold",
    scores: {
      "Emotional Intimacy": 72,
      "Sensual Touch": 86,
      "Dirty Talk & Verbal": 82,
      "Power Dynamics": 76,
      "Adventure & Kink": 96,
    },
    strengths: [
      "Excited to test sex toys, restraints, and novel positions",
      "Candid communication without judgment or sexual shame",
      "Thrives on playful dilemmas and bucket list exploration",
    ],
    growth: [
      "May crave variety faster than a comfort-seeking partner",
      "Needs deliberate focus on slow, quiet intimacy nights",
    ],
  },
  {
    id: "devoted-guardian",
    name: "The Devoted Companion",
    tagline: "Steadfast loyalty, generous pleasure-giving & dependable warmth",
    energy: "Grounding & Generous",
    scores: {
      "Emotional Intimacy": 90,
      "Sensual Touch": 85,
      "Dirty Talk & Verbal": 74,
      "Power Dynamics": 60,
      "Adventure & Kink": 68,
    },
    strengths: [
      "Immense pleasure derived from getting their partner off",
      "Rock-solid consistency, presence, and post-sex cuddling",
      "Patient listener during boundary check-ins",
    ],
    growth: [
      "Sometimes forgets to voice their own secret desires",
      "Benefits from a partner who takes charge and spoils them back",
    ],
  },
];

export function CompareClient({ initialSubmissions }: { initialSubmissions?: SavedResultEntry[] } = {}) {
  const { submissions, ready, serverIds } = useSavedResults(initialSubmissions);
  const [activeTab, setActiveTab] = useState<"population" | "community" | "history" | "partner" | "archetype">("population");
  const [selectedSubA, setSelectedSubA] = useState<string>("");
  const [selectedSubB, setSelectedSubB] = useState<string>("");
  const [selectedArchetype, setSelectedArchetype] = useState<string>("primal-switch");
  const [partnerCodeInput, setPartnerCodeInput] = useState("");
  const [partnerComparisonResult, setPartnerComparisonResult] = useState<string | null>(null);
  const [partnerCompare, setPartnerCompare] = useState<ReturnType<typeof compareRoleSets> | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    // Check query params
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const a = sp.get("a");
      const b = sp.get("b");
      const view = sp.get("view");
      if (["population", "community", "history", "partner", "archetype"].includes(view || "")) setActiveTab(view as typeof activeTab);
      if (a) setSelectedSubA(a);
      if (b) {
        setSelectedSubB(b);
        setActiveTab("history");
      }
    }
  }, []);

  const subA = useMemo(
    () => submissions.find((s) => s.submissionId === selectedSubA) || submissions[0] || null,
    [submissions, selectedSubA],
  );

  const comparable = subA ? submissions.filter(s => s.submissionId !== subA.submissionId && areHistoryResultsComparable(s.result, subA.result)) : [];
  const historyB = comparable.find(s => s.submissionId === selectedSubB) || comparable[0] || null;

  const archetype = useMemo(
    () =>
      ARCHETYPE_PRESETS.find((a) => a.id === selectedArchetype) ||
      ARCHETYPE_PRESETS[0],
    [selectedArchetype],
  );

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}/couples`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch { setPartnerComparisonResult("Copy is unavailable. Open the partner invitation page directly."); }
  };

  const [myCompareCode, setMyCompareCode] = useState<string>("");
  const [allowSensitiveCode, setAllowSensitiveCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [myCodeError, setMyCodeError] = useState<string | null>(null);
  const [partnerMap, setPartnerMap] =
    useState<ComprehensiveRelationshipMap | null>(null);

  const handleGenerateMyCode = () => {
    if (!subA) {
      setMyCodeError("Complete and save a test first to create your compare code.");
      return;
    }
    setMyCodeError(null);
    const sensitive =
      Boolean(subA.result.adultsOnly) ||
      subA.result.assessmentCategory === "sexuality-intimacy";
    try {
      const code = encodeCompareCode(subA.result, {
        allowSensitive: !sensitive || allowSensitiveCode,
        includeArchetype: true,
      });
      setMyCompareCode(code);
    } catch (err) {
      setMyCodeError(
        err instanceof Error ? err.message : "Unable to create compare code.",
      );
    }
  };

  const handleCopyMyCode = async () => {
    if (!myCompareCode) return;
    try {
      await navigator.clipboard.writeText(myCompareCode);
      setCopiedCode(true);
      if (subA) {
        trackFunnelEvent({
          event: "compare_code_copied",
          slug: subA.assessmentSlug,
        });
      }
      setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      setMyCodeError("Copy is unavailable in this browser. Select the code text manually.");
    }
  };

  const handleParsePartnerCode = async () => {
    const raw = partnerCodeInput.trim();
    const mine = subA?.result.roleRankings?.length
      ? subA.result.roleRankings
      : subA?.result.radar.map((d) => ({
          key: d.dimension,
          label: d.label,
          group: "Your pattern",
          percent: d.score,
          answeredCount: d.answeredCount,
          you: "",
          try: [],
        })) || [];

    // 1. Offline / zero-backend SF1 Compare Code (works on static hosting too!)
    const decoded = decodeCompareCode(raw);
    if (decoded) {
      if (mine.length === 0) {
        setPartnerCompare(null);
        setPartnerComparisonResult(
          `Loaded ${decoded.title} summary code (${decoded.items.length} categories). Take or select your own saved result on this device to compare.`,
        );
        return;
      }
      const theirs = compareCodeToRoleScores(decoded);
      const report = compareRoleSets(mine, theirs);
      setPartnerCompare(report);
      setPartnerMap(
        buildRelationshipMapFromRoleCompare({
          mine,
          theirs,
          compareReport: report,
          partnerTitle: decoded.archetype || decoded.title,
        }),
      );
      setPartnerComparisonResult(
        `${decoded.title}${decoded.archetype ? ` (${decoded.archetype})` : ""}: alignment ${report.score}%. ${report.summary}`,
      );
      return;
    }

    // 2. Fallback to server-backed result ID lookup
    const id = raw.match(/sub_[A-Za-z0-9_-]{8,80}/)?.[0];
    if (!id) {
      setPartnerCompare(null);
      setPartnerMap(null);
      setPartnerComparisonResult(
        "Paste a partner SF1 compare code or your own saved result ID.",
      );
      return;
    }
    setPartnerCompare(null);
    setPartnerMap(null);
    try {
      const res = await fetch(`/api/results/${id}/profile`);
      if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) {
        setPartnerCompare(null);
        setPartnerComparisonResult(
          "This result is unavailable or belongs to another person. Ask your partner for their SF1 compare code or use a private partner invitation.",
        );
        return;
      }
      const data = await res.json();
      const theirs = (data.roles || []) as RoleScore[];
      if (mine.length === 0) {
        setPartnerCompare(null);
        setPartnerComparisonResult(
          `Found ${data.title}. Take or select your own saved result on this device to compare.`,
        );
        return;
      }
      const report = compareRoleSets(mine, theirs);
      setPartnerCompare(report);
      setPartnerComparisonResult(
        `${data.title}: fit ${report.score}%. ${report.summary}`,
      );
    } catch {
      setPartnerComparisonResult(
        "The comparison service could not be reached. Paste an offline SF1 compare code instead.",
      );
    }
  };

  // Archetypes are authored examples, separate from personal measurements.
  const subADimensions = useMemo(() => {
    return Object.entries(archetype.scores).map(([label, score]) => ({ label, score }));
  }, [archetype]);

  return (
    <div className="site-shell py-12 sm:py-16">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-plum)]/30 bg-[var(--accent-plum)]/10 px-3 py-1 text-xs font-medium text-[var(--accent-plum)]">
            <GitCompare size={12} className="text-[var(--accent-plum)]" />
            <span>Your results in context</span>
          </div>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-[var(--ink-primary)] sm:text-5xl">
            Compare
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
            Explore population statistics, compare your test scores, or see what has changed over time.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <ShieldCheck size={16} className="text-emerald-400" />
          <span>Local & Guest Ready</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-nav comparison-nav" role="group" aria-label="Comparison views">
        <button type="button" aria-pressed={activeTab === "population"} onClick={() => setActiveTab("population")}>General population</button>
        <button type="button" aria-pressed={activeTab === "community"} onClick={() => setActiveTab("community")}>Community averages</button>
        <button
          type="button"
          onClick={() => setActiveTab("archetype")}
          aria-pressed={activeTab === "archetype"}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
            activeTab === "archetype"
              ? "bg-[var(--accent-plum)] text-[var(--accent-plum-contrast)] shadow-lg"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          <Sparkles size={14} /> Example archetypes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("history")}
          aria-pressed={activeTab === "history"}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
            activeTab === "history"
              ? "bg-[var(--accent-plum)] text-[var(--accent-plum-contrast)] shadow-lg"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          <RotateCcw size={14} /> Compare Past Attempts ({submissions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("partner")}
          aria-pressed={activeTab === "partner"}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
            activeTab === "partner"
              ? "bg-[var(--accent-plum)] text-[var(--accent-plum-contrast)] shadow-lg"
              : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          }`}
        >
          <HeartHandshake size={14} /> Partner Compare & Invite
        </button>
      </div>

      {activeTab === "population" && <PopulationComparison />}
      {(activeTab === "community" || activeTab === "history" || activeTab === "partner") && <div className="comparison-result-select">
        {submissions.length > 0 ? <label className="form-field">Your result
          <select value={subA?.submissionId || ""} onChange={e => { setSelectedSubA(e.target.value); setSelectedSubB(""); }}>
            {submissions.map(s => <option key={s.submissionId} value={s.submissionId}>{s.result.assessmentTitle} · {formatShortDate(s.createdAt)} · {s.result.mode === "quick" ? "Quick" : "Full"}</option>)}
          </select>
        </label> : <div className="comparison-notice"><p role="status">{ready ? "Take a test to compare your scores." : "Loading your results…"}</p><Link href="/explore" className="button button-primary mt-4">Find a test</Link></div>}
      </div>}
      {activeTab === "community" && subA && <CommunityAverages key={subA.submissionId} entry={subA} serverSaved={serverIds.has(subA.submissionId)} />}

      {/* TAB 1: ARCHETYPE SIMULATOR */}
      {activeTab === "archetype" && (
        <div className="mt-8 space-y-8">
          <div className="rounded-3xl border bg-[var(--bg-elevated)] p-6 sm:p-8" style={{ borderColor: "var(--border-hairline)" }}>
            <h2 className="font-display text-2xl text-[var(--ink-primary)]">
              Explore example archetypes
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Authored illustrations of different preferences. These example scores do not measure your compatibility or the general population.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ARCHETYPE_PRESETS.map((arch) => (
                <button
                  key={arch.id}
                  type="button"
                  onClick={() => setSelectedArchetype(arch.id)}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    selectedArchetype === arch.id
                      ? "border-[var(--accent-plum)] bg-[var(--accent-plum)]/10 ring-1 ring-[var(--accent-plum)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--accent-plum)] uppercase tracking-wider">
                      {arch.energy}
                    </span>
                    {selectedArchetype === arch.id && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-plum)] text-[var(--accent-plum-contrast)]">
                        <Check size={11} />
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-lg text-[var(--ink-primary)]">
                    {arch.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)] line-clamp-2">
                    {arch.tagline}
                  </p>
                </button>
              ))}
            </div>

            {/* Simulated Compatibility Card */}
            <div className="mt-8 rounded-2xl border bg-[var(--bg-canvas)] p-6 sm:p-8" style={{ borderColor: "var(--border-hairline)" }}>
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <Flame className="h-5 w-5 text-rose-500 animate-pulse" />
                    <span className="text-xs font-bold tracking-wider text-rose-400 uppercase">
                      Example profile
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-3xl text-[var(--ink-primary)]">
                    {archetype.name}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                    An illustration of preference patterns, separate from your measured results.
                  </p>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-rose-500/20 bg-rose-500/10 px-6 py-4">
                  <div className="text-center">
                    <span className="font-display text-4xl font-extrabold text-rose-400">
                      Example
                    </span>
                    <p className="text-[10px] tracking-wider text-rose-300 uppercase">
                      Illustrative profile
                    </p>
                  </div>
                </div>
              </div>

              {/* Dimensional Comparison Grid */}
              <div className="mt-8 space-y-4 border-t pt-6" style={{ borderColor: "var(--border-hairline)" }}>
                <h4 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                  Example preferences
                </h4>
                <div className="space-y-3">
                  {subADimensions.slice(0, 5).map((dim) => {
                    return (
                      <div key={dim.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-[var(--ink-primary)]">{dim.label}</span>
                          <span className="text-[var(--ink-muted)]">
                            Example score: <strong className="text-[var(--ink-primary)]">{dim.score}/100</strong>
                          </span>
                        </div>
                        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                          {/* Sub A Bar */}
                          <div
                            className="absolute top-0 bottom-0 left-0 rounded-full bg-[var(--accent-plum)]"
                            style={{ width: `${dim.score}%` }}
                          />
                          {/* Partner Marker */}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Strengths & Growth Areas */}
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Sparkles size={16} />
                    <h5 className="font-semibold text-xs uppercase tracking-wider">
                      Bedroom Synergies
                    </h5>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {archetype.strengths.map((str) => (
                      <li key={str} className="flex gap-2">
                        <Check size={14} className="shrink-0 text-emerald-400" aria-hidden="true" /> {str}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Zap size={16} />
                    <h5 className="font-semibold text-xs uppercase tracking-wider">
                      Friction & Calibration
                    </h5>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {archetype.growth.map((gr) => (
                      <li key={gr} className="flex gap-2">
                        <span className="text-amber-400">!</span> {gr}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: COMPARE PAST ATTEMPTS */}
      {activeTab === "history" && (
        <div className="mt-8 space-y-8">
          <div className="rounded-3xl border bg-[var(--bg-elevated)] p-6 sm:p-8" style={{ borderColor: "var(--border-hairline)" }}>
            <h2 className="font-display text-2xl text-[var(--ink-primary)]">
              Compare Two Saved Attempts
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Select two completed tests to analyze how your answers and desires have evolved over time.
            </p>

            {!comparable.length ? (
              <div className="mt-6 rounded-2xl border border-dashed p-8 text-center" style={{ borderColor: "var(--border-strong)" }}>
                <p className="text-sm font-medium text-[var(--ink-primary)]">
                  Retake the same test to compare your history.
                </p>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  Comparisons need the same test version, depth, and scoring method.
                </p>
                <Link
                  href="/explore"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold text-[var(--accent-plum-contrast)]"
                  style={{ backgroundColor: "var(--accent-plum)" }}
                >
                  Explore tests <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="history-first" className="text-xs font-semibold text-[var(--ink-primary)]">
                      First result
                    </label>
                    <select
                      id="history-first"
                      value={subA?.submissionId || ""}
                      onChange={(e) => setSelectedSubA(e.target.value)}
                      className="mt-2 w-full rounded-xl border bg-[var(--bg-canvas)] p-3 text-xs text-[var(--ink-primary)]"
                      style={{ borderColor: "var(--border-strong)" }}
                    >
                      {submissions.map((s) => (
                        <option key={s.submissionId} value={s.submissionId}>
                          {s.result.assessmentTitle} · {formatShortDate(s.createdAt)} ({s.result.profile.archetypeName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="history-second" className="text-xs font-semibold text-[var(--ink-primary)]">
                      Earlier attempt
                    </label>
                    <select
                      id="history-second"
                      value={historyB?.submissionId || ""}
                      onChange={(e) => setSelectedSubB(e.target.value)}
                      className="mt-2 w-full rounded-xl border bg-[var(--bg-canvas)] p-3 text-xs text-[var(--ink-primary)]"
                      style={{ borderColor: "var(--border-strong)" }}
                    >
                      {comparable
                        .map((s) => (
                          <option key={s.submissionId} value={s.submissionId}>
                            {s.result.assessmentTitle} · {formatShortDate(s.createdAt)} ({s.result.profile.archetypeName})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {subA && historyB && (
                  <div className="rounded-2xl border bg-[var(--bg-canvas)] p-6" style={{ borderColor: "var(--border-hairline)" }}>
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
                      <div>
                        <span className="text-xs text-[var(--ink-muted)]">Attempt A</span>
                        <h4 className="font-display text-xl text-[var(--ink-primary)]">
                          {subA.result.profile.archetypeName}
                        </h4>
                        <span className="text-[11px] text-[var(--ink-secondary)]">
                          {formatShortDate(subA.createdAt)} · {subA.result.assessmentTitle}
                        </span>
                      </div>
                      <div className="text-center font-display text-2xl text-[var(--accent-plum)]">
                        vs.
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-[var(--ink-muted)]">Attempt B</span>
                        <h4 className="font-display text-xl text-[var(--ink-primary)]">
                          {historyB.result.profile.archetypeName}
                        </h4>
                        <span className="text-[11px] text-[var(--ink-secondary)]">
                          {formatShortDate(historyB.createdAt)} · {historyB.result.assessmentTitle}
                        </span>
                      </div>
                    </div>

                    {/* Dimensions side by side */}
                    <div className="mt-6 space-y-4">
                      <h4 className="text-xs font-bold tracking-wider text-[var(--ink-muted)] uppercase">
                        Score Trajectory Breakdown
                      </h4>
                      {(subA.result.radar || []).map((dimA) => {
                        const dimB = historyB.result.radar.find((d) => d.dimension === dimA.dimension);
                        const measured = dimA.answeredCount > 0 && (dimB?.answeredCount || 0) > 0;
                        const diff = measured ? dimA.score - dimB!.score : null;
                        return (
                          <div key={dimA.label} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-medium text-[var(--ink-primary)]">{dimA.label}</span>
                              <span className="font-mono text-[var(--ink-secondary)]">
                                A: {dimA.answeredCount ? `${dimA.score}/100` : "Not measured"} · B: {dimB?.answeredCount ? `${dimB.score}/100` : "Not measured"}{" "}
                                <span>
                                  {diff === null ? "No measured change" : `${diff > 0 ? "+" : ""}${diff} points (A minus B)`}
                                </span>
                              </span>
                            </div>
                            <div className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                              <div
                                className="absolute top-0 bottom-0 left-0 bg-[var(--accent-plum)] opacity-60"
                                style={{ width: `${dimA.score}%` }}
                              />
                              <div
                                className="absolute top-0 bottom-0 left-0 bg-[var(--accent-cyan)]"
                                style={{ width: `${measured ? dimB!.score : 0}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PARTNER COMPARE & INVITE */}
      {activeTab === "partner" && (
        <div className="mt-8 space-y-8">
          <div className="rounded-3xl border bg-[var(--bg-elevated)] p-6 sm:p-8" style={{ borderColor: "var(--border-hairline)" }}>
            <h2 className="font-display text-2xl text-[var(--ink-primary)]">
              Partner Invitation & Real Comparison
            </h2>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              Send your partner a private link to answer independently. Both answers remain confidential until mutual consent is granted.
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {/* Option A: Share Your Offline Compare Code or Invite */}
              <div className="rounded-2xl border bg-[var(--bg-canvas)] p-6 space-y-4" style={{ borderColor: "var(--border-hairline)" }}>
                <div className="flex items-center gap-2 text-[var(--accent-plum)]">
                  <HeartHandshake size={18} />
                  <h3 className="font-semibold text-sm">Step 1: Share Your Code or Invite</h3>
                </div>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Generate an offline summary compare code from your saved result (works without an account or server), or send your partner the couples page link.
                </p>
                {subA && (
                  <div className="space-y-2.5 rounded-xl border p-3.5" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-subtle)" }}>
                    <p className="text-xs font-medium text-[var(--ink-primary)]">
                      Selected result: {subA.result.assessmentTitle}
                    </p>
                    {(subA.result.adultsOnly || subA.result.assessmentCategory === "sexuality-intimacy") && (
                      <label className="flex cursor-pointer items-start gap-2 text-[11px] text-[var(--ink-secondary)]">
                        <input
                          type="checkbox"
                          checked={allowSensitiveCode}
                          onChange={(e) => {
                            setAllowSensitiveCode(e.target.checked);
                            setMyCompareCode("");
                          }}
                          className="mt-0.5 accent-[var(--accent-plum)]"
                        />
                        Include my 18+ summary scores in this compare code (no raw answers)
                      </label>
                    )}
                    {myCodeError && (
                      <p role="alert" className="text-[11px] font-medium text-[var(--accent-rose)]">
                        {myCodeError}
                      </p>
                    )}
                    {!myCompareCode ? (
                      <button
                        type="button"
                        onClick={handleGenerateMyCode}
                        className="w-full rounded-xl px-4 py-2 text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--accent-plum)",
                          color: "var(--accent-plum-contrast)",
                        }}
                      >
                        Generate My Compare Code
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <input
                          type="text"
                          readOnly
                          aria-label="Your summary compare code"
                          value={myCompareCode}
                          className="w-full rounded-lg border bg-[var(--bg-elevated)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-primary)]"
                          style={{ borderColor: "var(--border-strong)" }}
                        />
                        <button
                          type="button"
                          onClick={handleCopyMyCode}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                          style={{
                            backgroundColor: "var(--accent-plum)",
                            color: "var(--accent-plum-contrast)",
                          }}
                        >
                          {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                          {copiedCode ? "Copied Compare Code" : "Copy Compare Code"}
                        </button>
                      </div>
                    )}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    aria-label="Couples page link"
                    value={typeof window !== "undefined" ? `${window.location.origin}/couples` : `${brandConfig.domain}/couples`}
                    className="w-full rounded-xl border bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--ink-primary)]"
                  />
                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                    {copiedLink ? "Copied!" : "Copy Link"}
                  </button>
                </div>
              </div>

              {/* Option B: Paste Partner Code */}
              <div className="rounded-2xl border bg-[var(--bg-canvas)] p-6" style={{ borderColor: "var(--border-hairline)" }}>
                <div className="flex items-center gap-2 text-[var(--accent-rose)]">
                  <Sparkles size={18} />
                  <h3 className="font-semibold text-sm">Step 2: Paste Partner Compare Code</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Paste your partner&apos;s offline <code>SF1</code> compare code to calculate alignment locally in your browser:
                </p>
                <div className="mt-4 space-y-2">
                  <input
                    type="text"
                    aria-label="Partner compare code"
                    placeholder="Paste SF1 compare code..."
                    value={partnerCodeInput}
                    onChange={(e) => setPartnerCodeInput(e.target.value)}
                    className="w-full rounded-xl border bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--ink-primary)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  />
                  <button
                    type="button"
                    onClick={handleParsePartnerCode}
                    className="w-full rounded-xl border py-2 text-xs font-semibold transition-colors"
                    style={{
                      borderColor: "var(--accent-rose)",
                      backgroundColor:
                        "color-mix(in srgb, var(--accent-rose-fill) 14%, transparent)",
                      color: "var(--accent-rose)",
                    }}
                  >
                    Calculate Mutual Match
                  </button>
                  {partnerComparisonResult && (
                    <div
                      className="rounded-xl border p-3 text-xs"
                      style={{
                        borderColor: "var(--accent-sage)",
                        backgroundColor:
                          "color-mix(in srgb, var(--accent-sage) 12%, var(--bg-elevated))",
                        color: "var(--ink-primary)",
                      }}
                    >
                      <p className="font-medium text-[var(--accent-sage)]">
                        {partnerComparisonResult}
                      </p>
                      {partnerCompare && (
                        <ul className="mt-2 space-y-1 text-[var(--ink-secondary)]">
                          {partnerCompare.complements.map((line) => <li key={line}>{line}</li>)}
                          {partnerCompare.friction.map((line) => <li key={line}>{line}</li>)}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {partnerMap && (
            <RelationshipMapView
              map={partnerMap}
              heading="Your Partner Relationship Map"
            />
          )}
        </div>
      )}
    </div>
  );
}
