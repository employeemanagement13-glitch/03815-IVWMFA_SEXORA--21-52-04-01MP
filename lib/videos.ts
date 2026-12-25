// lib/videos.ts — product videos: shape, cleaning and embed helpers (safe on server and client).
export type VideoSource = "youtube" | "vimeo" | "file" | "link";

export type ProductVideo = {
  id: string;
  title: string;
  description?: string;
  source: VideoSource;
  url: string; // watch link, or direct file URL
  poster?: string;
};

export const MAX_VIDEOS = 12;

export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(embed|shorts|live|v)\/([\w-]{6,})/);
      if (m) return m[2];
    }
  } catch {}
  return null;
}

export function vimeoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (!u.hostname.replace(/^www\./, "").endsWith("vimeo.com")) return null;
    const m = u.pathname.match(/\/(\d{5,})/);
    return m ? m[1] : null;
  } catch {}
  return null;
}

/** Works out the source type from a pasted link. */
export function detectSource(url: string): VideoSource {
  if (youtubeId(url)) return "youtube";
  if (vimeoId(url)) return "vimeo";
  if (/\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url)) return "file";
  return "link";
}

export function embedUrl(v: ProductVideo): string | null {
  if (v.source === "youtube") {
    const id = youtubeId(v.url);
    return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
  }
  if (v.source === "vimeo") {
    const id = vimeoId(v.url);
    return id ? `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` : null;
  }
  return null;
}

export function videoThumb(v: ProductVideo): string | null {
  if (v.poster) return v.poster;
  if (v.source === "youtube") {
    const id = youtubeId(v.url);
    return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
  }
  return null;
}

function https(u: unknown): string | null {
  if (typeof u !== "string") return null;
  try {
    const p = new URL(u.trim());
    return p.protocol === "https:" ? p.toString() : null;
  } catch {
    return null;
  }
}

/** Server-side cleaning: only https URLs, trimmed text, a hard cap on the count. */
export function sanitizeVideos(input: unknown): ProductVideo[] {
  if (!Array.isArray(input)) return [];
  const out: ProductVideo[] = [];
  for (const raw of input.slice(0, MAX_VIDEOS)) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string, unknown>;
    const url = https(r.url);
    if (!url) continue;
    const source = detectSource(url);
    out.push({
      id: typeof r.id === "string" && r.id ? r.id.slice(0, 60) : `v${out.length + 1}-${Date.now().toString(36)}`,
      title: String(r.title ?? "").trim().slice(0, 120) || "Product video",
      description: String(r.description ?? "").trim().slice(0, 400) || undefined,
      source: r.source === "file" && source === "link" ? "file" : source,
      url,
      poster: https(r.poster) ?? undefined,
    });
  }
  return out;
}

export function cleanWebsiteUrl(u: unknown): string | null {
  if (typeof u !== "string" || !u.trim()) return null;
  let s = u.trim();
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const p = new URL(s);
    return p.protocol === "https:" || p.protocol === "http:" ? p.toString() : null;
  } catch {
    return null;
  }
}
