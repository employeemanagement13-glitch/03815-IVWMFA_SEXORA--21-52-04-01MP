import { NextResponse } from "next/server";
import { readContentVersion } from "@/lib/contentVersion";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Public and tiny: only the time of the last change. Vercel's CDN answers most requests from a copy
// kept for 10 seconds, so many visitors do not mean many database reads.
export async function GET() {
  try {
    return NextResponse.json(
      { v: await readContentVersion() },
      { headers: { "Cache-Control": "public, max-age=0, s-maxage=10, stale-while-revalidate=20" } },
    );
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
