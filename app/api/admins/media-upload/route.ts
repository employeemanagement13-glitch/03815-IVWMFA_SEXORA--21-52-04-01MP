// One-time signed URL so a picture, GIF or video goes straight to storage. It never passes through
// the server, so files bigger than the hosting limit on request size still work.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { IMAGE_TYPES, UPLOADS, newPath, type UploadArea } from "@/lib/uploads";

export const runtime = "nodejs";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const b = await req.json().catch(() => null);
  // Blog and publication files: the address saved later is the path inside the bucket.
  if (Object.prototype.hasOwnProperty.call(UPLOADS, b?.area)) {
    const { bucket, folder, pdf } = UPLOADS[b.area as UploadArea];
    const kind = pdf ? (b.contentType === "application/pdf" ? "pdf" : undefined) : IMAGE_TYPES[b.contentType as string];
    if (!kind) return NextResponse.json({ success: false, error: pdf ? "Choose a PDF file." : "Use a JPG, PNG, WebP or GIF image." }, { status: 400 });
    const target = newPath(folder, kind);
    const signed = await supabaseAdmin.storage.from(bucket).createSignedUploadUrl(target);
    if (signed.error || !signed.data) return NextResponse.json({ success: false, error: "Could not start the upload." }, { status: 500 });
    return NextResponse.json({ success: true, bucket, path: target, token: signed.data.token });
  }
  const ext = TYPES[b?.contentType as string];
  if (!ext) return NextResponse.json({ success: false, error: "Use a JPG, PNG, WebP, GIF, MP4, WebM or MOV file." }, { status: 400 });
  const clean = (v: unknown) => String(v ?? "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
  const folder = `${b.area === "services" ? "services" : "products"}/${clean(b.name) || "item"}`;
  // A new name every time, so browsers can keep files for a long time and still show replacements at once.
  const path = `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { data, error } = await supabaseAdmin.storage.from("product-images").createSignedUploadUrl(path);
  if (error || !data) return NextResponse.json({ success: false, error: "Could not start the upload." }, { status: 500 });
  const { data: pub } = supabaseAdmin.storage.from("product-images").getPublicUrl(path);
  return NextResponse.json({ success: true, path, token: data.token, publicUrl: pub.publicUrl });
}
