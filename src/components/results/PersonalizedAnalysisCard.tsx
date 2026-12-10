"use client";

import React, { useMemo } from "react";
import {
  Compass,
  Flame,
  HeartHandshake,
  HelpCircle,
  Lightbulb,
  Scale,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  buildPersonalizedAnalysis,
  buildSpecializedAssessmentAnalysis,
} from "@/lib/assessment/personalized-analysis";
import { getCategoryTheme } from "@/lib/assessment/category-themes";
import type { ScoredAssessmentResult } from "@/lib/assessment/types";
import { AnimatedScoreNumber } from "./AnimatedScoreNumber";
import { cn } from "@/lib/utils";

function barClasses(score: number) {
  if (score >= 80) {
    return {
      text: "score-tier-text-peak",
      badge: "score-tier-badge-peak",
      bar: "from-rose-500 via-pink-500 to-fuchsia-500",
    };
  }
  if (score >= 60) {
    return {
      text: "score-tier-text-high",
      badge: "score-tier-badge-high",
      bar: "from-purple-500 via-violet-500 to-indigo-400",
    };
  }
  if (score >= 40) {
    return {
      text: "score-tier-text-moderate",
      badge: "score-tier-badge-moderate",
      bar: "from-amber-500 to-orange-400",
    };
  }
  return {
    text: "score-tier-text-mild",
    badge: "score-tier-badge-mild",
    bar: "from-teal-500 to-cyan-400",
  };
}

export function PersonalizedAnalysisCard({
  result,
}: {
  result: ScoredAssessmentResult;
}) {
  const analysis = useMemo(() => buildPersonalizedAnalysis(result), [result]);
  const specialized = useMemo(
    () => buildSpecializedAssessmentAnalysis(result),
    [result],
  );
  const categoryTheme = getCategoryTheme(result.assessmentCategory);

  if (analysis.subDimensions.length === 0) return null;

  return (
    <section className="mt-6 space-y-6" aria-label="Personalized analysis">
      {/* 1. Editorial Personalized Analysis Card */}
      <div
        className={cn(
          "sf-result-hero rounded-3xl border p-6 sm:p-8 space-y-6",
          categoryTheme.cssClass,
        )}
        style={{
          boxShadow: "var(--shadow-soft)",
        }}
      >
        <div
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b pb-5"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider",
                categoryTheme.badgeClass,
              )}
            >
              <Sparkles size={12} aria-hidden="true" />
              Personalized Answer Analysis · {categoryTheme.label}
            </span>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl text-[var(--ink-primary)]">
              {analysis.headlineTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
              {analysis.tendencyLabel}
            </p>
          </div>
          {analysis.overallScore !== null && (
            <div
              className="rounded-2xl border px-5 py-3 text-right shrink-0"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Composite Signal
              </span>
              <span className="font-mono-tabular text-3xl font-bold text-[var(--ink-primary)]">
                <AnimatedScoreNumber value={analysis.overallScore} />
                <span className="text-base font-medium text-[var(--ink-muted)]">
                  /100
                </span>
              </span>
            </div>
          )}
        </div>

        {/* Sub-dimension breakdown bars */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {analysis.subDimensions.slice(0, 9).map((dim) => {
            const tone = barClasses(dim.score);
            return (
              <div
                key={dim.key}
                className="rounded-2xl border p-3.5"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {dim.label}
                  </span>
                  <span className={cn("font-mono-tabular font-bold", tone.text)}>
                    {dim.score}%
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: "var(--bg-inset)" }}
                >
                  <div
                    className={cn(
                      "h-full rounded-full bg-gradient-to-r transition-all duration-500",
                      tone.bar,
                    )}
                    style={{ width: `${Math.max(4, dim.score)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* 6 Structured Answer-Grounded Narrative Blocks */}
        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              title: "Your strongest pattern",
              icon: Flame,
              text: analysis.strongestPattern.text,
              citations: analysis.strongestPattern.citations,
            },
            {
              title: "An interesting contrast",
              icon: Scale,
              text: analysis.interestingContrast.text,
              citations: analysis.interestingContrast.citations,
            },
            {
              title: "Potential challenge",
              icon: ShieldAlert,
              text: analysis.potentialChallenge.text,
              citations: analysis.potentialChallenge.citations,
            },
            {
              title: "What this means for relationships",
              icon: HeartHandshake,
              text: analysis.relationshipImplications.text,
              citations: analysis.relationshipImplications.citations,
            },
          ].map((block) => {
            const Icon = block.icon;
            return (
              <article
                key={block.title}
                className="flex flex-col justify-between rounded-2xl border p-4 sm:p-5"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
                    <Icon size={14} aria-hidden="true" />
                    <span>{block.title}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-primary)]">
                    {block.text}
                  </p>
                </div>

                {block.citations.length > 0 && (
                  <details
                    className="mt-3 rounded-xl border px-3 py-2 text-[11px]"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-[var(--ink-secondary)]">
                      <HelpCircle size={12} aria-hidden="true" />
                      Why am I seeing this? ({block.citations.length} answer
                      {block.citations.length === 1 ? "" : "s"})
                    </summary>
                    <ul className="mt-2 space-y-1.5 border-t pt-2" style={{ borderColor: "var(--border-hairline)" }}>
                      {block.citations.map((c, idx) => (
                        <li key={idx} className="text-[var(--ink-secondary)]">
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {c.dimensionLabel}:
                          </span>{" "}
                          &ldquo;{c.prompt}&rdquo; &rarr;{" "}
                          <strong>{c.answerLabel}</strong>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </article>
            );
          })}
        </div>

        {/* Context-Dependent Within-Category Nuance (Why identical averages can mean very different people) */}
        {analysis.withinCategoryPatterns.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
                Beyond Category Averages · Answer Pattern Nuance
              </h3>
              <span className="text-[11px] text-[var(--ink-muted)]">
                Detects situational splits vs. steady habits inside each dimension
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {analysis.withinCategoryPatterns.slice(0, 4).map((pat) => (
                <div
                  key={`${pat.dimensionKey}-${pat.patternType}`}
                  className="rounded-2xl border p-4 text-xs"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {pat.title}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                        pat.patternType === "context_dependent"
                          ? "score-tier-badge-peak"
                          : "score-tier-badge-mild",
                      )}
                    >
                      {pat.patternType === "context_dependent"
                        ? "Situational Split"
                        : "Consistent Habit"}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-[var(--ink-secondary)]">
                    {pat.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ideal Partner + Personal Recommendation Strip */}
        <div className="grid gap-4 md:grid-cols-2">
          <div
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
              <Compass size={14} aria-hidden="true" />
              Ideal partner characteristics
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
              {analysis.idealPartnerCharacteristics.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: "var(--accent-plum)" }}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rounded-2xl border p-5"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--accent-plum) 9%, var(--bg-subtle))",
              borderColor: "var(--accent-plum)",
            }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
              <Lightbulb size={14} aria-hidden="true" />
              Personal recommendation
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {analysis.personalRecommendation}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Specialized Per-Assessment Analysis Module */}
      <div
        className="rounded-3xl border p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-hairline)",
        }}
      >
        <div className="space-y-1">
          <h3 className="font-display text-2xl text-[var(--ink-primary)]">
            {specialized.lensTitle}
          </h3>
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
            {specialized.lensSubtitle}
          </p>
          {specialized.disclaimerNote && (
            <p className="pt-1 text-xs font-medium text-[var(--accent-gold)]">
              {specialized.disclaimerNote}
            </p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {specialized.cards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border p-5 space-y-2.5"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                  {card.title}
                </h4>
                {card.badge && (
                  <span className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold score-tier-badge-high">
                    {card.badge}
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                {card.summary}
              </p>
              <ul className="space-y-1.5 pt-1 text-xs text-[var(--ink-primary)]">
                {card.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: "var(--accent-rose)" }}
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
