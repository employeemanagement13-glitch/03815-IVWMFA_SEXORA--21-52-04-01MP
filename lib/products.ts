// lib/products.ts — small cached queries used by the navbar, footer and home page.
import { unstable_cache, revalidateTag } from "next/cache";
import { localMedia } from "./media";
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export type NavProduct = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  status: string;
  logo_url: string | null;
  website_url: string | null;
};

const PRODUCTS_TAG = "products";

export const getPublicProducts = unstable_cache(
  async (): Promise<NavProduct[]> => {
    try {
      const { data, error } = await supabaseAdmin
        .from("products")
        .select("id, name, slug, tagline, status, logo_url, website_url")
        .in("status", ["live", "beta", "coming_soon"])
        .order("created_at", { ascending: true });
      if (error || !data) return [];
      return localMedia(data as NavProduct[]);
    } catch {
      return [];
    }
  },
  ["public-products-v2"],
  { tags: [PRODUCTS_TAG], revalidate: 300 }
);

export function refreshProducts() {
  revalidateTag(PRODUCTS_TAG, { expire: 0 });
}

export type HomeProduct = NavProduct & { videos: import("./videos").ProductVideo[]; hero_media_type: string | null; hero_media_url: string | null };

/** Products for the home page, including the videos an admin added. */
export const getHomeProducts = unstable_cache(
  async (): Promise<HomeProduct[]> => {
    try {
      const { data, error } = await supabaseAdmin
        .from("products")
        .select("id, name, slug, tagline, status, logo_url, website_url, videos, hero_media_type, hero_media_url")
        .in("status", ["live", "beta", "coming_soon"])
        .order("created_at", { ascending: true });
      if (error || !data) return [];
      const { sanitizeVideos } = await import("./videos");
      return localMedia(data.map((p) => ({ ...p, videos: sanitizeVideos(p.videos) })) as HomeProduct[]);
    } catch {
      return [];
    }
  },
  ["home-products-v2"],
  { tags: [PRODUCTS_TAG], revalidate: 300 }
);
