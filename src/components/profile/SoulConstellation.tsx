"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import {
  buildEvolutionTimeline,
  buildIllustrativePartnerOverlay,
  buildPartnerOverlayFromCompareCode,
  buildSoulConstellation,
  projectPoint3D,
  type ConstellationStar,
  type PartnerConstellationOverlay,
  type SoulConstellationData,
} from "@/lib/assessment/constellation";
import {
  SOULFLAME_DIMENSIONS,
  type SoulFlameDimensionKey,
} from "@/lib/assessment/soulflame-profile";
import type { ScoredAssessmentResult } from "@/lib/assessment/types";
import { cn } from "@/lib/utils";

const INITIAL_VIEW = { yaw: -0.28, pitch: 0.24 };
const SVG_WIDTH = 600;
const SVG_HEIGHT = 460;
const CX = SVG_WIDTH / 2;
const CY = SVG_HEIGHT / 2;
const RADIUS = 175;

// Deterministic ambient background starfield coordinates (no Math.random hydration drift)
const AMBIENT_STARS = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 73 + 19) % 560) + 20,
  y: ((i * 131 + 37) % 420) + 20,
  r: i % 5 === 0 ? 1.5 : 0.9,
  opacity: 0.16 + ((i * 17) % 35) / 100,
}));

export function SoulConstellation({
  results,
  initialPartnerOverlay = null,
  primaryDimensionOverrides,
  showIllustrativeWhenEmpty = true,
  heading = "Your Soul Constellation",
  subtitle = "Each completed assessment illuminates another star in your relationship universe. Select any star to explore its insights, overlay a partner's constellation, or scrub how your profile evolved.",
}: {
  results: ScoredAssessmentResult[];
  initialPartnerOverlay?: PartnerConstellationOverlay | null;
  primaryDimensionOverrides?: Partial<Record<SoulFlameDimensionKey, number>>;
  showIllustrativeWhenEmpty?: boolean;
  heading?: string;
  subtitle?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [view, setView] = useState(INITIAL_VIEW);
  const dragRef = useRef<{
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null>(null);

  // Evolution timeline scrubbing
  const timeline = useMemo(() => buildEvolutionTimeline(results), [results]);
  const [stepIndex, setStepIndex] = useState<number>(
    Math.max(0, timeline.length - 1),
  );
  const [playingEvolution, setPlayingEvolution] = useState(false);

  // Keep stepIndex synced to latest when new results arrive
  useEffect(() => {
    setStepIndex(Math.max(0, timeline.length - 1));
  }, [timeline.length]);

  // Respect prefers-reduced-motion during evolution playback
  useEffect(() => {
    if (!playingEvolution || timeline.length <= 1) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPlayingEvolution(false);
      return;
    }
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= timeline.length - 1) {
          setPlayingEvolution(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [playingEvolution, timeline.length]);

  const activeConstellation: SoulConstellationData = useMemo(() => {
    if (timeline.length > 0 && timeline[stepIndex]) {
      return timeline[stepIndex].constellation;
    }
    return buildSoulConstellation(results, {
      useIllustrativeIfEmpty: showIllustrativeWhenEmpty,
      primaryDimensionOverrides,
    });
  }, [
    timeline,
    stepIndex,
    results,
    showIllustrativeWhenEmpty,
    primaryDimensionOverrides,
  ]);

  // Partner Constellation Overlay state (live prop, offline SF1 code, or illustrative preview)
  const [partnerOverlay, setPartnerOverlay] =
    useState<PartnerConstellationOverlay | null>(initialPartnerOverlay);
  const [showPartnerInput, setShowPartnerInput] = useState(false);
  const [partnerCodeInput, setPartnerCodeInput] = useState("");
  const [partnerCodeError, setPartnerCodeError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPartnerOverlay) {
      setPartnerOverlay(initialPartnerOverlay);
    }
  }, [initialPartnerOverlay]);

  const [selectedStarId, setSelectedStarId] = useState<string>(
    "dim:emotional_depth",
  );

  const selectedStar: ConstellationStar = useMemo(() => {
    return (
      activeConstellation.stars.find((s) => s.id === selectedStarId) ||
      activeConstellation.stars[0]
    );
  }, [activeConstellation.stars, selectedStarId]);

  const projectedStars = useMemo(() => {
    return activeConstellation.stars
      .map((star) => ({
        star,
        pos: projectPoint3D(
          star.x3d,
          star.y3d,
          star.z3d,
          view.yaw,
          view.pitch,
          CX,
          CY,
          RADIUS,
        ),
      }))
      .sort((a, b) => a.pos.depth - b.pos.depth);
  }, [activeConstellation.stars, view.yaw, view.pitch]);

  const posById = useMemo(() => {
    const map = new Map<string, { x: number; y: number; depth: number; scale: number }>();
    for (const item of projectedStars) {
      map.set(item.star.id, item.pos);
    }
    return map;
  }, [projectedStars]);

  // Compute Partner Overlay star coordinates along the same 7 core dimension axes
  const partnerProjectedPoints = useMemo(() => {
    if (!partnerOverlay) return [];
    return SOULFLAME_DIMENSIONS.map((meta, index) => {
      const score = partnerOverlay.dimensionScores[meta.key];
      if (typeof score !== "number") return null;
      const angle =
        (index / SOULFLAME_DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
      const rFactor = 0.42 + (score / 100) * 0.34;
      const elevation = Math.sin(index * 1.45) * 0.24 + 0.08;
      const pos = projectPoint3D(
        Math.cos(angle) * rFactor,
        Math.sin(angle) * rFactor,
        elevation,
        view.yaw,
        view.pitch,
        CX,
        CY,
        RADIUS,
      );
      return {
        key: meta.key as SoulFlameDimensionKey,
        label: meta.label,
        score,
        pos,
      };
    }).filter((p): p is NonNullable<typeof p> => p !== null);
  }, [partnerOverlay, view.yaw, view.pitch]);

  const handleApplyPartnerCode = () => {
    setPartnerCodeError(null);
    const decoded = buildPartnerOverlayFromCompareCode(partnerCodeInput);
    if (!decoded) {
      setPartnerCodeError(
        "Paste a valid SF1 compare code generated from your partner's results or Compare tab.",
      );
      return;
    }
    setPartnerOverlay(decoded);
    setShowPartnerInput(false);
    setPartnerCodeInput("");
  };

  const rotateBy = (dYaw: number, dPitch = 0) => {
    setView((prev) => ({
      yaw: prev.yaw + dYaw,
      pitch: Math.max(-0.95, Math.min(0.95, prev.pitch + dPitch)),
    }));
  };

  const partnerScoreForSelected =
    partnerOverlay && selectedStar.kind === "dimension"
      ? partnerOverlay.dimensionScores[
          selectedStar.linkedDimensionKeys[0]
        ]
      : undefined;

  return (
    <section
      className="rounded-3xl border p-6 sm:p-8 space-y-6"
      style={{
        backgroundColor: "var(--bg-elevated)",
        borderColor: "var(--border-strong)",
        boxShadow: "var(--shadow-lifted)",
      }}
      aria-labelledby={`constellation-heading-${uid}`}
    >
      {/* Header + Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b pb-5" style={{ borderColor: "var(--border-hairline)" }}>
        <div className="max-w-2xl space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider score-tier-badge-high">
              <Sparkles size={12} aria-hidden="true" />
              Interactive Relationship Universe
            </span>
            <span className="font-mono-tabular text-xs text-[var(--ink-muted)]">
              {activeConstellation.illuminatedCount}/
              {activeConstellation.totalStarCount} stars illuminated (
              {activeConstellation.coveragePercent}%)
            </span>
          </div>
          <h2
            id={`constellation-heading-${uid}`}
            className="font-display text-2xl sm:text-3xl text-[var(--ink-primary)]"
          >
            {heading}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)]">
            {subtitle}
          </p>
        </div>

        {/* Partner Overlay & View Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {!initialPartnerOverlay && (
            <>
              <button
                type="button"
                aria-pressed={Boolean(partnerOverlay)}
                onClick={() => {
                  if (partnerOverlay) {
                    setPartnerOverlay(null);
                  } else {
                    setPartnerOverlay(buildIllustrativePartnerOverlay());
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors"
                style={
                  partnerOverlay
                    ? {
                        backgroundColor: "var(--accent-plum)",
                        color: "var(--accent-plum-contrast)",
                        borderColor: "var(--accent-plum)",
                      }
                    : {
                        backgroundColor: "var(--bg-subtle)",
                        color: "var(--ink-primary)",
                        borderColor: "var(--border-strong)",
                      }
                }
              >
                <Users size={13} aria-hidden="true" />
                {partnerOverlay ? "Hide Partner Overlay" : "Compare Constellation"}
              </button>
              <button
                type="button"
                aria-expanded={showPartnerInput}
                onClick={() => setShowPartnerInput((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                style={{ borderColor: "var(--border-hairline)" }}
              >
                <KeyRound size={13} aria-hidden="true" />
                Load Partner SF1 Code
              </button>
            </>
          )}
        </div>
      </div>

      {/* Optional Partner SF1 Code Loader */}
      {showPartnerInput && (
        <div
          className="rounded-2xl border p-4 space-y-2.5"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--border-hairline)",
          }}
        >
          <p className="text-xs font-medium text-[var(--ink-primary)]">
            Paste your partner&apos;s offline <code>SF1</code> compare code to
            project their real constellation over yours:
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              aria-label="Partner SF1 compare code for constellation"
              placeholder="SF1...."
              value={partnerCodeInput}
              onChange={(e) => setPartnerCodeInput(e.target.value)}
              className="flex-1 rounded-xl border bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--ink-primary)]"
              style={{ borderColor: "var(--border-strong)" }}
            />
            <button
              type="button"
              onClick={handleApplyPartnerCode}
              className="rounded-xl px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--accent-plum)",
                color: "var(--accent-plum-contrast)",
              }}
            >
              Project Partner Stars
            </button>
          </div>
          {partnerCodeError && (
            <p role="alert" className="text-xs font-medium text-[var(--accent-rose)]">
              {partnerCodeError}
            </p>
          )}
        </div>
      )}

      {/* Main Split: Interactive Constellation Stage + Star Inspector */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div
            className="constellation-stage relative overflow-hidden rounded-2xl border select-none touch-none"
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest("[data-star-node='true']")) {
                return;
              }
              dragRef.current = {
                x: e.clientX,
                y: e.clientY,
                yaw: view.yaw,
                pitch: view.pitch,
              };
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              const dx = (e.clientX - dragRef.current.x) * 0.008;
              const dy = (e.clientY - dragRef.current.y) * 0.008;
              setView({
                yaw: dragRef.current.yaw + dx,
                pitch: Math.max(-0.95, Math.min(0.95, dragRef.current.pitch + dy)),
              });
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
          >
            <svg
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="block h-auto w-full"
              role="group"
              aria-label={`Interactive Soul Constellation showing ${activeConstellation.illuminatedCount} illuminated stars out of ${activeConstellation.totalStarCount}`}
            >
              <defs>
                <radialGradient id={`halo-rose-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff3b8d" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#ff3b8d" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`halo-plum-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`halo-cyan-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`halo-gold-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
                <radialGradient id={`halo-sage-${uid}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Ambient distant starfield */}
              <g aria-hidden="true">
                {AMBIENT_STARS.map((st, idx) => (
                  <circle
                    key={idx}
                    cx={st.x}
                    cy={st.y}
                    r={st.r}
                    className="constellation-ambient-dot"
                    opacity={st.opacity}
                  />
                ))}
              </g>

              {/* Delicate orbital rings */}
              <g aria-hidden="true" fill="none" className="constellation-ring">
                <ellipse
                  cx={CX}
                  cy={CY}
                  rx={RADIUS * 0.62}
                  ry={RADIUS * 0.62 * Math.max(0.35, Math.abs(Math.cos(view.pitch)))}
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />
                <ellipse
                  cx={CX}
                  cy={CY}
                  rx={RADIUS * 1.04}
                  ry={RADIUS * 1.04 * Math.max(0.35, Math.abs(Math.cos(view.pitch)))}
                  strokeWidth="1"
                  opacity="0.55"
                />
              </g>

              {/* Constellation filaments */}
              <g aria-hidden="true">
                {activeConstellation.filaments.map((fil) => {
                  const p1 = posById.get(fil.fromId);
                  const p2 = posById.get(fil.toId);
                  if (!p1 || !p2) return null;
                  const touchesSelected =
                    fil.fromId === selectedStar.id || fil.toId === selectedStar.id;
                  return (
                    <line
                      key={fil.id}
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      className={
                        touchesSelected
                          ? "constellation-filament-active"
                          : fil.illuminated
                            ? "constellation-filament-lit"
                            : "constellation-filament-dim"
                      }
                      strokeWidth={touchesSelected ? 2 : fil.illuminated ? 1.25 : 0.75}
                      strokeDasharray={fil.illuminated ? undefined : "2 4"}
                    />
                  );
                })}
              </g>

              {/* Partner Dual-Constellation Polygon & Stars */}
              {partnerProjectedPoints.length >= 3 && (
                <g aria-hidden="true">
                  <polygon
                    points={partnerProjectedPoints
                      .map((pt) => `${pt.pos.x.toFixed(1)},${pt.pos.y.toFixed(1)}`)
                      .join(" ")}
                    className="constellation-partner-poly"
                    strokeWidth="1.6"
                    strokeDasharray="4 3"
                  />
                  {partnerProjectedPoints.map((pt) => (
                    <g key={`partner-${pt.key}`}>
                      <circle
                        cx={pt.pos.x}
                        cy={pt.pos.y}
                        r={12 * pt.pos.scale}
                        fill={`url(#halo-cyan-${uid})`}
                        opacity="0.55"
                      />
                      <circle
                        cx={pt.pos.x}
                        cy={pt.pos.y}
                        r={4.5 * pt.pos.scale}
                        className="constellation-partner-star"
                      />
                    </g>
                  ))}
                </g>
              )}

              {/* Interactive Stars */}
              {projectedStars.map(({ star, pos }) => {
                const isSelected = star.id === selectedStar.id;
                const baseRadius =
                  star.kind === "dimension"
                    ? star.illuminated
                      ? 7.5 + ((star.score ?? 60) / 100) * 3.5
                      : 6
                    : star.illuminated
                      ? 5.8
                      : 4.2;
                const r = baseRadius * pos.scale;
                return (
                  <g
                    key={star.id}
                    data-star-node="true"
                    role="button"
                    tabIndex={0}
                    aria-label={`${star.label}: ${star.illuminated && star.score !== null ? `${star.score} out of 100` : star.illuminated ? "Illuminated" : "Uncharted"}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedStarId(star.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedStarId(star.id);
                      }
                    }}
                    className="cursor-pointer outline-none"
                  >
                    {/* Generous invisible hit area */}
                    <circle cx={pos.x} cy={pos.y} r={Math.max(16, r + 10)} fill="transparent" />

                    {/* Luminous halo for illuminated stars */}
                    {star.illuminated && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={r * (isSelected ? 3.2 : 2.3)}
                        fill={`url(#halo-${star.tone}-${uid})`}
                        opacity={isSelected ? 0.9 : 0.65}
                      />
                    )}

                    {/* Selection focus ring */}
                    {isSelected && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={r + 5}
                        fill="none"
                        className="constellation-select-ring"
                        strokeWidth="1.8"
                      />
                    )}

                    {/* Star core */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={r}
                      className={
                        star.illuminated
                          ? `constellation-star-lit constellation-tone-${star.tone}`
                          : "constellation-star-dim"
                      }
                      strokeWidth={star.illuminated ? 1.5 : 1.2}
                    />

                    {/* Labels for core dimension stars + selected satellite star */}
                    {(star.kind === "dimension" || isSelected) && (
                      <text
                        x={pos.x}
                        y={pos.y - r - 8}
                        textAnchor="middle"
                        className="constellation-star-label"
                        fontSize={isSelected ? "11.5" : "10.5"}
                        fontWeight={isSelected ? "700" : "600"}
                      >
                        {star.shortLabel}
                        {star.illuminated && star.score !== null ? ` · ${star.score}` : ""}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Legend Overlay */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-[11px] constellation-legend">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
                  Your illuminated stars
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-current opacity-50" aria-hidden="true" />
                  Uncharted tests
                </span>
                {partnerOverlay && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-sky-400" aria-hidden="true" />
                    {partnerOverlay.label}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Rotate constellation left"
                  onClick={() => rotateBy(-0.28)}
                  className="rounded-lg border px-2 py-1 text-[11px] hover:bg-[var(--bg-subtle)]"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <ArrowLeft size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Rotate constellation right"
                  onClick={() => rotateBy(0.28)}
                  className="rounded-lg border px-2 py-1 text-[11px] hover:bg-[var(--bg-subtle)]"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <ArrowRight size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Reset constellation view"
                  onClick={() => setView(INITIAL_VIEW)}
                  className="rounded-lg border px-2 py-1 text-[11px] hover:bg-[var(--bg-subtle)]"
                  style={{ borderColor: "var(--border-hairline)" }}
                >
                  <RotateCcw size={12} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Evolution Timeline Scrubber (when user has 2+ completed results) */}
          {timeline.length > 1 && (
            <div
              className="rounded-2xl border p-4 space-y-2.5"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                  <Clock size={13} className="text-[var(--accent-plum)]" aria-hidden="true" />
                  Profile Evolution ({stepIndex + 1} of {timeline.length})
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[var(--ink-secondary)]">
                    {timeline[stepIndex]?.dateLabel} · Added{" "}
                    <strong>{timeline[stepIndex]?.addedAssessmentTitle}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (stepIndex >= timeline.length - 1) setStepIndex(0);
                      setPlayingEvolution((p) => !p);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    {playingEvolution ? (
                      <Pause size={11} aria-hidden="true" />
                    ) : (
                      <Play size={11} aria-hidden="true" />
                    )}
                    {playingEvolution ? "Pause" : "Replay"}
                  </button>
                </div>
              </div>
              <input
                type="range"
                aria-label="Scrub Soul Constellation evolution over time"
                min={0}
                max={timeline.length - 1}
                step={1}
                value={stepIndex}
                onChange={(e) => {
                  setPlayingEvolution(false);
                  setStepIndex(Number(e.target.value));
                }}
                className="w-full accent-[var(--accent-plum)]"
              />
            </div>
          )}
        </div>

        {/* Right Column: Interactive Star Inspector Panel */}
        <aside
          className="lg:col-span-5 rounded-2xl border p-5 space-y-4"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--border-hairline)",
          }}
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-plum)]">
                {selectedStar.category}
              </span>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[var(--ink-primary)]">
                {selectedStar.label}
              </h3>
            </div>
            <span
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-xs font-bold shrink-0",
                selectedStar.illuminated
                  ? "score-tier-badge-peak"
                  : "score-tier-badge-boundary",
              )}
            >
              {selectedStar.illuminated && selectedStar.score !== null
                ? `${selectedStar.score}/100`
                : selectedStar.illuminated
                  ? "Illuminated"
                  : "Uncharted"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
            {selectedStar.summary}
          </p>

          {/* Dual-Star Comparison Delta when Partner Overlay is active */}
          {partnerOverlay && typeof partnerScoreForSelected === "number" && (
            <div
              className="rounded-xl border p-3.5 text-xs space-y-2"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--accent-cyan)",
              }}
            >
              <p className="font-semibold text-[var(--ink-primary)]">
                Dual-Constellation Star Alignment ({partnerOverlay.label})
              </p>
              <div className="flex items-center justify-between font-mono-tabular">
                <span>
                  You:{" "}
                  <strong>
                    {selectedStar.score !== null ? `${selectedStar.score}/100` : "Unmeasured"}
                  </strong>
                </span>
                <span>
                  Partner: <strong>{partnerScoreForSelected}/100</strong>
                </span>
              </div>
              {selectedStar.score !== null && (
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {Math.abs(selectedStar.score - partnerScoreForSelected) <= 15
                    ? "Close resonance — both stars glow at similar brightness here."
                    : "Complementary contrast — a fruitful lens for conversation."}
                </p>
              )}
            </div>
          )}

          {/* Contributing Evidence Signals */}
          {selectedStar.sampleSignals.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                Illuminating signals
              </p>
              <ul className="space-y-2">
                {selectedStar.sampleSignals.map((sig, i) => (
                  <li
                    key={i}
                    className="rounded-xl border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--border-hairline)",
                    }}
                  >
                    <p className="font-medium text-[var(--ink-primary)]">
                      {sig.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                      {sig.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Star Selector Pills (accessible keyboard fallback) */}
          <div className="space-y-1.5 pt-2 border-t" style={{ borderColor: "var(--border-hairline)" }}>
            <p className="text-[11px] font-medium text-[var(--ink-muted)]">
              Jump to a core star
            </p>
            <div className="flex flex-wrap gap-1.5">
              {activeConstellation.stars
                .filter((s) => s.kind === "dimension")
                .map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={s.id === selectedStar.id}
                    onClick={() => setSelectedStarId(s.id)}
                    className="rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={
                      s.id === selectedStar.id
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
                    {s.shortLabel}
                  </button>
                ))}
            </div>
          </div>

          <Link
            href={selectedStar.ctaHref}
            className="button button-primary w-full justify-center"
          >
            {selectedStar.ctaLabel}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
