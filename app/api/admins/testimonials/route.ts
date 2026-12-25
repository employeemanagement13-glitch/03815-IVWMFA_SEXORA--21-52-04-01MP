import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { readTestimonials, refreshTestimonials } from "@/lib/testimonials";
import { refreshSite } from "@/lib/refreshSite";
import { cleanText } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ success: true, data: await readTestimonials() });
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.items)) return NextResponse.json({ success: false, error: "Nothing to save." }, { status: 400 });
  const items = body.items.slice(0, 30).map((t: any) => ({
    quote: cleanText(t?.quote, 800),
    author: cleanText(t?.author, 80),
    company: cleanText(t?.company, 100),
  }));
  if (items.some((t: any) => !t.quote || !t.author)) {
    return NextResponse.json({ success: false, error: "Each testimonial needs the client's words and their name." }, { status: 400 });
  }
  const { error } = await supabaseAdmin
    .from("site_settings")
    .upsert({ key: "testimonials", value: items, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) return NextResponse.json({ success: false, error: "Could not save." }, { status: 500 });
  refreshTestimonials();
  refreshSite();
  return NextResponse.json({ success: true, data: items });
}
