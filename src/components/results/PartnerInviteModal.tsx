"use client";

import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, Copy, KeyRound, Link2, Lock, Share2, X } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { encodeCompareCode } from "@/lib/assessment/compare-code";
import { trackFunnelEvent } from "@/lib/analytics/funnel";
import type {
  ScoredAssessmentResult,
  SharingPreferences,
} from "@/lib/assessment/types";

interface PartnerInviteModalProps {
  resultId: string;
  result?: ScoredAssessmentResult;
  triggerLabel?: string;
}

export function PartnerInviteModal({
  resultId,
  result,
  triggerLabel = "Compare With Partner",
}: PartnerInviteModalProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"invite" | "code">("invite");
  const [displayName, setDisplayName] = useState("Your Partner");
  const [expiresHours, setExpiresHours] = useState<number>(24 * 7);
  const [sharing, setSharing] = useState<SharingPreferences>({
    shareCategoryScores: true,
    shareAlignedHighlights: true,
    shareComplementaryHighlights: true,
    shareSharedCuriosities: true,
    shareHighLevelBoundariesWithoutDetails: true,
    neverExposeRawPrivateAnswers: true,
  });
  const [loading, setLoading] = useState(false);
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Offline / static-safe compare code state
  const [allowSensitiveCode, setAllowSensitiveCode] = useState(false);
  const [compareCode, setCompareCode] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const isSensitiveResult = Boolean(
    result?.adultsOnly || result?.assessmentCategory === "sexuality-intimacy",
  );

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorDisplayName: displayName,
          creatorResultId: resultId,
          expiresInHours: expiresHours,
          creatorSharing: sharing,
        }),
      });
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        throw new Error(
          result
            ? "Live invitation links require the server backend. Switch to Offline Compare Code above to compare scores immediately."
            : "Invitation service is currently offline or unreachable.",
        );
      }
      const data = await res.json().catch(() => null);
      if (!res.ok || !data)
        throw new Error(data?.error || "Unable to create invitation.");
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      setInviteUrl(`${origin}/invite/${data.token}`);
      setExpiresAt(data.expiresAt);
      if (result) {
        trackFunnelEvent({
          event: "partner_invite_created",
          slug: result.assessmentSlug,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate link.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCode = () => {
    if (!result) return;
    setCodeError(null);
    try {
      const code = encodeCompareCode(result, {
        allowSensitive: !isSensitiveResult || allowSensitiveCode,
        includeArchetype: true,
      });
      setCompareCode(code);
    } catch (err) {
      setCodeError(
        err instanceof Error ? err.message : "Unable to create compare code.",
      );
    }
  };

  const handleCopyCode = async () => {
    if (!compareCode) return;
    await navigator.clipboard.writeText(compareCode);
    setCopiedCode(true);
    if (result) {
      trackFunnelEvent({
        event: "compare_code_copied",
        slug: result.assessmentSlug,
      });
    }
    setTimeout(() => setCopiedCode(false), 2200);
  };

  const handleCopy = async () => {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: "var(--accent-plum)",
            color: "var(--accent-plum-contrast)",
            boxShadow: "var(--shadow-soft)",
          }}
        >
          <Link2 className="h-4 w-4" />
          {triggerLabel}
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border p-6 sm:p-8"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-hairline)",
            boxShadow: "var(--shadow-lifted)",
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="font-display text-3xl text-[var(--ink-primary)]">
                Discover how compatible you are together
              </Dialog.Title>
              <Dialog.Description className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                Send a private invitation link or generate an offline summary
                compare code. Raw answers are never shared.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="rounded-full p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {result && (
            <div
              role="group"
              aria-label="Partner comparison method"
              className="mt-5 grid grid-cols-2 gap-1.5 rounded-2xl border p-1"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border-hairline)",
              }}
            >
              <button
                type="button"
                aria-pressed={mode === "invite"}
                onClick={() => setMode("invite")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors"
                style={
                  mode === "invite"
                    ? {
                        backgroundColor: "var(--accent-plum)",
                        color: "var(--accent-plum-contrast)",
                      }
                    : { color: "var(--ink-secondary)" }
                }
              >
                <Link2 className="h-3.5 w-3.5" />
                Private Invite Link
              </button>
              <button
                type="button"
                aria-pressed={mode === "code"}
                onClick={() => setMode("code")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors"
                style={
                  mode === "code"
                    ? {
                        backgroundColor: "var(--accent-plum)",
                        color: "var(--accent-plum-contrast)",
                      }
                    : { color: "var(--ink-secondary)" }
                }
              >
                <KeyRound className="h-3.5 w-3.5" />
                Offline Compare Code
              </button>
            </div>
          )}

          {mode === "code" && result ? (
            <div className="mt-5 space-y-4">
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                Works anywhere, including offline or static hosting. Encodes
                only your summary category or role percentages into a compact{" "}
                <code>SF1</code> code — never individual answers or notes. Your
                partner pastes this code on the{" "}
                <strong>Compare &rarr; Partner</strong> tab.
              </p>

              {isSensitiveResult && (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3.5 text-xs text-[var(--ink-primary)]" style={{ borderColor: "var(--border-hairline)", backgroundColor: "var(--bg-subtle)" }}>
                  <input
                    type="checkbox"
                    checked={allowSensitiveCode}
                    onChange={(e) => setAllowSensitiveCode(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[var(--accent-plum)]"
                  />
                  <span>
                    I choose to encode my summary percentages from this 18+
                    assessment into a shareable compare code.
                  </span>
                </label>
              )}

              {codeError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[var(--accent-rose)]"
                >
                  {codeError}
                </p>
              )}

              {!compareCode ? (
                <button
                  type="button"
                  onClick={handleGenerateCode}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--accent-plum)",
                    color: "var(--accent-plum-contrast)",
                  }}
                >
                  <KeyRound className="h-4 w-4" />
                  Generate Offline Compare Code
                </button>
              ) : (
                <div className="space-y-3">
                  <div
                    className="rounded-2xl border p-3.5"
                    style={{
                      backgroundColor: "var(--bg-subtle)",
                      borderColor: "var(--accent-sage)",
                    }}
                  >
                    <p className="text-xs font-semibold text-[var(--accent-sage)]">
                      Summary Compare Code ready
                    </p>
                    <p className="mt-2 break-all font-mono text-[11px] text-[var(--ink-primary)]">
                      {compareCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium"
                    style={{
                      backgroundColor: "var(--accent-plum)",
                      color: "var(--accent-plum-contrast)",
                    }}
                  >
                    {copiedCode ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copiedCode ? "Copied Compare Code" : "Copy Compare Code"}
                  </button>
                </div>
              )}
            </div>
          ) : !inviteUrl ? (
            <div className="mt-6 space-y-5">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-primary)]">
                  Name shown to your partner
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={40}
                  placeholder="First name or nickname"
                  className="mt-1.5 w-full rounded-xl border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-primary)]">
                  Link Expiration
                </label>
                <select
                  value={expiresHours}
                  onChange={(e) => setExpiresHours(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                >
                  <option value={24}>24 hours</option>
                  <option value={24 * 7}>7 days (Recommended)</option>
                  <option value={24 * 30}>30 days</option>
                </select>
              </div>

              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--border-hairline)",
                }}
              >
                <p className="text-xs font-semibold text-[var(--ink-primary)]">
                  Privacy &amp; Sharing Controls
                </p>
                <div className="mt-2.5 space-y-2 text-xs text-[var(--ink-secondary)]">
                  {(
                    [
                      [
                        "shareCategoryScores",
                        "Share category scores & overlay radar",
                      ],
                      [
                        "shareGameAnswerDetails",
                        "Reveal individual answers in prediction / voting games (only if both agree)",
                      ],
                      [
                        "shareAlignedHighlights",
                        "Share aligned & differing topic summaries",
                      ],
                      [
                        "shareComplementaryHighlights",
                        "Share complementary dynamic insights",
                      ],
                      [
                        "shareSharedCuriosities",
                        "Reveal mutually shared curiosities only",
                      ],
                      [
                        "shareHighLevelBoundariesWithoutDetails",
                        "Include high-level boundary reminders",
                      ],
                    ] as const
                  ).map(([field, label]) => (
                    <label
                      key={field}
                      className="flex cursor-pointer items-center gap-2.5"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(sharing[field])}
                        onChange={(e) =>
                          setSharing((s) => ({
                            ...s,
                            [field]: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[var(--accent-plum)]"
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-[var(--accent-rose)]"
                >
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="rounded-full border px-4 py-2 text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    Cancel
                  </button>
                </Dialog.Close>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--accent-plum)",
                    color: "var(--accent-plum-contrast)",
                  }}
                >
                  <Lock className="h-3.5 w-3.5" />
                  {loading
                    ? "Creating Secure Link..."
                    : "Create Private Invitation"}
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  borderColor: "var(--accent-sage)",
                }}
              >
                <p className="text-xs font-semibold text-[var(--accent-sage)]">
                  Private invitation ready
                </p>
                <p className="mt-2 break-all font-mono-tabular text-xs text-[var(--ink-primary)]">
                  {inviteUrl}
                </p>
                {expiresAt && (
                  <p className="mt-2 text-[11px] text-[var(--ink-muted)]">
                    Expires: {new Date(expiresAt).toLocaleString()} · Revocable
                    anytime from your Dashboard
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--accent-plum)",
                    color: "var(--accent-plum-contrast)",
                  }}
                >
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied ? "Copied Link" : "Copy Private Link"}
                </button>

                {typeof navigator !== "undefined" && "share" in navigator && (
                  <button
                    type="button"
                    onClick={() =>
                      navigator
                        .share({
                          title: `${brandConfig.name} Compatibility Invitation`,
                          text: "Take this private complementary assessment so we can see how our preferences align.",
                          url: inviteUrl,
                        })
                        .catch(() => {})
                    }
                    className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
                  >
                    <Share2 className="h-4 w-4" /> Share
                  </button>
                )}
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
