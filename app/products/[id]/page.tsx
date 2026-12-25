import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { assertPageEnabled } from "@/lib/siteSettings";
import { detectSource, embedUrl, videoThumb } from "@/lib/videos";
import { BRAND } from "@/lib/siteContent";
import { isVideoUrl, localMedia } from "@/lib/media";
import ProductDetailClient, { Product } from "./ProductDetailClient";
import Icon from "@/Components/site/Icon";

export const revalidate = 300;
// Each product page is built on its first visit and then served from cache.
export async function generateStaticParams() {
  return [];
}

interface PageProps {
  params: Promise<{ id: string }>;
}

const PUBLIC_STATUS = ["live", "beta", "coming_soon"];

// Only published products are ever shown. Drafts return a normal 404.
const fetchProduct = cache(async (productId: string): Promise<Product | null> => {
  try {
    const clean = decodeURIComponent(productId).trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);
    const { data } = await supabaseAdmin
      .from("products")
      .select("*")
      .eq(isUuid ? "id" : "slug", clean)
      .in("status", PUBLIC_STATUS)
      .maybeSingle();
    return data ? localMedia(data as Product) : null;
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) return { title: "Product not found", robots: { index: false } };

  const title = product.seo_meta_title || product.name;
  const description = product.seo_meta_description || product.tagline || `${product.name} by Aroxes Group.`;
  const url = `/products/${product.slug}`;
  const image = product.seo_og_image || product.hero_media_url || product.logo_url || "/og-image.png";

  return {
    title: { absolute: `${title} | Aroxes Group` },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images: [{ url: image, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function ProductPage({ params }: PageProps) {
  await assertPageEnabled("products");
  const { id } = await params;
  const product = await fetchProduct(id);
  if (!product) notFound();

  const url = `${BRAND.siteUrl}/products/${product.slug}`;
  const abs = (u: string) => new URL(u, BRAND.siteUrl).toString();
  const heroIsVideo = isVideoUrl(product.hero_media_url || "");
  const image = abs(product.seo_og_image || (heroIsVideo ? null : product.hero_media_url) || product.logo_url || "/og-image.png");
  const uploaded = (product as unknown as { updated_at?: string; created_at?: string }).updated_at;
  const videos = [
    ...(heroIsVideo && product.hero_media_url ? [{ title: product.name, description: product.tagline || product.name, url: product.hero_media_url, poster: undefined }] : []),
    ...(product.videos ?? []),
  ];

  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: product.name,
      description: product.seo_meta_description || product.tagline || product.solution,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url,
      image: [image],
      publisher: { "@type": "Organization", name: BRAND.name, url: BRAND.siteUrl },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BRAND.siteUrl },
        { "@type": "ListItem", position: 2, name: "Products", item: `${BRAND.siteUrl}/products` },
        { "@type": "ListItem", position: 3, name: product.name, item: url },
      ],
    },
    ...videos.map((v) => {
      const video = { ...v, id: "", source: detectSource(abs(v.url)) };
      const player = embedUrl(video);
      const thumb = videoThumb(video);
      return {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: v.title,
        description: v.description || `${product.name}: ${v.title}`,
        ...(player ? { embedUrl: player.split("?")[0] } : { contentUrl: abs(v.url) }),
        thumbnailUrl: thumb ? abs(thumb) : image,
        uploadDate: uploaded,
      };
    }),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas).replace(/</g, "\\u003c") }} />
      <ProductDetailClient
        initialProduct={product}
        featureIcons={(product.features ?? []).map((f, i) => <Icon key={i} name={f.icon} size={20} className="text-brand-ink" />)}
        stepIcons={(product.how_it_works ?? []).map((h, i) => <Icon key={i} name={h.icon} size={20} className="text-brand-ink" />)}
      />
      <p className="sr-only">
        <Link href="/products">All products</Link>
      </p>
    </>
  );
}
