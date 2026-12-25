import { notFound } from "next/navigation";
import { bucketUrl } from "@/lib/media";
import { BRAND } from "@/lib/siteContent";
import BlogClient, { Blog } from "./BlogClient";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import type { Metadata } from "next";
import { assertPageEnabled } from "@/lib/siteSettings";

export const revalidate = 3600;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function fetchBlog(identifier: string): Promise<Blog | null> {
  try {
    const isUuid = UUID_REGEX.test(identifier);
    if (isUuid) {
      const { data, error } = await supabaseAdmin.from("blogs").select("*").eq("id", identifier).single();
      if (!error && data) return data as Blog;
    }

    try {
      const { data, error } = await supabaseAdmin.from("blogs").select("*").eq("slug", identifier).single();
      if (!error && data) return data as Blog;
    } catch {}

    // Fallback lookup by id if not matched
    const { data } = await supabaseAdmin.from("blogs").select("*").eq("id", identifier).single();
    if (data) return data as Blog;

    return null;
  } catch {
    return null;
  }
}

/** Banner first, then the pictures inside the article, as full addresses. */
function blogImages(blog: Blog): string[] {
  const row = blog as unknown as { banner_image?: string; content?: { referenceImage?: string }[] };
  return [row.banner_image, ...(Array.isArray(row.content) ? row.content.map((c) => c.referenceImage) : [])]
    .filter(Boolean)
    .map((i) => new URL(bucketUrl("blog-images", i as string), BRAND.siteUrl).toString());
}

export async function generateStaticParams() {
  try {
    const { data } = await supabaseAdmin.from("blogs").select("*");
    const params: { id: string }[] = [];
    (data ?? []).forEach((b: any) => {
      if (b.slug) params.push({ id: b.slug });
      if (b.id) params.push({ id: b.id });
    });
    return params;
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const siteName = "Aroxes Group";

  try {
    const data = await fetchBlog(id);

    const defaultDescription =
      "Technical insights, engineering deep dives and product updates from Aroxes.";

    if (!data) {
      return {
        title: `${siteName} | Blog`,
        description: defaultDescription,
        openGraph: {
          title: `${siteName} | Blog`,
          description: defaultDescription,
          url: `https://www.aroxes.com/blogs/${id}`,
        },
        twitter: { card: "summary" },
      };
    }

    const title = `${data.title} | ${siteName}`;
    const description =
      data.description ||
      (Array.isArray(data.content) && data.content[0]?.description?.slice(0, 160)) ||
      defaultDescription;
    const canonicalUrl = `https://www.aroxes.com/blogs/${data.slug || data.id}`;

    let images: string[] = [];
    if (Array.isArray(data.content)) {
      const firstImage = data.content.find((b: any) => b.referenceImage)?.referenceImage;
      if (firstImage) {
        images = [`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/blog-images/${firstImage}`];
      }
    }

    return {
      title: { absolute: title },
      description,
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        images,
        type: "article",
      },
      twitter: {
        card: images.length ? "summary_large_image" : "summary",
        title,
        description,
        images,
      },
      alternates: {
        canonical: canonicalUrl,
      },
    };
  } catch (err) {
    return {
      title: `Aroxes | Blog`,
      description: "Technical insights, engineering deep dives and product updates from Aroxes.",
      openGraph: {
        title: `Aroxes | Blog`,
        description: "Technical insights, engineering deep dives and product updates from Aroxes.",
      },
      alternates: {
        canonical: `https://www.aroxes.com/blogs/${id}`,
      },
    };
  }
}

export default async function BlogPage({ params }: { params: Promise<{ id: string }> }) {
  await assertPageEnabled("blogs");
  const { id } = await params;

  const initialBlog = await fetchBlog(id);

  if (!initialBlog) notFound(); // a missing article must answer 404, not an empty page
  const images = blogImages(initialBlog);

  const articleSchema = initialBlog
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: initialBlog.title,
        description: initialBlog.description,
        image: images.length ? images : [`${BRAND.siteUrl}/og-image.png`],
        datePublished: initialBlog.created_at || new Date().toISOString(),
        dateModified: initialBlog.updated_at || initialBlog.created_at || new Date().toISOString(),
        author: {
          "@type": "Organization",
          name: "Aroxes",
          url: "https://www.aroxes.com",
        },
        publisher: {
          "@type": "Organization",
          name: "Aroxes",
          logo: {
            "@type": "ImageObject",
            url: "https://www.aroxes.com/Aroxes%20Logo.png",
          },
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `https://www.aroxes.com/blogs/${initialBlog.slug || initialBlog.id}`,
        },
      }
    : null;

  return (
    <>
      {articleSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <BlogClient id={id} initialBlog={initialBlog} />
    </>
  );
}
