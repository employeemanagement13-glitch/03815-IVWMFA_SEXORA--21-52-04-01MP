// Prepares a file and sends it straight to storage.
import { createClient } from "@supabase/supabase-js";

const LIMIT_MB = { video: 50, gif: 15, image: 10 };
const MAX_SIDE = 1600;

/** Large photos are scaled down and saved as WebP, so pages load quickly. GIFs and videos are kept as they are. */
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.86));
    return blob && blob.type === "image/webp" && blob.size < file.size ? new File([blob], "image.webp", { type: "image/webp" }) : file;
  } catch {
    return file;
  }
}

/** Sends a blog or publication file to storage and returns its path there. */
export async function uploadDocument(original: File, area: "blog-banner" | "blog-content" | "publication-banner" | "publication-pdf"): Promise<string> {
  const pdf = area === "publication-pdf";
  const file = pdf ? original : await shrink(original);
  const limit = pdf ? 50 : LIMIT_MB.image;
  if (file.size > limit * 1024 * 1024) throw new Error(`"${original.name}" is larger than ${limit} MB. Please use a smaller file.`);
  const contentType = pdf ? "application/pdf" : file.type;
  const res = await fetch("/api/admins/media-upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentType, area }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.success) throw new Error(j.error || "Could not start the upload.");
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { error } = await sb.storage.from(j.bucket).uploadToSignedUrl(j.path, j.token, file, { contentType, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return j.path as string;
}

export async function uploadMedia(original: File, area: "services" | "products", name: string): Promise<string> {
  const file = await shrink(original);
  const kind = file.type.startsWith("video/") ? "video" : file.type === "image/gif" ? "gif" : "image";
  if (file.size > LIMIT_MB[kind] * 1024 * 1024) throw new Error(`This ${kind} is larger than ${LIMIT_MB[kind]} MB. Please use a smaller one.`);
  const res = await fetch("/api/admins/media-upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentType: file.type, area, name }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.success) throw new Error(j.error || "Could not start the upload.");
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { error } = await sb.storage.from("product-images").uploadToSignedUrl(j.path, j.token, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return j.publicUrl as string;
}
