import type { Metadata } from "next";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { assertPageEnabled } from "@/lib/siteSettings";
import ContentList, { type ContentItem } from "@/Components/site/ContentList";
import { bucketUrl } from "@/lib/media";
import { Section } from "@/Components/site/ui";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "Blog – Aroxes Group" },
  description: "Practical articles on mobile ERPs, retail systems, AI automation and building software for your business.",
  alternates: { canonical: "/blogs" },
};

export default async function BlogsPage() {
  await assertPageEnabled("blogs");
  const { data, error } = await supabaseAdmin
    .from("blogs")
    .select("id, slug, title, description, banner_image, type, created_at")
    .order("created_at", { ascending: false });
  if (error) console.error("Error fetching blogs:", error.message);

  const items: ContentItem[] = (data ?? []).map((b) => ({
    key: String(b.id),
    href: `/blogs/${encodeURIComponent(b.slug || b.id)}`,
    title: b.title,
    summary: b.description,
    image: b.banner_image ? bucketUrl("blog-images", b.banner_image) : undefined,
    date: b.created_at,
    tag: b.type || undefined,
  }));

  return (
    <>
            <Section>
        <ContentList heading="Blogs" items={items} noun="articles" actionLabel="Read article" emptyText={error ? "We could not load articles right now. Please try again shortly." : "No articles yet. Check back soon."} />
      </Section>
    </>
  );
}
