import { NextRequest, NextResponse } from "next/server";
import { isValidFunnelEvent } from "@/lib/analytics/funnel";
import { checkRateLimit } from "@/lib/server/rate-limit";
import { readJsonBody } from "@/lib/server/request-body";
import { recordFunnelEvent } from "@/lib/server/store";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`funnel:${ip}`, 180, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many metric events." },
      { status: 429 },
    );
  }

  try {
    const body = await readJsonBody<{
      event?: unknown;
      slug?: unknown;
      pageIndex?: unknown;
    }>(req, 1024);

    if (!isValidFunnelEvent(body.event)) {
      return NextResponse.json(
        { ok: false, error: "Invalid funnel event." },
        { status: 400 },
      );
    }

    const slug =
      typeof body.slug === "string" ? body.slug.trim().slice(0, 80) : "";
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
      return NextResponse.json(
        { ok: false, error: "Invalid assessment slug." },
        { status: 400 },
      );
    }

    const pageIndex =
      typeof body.pageIndex === "number" &&
      Number.isInteger(body.pageIndex) &&
      body.pageIndex >= 0 &&
      body.pageIndex <= 50
        ? body.pageIndex
        : undefined;

    recordFunnelEvent({ event: body.event, slug, pageIndex });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid funnel payload." },
      { status: 400 },
    );
  }
}
