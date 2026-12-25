import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import ZigzagProcess from "@/Components/site/ZigzagProcess";
import ServiceMedia from "@/Components/site/ServiceMedia";
import Icon from "@/Components/site/Icon";
import { BRAND } from "@/lib/siteContent";
import { getServices } from "@/lib/services";
import { assertPageEnabled, getSiteSettings, whatsappHref } from "@/lib/siteSettings";
import Reveal from "@/Components/site/Reveal";
import { ButtonLink, CtaBand, FaqList, IconBox, PageHero, Section, SectionTitle } from "@/Components/site/ui";

const getService = async (slug: string) => (await getServices()).find((s) => s.slug === slug);

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) return { title: "Not found", robots: { index: false } };
  return {
    title: { absolute: s.seo.title },
    description: s.seo.description,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: s.seo.title, description: s.seo.description, url: `/services/${s.slug}` },
  };
}

const STEP_ICONS = ["MessagesSquare", "ClipboardList", "CodeXml", "Rocket", "LifeBuoy"];

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  await assertPageEnabled("services");
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) notFound();
  const { contact } = await getSiteSettings();
  const wa = whatsappHref(contact.phone, contact.whatsapp_message);

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: s.name,
      description: s.seo.description,
      provider: { "@type": "Organization", name: BRAND.name, url: BRAND.siteUrl },
      areaServed: ["PK", "AE"],
      url: `${BRAND.siteUrl}/services/${s.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BRAND.siteUrl },
        { "@type": "ListItem", position: 2, name: "Services", item: `${BRAND.siteUrl}/services` },
        { "@type": "ListItem", position: 3, name: s.name, item: `${BRAND.siteUrl}/services/${s.slug}` },
      ],
    },
    ...(s.faqs
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]
      : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="mx-auto max-w-6xl px-5 pt-6 text-sm text-ink/65 sm:px-8">
        <Link href="/services" className="hover:text-brand-ink">
          Services
        </Link>
        <span className="mx-2" aria-hidden>
          /
        </span>
        <span aria-current="page">{s.name}</span>
      </nav>

      <PageHero
        title={s.hero.headline}
        subtitle={s.hero.subheadline}
        visual={
          <div className="overflow-hidden rounded-3xl border border-line">
            <ServiceMedia service={s} eager className="aspect-[5/3] w-full" />
          </div>
        }
      >
        <ButtonLink href={s.hero.primary.href} arrow>
          {s.hero.primary.label}
        </ButtonLink>
        {s.hero.secondary && (
          s.hero.secondary.href.startsWith("/") ? (
            <ButtonLink href={s.hero.secondary.href} variant="secondary">
              {s.hero.secondary.label}
            </ButtonLink>
          ) : (
            <ButtonLink href={wa} external variant="secondary">
              {s.hero.secondary.label}
            </ButtonLink>
          )
        )}
      </PageHero>

      {s.story && (
        <Section>
          <Reveal>
            <div className="mx-auto max-w-3xl rounded-3xl bg-tint p-8 md:p-12">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand-ink">{s.story.title}</p>
              <div className="mt-4 space-y-4 text-[15.5px] leading-[1.75] text-ink">
                {s.story.paragraphs.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
              {s.story.closing && <p className="mt-5 text-lg font-semibold text-brand-ink">{s.story.closing}</p>}
            </div>
          </Reveal>
        </Section>
      )}

      {s.problem && (
        <Section>
          <Reveal>
            <div className="mx-auto max-w-3xl">
              <h2 className="text-xl font-medium text-ink md:text-2xl">{s.problem.title}</h2>
              {s.problem.text && <p className="mt-4 text-[15.5px] leading-[1.75] text-ink/85">{s.problem.text}</p>}
              {s.problem.points && (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {s.problem.points.map((point, i) => (
                    <div key={point} className="card p-6">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand-ink">
                        <Icon name={i === 0 ? "Inbox" : "ChartColumn"} size={18} />
                      </span>
                      <p className="mt-4 text-[14.5px] leading-relaxed text-ink/85">{point}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </Section>
      )}

      <Section tone="soft">
        <Reveal>
          <SectionTitle title={s.youGetTitle} />
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {s.youGet.map((g, i) => (
            <Reveal key={g.title} delay={i * 0.04} className={i === s.youGet.length - 1 && s.youGet.length % 3 === 1 ? "lg:col-start-2" : ""}>
              <div className="card h-full p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand-ink">
                  <Icon name={g.icon ?? "Check"} size={18} />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-ink">{g.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink/75">{g.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {s.sample && (
        <Section>
          <Reveal>
            <div className="mx-auto max-w-md">
              <p className="mb-3 text-center text-sm font-medium text-ink/70">What a morning report can look like</p>
              <div className="rounded-3xl bg-tint p-4 shadow-lg shadow-brand/10">
                <div className="rounded-2xl rounded-tl-sm bg-surface p-4 text-[14.5px] leading-relaxed text-ink">
                  <p className="font-semibold text-brand-ink">Daily report · Sunday</p>
                  <p className="mt-2">Sales: Rs 4,82,000 (up 9% on last Sunday)</p>
                  <p>Cash collected: Rs 3,10,000, deposited: Rs 3,10,000</p>
                  <p>Low stock: 4 items</p>
                  <p>Overdue customers: 6 (Rs 3,20,000)</p>
                  <p>Expenses: Rs 38,500</p>
                  <p className="mt-2 text-ink/75">Needs your attention: 2 low-stock items (shown on the dashboard) had high sales last year.</p>
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-ink/55">Example only. Your report uses your own numbers.</p>
            </div>
          </Reveal>
        </Section>
      )}

      {s.roles && (
        <Section>
          <Reveal>
            <SectionTitle title="Who sees what" />
          </Reveal>
          <Reveal delay={0.08}>
            <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl border border-line">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-soft text-ink">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">What they see</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {s.roles.map((r) => (
                    <tr key={r.role}>
                      <td className="px-5 py-3 font-medium text-ink">{r.role}</td>
                      <td className="px-5 py-3 text-ink/80">{r.sees}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {s.rolesNote && <p className="mx-auto mt-4 max-w-3xl text-[14px] text-ink/70">{s.rolesNote}</p>}
          </Reveal>
        </Section>
      )}

      {s.steps && (
        <Section tone={s.roles ? "soft" : "white"}>
          <Reveal>
            <SectionTitle title={s.stepsTitle ?? "How it works"} />
          </Reveal>
          <div className="mt-14"><ZigzagProcess steps={s.steps.map((st, i) => ({ ...st, icon: STEP_ICONS[i % STEP_ICONS.length] }))} /></div>
          {s.worksWith && (
            <p className="mx-auto mt-8 max-w-3xl text-center text-[14.5px] text-ink/80">
              <strong className="font-semibold text-ink">Our service works with:</strong> {s.worksWith}
            </p>
          )}
          {s.whyStart && <p className="mx-auto mt-8 max-w-3xl text-center text-[15px] text-ink/85">{s.whyStart}</p>}
        </Section>
      )}

      {(s.result || s.bestFor) && (
        <Section>
          <div className="mx-auto max-w-3xl space-y-5">
            {s.result && (
              <Reveal>
                <p className="rounded-2xl bg-tint p-6 text-[15px] leading-relaxed text-ink">
                  <strong className="font-semibold text-brand-ink">{s.resultLabel ?? "The result"}: </strong>
                  {s.result}
                </p>
              </Reveal>
            )}
            {s.bestFor && (
              <Reveal>
                <p className="rounded-2xl border border-line p-6 text-[15px] leading-relaxed text-ink">
                  <strong className="font-semibold text-brand-ink">Best for: </strong>
                  {s.bestFor}
                </p>
              </Reveal>
            )}
          </div>
        </Section>
      )}

      {s.faqs && (
        <Section tone="soft">
          <Reveal>
            <SectionTitle title="Common questions" />
          </Reveal>
          <div className="mx-auto mt-10 max-w-3xl">
            <FaqList items={s.faqs} />
          </div>
        </Section>
      )}

      <CtaBand
        headline={s.closing.headline}
        text={s.closing.text}
        primary={{ label: s.closing.button.label, href: s.closing.button.href }}
        whatsappHref={s.closing.whatsapp ? wa : undefined}
      />
    </>
  );
}
