import type { Metadata } from "next";
import { ABOUT, PAGE_SEO } from "@/lib/siteContent";
import { getServices } from "@/lib/services";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { assertPageEnabled } from "@/lib/siteSettings";
import Reveal from "@/Components/site/Reveal";
import { CtaBand, IconBox, PageHero, Section, SectionTitle } from "@/Components/site/ui";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: PAGE_SEO.about.title },
  description: PAGE_SEO.about.description,
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  await assertPageEnabled("about");
  const { data } = await supabaseAdmin
    .from("products")
    .select("name")
    .in("status", ["live", "beta", "coming_soon"])
    .order("created_at", { ascending: true });
  const services = await getServices();
  const glance = [
    ...ABOUT.glance,
    { label: "Services", value: services.map((s) => s.name).join(", ") },
    { label: "Products", value: (data ?? []).map((p) => p.name).join(", ") },
  ].filter((g) => g.value);
  return (
    <>
      <PageHero title={ABOUT.headline} subtitle={ABOUT.subheadline} image={{ src: "/about/team.jpg", alt: "The Aroxes Group team" }} />

      <Section>
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <h2 className="text-2xl font-medium tracking-tight text-ink">{ABOUT.storyTitle}</h2>
            <div className="mt-6 space-y-5 text-[15px] leading-[1.8] text-ink/85">
              {ABOUT.story.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="soft">
        <Reveal>
          <SectionTitle title={ABOUT.beliefsTitle} />
        </Reveal>
        <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2">
          {ABOUT.beliefs.map((b, i) => (
            <Reveal key={b.title} delay={i * 0.05}>
              <div className="card h-full p-6">
                <IconBox name={b.icon} />
                <h3 className="mt-4 text-base font-semibold text-ink">{b.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink/75">{b.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="card-lift h-full rounded-xl bg-brand p-8 text-white">
              <h2 className="text-xl font-semibold md:text-2xl">Our Mission</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-white/90">{ABOUT.mission}</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card h-full p-8">
              <h2 className="text-xl font-semibold text-brand-ink md:text-2xl">Our Vision</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-ink/80">{ABOUT.vision}</p>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="soft">
        <Reveal>
          <SectionTitle title={ABOUT.glanceTitle} />
        </Reveal>
        <Reveal delay={0.08}>
          <dl className="mx-auto mt-10 max-w-3xl divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {glance.map((g) => (
              <div key={g.label} className="grid gap-1 px-6 py-4 sm:grid-cols-[160px_1fr] sm:gap-6">
                <dt className="text-[14px] font-semibold uppercase tracking-wide text-brand-ink">{g.label}</dt>
                <dd className="text-[14.5px] text-ink">{g.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </Section>

      <CtaBand headline={ABOUT.closing.headline} primary={{ label: "Book a free consultation", href: "/contact" }} />
    </>
  );
}
