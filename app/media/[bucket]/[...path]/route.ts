import { MEDIA_BUCKETS } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Not found", { status: 404 });
const PASS = ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified"];

/** Streams an uploaded image or video from public storage, without the "do not index" header. */
export async function GET(req: Request, { params }: { params: Promise<{ bucket: string; path: string[] }> }) {
  const { bucket, path } = await params;
  if (!MEDIA_BUCKETS.includes(bucket)) return notFound();
  const parts = path.map((p) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  });
  if (parts.some((p) => !p || p === "." || p === ".." || /[/\\]/.test(p))) return notFound();

  const headers = new Headers();
  const range = req.headers.get("range"); // video players and crawlers ask for parts of a file
  if (range) headers.set("range", range);
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${parts.map(encodeURIComponent).join("/")}`, {
    headers,
    cache: "no-store",
    method: req.method === "HEAD" ? "HEAD" : "GET",
  });
  if (!res.ok || !/^(image|video|audio)\//.test(res.headers.get("content-type") ?? "")) return notFound();

  const out = new Headers();
  for (const h of PASS) {
    const v = res.headers.get(h);
    if (v) out.set(h, v);
  }
  out.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
  out.set("X-Content-Type-Options", "nosniff");
  return new Response(res.body, { status: res.status, headers: out });
}
