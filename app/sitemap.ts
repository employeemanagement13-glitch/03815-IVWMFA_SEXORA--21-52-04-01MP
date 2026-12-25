import type { MetadataRoute } from "next";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { getSiteSettings } from "@/lib/siteSettings";
import { BRAND } from "@/lib/siteContent";
import { getServices } from "@/lib/services";
import { bucketUrl, mediaUrl } from "@/lib/media";
import { publicationHref, publicationNames } from "@/lib/publicationUrl";
import { sanitizeVideos, videoThumb, embedUrl } from "@/lib/videos";

// Built on every request, so content is listed the moment it is saved.
export const dynamic = "force-dynamic";

const base = BRAND.siteUrl;
const abs = (u: string) => new URL(u, base).toString();
const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const link = (u: string) => xml(abs(u));
const when = (r: { updated_at?: string | null; created_at?: string | null }) => {
  const d = r.updated_at || r.created_at;
  return d ? new Date(d) : undefined;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { pages } = await getSiteSettings();
  // No dates on fixed pages: a date that changes on every read teaches search engines to ignore it.
  const entries: MetadataRoute.Sitemap = [{ url: base, priority: 1 }, { url: `${base}/contact`, priority: 0.8 }, { url: `${base}/privacy`, priority: 0.2 }];
  if (pages.about) entries.push({ url: `${base}/about`, priority: 0.7 });
  if (pages.services) {
    entries.push({ url: `${base}/services`, priority: 0.9 });
    for (const s of await getServices()) entries.push({ url: `${base}/services/${s.slug}`, priority: 0.85 });
  }

  const newest = (rows: { updated_at?: string | null; created_at?: string | null }[]) => {
    const times = rows.map((r) => when(r)?.getTime() ?? 0);
    return times.length ? new Date(Math.max(...times)) : undefined;
  };

  try {
    if (pages.products) {
      const { data } = await supabaseAdmin.from("products").select("*").in("status", ["live", "beta", "coming_soon"]);
      entries.push({ url: `${base}/products`, lastModified: newest(data ?? []), priority: 0.9 });
      for (const p of data ?? []) {
        if (!p.slug) continue;
        const hero = p.hero_media_url ? mediaUrl(p.hero_media_url) : null;
        const isVideo = p.hero_media_type === "video";
        const images = [hero && !isVideo ? hero : null, p.logo_url ? mediaUrl(p.logo_url) : null].filter(Boolean) as string[];
        const videos = sanitizeVideos(p.videos).flatMap((v) => {
          const thumb = videoThumb(v) || (hero && !isVideo ? hero : p.logo_url);
          const player = embedUrl(v);
          if (!thumb || v.source === "link") return [];
          return [{
            title: xml(v.title),
            description: xml(v.description || `${p.name}: ${v.title}`),
            thumbnail_loc: link(mediaUrl(thumb)),
            ...(player ? { player_loc: xml(player.split("?")[0]) } : { content_loc: link(mediaUrl(v.url)) }),
          }];
        });
        if (hero && isVideo && (p.logo_url || p.seo_og_image)) {
          videos.push({ title: xml(p.name), description: xml(p.tagline || p.name), thumbnail_loc: link(mediaUrl(p.seo_og_image || p.logo_url)), content_loc: link(hero) });
        }
        entries.push({ url: `${base}/products/${p.slug}`, lastModified: when(p), priority: 0.85, images: images.map(link), videos });
      }
    }

    if (pages.blogs) {
      const { data } = await supabaseAdmin.from("blogs").select("*");
      entries.push({ url: `${base}/blogs`, lastModified: newest(data ?? []), priority: 0.7 });
      for (const b of data ?? []) {
        const blocks: { referenceImage?: string }[] = Array.isArray(b.content) ? b.content : [];
        const images = [b.banner_image, ...blocks.map((c) => c.referenceImage)].filter(Boolean).map((i) => link(bucketUrl("blog-images", i as string)));
        entries.push({ url: `${base}/blogs/${encodeURIComponent(b.slug || b.id)}`, lastModified: when(b), priority: 0.7, images });
      }
    }

    if (pages.publications) {
      const { data } = await supabaseAdmin.from("publications").select("id, title, file_path, banner_image, created_at, updated_at");
      entries.push({
        url: `${base}/publications`,
        lastModified: newest(data ?? []),
        priority: 0.7,
        images: (data ?? []).filter((p) => p.banner_image).map((p) => link(bucketUrl("publication-images", p.banner_image))),
      });
      const names = publicationNames(data ?? []);
      for (const p of data ?? []) entries.push({ url: abs(publicationHref(names.get(String(p.id))!)), lastModified: when(p), priority: 0.6 });
    }

    if (pages.careers) {
      const { data } = await supabaseAdmin.from("opportunities").select("slug, created_at, updated_at").eq("status", "open");
      entries.push({ url: `${base}/careers`, lastModified: newest(data ?? []), priority: 0.6 });
      entries.push({ url: `${base}/careers/open-roles`, lastModified: newest(data ?? []), priority: 0.6 });
      for (const r of data ?? []) if (r.slug) entries.push({ url: `${base}/careers/${r.slug}`, lastModified: when(r), priority: 0.5 });
    }
  } catch (err) {
    console.error("sitemap: could not load dynamic pages", err);
  }

  return entries;
}
