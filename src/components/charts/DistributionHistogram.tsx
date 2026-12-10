"use client";
import { useState } from "react";
import type { CommunityDimensionComparison } from "@/lib/assessment/community";
export function DistributionHistogram({
  dimension,
  isSyntheticDemo,
}: {
  dimension: CommunityDimensionComparison;
  isSyntheticDemo?: boolean;
}) {
  const [active, setActive] = useState<number | null>(null);
  if (!dimension.histogram) return null;
  const bins = dimension.histogram;
  const highest = Math.max(1, ...bins.map((bin) => bin.count));
  const synthetic = Boolean(isSyntheticDemo ?? dimension.isSyntheticDemo);
  const tailNote =
    dimension.percentile !== null && dimension.percentile >= 85
      ? `Top ${Math.max(1, 100 - dimension.percentile)}% of this sample — markedly higher than the typical respondent.`
      : dimension.percentile !== null && dimension.percentile <= 15
        ? `Bottom ${Math.max(1, dimension.percentile)}% of this sample — markedly lower than the typical respondent.`
        : null;
  return (
    <div className="distribution-chart">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-muted)]">
        <span>
          {synthetic
            ? `Illustrative distribution (fictional demo sample, n=${dimension.respondentCount})`
            : `Opted-in website distribution (n=${dimension.respondentCount})`}
        </span>
        {dimension.percentile !== null && (
          <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
            {dimension.percentile}th percentile
          </span>
        )}
      </div>
      <div
        className="distribution-bars"
        role="group"
        aria-label={`${dimension.label} score distribution`}
      >
        {bins.map((bin, index) => (
          <button
            type="button"
            key={bin.min}
            aria-pressed={active === index}
            aria-label={`Scores ${bin.min} to ${bin.max}${index === 9 ? " inclusive" : " exclusive"}: ${bin.count} participants, ${bin.percent} percent`}
            onFocus={() => setActive(index)}
            onMouseEnter={() => setActive(index)}
            onClick={() => setActive(active === index ? null : index)}
          >
            <span
              className="distribution-column"
              style={{ height: `${Math.max(2, (bin.count / highest) * 100)}%` }}
            />
            <span className="sr-only">{bin.percent}%</span>
          </button>
        ))}
        {dimension.userScore !== null && (
          <span
            className="distribution-user-marker"
            style={{ left: `${dimension.userScore}%` }}
            aria-hidden="true"
          />
        )}
      </div>
      <div className="distribution-axis">
        <span>0</span>
        <span>Category score</span>
        <span>100</span>
      </div>
      <p className="distribution-tooltip" role="status">
        {active === null
          ? tailNote ?? "Choose a bar to inspect the measured distribution."
          : `${bins[active].count} ${synthetic ? "example entries" : "participants"} (${bins[active].percent}%) scored from ${bins[active].min} to ${bins[active].max}${active === 9 ? ", including 100" : " (upper limit excluded)"}.`}
      </p>
    </div>
  );
}
