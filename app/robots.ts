import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", "/api/", "/sign-in/", "/sign-up/", "/careers/open-application"] }],
    sitemap: "https://www.aroxes.com/sitemap.xml",
    host: "https://www.aroxes.com",
  };
}
