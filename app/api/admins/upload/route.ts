// Image upload for admin-managed page content (career page photos).
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export const runtime = "nodejs";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const fd = await req.formData();
    const file = fd.get("file") as File | null;
    if (!file || file.size === 0) return NextResponse.json({ success: false, error: "Choose an image." }, { status: 400 });
    if (!ALLOWED.includes(file.type)) return NextResponse.json({ success: false, error: "Use a JPG, PNG or WebP image." }, { status: 400 });
    if (file.size > MAX) return NextResponse.json({ success: false, error: "The image must be under 5 MB." }, { status: 400 });
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `culture/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabaseAdmin.storage.from("career-images").upload(path, file as any, { contentType: file.type });
    if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    const { data } = supabaseAdmin.storage.from("career-images").getPublicUrl(path);
    return NextResponse.json({ success: true, url: data.publicUrl });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message ?? "Upload failed." }, { status: 500 });
  }
}
