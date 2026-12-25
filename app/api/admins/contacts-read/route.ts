import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = await req.json().catch(() => null);
  if (!b?.id) return NextResponse.json({ success: false, error: "id required" }, { status: 400 });
  const { error } = await supabaseAdmin.from("contacts").update({ is_read: !!b.is_read }).eq("id", b.id);
  if (error) return NextResponse.json({ success: false, error: "Could not update the message." }, { status: 500 });
  return NextResponse.json({ success: true });
}
