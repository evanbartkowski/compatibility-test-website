"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  Compass,
  Eye,
  Flame,
  Heart,
  HelpCircle,
  Layers,
  MapPin,
  MessageSquare,
  Shield,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import {
  buildIllustrativeSoulFlameProfile,
  buildUnifiedSoulFlameProfile,
  SOULFLAME_ARCHETYPES,
  type DeepInsightSection,
  type DeepInsightSectionId,
} from "@/lib/assessment/soulflame-profile";
import type { ScoredAssessmentResult } from "@/lib/assessment/types";
import { cn } from "@/lib/utils";
import { SoulConstellation } from "./SoulConstellation";

const SECTION_ICONS: Record<
  DeepInsightSectionId,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  core_identity: Flame,
  hidden_complexity: Layers,
  emotional_needs: Heart,
  attraction_patterns: Sparkles,
  relationship_needs: Compass,
  blind_spots: Eye,
  communication_guide: MessageSquare,
  stress_response: Zap,
  growth_opportunities: Target,
  ideal_partner_profile: Heart,
  personal_boundaries: Shield,
  personal_roadmap: MapPin,
};

function tierClassForScore(score: number): {
  badge: string;
  text: string;
  bar: string;
} {
  if (score >= 80) {
    return {
      badge: "score-tier-badge-peak",
      text: "score-tier-text-peak",
      bar: "from-rose-500 via-pink-500 to-fuchsia-500",
    };
  }
  if (score >= 65) {
    return {
      badge: "score-tier-badge-high",
      text: "score-tier-text-high",
      bar: "from-purple-500 via-violet-500 to-indigo-400",
    };
  }
  if (score >= 45) {
    return {
      badge: "score-tier-badge-moderate",
      text: "score-tier-text-moderate",
      bar: "from-amber-500 to-orange-400",
    };
  }
  return {
    badge: "score-tier-badge-mild",
    text: "score-tier-text-mild",
    bar: "from-teal-500 to-cyan-400",
  };
}

export function SoulFlameProfileCard({
  results,
  showIllustrativeWhenEmpty = true,
}: {
  results: ScoredAssessmentResult[];
  showIllustrativeWhenEmpty?: boolean;
}) {
  const [insightFilter, setInsightFilter] = useState<
    "all" | "identity" | "dynamics" | "growth"
  >("all");
  const [showArchetypeRoster, setShowArchetypeRoster] = useState(false);

  const profile = useMemo(() => {
    if (results.length === 0 && showIllustrativeWhenEmpty) {
      return buildIllustrativeSoulFlameProfile();
    }
    return buildUnifiedSoulFlameProfile(results);
  }, [results, showIllustrativeWhenEmpty]);

  const filteredSections: DeepInsightSection[] = useMemo(() => {
    if (insightFilter === "all") return profile.sections;
    return profile.sections.filter((s) => s.category === insightFilter);
  }, [profile.sections, insightFilter]);

  return (
    <section
      className="space-y-6 mb-8"
      aria-labelledby="soulflame-profile-heading"
    >
      {/* Signature SoulFlame Profile Hero Card */}
      <div
        className="rounded-3xl border p-6 sm:p-8"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-strong)",
          boxShadow: "var(--shadow-lifted)",
        }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between border-b pb-6" style={{ borderColor: "var(--border-hairline)" }}>
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider score-tier-badge-peak">
                <Flame size={12} aria-hidden="true" />
                Your SoulFlame Archetype
              </span>
              <span className="text-xs text-[var(--ink-muted)]">
                {profile.isIllustrative
                  ? "Illustrative preview · Complete any test to personalize"
                  : `${profile.completedAssessmentsCount} assessment${profile.completedAssessmentsCount === 1 ? "" : "s"} completed`}
              </span>
            </div>

            <h2
              id="soulflame-profile-heading"
              className="font-display text-3xl sm:text-4xl tracking-tight text-[var(--ink-primary)]"
            >
              {profile.primaryArchetype?.name || "Building Your SoulFlame Profile"}
            </h2>

            {profile.secondaryArchetype && (
              <p className="text-xs sm:text-sm font-medium text-[var(--accent-plum)]">
                Secondary current: {profile.secondaryArchetype.name} · Blend:{" "}
                <span className="text-[var(--ink-primary)]">
                  {profile.combinationLabel}
                </span>
              </p>
            )}

            {profile.signatureTraits.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {profile.signatureTraits.map((trait) => (
                  <span
                    key={trait}
                    className="rounded-full border px-3 py-1 text-xs font-medium text-[var(--ink-primary)]"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    {trait}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Profile Coverage Meter */}
          <div
            className="rounded-2xl border p-4 sm:min-w-[230px] shrink-0"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Profile coverage
              </span>
              <span className="font-mono-tabular text-xl font-bold text-[var(--ink-primary)]">
                {profile.profileCoveragePercent}%
              </span>
            </div>
            <div
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--bg-inset)" }}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-purple-500 transition-all duration-500"
                style={{ width: `${Math.max(4, profile.profileCoveragePercent)}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[var(--ink-secondary)]">
              {profile.profileCoveragePercent}% of profile dimensions explored (
              {profile.measuredDimensionsCount}/{profile.totalDimensionsCount})
            </p>
          </div>
        </div>

        {/* 7 Unified Dimensions Grid */}
        <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {profile.dimensions.map((dim) => {
            const tier =
              dim.measured && dim.score !== null
                ? tierClassForScore(dim.score)
                : null;
            return (
              <div
                key={dim.key}
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--ink-primary)]">
                    {dim.label}
                  </span>
                  <span
                    className={cn(
                      "font-mono-tabular text-sm font-bold",
                      tier ? tier.text : "text-[var(--ink-muted)]",
                    )}
                  >
                    {dim.measured && dim.score !== null
                      ? `${dim.score}/100`
                      : "Unmeasured"}
                  </span>
                </div>
                <div
                  className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: "var(--bg-inset)" }}
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      tier ? `bg-gradient-to-r ${tier.bar}` : "",
                    )}
                    style={{
                      width:
                        dim.measured && dim.score !== null
                          ? `${Math.max(4, dim.score)}%`
                          : "0%",
                    }}
                  />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-[var(--ink-muted)]">
                  {dim.measured
                    ? `${dim.totalSignals} contributing signal${dim.totalSignals === 1 ? "" : "s"}`
                    : "Explore a matching test to measure"}
                </p>
              </div>
            );
          })}

          {/* Defining Pattern Card filling the 8th grid slot */}
          <div
            className="rounded-2xl border p-4 sm:col-span-2 lg:col-span-1 flex flex-col justify-between"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--accent-plum) 9%, var(--bg-subtle))",
              borderColor: "var(--accent-plum)",
            }}
          >
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
                Your defining pattern
              </span>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
                {profile.definingPattern}
              </p>
            </div>
            <p className="mt-3 text-[10px] leading-snug text-[var(--ink-muted)]">
              {profile.disclaimer}
            </p>
          </div>
        </div>

        {/* Optional Browse All 24 Archetypes Drawer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t" style={{ borderColor: "var(--border-hairline)" }}>
          <button
            type="button"
            aria-expanded={showArchetypeRoster}
            onClick={() => setShowArchetypeRoster((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-plum)] hover:underline"
          >
            <BookOpen size={14} aria-hidden="true" />
            {showArchetypeRoster
              ? "Hide archetype library"
              : `Explore all ${SOULFLAME_ARCHETYPES.length} nonhierarchical SoulFlame archetypes`}
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={cn(
                "transition-transform",
                showArchetypeRoster && "rotate-180",
              )}
            />
          </button>

          {profile.isIllustrative && (
            <Link
              href="/explore"
              className="button button-primary button-small"
            >
              Take your first test to build yours
            </Link>
          )}
        </div>

        {showArchetypeRoster && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SOULFLAME_ARCHETYPES.map((arch) => {
              const isPrimary = profile.primaryArchetype?.id === arch.id;
              const isSecondary = profile.secondaryArchetype?.id === arch.id;
              return (
                <div
                  key={arch.id}
                  className="rounded-2xl border p-3.5 text-xs"
                  style={{
                    backgroundColor: isPrimary
                      ? "color-mix(in srgb, var(--accent-plum) 12%, var(--bg-canvas))"
                      : "var(--bg-canvas)",
                    borderColor: isPrimary
                      ? "var(--accent-plum)"
                      : "var(--border-hairline)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                      {arch.name}
                    </span>
                    {isPrimary && (
                      <span className="rounded-full border px-2 py-0.5 text-[10px] font-semibold score-tier-badge-peak">
                        Primary
                      </span>
                    )}
                    {isSecondary && (
                      <span className="rounded-full border px-2 py-0.5 text-[10px] font-semibold score-tier-badge-high">
                        Secondary
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    {arch.tagline}
                  </p>
                  <p className="mt-2 text-[10px] font-medium text-[var(--ink-muted)]">
                    {arch.traits.join(" · ")}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Signature Interactive Soul Constellation */}
      <SoulConstellation
        results={results}
        showIllustrativeWhenEmpty={showIllustrativeWhenEmpty}
      />

      {/* 12-Section Personalized Cross-Assessment Insights */}
      <div
        className="rounded-3xl border p-6 sm:p-8"
        style={{
          backgroundColor: "var(--bg-elevated)",
          borderColor: "var(--border-hairline)",
          boxShadow: "var(--shadow-soft)",
        }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b pb-5" style={{ borderColor: "var(--border-hairline)" }}>
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-plum)]">
              <Sparkles size={13} aria-hidden="true" />
              Cross-Assessment Synthesis
            </span>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl text-[var(--ink-primary)]">
              12-Part Personalized Profile Breakdown
            </h3>
            <p className="mt-1 max-w-2xl text-xs sm:text-sm text-[var(--ink-secondary)]">
              Connects patterns across all completed tests instead of treating each quiz in isolation. Open{" "}
              <strong>Why am I seeing this?</strong> on any card to inspect the exact answers behind it.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter personalized insight sections"
            className="flex flex-wrap gap-1.5"
          >
            {(
              [
                { key: "all", label: "All 12" },
                { key: "identity", label: "Identity & Needs" },
                { key: "dynamics", label: "Dynamics & Partner" },
                { key: "growth", label: "Growth & Roadmap" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={insightFilter === tab.key}
                onClick={() => setInsightFilter(tab.key)}
                className="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
                style={
                  insightFilter === tab.key
                    ? {
                        backgroundColor: "var(--accent-plum)",
                        color: "var(--accent-plum-contrast)",
                        borderColor: "var(--accent-plum)",
                      }
                    : {
                        backgroundColor: "var(--bg-subtle)",
                        color: "var(--ink-secondary)",
                        borderColor: "var(--border-hairline)",
                      }
                }
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredSections.map((section) => {
            const Icon = SECTION_ICONS[section.id];
            return (
              <article
                key={section.id}
                className="flex flex-col justify-between rounded-2xl border p-5"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          backgroundColor: "var(--bg-subtle)",
                          borderColor: "var(--border-hairline)",
                        }}
                      >
                        <Icon
                          size={15}
                          className="text-[var(--accent-plum)]"
                        />
                      </span>
                      <div>
                        <h4 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                          {section.title}
                        </h4>
                        <p className="text-[11px] text-[var(--ink-muted)]">
                          {section.whatItReveals}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shrink-0",
                        section.status === "measured"
                          ? "score-tier-badge-high"
                          : "score-tier-badge-boundary",
                      )}
                    >
                      {section.status === "measured" ? "Measured" : "Needs data"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                    {section.headline}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {section.body}
                  </p>

                  {section.bullets.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-xs text-[var(--ink-secondary)]">
                      {section.bullets.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ backgroundColor: "var(--accent-plum)" }}
                            aria-hidden="true"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.unlockSuggestion && (
                    <p className="mt-3 text-[11px] font-medium text-[var(--accent-plum)]">
                      Unlock: {section.unlockSuggestion}
                    </p>
                  )}
                </div>

                {/* Expandable "Why am I seeing this?" evidence trace */}
                <details
                  className="mt-4 rounded-xl border px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: "var(--bg-subtle)",
                    borderColor: "var(--border-hairline)",
                  }}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-[var(--ink-primary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <HelpCircle
                        size={13}
                        className="text-[var(--accent-plum)]"
                        aria-hidden="true"
                      />
                      Why am I seeing this?
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      {section.evidence.length} signal
                      {section.evidence.length === 1 ? "" : "s"}
                    </span>
                  </summary>
                  {section.evidence.length === 0 ? (
                    <p className="mt-2 text-[11px] text-[var(--ink-muted)]">
                      No contributing test signals recorded for this lens yet.
                    </p>
                  ) : (
                    <ul className="mt-2.5 space-y-2 border-t pt-2.5" style={{ borderColor: "var(--border-hairline)" }}>
                      {section.evidence.map((ev, idx) => (
                        <li key={idx} className="text-[11px] text-[var(--ink-secondary)]">
                          <span className="font-semibold text-[var(--ink-primary)]">
                            {ev.assessmentTitle}:
                          </span>{" "}
                          {ev.signal}
                          {ev.sampleAnswer && (
                            <p className="mt-0.5 italic text-[var(--ink-muted)]">
                              {ev.sampleAnswer}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </details>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
