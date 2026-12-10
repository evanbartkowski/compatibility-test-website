export type FunnelEventType =
  | "assessment_viewed"
  | "assessment_started"
  | "page_advanced"
  | "assessment_completed"
  | "share_card_exported"
  | "compare_code_copied"
  | "partner_invite_created";

export interface FunnelEventPayload {
  event: FunnelEventType;
  slug: string;
  pageIndex?: number;
}

const VALID_EVENTS = new Set<FunnelEventType>([
  "assessment_viewed",
  "assessment_started",
  "page_advanced",
  "assessment_completed",
  "share_card_exported",
  "compare_code_copied",
  "partner_invite_created",
]);

export function isValidFunnelEvent(value: unknown): value is FunnelEventType {
  return typeof value === "string" && VALID_EVENTS.has(value as FunnelEventType);
}

/**
 * Cookieless, zero-PII aggregate funnel signal.
 * Never transmits answers, scores, user IDs, or personal metadata.
 * Silently no-ops on static hosting or offline browsers.
 */
export function trackFunnelEvent(payload: FunnelEventPayload): void {
  if (typeof window === "undefined") return;
  if (!isValidFunnelEvent(payload.event)) return;
  const slug = payload.slug.trim().slice(0, 80);
  if (!slug || !/^[a-z0-9-]+$/i.test(slug)) return;

  const body = JSON.stringify({
    event: payload.event,
    slug,
    ...(typeof payload.pageIndex === "number" &&
    Number.isInteger(payload.pageIndex) &&
    payload.pageIndex >= 0 &&
    payload.pageIndex <= 50
      ? { pageIndex: payload.pageIndex }
      : {}),
  });

  try {
    void fetch("/api/metrics/funnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Ignore on offline / static hosting
  }
}
