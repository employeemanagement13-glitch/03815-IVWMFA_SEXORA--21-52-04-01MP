import type { Metadata } from "next";
import { isVideoUrl } from "@/lib/media";
import Link from "next/link";
import Image from "next/image";
import CardArrow from "@/Components/site/CardArrow";
import { HOME, WHY_AROXES, PAGE_SEO } from "@/lib/siteContent";
import { getServices } from "@/lib/services";
import { getSiteSettings } from "@/lib/siteSettings";
import { getTestimonials } from "@/lib/testimonials";
import { getHomeProducts, type HomeProduct } from "@/lib/products";
import MediaFrame from "@/Components/site/MediaFrame";
import TestimonialSlider from "@/Components/site/TestimonialSlider";
import ZigzagProcess from "@/Components/site/ZigzagProcess";
import ServiceMedia from "@/Components/site/ServiceMedia";
import Reveal from "@/Components/site/Reveal";
import { ButtonLink, Eyebrow, IconBox, Section, SectionTitle, CtaBand } from "@/Components/site/ui";

export const metadata: Metadata = {
  title: { absolute: PAGE_SEO.home.title },
  description: PAGE_SEO.home.description,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const services = await getServices();
  const [settings, products] = await Promise.all([getSiteSettings(), getHomeProducts()]);
  const { pages } = settings;
  const mediaOf = (p: HomeProduct) => {
    const file = p.videos.find((v) => v.source === "file");
    if (file) return { type: "video" as const, src: file.url, poster: file.poster };
    if (p.hero_media_url && isVideoUrl(p.hero_media_url)) return { type: "video" as const, src: p.hero_media_url, poster: undefined };
    if (p.hero_media_url) return { type: "image" as const, src: p.hero_media_url };
    return null;
  };
  const testimonials = await getTestimonials();

  return (
    <div className="w-full">
      {/* Hero */}
      <section className="relative overflow-hidden bg-surface">
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 md:pb-24 md:pt-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Eyebrow>{HOME.eyebrow}</Eyebrow>
            <h1 className="text-[30px] font-semibold leading-[1.05] tracking-tight text-ink sm:text-4xl">{HOME.headline}</h1>
            <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-ink/75">{HOME.subheadline}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/contact" arrow>
                Book a free consultation
              </ButtonLink>
              {pages.services && (
                <ButtonLink href="/services" variant="secondary">
                  Explore our services
                </ButtonLink>
              )}
            </div>
          </div>
          <Reveal className="relative lg:justify-self-end">
            <Image src="/robot-gif.webp?v=7" alt="An AI agent working at a desk beside dashboards and reports" width={720} height={404} unoptimized loading="lazy" fetchPriority="high" className="h-auto w-full max-w-[560px] dark:hidden" />
            <Image src="/robot-gif-dark.webp?v=7" alt="An AI agent working at a desk beside dashboards and reports" width={720} height={404} unoptimized loading="lazy" fetchPriority="high" className="h-auto w-full max-w-[560px] hidden dark:block" />
          </Reveal>
        </div>
      </section>

      {/* Services */}
      {pages.services && (
        <Section>
          <Reveal>
            <SectionTitle title={HOME.servicesTitle} subtitle={HOME.servicesSubtitle} />
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {services.slice(0, 4).map((s, i) => (
              <Reveal key={s.slug} delay={i * 0.06}>
                <Link
                  href={`/services/${s.slug}`}
                  className="card group flex h-full flex-col p-5"
                >
                  <div className="aspect-[5/3] w-full overflow-hidden rounded-xl"><ServiceMedia service={s} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]" /></div>
                  <div className="flex flex-1 flex-col px-1 pb-2 pt-6">
                  <div className="flex items-center gap-3"><IconBox name={s.icon} /><h3 className="text-lg font-semibold text-ink">{s.name}</h3></div>
                  <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink/70">{s.cardText}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-ink">
                    {s.cardCta}
                    <CardArrow />
                  </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          {services.length > 4 && (
            <div className="mt-10 flex justify-center">
              <ButtonLink href="/services?page=2#all-services" arrow>
                Explore More
              </ButtonLink>
            </div>
          )}
        </Section>
      )}

      {/* Products */}
      {pages.products && products.length > 0 && (
        <Section tone="soft">
          <Reveal>
            <SectionTitle title={HOME.productsTitle} subtitle={HOME.productsSubtitle} />
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {products.slice(0, 2).map((p, i) => (
              <Reveal key={p.id} delay={i * 0.08}>
                <div className="card flex h-full flex-col overflow-hidden">
                  {(() => {
                    const m = mediaOf(p);
                    if (m?.type === "video") return <MediaFrame video src={m.src} poster={m.poster} alt={`${p.name} video`} />;
                    if (m?.type === "image") return <MediaFrame src={m.src} alt={`${p.name} preview`} />;
                    return (
                      <div className="flex aspect-video w-full items-center justify-center bg-tint">
                        {p.logo_url ? <Image src={p.logo_url} alt="" width={160} height={160} className="h-24 w-auto object-contain" /> : <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand text-2xl font-semibold text-white">{p.name.charAt(0)}</span>}
                      </div>
                    );
                  })()}
                  <div className="flex flex-1 flex-col p-7">
                    <div className="flex items-center gap-3">
                      {p.logo_url ? (
                        <Image src={p.logo_url} alt="" width={48} height={48} className="h-10 w-10 rounded-xl object-contain" />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-base font-semibold text-white">{p.name.charAt(0)}</span>
                      )}
                      <h3 className="text-lg font-semibold text-ink">{p.name}</h3>
                    </div>
                    {p.tagline && <p className="mt-3 flex-1 text-[14.5px] leading-relaxed text-ink/70">{p.tagline}</p>}
                    <div className="mt-6 flex flex-wrap gap-3">
                      <ButtonLink href={`/products/${p.slug}`} variant="secondary">
                        Learn more
                      </ButtonLink>
                      {p.website_url && (
                        <ButtonLink href={p.website_url} external arrow>
                          Visit {p.name}
                        </ButtonLink>
                      )}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          {products.length > 2 && (
            <div className="mt-10 flex justify-center">
              <ButtonLink href="/products?page=2#all-products" arrow>
                Explore More
              </ButtonLink>
            </div>
          )}
        </Section>
      )}

      {/* Why Aroxes */}
      <Section>
        <Reveal>
          <SectionTitle title={HOME.whyTitle} />
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_AROXES.map((w, i) => (
            <Reveal key={w.title} delay={i * 0.05}>
              <div className="card h-full p-6">
                <IconBox name={w.icon} />
                <h3 className="mt-4 text-[15px] font-semibold text-ink">{w.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink/70">{w.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* How we work */}
      <Section tone="soft">
        <Reveal>
          <SectionTitle title={HOME.how.title} subtitle={HOME.how.subtitle} />
        </Reveal>
        <div className="mt-14"><ZigzagProcess steps={HOME.how.steps} /></div>
      </Section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <Section>
          <Reveal>
            <SectionTitle title={HOME.testimonialsTitle} />
          </Reveal>
          <div className="mt-10">
            <TestimonialSlider items={testimonials} />
          </div>
        </Section>
      )}

      <CtaBand headline={HOME.closing.headline} text={HOME.closing.text} primary={{ label: "Book a free consultation", href: "/contact" }} />
    </div>
  );
}
