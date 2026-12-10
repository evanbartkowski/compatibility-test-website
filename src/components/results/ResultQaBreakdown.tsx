"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { formatImportanceLabel } from "@/lib/assessment/scoring";
import type {
  RadarDimensionScore,
  ScoredAssessmentResult,
} from "@/lib/assessment/types";
import { cn } from "@/lib/utils";

type QaSummaryEntry = NonNullable<ScoredAssessmentResult["qaSummary"]>[number];

interface ResultQaBreakdownProps {
  qaList: QaSummaryEntry[];
  radar: RadarDimensionScore[];
  isCategoryReport: boolean;
  qaOpen: boolean;
  onToggleOpen: () => void;
  qaFilter: string;
  onSelectFilter: (filter: string) => void;
  highlightedQuestionId: string | null;
  onClearHighlight: () => void;
}

const TAG_LABELS: Record<string, string> = {
  turn_on: "Turn On",
  want_more: "Want More",
  curious: "Curious",
  limit: "Limit",
  role_signal: "Role Signal",
};

export function ResultQaBreakdown({
  qaList,
  radar,
  isCategoryReport,
  qaOpen,
  onToggleOpen,
  qaFilter,
  onSelectFilter,
  highlightedQuestionId,
  onClearHighlight,
}: ResultQaBreakdownProps) {
  if (!qaList.length) return null;

  const intoCount = qaList.filter(
    (q) =>
      q.intoTag === "turn_on" ||
      q.intoTag === "want_more" ||
      q.intoTag === "curious",
  ).length;
  const limitsCount = qaList.filter(
    (q) => q.firmBoundary || q.intoTag === "limit",
  ).length;
  const dimFilters = radar
    .map((dim) => ({
      key: dim.dimension,
      label: dim.label,
      count: qaList.filter((q) =>
        q.linkedDimensions?.some((l) => l.dimension === dim.dimension),
      ).length,
    }))
    .filter((d) => d.count > 0);

  const filteredQa = qaList.filter((qa) => {
    if (qaFilter === "all") return true;
    if (qaFilter === "into") {
      return (
        qa.intoTag === "turn_on" ||
        qa.intoTag === "want_more" ||
        qa.intoTag === "curious" ||
        qa.questionId === highlightedQuestionId
      );
    }
    if (qaFilter === "limits") {
      return (
        qa.firmBoundary ||
        qa.intoTag === "limit" ||
        qa.questionId === highlightedQuestionId
      );
    }
    return (
      Boolean(qa.linkedDimensions?.some((d) => d.dimension === qaFilter)) ||
      qa.questionId === highlightedQuestionId
    );
  });

  const handleFilter = (next: string) => {
    onSelectFilter(next);
    onClearHighlight();
  };

  return (
    <section
      className="rounded-lg border p-6 sm:p-8"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <button
        type="button"
        aria-expanded={qaOpen}
        onClick={onToggleOpen}
        className="flex w-full items-center justify-between gap-4 text-left"
      >
        <div>
          <h2 className="font-display text-3xl text-[var(--ink-primary)]">
            Full Question &amp; Answer Breakdown ({qaList.length})
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Filter by dimension or signal to trace how every answer shapes your
            scores.
          </p>
        </div>
        <ChevronDown
          className={cn(
            "h-5 w-5 shrink-0 text-[var(--ink-secondary)] transition-transform",
            qaOpen && "rotate-180",
          )}
        />
      </button>

      {qaOpen && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleFilter("all")}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                qaFilter === "all"
                  ? "border-[var(--accent-plum)] bg-[var(--accent-plum)] text-[var(--accent-plum-contrast)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
              )}
            >
              All ({qaList.length})
            </button>
            {intoCount > 0 && (
              <button
                type="button"
                onClick={() => handleFilter("into")}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                  qaFilter === "into"
                    ? "border-[var(--accent-plum)] bg-[var(--accent-plum)] text-[var(--accent-plum-contrast)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                )}
              >
                Turn Ons &amp; Curious ({intoCount})
              </button>
            )}
            {limitsCount > 0 && (
              <button
                type="button"
                onClick={() => handleFilter("limits")}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                  qaFilter === "limits"
                    ? "border-[var(--accent-rose)] bg-[var(--accent-rose)] text-[var(--accent-plum-contrast)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                )}
              >
                Limits ({limitsCount})
              </button>
            )}
            {dimFilters.map((df) => (
              <button
                key={df.key}
                type="button"
                onClick={() => handleFilter(df.key)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
                  qaFilter === df.key
                    ? "border-[var(--accent-plum)] bg-[var(--accent-plum)] text-[var(--accent-plum-contrast)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]",
                )}
              >
                {df.label} ({df.count})
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredQa.map((qa) => {
              const isHighlighted = highlightedQuestionId === qa.questionId;
              return (
                <div
                  key={qa.questionId}
                  id={`qa-row-${qa.questionId}`}
                  className={cn(
                    "rounded-md border p-4 text-xs transition-all",
                    isHighlighted && "ring-2 ring-[var(--accent-plum)]",
                  )}
                  style={{
                    backgroundColor: isHighlighted
                      ? "color-mix(in srgb, var(--accent-plum) 10%, var(--bg-canvas))"
                      : "var(--bg-canvas)",
                    borderColor: qa.firmBoundary
                      ? "var(--accent-rose)"
                      : isHighlighted
                        ? "var(--accent-plum)"
                        : "var(--border-hairline)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {qa.sectionTitle}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {qa.intoTag && TAG_LABELS[qa.intoTag] && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor:
                              qa.intoTag === "limit"
                                ? "color-mix(in srgb, var(--accent-rose) 15%, transparent)"
                                : "color-mix(in srgb, var(--accent-plum) 15%, transparent)",
                            color:
                              qa.intoTag === "limit"
                                ? "var(--accent-rose)"
                                : "var(--accent-plum)",
                          }}
                        >
                          {TAG_LABELS[qa.intoTag]}
                        </span>
                      )}
                      {qa.score0to100 !== null &&
                        qa.score0to100 !== undefined && (
                          <span className="font-mono-tabular text-[11px] font-semibold text-[var(--ink-secondary)]">
                            {qa.score0to100}/100
                          </span>
                        )}
                    </div>
                  </div>
                  <p className="mt-1 font-medium text-[var(--ink-primary)]">
                    {qa.prompt}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[var(--ink-secondary)]">
                    <span className="font-semibold text-[var(--accent-plum)]">
                      {qa.firmBoundary ? "Firm Boundary" : qa.answerLabel}
                    </span>
                    {!isCategoryReport && (
                      <span>· {formatImportanceLabel(qa.importance)}</span>
                    )}
                    {qa.desireDelta && (
                      <span>· {qa.desireDelta.replace("_", " ")}</span>
                    )}
                  </div>
                  {qa.linkedDimensions && qa.linkedDimensions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {qa.linkedDimensions.map((ld) => (
                        <button
                          key={`${qa.questionId}-${ld.dimension}`}
                          type="button"
                          onClick={() => handleFilter(ld.dimension)}
                          className="rounded-full border px-2 py-0.5 text-[10px] text-[var(--ink-secondary)] hover:border-[var(--accent-plum)] hover:text-[var(--ink-primary)]"
                          style={{
                            backgroundColor: "var(--bg-subtle)",
                            borderColor: "var(--border-hairline)",
                          }}
                        >
                          {ld.label}
                          {ld.direction === "inverse" ? " (Inverse)" : ""}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
