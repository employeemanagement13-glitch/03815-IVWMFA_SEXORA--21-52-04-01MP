// lib/siteSettings.ts — server-only: reads the saved settings from the database (cached).
import { unstable_cache, revalidateTag } from "next/cache";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { DEFAULT_SETTINGS, type SiteSettings, type PageKey } from "./siteSettingsShared";

export * from "./siteSettingsShared";

function merge<T>(base: T, over: unknown): T {
  if (over === null || over === undefined) return base;
  if (Array.isArray(base)) return (Array.isArray(over) ? over : base) as T;
  if (typeof base === "object" && base !== null && typeof over === "object" && !Array.isArray(over)) {
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const k of Object.keys(over as Record<string, unknown>)) {
      out[k] = k in out ? merge(out[k], (over as Record<string, unknown>)[k]) : (over as Record<string, unknown>)[k];
    }
    return out as T;
  }
  return (typeof over === typeof base ? over : base) as T;
}

const SETTINGS_TAG = "site-settings";

const loadSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      const { data, error } = await supabaseAdmin.from("site_settings").select("key, value");
      if (error || !data) return DEFAULT_SETTINGS;
      const byKey = Object.fromEntries(data.map((r) => [r.key, r.value]));
      return {
        pages: merge(DEFAULT_SETTINGS.pages, byKey.pages),
        contact: merge(DEFAULT_SETTINGS.contact, byKey.contact),
        careers: merge(DEFAULT_SETTINGS.careers, byKey.careers),
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  ["site-settings-v3"],
  { tags: [SETTINGS_TAG], revalidate: 300 }
);

export async function getSiteSettings(): Promise<SiteSettings> {
  return loadSettings();
}

export function refreshSiteSettings() {
  revalidateTag(SETTINGS_TAG, { expire: 0 });
}

/** Call at the top of a page. If the admin switched the page off, visitors get a normal 404. */
export async function assertPageEnabled(key: PageKey) {
  const s = await getSiteSettings();
  if (!s.pages[key]) notFound();
}

export async function isPageEnabled(key: PageKey): Promise<boolean> {
  const s = await getSiteSettings();
  return !!s.pages[key];
}

