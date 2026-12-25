// Uploaded files are served from our own address (/media/...). Supabase marks its own file links
// "x-robots-tag: none", which tells search engines not to index them.
export const MEDIA_BUCKETS = ["blog-images", "publication-images", "product-images", "career-images", "opportunity-images"];

const STORAGE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;

/** Whether an address points at a video file. The file itself decides, not a type chosen in a form. */
export const isVideoUrl = (url: string) => /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(url);

export function mediaUrl(url: string): string {
  if (!url.startsWith(STORAGE)) return url;
  const rest = url.slice(STORAGE.length);
  return MEDIA_BUCKETS.includes(rest.split("/")[0]) ? `/media/${rest}` : url;
}

/** Address of a file that is stored as a bare path inside a bucket. */
export const bucketUrl = (bucket: string, path: string) => (/^https?:/.test(path) ? mediaUrl(path) : `/media/${bucket}/${path}`);

/** Rewrites every uploaded-file link inside a record (strings, lists and nested objects). */
export function localMedia<T>(value: T): T {
  if (typeof value === "string") return mediaUrl(value) as T;
  if (Array.isArray(value)) return value.map(localMedia) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localMedia(v)])) as T;
  return value;
}
