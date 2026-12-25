import { localMedia } from "@/lib/media";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PagedGrid from "@/Components/site/PagedGrid";
import CardArrow from "@/Components/site/CardArrow";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { PRODUCTS_PAGE as P } from "@/lib/siteContent";
import { assertPageEnabled } from "@/lib/siteSettings";
import MediaFrame from "@/Components/site/MediaFrame";
import { CtaBand, PageHero, Section } from "@/Components/site/ui";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: P.seo.title },
  description: P.seo.description,
  alternates: { canonical: "/products" },
};

type Row = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  category: string | null;
  status: string;
  logo_url: string | null;
  hero_media_url: string | null;
  hero_media_type: string | null;
  website_url: string | null;
};

const STATUS: Record<string, string> = { beta: "Beta", coming_soon: "Coming soon" };

export default async function ProductsPage() {
  await assertPageEnabled("products");
  const { data } = await supabaseAdmin
    .from("products")
    .select("id, name, slug, tagline, category, status, logo_url, hero_media_url, hero_media_type, website_url")
    .in("status", ["live", "beta", "coming_soon"])
    .order("created_at", { ascending: true });
  const products = localMedia((data ?? []) as Row[]);

  return (
    <>
      <PageHero title={P.headline} subtitle={P.subheadline} />
      <Section>
        {products.length === 0 ? (
          <p className="text-center text-ink/70">Our products will appear here soon.</p>
        ) : (
          <PagedGrid id="all-products" size={2} className="grid gap-6 md:grid-cols-2">
            {products.map((p) => (
                <article key={p.id} className="card group relative flex h-full flex-col p-5">
                  <div className="flex h-64 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-tint">
                    {p.hero_media_url ? (
                      <MediaFrame video={p.hero_media_type === "video"} src={p.hero_media_url} alt={`${p.name} preview`} className="h-64" />
                    ) : p.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.logo_url} alt={`${p.name} logo`} loading="lazy" className="h-24 w-24 object-contain" />
                    ) : (
                      <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand text-3xl font-semibold text-white">{p.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col pt-6">
                    <p className="text-sm capitalize text-ink/70">{[p.category?.replace(/_/g, " "), STATUS[p.status]].filter(Boolean).join(" — ")}</p>
                    <h2 className="mt-2 line-clamp-2 text-[20px] font-medium leading-snug text-ink">{p.name}</h2>
                    {p.tagline && <p className="mt-3 line-clamp-3 flex-1 text-[14.5px] leading-relaxed text-ink/75">{p.tagline}</p>}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-brand-ink">
                      {/* The first link covers the whole card. */}
                      <Link href={`/products/${encodeURIComponent(p.slug)}`} className="flex items-center before:absolute before:inset-0">
                        Learn more
                        <CardArrow size={18} className="ml-2" />
                      </Link>
                      {p.website_url && (
                        <a href={p.website_url} target="_blank" rel="noopener noreferrer" className="group/visit relative z-10 flex items-center">
                          Visit {p.name}
                          <ArrowUpRight size={18} className="ml-2 transition-transform duration-200 group-hover/visit:rotate-45" aria-hidden />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
            ))}
          </PagedGrid>
        )}
      </Section>
      <CtaBand headline="See it working for your business." text="Book a free walkthrough and we'll show you how our products handle your daily work." primary={{ label: "Book a free consultation", href: "/contact" }} />
    </>
  );
}
