import { localMedia } from "@/lib/media";
import type { Metadata } from "next";
import Image from "next/image";
import { PAGE_SEO } from "@/lib/siteContent";
import { assertPageEnabled, getSiteSettings } from "@/lib/siteSettings";
import ZigzagProcess from "@/Components/site/ZigzagProcess";
import Reveal from "@/Components/site/Reveal";
import { ButtonLink, PageHero, Section, SectionTitle } from "@/Components/site/ui";

export const metadata: Metadata = {
  title: { absolute: PAGE_SEO.careers.title },
  description: PAGE_SEO.careers.description,
  alternates: { canonical: "/careers" },
};

const HIRING_ICONS = ["UserPlus", "PhoneCall", "ClipboardCheck", "Handshake", "BadgeCheck"];

export const revalidate = 60;

export default async function CareersPage() {
  await assertPageEnabled("careers");
  const { careers: c } = await getSiteSettings();

  return (
    <>
      <PageHero title={c.hero.headline} subtitle={c.hero.subheadline}>
        <ButtonLink href="/careers/open-roles" arrow>
          {c.hero.button_label}
        </ButtonLink>
      </PageHero>

      <Section>
        <Reveal>
          <SectionTitle title={c.process_title} />
        </Reveal>
        <div className="mt-14">
          <ZigzagProcess steps={c.process.map((p, i) => ({ title: p.title, text: p.description, icon: HIRING_ICONS[i % HIRING_ICONS.length] }))} />
        </div>
      </Section>

      {c.culture_images.length > 0 && (
        <Section tone="soft">
          <Reveal>
            <SectionTitle title={c.culture_title} subtitle={c.culture_subtitle} />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3">
            {localMedia(c.culture_images).map((img, i) => (
              <Reveal key={img.url + i} delay={i * 0.04}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-line">
                  <Image src={img.url} alt={img.alt || "Life at Aroxes Group"} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" />
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
