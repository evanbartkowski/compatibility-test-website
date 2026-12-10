"use client";

import React, { useMemo, useState } from "react";
import { BarChart3, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import type { CommunityDimensionComparison } from "@/lib/assessment/community";
import type { ScoredAssessmentResult } from "@/lib/assessment/types";
import { cn, formatShortDate } from "@/lib/utils";

interface PersonalVsCommunityChartProps {
  dimensions: CommunityDimensionComparison[];
  minimumThreshold: number;
  isSyntheticDemo: boolean;
  previousResult?: ScoredAssessmentResult | null;
  title?: string;
}

export interface ChartRowAnalysis {
  dimension: string;
  label: string;
  userScore: number | null;
  communityMean: number | null;
  deltaFromMean: number | null;
  percentile: number | null;
  higherThanPercent: number | null;
  respondentCount: number;
  available: boolean;
  previousScore: number | null;
  deltaFromPrevious: number | null;
  isUnusual: boolean;
  unusualExplanation: string | null;
}

export function analyzePersonalVsCommunity(
  dimensions: CommunityDimensionComparison[],
  previousResult?: ScoredAssessmentResult | null,
): {
  rows: ChartRowAnalysis[];
  strongest: ChartRowAnalysis | null;
  weakest: ChartRowAnalysis | null;
  unusualRows: ChartRowAnalysis[];
  biggestShift: ChartRowAnalysis | null;
} {
  const rows: ChartRowAnalysis[] = dimensions.map((d) => {
    const prevDim = previousResult?.radar.find((r) => r.dimension === d.dimension);
    const previousScore =
      prevDim && prevDim.answeredCount > 0 ? prevDim.score : null;
    const deltaFromMean =
      d.available && d.userScore !== null && d.communityMean !== null
        ? Math.round(d.userScore - d.communityMean)
        : null;
    const deltaFromPrevious =
      d.userScore !== null && previousScore !== null
        ? Math.round(d.userScore - previousScore)
        : null;

    const isHighOutlier =
      (deltaFromMean !== null && deltaFromMean >= 18) ||
      (d.available && d.percentile !== null && d.percentile >= 85);
    const isLowOutlier =
      (deltaFromMean !== null && deltaFromMean <= -18) ||
      (d.available && d.percentile !== null && d.percentile <= 15);
    const isUnusual = Boolean(isHighOutlier || isLowOutlier);

    let unusualExplanation: string | null = null;
    if (isHighOutlier && deltaFromMean !== null) {
      unusualExplanation = `Notable high standout (+${deltaFromMean} pts vs. cohort average${
        d.percentile !== null ? `, ${d.percentile}th percentile` : ""
      }): your responses lean markedly higher on ${d.label.toLowerCase()} than most participating test takers. This is a signature preference worth naming directly to a partner.`;
    } else if (isLowOutlier && deltaFromMean !== null) {
      unusualExplanation = `Notable low standout (${deltaFromMean} pts vs. cohort average${
        d.percentile !== null ? `, ${d.percentile}th percentile` : ""
      }): you place much less emphasis on ${d.label.toLowerCase()} than the typical respondent, which helps explain where common advice may not fit you.`;
    }

    return {
      dimension: d.dimension,
      label: d.label,
      userScore: d.userScore,
      communityMean: d.available ? d.communityMean : null,
      deltaFromMean,
      percentile: d.available ? d.percentile : null,
      higherThanPercent: d.available ? d.higherThanPercent : null,
      respondentCount: d.respondentCount,
      available: d.available,
      previousScore,
      deltaFromPrevious,
      isUnusual,
      unusualExplanation,
    };
  });

  const scoredUserRows = rows.filter((r) => r.userScore !== null);
  const byScoreDesc = [...scoredUserRows].sort(
    (a, b) => (b.userScore ?? 0) - (a.userScore ?? 0),
  );
  const strongest = byScoreDesc[0] ?? null;
  const weakest =
    byScoreDesc.length > 1 ? byScoreDesc[byScoreDesc.length - 1] : null;
  const unusualRows = rows.filter((r) => r.isUnusual);
  const shiftedRows = rows
    .filter(
      (r) => r.deltaFromPrevious !== null && Math.abs(r.deltaFromPrevious) >= 6,
    )
    .sort(
      (a, b) =>
        Math.abs(b.deltaFromPrevious ?? 0) - Math.abs(a.deltaFromPrevious ?? 0),
    );
  const biggestShift = shiftedRows[0] ?? null;

  return { rows, strongest, weakest, unusualRows, biggestShift };
}

export function PersonalVsCommunityChart({
  dimensions,
  minimumThreshold,
  isSyntheticDemo,
  previousResult,
  title = "Personal score vs. community average",
}: PersonalVsCommunityChartProps) {
  const analysis = useMemo(
    () => analyzePersonalVsCommunity(dimensions, previousResult),
    [dimensions, previousResult],
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(
    () =>
      analysis.unusualRows[0]?.dimension ??
      analysis.strongest?.dimension ??
      analysis.rows[0]?.dimension ??
      null,
  );

  if (analysis.rows.length === 0) return null;

  const hasUserScores = analysis.rows.some((r) => r.userScore !== null);
  const availableCount = analysis.rows.filter((r) => r.available).length;
  const maxRespondents = Math.max(
    0,
    ...analysis.rows.map((r) => r.respondentCount),
  );
  const selected =
    analysis.rows.find((r) => r.dimension === selectedKey) ?? analysis.rows[0];
  const gridTicks = [100, 75, 50, 25, 0];

  return (
    <section
      aria-label="Personal score versus community average"
      className="mb-8 rounded-2xl border p-5 sm:p-6"
      style={{
        backgroundColor: "var(--bg-canvas)",
        borderColor: "var(--border-hairline)",
      }}
    >
      {/* Header + Explicit Data-Source Separation Badge */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-plum)]">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            Comparative Profile Chart
          </div>
          <h3 className="mt-1 font-display text-2xl text-[var(--ink-primary)]">
            {title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {isSyntheticDemo ? (
            <span
              className="rounded-full border px-3 py-1 font-semibold text-[var(--ink-primary)]"
              style={{
                backgroundColor:
                  "color-mix(in srgb, var(--accent-gold) 16%, transparent)",
                borderColor: "var(--accent-gold)",
              }}
            >
              Illustrative preview · fictional demo sample (n={maxRespondents})
            </span>
          ) : availableCount > 0 ? (
            <span
              className="rounded-full border px-3 py-1 font-semibold text-[var(--ink-primary)]"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-strong)",
              }}
            >
              Website participant statistics · opted-in sample (n={maxRespondents})
            </span>
          ) : (
            <span
              className="rounded-full border px-3 py-1 font-medium text-[var(--ink-secondary)]"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              Real cohort locked until n &ge; {minimumThreshold} (currently n=
              {maxRespondents})
            </span>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-[var(--ink-secondary)]">
        {hasUserScores && (
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: "var(--accent-plum)" }}
              aria-hidden="true"
            />
            Your score
          </span>
        )}
        <span className="inline-flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: "var(--accent-cyan, var(--accent-gold))" }}
            aria-hidden="true"
          />
          {isSyntheticDemo ? "Demo cohort average" : "Community average"}
        </span>
        {previousResult && (
          <span className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rotate-45 border"
              style={{
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--ink-primary)",
              }}
              aria-hidden="true"
            />
            Previous attempt ({formatShortDate(previousResult.createdAt)})
          </span>
        )}
      </div>

      {/* Grouped Bar Chart with 0 / 25 / 50 / 75 / 100 Scale */}
      <div className="mt-5 overflow-x-auto pb-2">
        <div
          className="relative min-w-[440px] pl-10 pr-2 pt-3"
          role="group"
          aria-label="Grouped comparison bars across categories"
        >
          {/* Horizontal 0 / 25 / 50 / 75 / 100 gridlines */}
          <div className="relative h-56">
            {gridTicks.map((tick) => (
              <div
                key={tick}
                className="pointer-events-none absolute inset-x-0 flex items-center"
                style={{ bottom: `${tick}%` }}
              >
                <span className="font-mono-tabular -ml-10 w-8 pr-2 text-right text-[10px] text-[var(--ink-muted)]">
                  {tick}
                </span>
                <div
                  className="h-px flex-1 border-t border-dashed"
                  style={{ borderColor: "var(--border-hairline)" }}
                />
              </div>
            ))}

            {/* Category column groups */}
            <div
              className="relative z-10 grid h-full items-end gap-3"
              style={{
                gridTemplateColumns: `repeat(${analysis.rows.length}, minmax(72px, 1fr))`,
              }}
            >
              {analysis.rows.map((row) => {
                const isSelected = selected?.dimension === row.dimension;
                const userPct = row.userScore ?? 0;
                const commPct = row.communityMean ?? 0;
                return (
                  <button
                    key={row.dimension}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${row.label}: ${
                      row.userScore !== null
                        ? `your score ${row.userScore}`
                        : "your score not measured"
                    }, ${
                      row.communityMean !== null
                        ? `community average ${row.communityMean}`
                        : "community average locked"
                    }${row.percentile !== null ? `, ${row.percentile}th percentile` : ""}`}
                    onClick={() => setSelectedKey(row.dimension)}
                    onMouseEnter={() => setSelectedKey(row.dimension)}
                    onFocus={() => setSelectedKey(row.dimension)}
                    className={cn(
                      "group relative flex h-full flex-col justify-end rounded-t-xl px-1.5 pb-0.5 transition-colors focus:outline-none focus-visible:ring-2",
                      isSelected
                        ? "bg-[var(--bg-subtle)]"
                        : "hover:bg-[var(--bg-subtle)]/60",
                    )}
                  >
                    <div className="relative flex h-full items-end justify-center gap-1.5">
                      {hasUserScores && (
                        <div className="relative flex h-full w-5 sm:w-6 items-end">
                          <span
                            className="w-full rounded-t-md transition-all duration-300"
                            style={{
                              height: `${row.userScore !== null ? Math.max(3, userPct) : 0}%`,
                              backgroundColor: "var(--accent-plum)",
                            }}
                          />
                          {row.previousScore !== null && (
                            <span
                              title={`Previous attempt: ${row.previousScore}%`}
                              className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 translate-y-1/2 rotate-45 border"
                              style={{
                                bottom: `${row.previousScore}%`,
                                backgroundColor: "var(--bg-elevated)",
                                borderColor: "var(--ink-primary)",
                              }}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      )}

                      <div className="flex h-full w-5 sm:w-6 items-end">
                        <span
                          className="w-full rounded-t-md transition-all duration-300"
                          style={{
                            height: `${row.communityMean !== null ? Math.max(3, commPct) : 0}%`,
                            backgroundColor:
                              "var(--accent-cyan, var(--accent-gold))",
                            opacity: row.available ? 0.9 : 0.25,
                          }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* X-axis category labels */}
          <div
            className="mt-2 grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${analysis.rows.length}, minmax(72px, 1fr))`,
            }}
          >
            {analysis.rows.map((row) => {
              const isSelected = selected?.dimension === row.dimension;
              return (
                <button
                  key={`${row.dimension}-label`}
                  type="button"
                  onClick={() => setSelectedKey(row.dimension)}
                  className={cn(
                    "text-center text-[11px] leading-tight transition-colors",
                    isSelected
                      ? "font-semibold text-[var(--ink-primary)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                  )}
                >
                  <span className="line-clamp-2">{row.label}</span>
                  {row.isUnusual && (
                    <span className="mt-0.5 inline-block rounded-full px-1.5 py-0.2 text-[9px] font-semibold uppercase tracking-wide text-[var(--accent-plum)]">
                      Standout
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Tooltip / Inspector Panel */}
      {selected && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border p-4 text-xs"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-strong)",
          }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold text-sm text-[var(--ink-primary)]">
              {selected.label}
            </p>
            <div className="flex flex-wrap items-center gap-3 font-mono-tabular">
              {selected.userScore !== null && (
                <span className="text-[var(--ink-primary)]">
                  Your score: <strong>{selected.userScore}/100</strong>
                </span>
              )}
              <span className="text-[var(--ink-secondary)]">
                {isSyntheticDemo ? "Demo average" : "Community average"}:{" "}
                <strong>
                  {selected.communityMean !== null
                    ? `${selected.communityMean}/100`
                    : `Locked (${selected.respondentCount}/${minimumThreshold})`}
                </strong>
              </span>
              {selected.deltaFromMean !== null && (
                <span className="text-[var(--accent-plum)] font-semibold">
                  {selected.deltaFromMean > 0
                    ? `+${selected.deltaFromMean}`
                    : selected.deltaFromMean}{" "}
                  pts vs. avg
                </span>
              )}
              {selected.percentile !== null && (
                <span className="rounded-full border px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-primary)]" style={{ borderColor: "var(--border-hairline)" }}>
                  {selected.percentile}th percentile
                </span>
              )}
            </div>
          </div>

          {selected.unusualExplanation ? (
            <p className="mt-2 leading-relaxed text-[var(--ink-primary)]">
              <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-plum)]" aria-hidden="true" />
              {selected.unusualExplanation}
            </p>
          ) : selected.available && selected.higherThanPercent !== null ? (
            <p className="mt-2 leading-relaxed text-[var(--ink-secondary)]">
              You scored higher than {selected.higherThanPercent}% of{" "}
              {selected.respondentCount}{" "}
              {isSyntheticDemo ? "synthetic example profiles" : "opted-in test takers"}{" "}
              in this category, landing close to the cohort center.
            </p>
          ) : (
            <p className="mt-2 leading-relaxed text-[var(--ink-secondary)]">
              {selected.available
                ? `Cohort average across ${selected.respondentCount} ${isSyntheticDemo ? "demo entries" : "opted-in respondents"} is ${selected.communityMean}/100.`
                : `Community comparison unlocks at n >= ${minimumThreshold} opted-in responses (${selected.respondentCount} collected so far).`}
            </p>
          )}

          {selected.deltaFromPrevious !== null && previousResult && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-secondary)]">
              {selected.deltaFromPrevious >= 0 ? (
                <TrendingUp className="h-3.5 w-3.5 text-[var(--accent-sage)]" aria-hidden="true" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5 text-[var(--accent-rose)]" aria-hidden="true" />
              )}
              Change since {formatShortDate(previousResult.createdAt)}:{" "}
              <strong className="font-mono-tabular text-[var(--ink-primary)]">
                {selected.deltaFromPrevious > 0
                  ? `+${selected.deltaFromPrevious}`
                  : selected.deltaFromPrevious}{" "}
                pts
              </strong>{" "}
              (from {selected.previousScore} to {selected.userScore}).
              {Math.abs(selected.deltaFromPrevious) >= 10
                ? " Meaningful shift worth noticing."
                : " Broadly consistent with your previous attempt."}
            </p>
          )}
        </div>
      )}

      {/* Strongest, Weakest & Shift Summary Strip */}
      {(analysis.strongest || analysis.weakest || analysis.biggestShift) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
          {analysis.strongest && (
            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-plum)]">
                Strongest pattern
              </p>
              <p className="mt-1 font-semibold text-[var(--ink-primary)]">
                {analysis.strongest.label} ({analysis.strongest.userScore}/100)
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                {analysis.strongest.deltaFromMean !== null
                  ? `${analysis.strongest.deltaFromMean >= 0 ? "+" : ""}${analysis.strongest.deltaFromMean} pts vs. cohort average.`
                  : "Your highest-scoring tendency in this assessment."}
              </p>
            </div>
          )}

          {analysis.weakest && (
            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Quietest pattern
              </p>
              <p className="mt-1 font-semibold text-[var(--ink-primary)]">
                {analysis.weakest.label} ({analysis.weakest.userScore}/100)
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                {analysis.weakest.deltaFromMean !== null
                  ? `${analysis.weakest.deltaFromMean >= 0 ? "+" : ""}${analysis.weakest.deltaFromMean} pts vs. cohort average.`
                  : "Your lowest-weighted tendency in this assessment."}
              </p>
            </div>
          )}

          {analysis.biggestShift && previousResult ? (
            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-gold)]">
                Biggest shift since last retake
              </p>
              <p className="mt-1 font-semibold text-[var(--ink-primary)]">
                {analysis.biggestShift.label} (
                {(analysis.biggestShift.deltaFromPrevious ?? 0) > 0 ? "+" : ""}
                {analysis.biggestShift.deltaFromPrevious} pts)
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                Moved from {analysis.biggestShift.previousScore} to{" "}
                {analysis.biggestShift.userScore} since{" "}
                {formatShortDate(previousResult.createdAt)}.
              </p>
            </div>
          ) : (
            <div
              className="rounded-xl border p-3.5"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
                Unusual scores detected
              </p>
              <p className="mt-1 font-semibold text-[var(--ink-primary)]">
                {analysis.unusualRows.length > 0
                  ? `${analysis.unusualRows.length} standout dimension${analysis.unusualRows.length === 1 ? "" : "s"}`
                  : "Balanced near cohort center"}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                {analysis.unusualRows.length > 0
                  ? `Select ${analysis.unusualRows[0].label} above to inspect why it stands out.`
                  : "All measured scores sit within typical cohort variation."}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Clear separation of data sources */}
      <p className="mt-4 border-t pt-3 text-[11px] leading-relaxed text-[var(--ink-muted)]" style={{ borderColor: "var(--border-hairline)" }}>
        <strong>Data separation policy:</strong> Website participant statistics reflect only opted-in SoulFlame respondents on this exact test version (unlocked at n &ge; {minimumThreshold}). Published population research (e.g., U.S. Census, CDC, or external surveys) is cited separately and never blended into SoulFlame participant counts, and illustrative demo previews are always explicitly labeled.
      </p>
    </section>
  );
}
