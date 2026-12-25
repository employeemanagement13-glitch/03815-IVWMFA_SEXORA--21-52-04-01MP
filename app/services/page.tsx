import type { Metadata } from "next";
import Link from "next/link";
import CardArrow from "@/Components/site/CardArrow";
import { SERVICES_PAGE as P, WHY_AROXES, GENERAL_FAQS } from "@/lib/siteContent";
import { getServices, helpOptions } from "@/lib/services";
import { assertPageEnabled, getSiteSettings, whatsappHref } from "@/lib/siteSettings";
import RequestServiceForm from "@/Components/services/RequestServiceForm";
import ServiceMedia from "@/Components/site/ServiceMedia";
import PagedGrid from "@/Components/site/PagedGrid";
import Reveal from "@/Components/site/Reveal";
import { ButtonLink, CtaBand, FaqList, IconBox, PageHero, Section, SectionTitle } from "@/Components/site/ui";

export const metadata: Metadata = {
  title: { absolute: P.seo.title },
  description: P.seo.description,
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  await assertPageEnabled("services");
  const { contact } = await getSiteSettings();
  const services = await getServices();
  const count = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][services.length] ?? String(services.length);
  const options = helpOptions(services).slice(0, services.length);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GENERAL_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
      <PageHero align="top" title={P.hero.headline} subtitle={P.hero.subheadline.replace("Four services", `${count} ${services.length === 1 ? "service" : "services"}`)} visual={<RequestServiceForm services={options.map(({ value, label }) => ({ value, label }))} />}>
        <ButtonLink href="/contact" arrow>
          {P.hero.button}
        </ButtonLink>
      </PageHero>

      <Section>
        <Reveal>
          <SectionTitle title={P.coreTitle} />
        </Reveal>
        <PagedGrid id="all-services" size={4} className="mt-12 grid gap-5 sm:grid-cols-2">
          {services.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="card group flex h-full flex-col p-5"
              >
                <div className="aspect-[5/3] w-full overflow-hidden rounded-xl"><ServiceMedia service={s} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" /></div>
                <div className="flex flex-1 flex-col px-1 pb-2 pt-6">
                <div className="flex items-center gap-3"><IconBox name={s.icon} /><h3 className="text-lg font-semibold text-ink">{s.name}</h3></div>
                <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink/75">{s.cardText}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-ink">
                  Learn more
                  <CardArrow />
                </span>
                </div>
              </Link>
          ))}
        </PagedGrid>
      </Section>

      <Section tone="soft">
        <Reveal>
          <SectionTitle title={P.whyTitle} />
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_AROXES.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.05}>
              <div className="card h-full p-6">
                <IconBox name={w.icon} />
                <h3 className="mt-4 text-base font-semibold text-ink">{w.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink/75">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <Reveal>
          <SectionTitle title={P.faqTitle} />
        </Reveal>
        <div className="mx-auto mt-10 max-w-3xl">
          <FaqList items={GENERAL_FAQS} />
        </div>
      </Section>

      <CtaBand
        headline={P.closing.headline}
        text={P.closing.text}
        primary={{ label: P.closing.button, href: "/contact" }}
        whatsappHref={whatsappHref(contact.phone, contact.whatsapp_message)}
      />
    </>
  );
}
