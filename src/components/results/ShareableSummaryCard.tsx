"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import {
  Download,
  LockKeyhole,
  Image as ImageIcon,
  Share2,
  Sparkles,
  Smartphone,
  Monitor,
} from "lucide-react";
import type { ScoredAssessmentResult } from "@/lib/assessment/types";
import {
  projectResultForSharing,
  buildShareCardSvg,
  type ResultShareSelection,
  type ShareCardLayout,
} from "@/lib/assessment/sharing";
import { brandConfig } from "@/config/brand";
import { trackFunnelEvent } from "@/lib/analytics/funnel";
function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function ShareableSummaryCard({
  result,
}: {
  result: ScoredAssessmentResult;
}) {
  const [selection, setSelection] = useState<ResultShareSelection>({
    dimensionKeys: [],
    includeArchetype: false,
    includeAssessmentTitle: false,
    allowSensitive: false,
  });
  const [layout, setLayout] = useState<ShareCardLayout>("landscape");
  const [error, setError] = useState(""),
    [saving, setSaving] = useState(false),
    [status, setStatus] = useState("");
  const measuredDims = useMemo(
    () => result.radar.filter((d) => d.answeredCount > 0),
    [result.radar],
  );
  const preview = useMemo(() => {
    try {
      return buildShareCardSvg(
        projectResultForSharing(result, selection),
        brandConfig.name,
        layout,
      );
    } catch {
      return null;
    }
  }, [result, selection, layout]);
  const sensitive =
    result.adultsOnly || result.assessmentCategory === "sexuality-intimacy";
  const applyTopHighlightsPreset = () => {
    const topFive = [...measuredDims]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((d) => d.dimension);
    setSelection((prev) => ({
      ...prev,
      includeArchetype: true,
      includeAssessmentTitle: true,
      dimensionKeys: topFive,
    }));
    setError("");
    setStatus(
      sensitive && !selection.allowSensitive
        ? "Top 5 highlights selected. Confirm the sensitive fields checkbox below to preview."
        : "Top 5 highlights selected.",
    );
  };
  const clearSelection = () => {
    setSelection({
      dimensionKeys: [],
      includeArchetype: false,
      includeAssessmentTitle: false,
      allowSensitive: false,
    });
    setError("");
    setStatus("");
  };
  const renderPngBlob = async (svg: string): Promise<Blob> => {
    const image = new window.Image(),
      url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () =>
          reject(
            new Error(
              "The image could not be rendered. Try the SVG download.",
            ),
          );
        image.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (!context)
        throw new Error(
          "Image export is unavailable in this browser. Download the SVG instead.",
        );
      context.drawImage(image, 0, 0);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob)
        throw new Error("PNG export failed. Download the SVG instead.");
      return blob;
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  const exportCard = async (format: "svg" | "png" | "share") => {
    setError("");
    setStatus("");
    setSaving(true);
    try {
      const svg = buildShareCardSvg(
        projectResultForSharing(result, selection),
        brandConfig.name,
        layout,
      );
      const suffix = layout === "story" ? "-story" : "";
      if (format === "svg") {
        download(
          new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
          `soulflame-selected-profile${suffix}.svg`,
        );
        setStatus(
          "SVG download started. Only your selected fields are included.",
        );
      } else if (format === "share") {
        const blob = await renderPngBlob(svg);
        const file = new File(
          [blob],
          `soulflame-selected-profile${suffix}.png`,
          { type: "image/png" },
        );
        if (
          typeof navigator !== "undefined" &&
          typeof navigator.share === "function" &&
          (!navigator.canShare || navigator.canShare({ files: [file] }))
        ) {
          await navigator.share({
            title: `${brandConfig.name} Result Card`,
            text: `My selected ${result.assessmentTitle} highlights on ${brandConfig.name}.`,
            files: [file],
          });
          setStatus("Share sheet opened with your selected card.");
        } else {
          download(blob, `soulflame-selected-profile${suffix}.png`);
          setStatus(
            "Native file sharing is unavailable here, so PNG download started instead.",
          );
        }
      } else {
        const blob = await renderPngBlob(svg);
        download(blob, `soulflame-selected-profile${suffix}.png`);
        setStatus(
          "PNG download started. Only your selected fields are included.",
        );
      }
      trackFunnelEvent({
        event: "share_card_exported",
        slug: result.assessmentSlug,
      });
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") {
        setStatus("");
      } else {
        setError(
          e instanceof Error ? e.message : "Unable to create the result card.",
        );
      }
    } finally {
      setSaving(false);
    }
  };
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";
  return (
    <section className="share-card-editor no-print">
      <div>
        <span className="intro-pill">
          <LockKeyhole size={13} />
          Selected by you
        </span>
        <h3 className="font-display text-2xl mt-4">Make your result card.</h3>
        <p className="text-sm leading-relaxed text-[var(--ink-muted)] mt-3">
          Choose exactly what appears in the image. Private answers are never
          included.
        </p>

        {/* Format switcher + 1-tap preset controls */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Card layout"
            className="inline-flex rounded-full border p-0.5"
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderColor: "var(--border-hairline)",
            }}
          >
            <button
              type="button"
              aria-pressed={layout === "landscape"}
              onClick={() => setLayout("landscape")}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              style={
                layout === "landscape"
                  ? {
                      backgroundColor: "var(--accent-plum)",
                      color: "var(--accent-plum-contrast)",
                    }
                  : { color: "var(--ink-secondary)" }
              }
            >
              <Monitor size={13} aria-hidden="true" />
              Landscape
            </button>
            <button
              type="button"
              aria-pressed={layout === "story"}
              onClick={() => setLayout("story")}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              style={
                layout === "story"
                  ? {
                      backgroundColor: "var(--accent-plum)",
                      color: "var(--accent-plum-contrast)",
                    }
                  : { color: "var(--ink-secondary)" }
              }
            >
              <Smartphone size={13} aria-hidden="true" />
              9:16 Story
            </button>
          </div>
          <button
            type="button"
            onClick={applyTopHighlightsPreset}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <Sparkles size={13} aria-hidden="true" />
            Select Top 5 Highlights
          </button>
          {(selection.dimensionKeys.length > 0 ||
            selection.includeArchetype ||
            selection.includeAssessmentTitle) && (
            <button
              type="button"
              onClick={clearSelection}
              className="rounded-full px-2.5 py-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Clear
            </button>
          )}
        </div>

        <div className="share-selection-fields !border-0 !px-0">
          <label>
            <input
              type="checkbox"
              checked={selection.includeArchetype}
              onChange={(e) =>
                setSelection((s) => ({
                  ...s,
                  includeArchetype: e.target.checked,
                }))
              }
            />
            Include archetype & description
          </label>
          <label>
            <input
              type="checkbox"
              checked={selection.includeAssessmentTitle}
              onChange={(e) =>
                setSelection((s) => ({
                  ...s,
                  includeAssessmentTitle: e.target.checked,
                }))
              }
            />
            Include test title
          </label>
          {measuredDims.map((d) => (
            <label key={d.dimension}>
              <input
                type="checkbox"
                checked={selection.dimensionKeys.includes(d.dimension)}
                onChange={(e) =>
                  setSelection((s) => ({
                    ...s,
                    dimensionKeys: e.target.checked
                      ? [...s.dimensionKeys, d.dimension]
                      : s.dimensionKeys.filter((key) => key !== d.dimension),
                  }))
                }
              />
              {d.label}
              <span>{d.score}%</span>
            </label>
          ))}
          {sensitive && (
            <label className="sensitive-ack">
              <input
                type="checkbox"
                checked={selection.allowSensitive}
                onChange={(e) =>
                  setSelection((s) => ({
                    ...s,
                    allowSensitive: e.target.checked,
                  }))
                }
              />
              I choose to include the selected sensitive result fields in this
              image.
            </label>
          )}
        </div>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3 mt-5">
          <button
            type="button"
            className="button button-primary"
            onClick={() => exportCard("png")}
            disabled={saving}
          >
            <ImageIcon size={15} />
            Download PNG
          </button>
          {canNativeShare && (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => exportCard("share")}
              disabled={saving}
            >
              <Share2 size={15} />
              Share Image
            </button>
          )}
          <button
            type="button"
            className="button button-secondary"
            onClick={() => exportCard("svg")}
            disabled={saving}
          >
            <Download size={15} />
            Download SVG
          </button>
        </div>
        {status && (
          <p role="status" className="text-sm text-[var(--accent-sage)] mt-4">
            {status}
          </p>
        )}
      </div>
      <div className="result-card-preview">
        {preview ? (
          <Image
            unoptimized
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(preview)}`}
            width={layout === "story" ? 1080 : 1200}
            height={
              layout === "story"
                ? 1920
                : Math.max(
                    630,
                    410 + Math.ceil(selection.dimensionKeys.length / 2) * 68,
                  )
            }
            className={
              layout === "story" ? "mx-auto max-h-[540px] w-auto rounded-2xl" : ""
            }
            alt="Preview of the result fields selected for sharing"
          />
        ) : (
          <div className="empty-state">
            <LockKeyhole className="mx-auto mb-4" />
            <p>Select the fields you’d like to include to preview your card.</p>
          </div>
        )}
      </div>
    </section>
  );
}
