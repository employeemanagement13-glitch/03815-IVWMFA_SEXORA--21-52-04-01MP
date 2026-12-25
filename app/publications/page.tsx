import type { Metadata } from "next";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { assertPageEnabled } from "@/lib/siteSettings";
import ContentList, { type ContentItem } from "@/Components/site/ContentList";
import { publicationHref, publicationNames } from "@/lib/publicationUrl";
import { bucketUrl } from "@/lib/media";
import { BRAND } from "@/lib/siteContent";
import { Section } from "@/Components/site/ui";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "Publications – Aroxes Group" },
  description: "Papers, reports and guides from Aroxes Group.",
  alternates: { canonical: "/publications" },
};

export default async function PublicationsPage() {
  await assertPageEnabled("publications");
  const { data, error } = await supabaseAdmin
    .from("publications")
    .select("id, title, description, banner_image, file_path, created_at")
    .order("created_at", { ascending: false });
  if (error) console.error("Error fetching publications:", error.message);

  const names = publicationNames(data ?? []);
  const items: ContentItem[] = (data ?? []).map((p) => ({
    key: String(p.id),
    href: publicationHref(names.get(String(p.id))!),
    external: true,
    title: p.title,
    summary: p.description,
    image: p.banner_image ? bucketUrl("publication-images", p.banner_image) : undefined,
    date: p.created_at,
    tag: "PDF",
  }));

  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((i, n) => ({
      "@type": "ListItem",
      position: n + 1,
      item: {
        "@type": "DigitalDocument",
        name: i.title,
        description: i.summary || undefined,
        url: new URL(i.href, BRAND.siteUrl).toString(),
        encodingFormat: "application/pdf",
        datePublished: i.date,
        ...(i.image ? { image: new URL(i.image, BRAND.siteUrl).toString() } : {}),
        publisher: { "@type": "Organization", name: BRAND.name, url: BRAND.siteUrl },
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema).replace(/</g, "\\u003c") }} />
            <Section>
        <ContentList heading="Publications" items={items} noun="publications" actionLabel="View PDF" emptyText={error ? "We could not load publications right now. Please try again shortly." : "No publications yet. Check back soon."} />
      </Section>
    </>
  );
}
