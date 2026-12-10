"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Compass,
  Copy,
  Eye,
  Flame,
  HeartHandshake,
  Lock,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import type {
  ComprehensiveRelationshipMap,
  ConversationCard,
} from "@/lib/assessment/relationship-map";
import { buildPartnerOverlayFromMap } from "@/lib/assessment/constellation";
import { SoulConstellation } from "@/components/profile/SoulConstellation";
import { cn } from "@/lib/utils";

type MapModuleTab =
  | "constellation"
  | "attraction"
  | "scenarios"
  | "conflict"
  | "future"
  | "perception"
  | "conversation"
  | "reveals";

export function RelationshipMapView({
  map,
  heading = "Comprehensive Relationship Map",
}: {
  map: ComprehensiveRelationshipMap;
  heading?: string;
}) {
  const [activeTab, setActiveTab] = useState<MapModuleTab>("attraction");
  const [convFilter, setConvFilter] = useState<
    "All" | ConversationCard["theme"]
  >("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealConsentChecked, setRevealConsentChecked] = useState(false);

  const visibleConversations = useMemo(() => {
    if (convFilter === "All") return map.conversationGenerator;
    return map.conversationGenerator.filter((c) => c.theme === convFilter);
  }, [map.conversationGenerator, convFilter]);

  const copyPrompt = async (card: ConversationCard) => {
    try {
      await navigator.clipboard.writeText(card.prompt);
      setCopiedId(card.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section
      className="rounded-3xl border p-6 sm:p-8 space-y-6"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-strong)",
        boxShadow: "var(--shadow-lifted)",
      }}
      aria-label={heading}
    >
      {/* Top Partner A × Partner B Banner */}
      <div className="space-y-4 border-b pb-6" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider score-tier-badge-peak">
            <HeartHandshake size={12} aria-hidden="true" />
            {map.isIllustrative ? "Example Couples Report" : "Relationship Map"}
          </span>
          <span className="text-[11px] text-[var(--ink-muted)]">
            {map.disclaimer}
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl text-[var(--ink-primary)]">
          {heading}
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {[
            { badge: "A", partner: map.partnerA, accent: "score-tier-badge-peak" },
            { badge: "B", partner: map.partnerB, accent: "score-tier-badge-high" },
          ].map(({ badge, partner, accent }) => (
            <div
              key={badge}
              className="rounded-2xl border p-4 sm:p-5"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-display text-sm font-bold",
                    accent,
                  )}
                >
                  {badge}
                </span>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                    {partner.label}
                  </p>
                  <p className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                    {partner.archetypeName}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {partner.archetypeTagline}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {partner.traits.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border px-2.5 py-0.5 text-[11px] text-[var(--ink-primary)]"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* 4 Summary Metric Tiles */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              label: "Shared strengths",
              value: map.counts.sharedStrengths,
              tier: "score-tier-text-mild",
            },
            {
              label: "Complementary traits",
              value: map.counts.complementaryTraits,
              tier: "score-tier-text-high",
            },
            {
              label: "Discussion topics",
              value: map.counts.discussionTopics,
              tier: "score-tier-text-moderate",
            },
            {
              label: "Boundary conflicts",
              value: map.counts.boundaryConflicts,
              tier: "score-tier-text-peak",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border p-4 text-center"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <p className={cn("font-mono-tabular text-3xl font-bold", stat.tier)}>
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--ink-secondary)]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Potential Relationship Dynamic Callout */}
        <div
          className="rounded-2xl border p-4 sm:p-5"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--accent-plum) 9%, var(--bg-subtle))",
            borderColor: "var(--accent-plum)",
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
            Potential relationship dynamic
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
            {map.potentialDynamic}
          </p>
        </div>
      </div>

      {/* 7 Interactive Relationship Map Module Tabs */}
      <div
        role="tablist"
        aria-label="Relationship map lenses"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            { key: "attraction", label: "Mutual attraction", icon: Flame },
            { key: "constellation", label: "Dual constellation", icon: Sparkles },
            { key: "scenarios", label: "Scenarios", icon: Compass },
            { key: "conflict", label: "Conflict simulator", icon: Zap },
            { key: "future", label: "Future alignment", icon: Sparkles },
            { key: "perception", label: "Perception vs. reality", icon: Eye },
            { key: "conversation", label: "Conversation generator", icon: MessageCircle },
            { key: "reveals", label: "Private mutual reveals", icon: Lock },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.key)}
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors"
              style={
                selected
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
              <Icon size={13} aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* MODULE 0: DUAL SOUL CONSTELLATION */}
      {activeTab === "constellation" && (
        <SoulConstellation
          results={[]}
          primaryDimensionOverrides={map.partnerA.dimensions}
          showIllustrativeWhenEmpty={map.isIllustrative}
          initialPartnerOverlay={buildPartnerOverlayFromMap(map)}
          heading={`${map.partnerA.label} × ${map.partnerB.label} Soul Constellation`}
          subtitle="Compare both illuminated universes together. Rose/plum stars reflect Partner A while electric cyan stars overlay Partner B across the 7 core dimensions."
        />
      )}

      {/* MODULE 1: MUTUAL ATTRACTION MAP */}
      {activeTab === "attraction" && (
        <div className="grid gap-3 md:grid-cols-2">
          {map.mutualAttractionMap.map((row) => (
            <div
              key={row.topic}
              className="rounded-2xl border p-4 space-y-2.5"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {row.topic}
                </h3>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                    row.fitLabel === "Strong match"
                      ? "score-tier-badge-mild"
                      : row.fitLabel === "Complementary"
                        ? "score-tier-badge-high"
                        : "score-tier-badge-moderate",
                  )}
                >
                  {row.fitLabel}
                </span>
              </div>
              <div className="grid gap-2 text-xs sm:grid-cols-2">
                <div className="rounded-xl border p-2.5" style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-hairline)" }}>
                  <p className="text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
                    {map.partnerA.label} desires
                  </p>
                  <p className="mt-1 text-[var(--ink-primary)]">{row.partnerADesire}</p>
                </div>
                <div className="rounded-xl border p-2.5" style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-hairline)" }}>
                  <p className="text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
                    {map.partnerB.label} enjoys offering
                  </p>
                  <p className="mt-1 text-[var(--ink-primary)]">{row.partnerBOffer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODULE 2: RELATIONSHIP SCENARIOS */}
      {activeTab === "scenarios" && (
        <div className="space-y-4">
          {map.relationshipScenarios.map((sc) => (
            <div
              key={sc.id}
              className="rounded-2xl border p-5 space-y-3"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                  {sc.title}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                  {sc.situation}
                </p>
              </div>
              <div className="grid gap-3 md:grid-cols-2 text-xs">
                <div className="rounded-xl border p-3" style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-hairline)" }}>
                  <p className="font-semibold text-[var(--ink-primary)]">{map.partnerA.label}</p>
                  <p className="mt-1 text-[var(--ink-secondary)]">{sc.partnerAResponse}</p>
                </div>
                <div className="rounded-xl border p-3" style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-hairline)" }}>
                  <p className="font-semibold text-[var(--ink-primary)]">{map.partnerB.label}</p>
                  <p className="mt-1 text-[var(--ink-secondary)]">{sc.partnerBResponse}</p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[var(--ink-primary)]">
                <strong className="text-[var(--accent-plum)]">Bridge move:</strong>{" "}
                {sc.bridgeTip}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* MODULE 3: CONFLICT SIMULATOR */}
      {activeTab === "conflict" && (
        <div className="grid gap-4 md:grid-cols-3">
          {map.conflictSimulations.map((sim) => (
            <div
              key={sim.id}
              className="flex flex-col justify-between rounded-2xl border p-5 space-y-3"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="space-y-2">
                <span className="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold score-tier-badge-moderate">
                  {sim.patternName}
                </span>
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  Trigger: {sim.trigger}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {sim.likelyLoop}
                </p>
              </div>
              <div
                className="rounded-xl border p-3 text-xs"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
                  De-escalation script
                </p>
                <p className="mt-1 italic text-[var(--ink-primary)]">
                  {sim.deescalationScript}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODULE 4: FUTURE ALIGNMENT */}
      {activeTab === "future" && (
        <div className="grid gap-3 md:grid-cols-2">
          {map.futureAlignment.map((item) => (
            <div
              key={item.pillar}
              className="rounded-2xl border p-4 space-y-2"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {item.pillar}
                </h3>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize",
                    item.status === "aligned"
                      ? "score-tier-badge-mild"
                      : item.status === "complementary"
                        ? "score-tier-badge-high"
                        : item.status === "discuss"
                          ? "score-tier-badge-moderate"
                          : "score-tier-badge-boundary",
                  )}
                >
                  {item.status === "unmeasured" ? "Needs test" : item.status}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* MODULE 5: PERCEPTION VS. REALITY */}
      {activeTab === "perception" && (
        <div
          className="rounded-2xl border p-5 space-y-3"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
              Perception vs. reality
            </h3>
            {map.perceptionVsReality.available &&
              map.perceptionVsReality.accuracyPercent !== undefined && (
                <span className="rounded-full border px-3 py-1 font-mono text-xs font-bold score-tier-badge-high">
                  {map.perceptionVsReality.accuracyPercent}% prediction match
                </span>
              )}
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
            {map.perceptionVsReality.summary}
          </p>
          <ul className="space-y-1.5 text-xs text-[var(--ink-primary)]">
            {map.perceptionVsReality.highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2">
                <Eye size={13} className="mt-0.5 shrink-0 text-[var(--accent-plum)]" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* MODULE 6: CONVERSATION GENERATOR */}
      {activeTab === "conversation" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(["All", "Strengths", "Differences", "Complements", "Intimacy", "Future"] as const).map(
              (theme) => (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={convFilter === theme}
                  onClick={() => setConvFilter(theme)}
                  className="rounded-full border px-3 py-1 text-xs font-medium"
                  style={
                    convFilter === theme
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
                  {theme}
                </button>
              ),
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {visibleConversations.map((card) => (
              <div
                key={card.id}
                className="flex flex-col justify-between rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <div>
                  <span className="rounded-full border px-2 py-0.5 text-[10px] font-semibold score-tier-badge-high">
                    {card.theme}
                  </span>
                  <p className="mt-2 text-sm font-medium text-[var(--ink-primary)]">
                    &ldquo;{card.prompt}&rdquo;
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                    {card.whyItMatters}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyPrompt(card)}
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  style={{ borderColor: "var(--border-strong)" }}
                >
                  {copiedId === card.id ? (
                    <Check size={12} aria-hidden="true" />
                  ) : (
                    <Copy size={12} aria-hidden="true" />
                  )}
                  {copiedId === card.id ? "Copied question" : "Copy prompt"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODULE 7: PRIVATE MUTUAL REVEALS */}
      {activeTab === "reveals" && (
        <div
          className="rounded-2xl border p-5 space-y-4"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <div className="flex items-start gap-2.5 text-xs text-[var(--ink-secondary)]">
            <ShieldAlert size={16} className="mt-0.5 shrink-0 text-[var(--accent-plum)]" aria-hidden="true" />
            <p>{map.privateMutualReveals.privacyNote}</p>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs text-[var(--ink-primary)]" style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-hairline)" }}>
            <input
              type="checkbox"
              checked={revealConsentChecked}
              onChange={(e) => setRevealConsentChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--accent-plum)]"
            />
            <span>
              Show mutually disclosed items ({map.privateMutualReveals.revealedCount} mutually approved)
            </span>
          </label>

          {revealConsentChecked &&
            (map.privateMutualReveals.items.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                No mutually disclosed sensitive items were found for this pair. Unmatched private preferences remain hidden.
              </p>
            ) : (
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {map.privateMutualReveals.items.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border p-3.5 text-xs"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--accent-plum)",
                    }}
                  >
                    <p className="font-semibold text-[var(--ink-primary)]">
                      {item.topic}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                      {item.note}
                    </p>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      )}
    </section>
  );
}
