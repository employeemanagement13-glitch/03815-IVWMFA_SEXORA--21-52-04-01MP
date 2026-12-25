import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { cleanText } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = ["new", "reviewing", "shortlisted", "interview", "offer", "hired", "rejected"];

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { data, error } = await supabaseAdmin
    .from("job_applications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}

export async function PATCH(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  if (!b.id) return NextResponse.json({ success: false, error: "Missing id." }, { status: 400 });
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (b.status !== undefined) {
    if (!STATUSES.includes(b.status)) return NextResponse.json({ success: false, error: "Unknown status." }, { status: 400 });
    patch.status = b.status;
  }
  if (b.rating !== undefined) {
    const n = Number(b.rating);
    patch.rating = b.rating === null || n === 0 ? null : Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
  }
  if (b.admin_notes !== undefined) patch.admin_notes = cleanText(b.admin_notes, 3000) || null;
  const { data, error } = await supabaseAdmin.from("job_applications").update(patch).eq("id", b.id).select().single();
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ success: false, error: "Missing id." }, { status: 400 });
  const { error } = await supabaseAdmin.from("job_applications").delete().eq("id", id);
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
