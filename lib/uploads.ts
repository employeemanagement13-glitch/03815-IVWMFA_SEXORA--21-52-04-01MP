// Files an admin sends straight from the browser to storage. The browser only tells us the name it
// was given, so before saving it we check the name is one we could have issued and the file is real.
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export const UPLOADS = {
  "blog-banner": { bucket: "blog-images", folder: "banners", pdf: false },
  "blog-content": { bucket: "blog-images", folder: "content", pdf: false },
  "publication-banner": { bucket: "publication-images", folder: "banners", pdf: false },
  "publication-pdf": { bucket: "publication-files", folder: "files", pdf: true },
} as const;

export type UploadArea = keyof typeof UPLOADS;

export const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" };

export const newPath = (folder: string, ext: string) => `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

/** The checked path, or null when nothing was sent. Throws when what was sent cannot be trusted. */
export async function checkUpload(value: unknown, area: UploadArea): Promise<string | null> {
  if (value === null || value === undefined || value === "") return null;
  const { bucket, folder, pdf } = UPLOADS[area];
  const exts = pdf ? "pdf" : Object.values(IMAGE_TYPES).join("|");
  const bad = new Error(pdf ? "The publication must be a PDF file." : "The picture must be a JPG, PNG, WebP or GIF image.");
  if (typeof value !== "string" || !new RegExp(`^${folder}/[a-z0-9]+-[a-z0-9]+\\.(${exts})$`).test(value)) throw bad;
  const { data } = await supabaseAdmin.storage.from(bucket).createSignedUrl(value, 60);
  if (!data) throw new Error("The uploaded file could not be found. Please choose it again.");
  const res = await fetch(data.signedUrl, { headers: { range: "bytes=0-4" }, cache: "no-store" });
  const ok = res.ok && (pdf ? (await res.text()).startsWith("%PDF-") : (res.headers.get("content-type") ?? "") in IMAGE_TYPES);
  if (!ok) {
    await supabaseAdmin.storage.from(bucket).remove([value]);
    throw bad;
  }
  return value;
}
