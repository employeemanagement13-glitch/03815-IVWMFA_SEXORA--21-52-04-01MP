// Gives the admin browser a one-time signed URL so a product video goes straight to storage
// (it never passes through the server, so large files work).
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov" };

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const { contentType, slug } = await req.json();
    const ext = TYPES[contentType as string];
    if (!ext) return NextResponse.json({ success: false, error: "Use an MP4, WebM or MOV video." }, { status: 400 });
    const safe = String(slug || "product").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60) || "product";
    const path = `${safe}/videos/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { data, error } = await supabaseAdmin.storage.from("product-images").createSignedUploadUrl(path);
    if (error || !data) return NextResponse.json({ success: false, error: error?.message ?? "Could not start the upload." }, { status: 500 });
    const { data: pub } = supabaseAdmin.storage.from("product-images").getPublicUrl(path);
    return NextResponse.json({ success: true, path, token: data.token, publicUrl: pub.publicUrl });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message ?? "Could not start the upload." }, { status: 500 });
  }
}
