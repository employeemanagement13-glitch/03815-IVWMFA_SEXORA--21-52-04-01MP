// Tells Bing, Yandex and other IndexNow search engines about new or changed pages straight away.
// Google does not take part in IndexNow; it reads the sitemap.
import sitemap from "@/app/sitemap";
import { BRAND } from "./siteContent";

export const INDEXNOW_KEY = "a7c41e9b5d2f4860b3e8d15c9f0a6b72"; // public by design, matches public/<key>.txt

export async function pingSearchEngines() {
  // Only the live site may announce its pages, never a local or preview copy.
  if (process.env.VERCEL_ENV !== "production") return;
  try {
    const since = Date.now() - 10 * 60 * 1000;
    const urlList = (await sitemap())
      .filter((e) => e.lastModified && new Date(e.lastModified).getTime() > since)
      .map((e) => e.url);
    if (urlList.length === 0) return;
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(BRAND.siteUrl).host, key: INDEXNOW_KEY, keyLocation: `${BRAND.siteUrl}/${INDEXNOW_KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("IndexNow ping failed", err);
  }
}
