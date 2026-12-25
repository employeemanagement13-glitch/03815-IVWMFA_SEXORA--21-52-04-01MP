import type { Metadata } from "next";
import { CONTACT_PAGE } from "@/lib/siteContent";
import { getServices, helpOptions } from "@/lib/services";
import { getSiteSettings, whatsappHref, phoneTelHref, formatPhone } from "@/lib/siteSettings";
import { Mail, Phone, MapPin, Clock, Linkedin, Instagram, MessageCircle } from "lucide-react";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: { absolute: CONTACT_PAGE.seo.title },
  description: CONTACT_PAGE.seo.description,
  alternates: { canonical: "/contact" },
};

export const revalidate = 300;

export default async function ContactPage() {
  const { contact } = await getSiteSettings();
  const options = helpOptions(await getServices());
  const wa = whatsappHref(contact.phone, contact.whatsapp_message);

  const rows = [
    { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: MessageCircle, label: "WhatsApp", value: formatPhone(contact.phone), href: wa, external: true },
    { icon: Phone, label: "Phone", value: formatPhone(contact.phone), href: phoneTelHref(contact.phone) },
    { icon: MapPin, label: "Office", value: contact.address },
    { icon: Clock, label: "Hours", value: contact.hours },
    ...(contact.instagram_url ? [{ icon: Instagram, label: "Instagram", value: "@aroxesgroup", href: contact.instagram_url, external: true }] : []),
    ...(contact.linkedin_url ? [{ icon: Linkedin, label: "LinkedIn", value: "Aroxes Group", href: contact.linkedin_url, external: true }] : []),
  ];

  return (
    <>
      <section className="bg-surface">
        <div className="mx-auto max-w-4xl px-5 pt-12 text-center sm:px-8 md:pt-16">
          <h1 className="text-[28px] font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl">{CONTACT_PAGE.headline}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-[15.5px] leading-relaxed text-ink/80">{CONTACT_PAGE.subheadline}</p>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-9">
            <h2 className="text-xl font-semibold text-ink">{CONTACT_PAGE.formTitle}</h2>
            <ContactForm options={options} whatsapp={wa} />
          </div>

          <aside className="space-y-6">
            <div className="card p-6 sm:p-7">
              <h2 className="text-base font-semibold text-ink">Other ways to reach us</h2>
              <ul className="mt-5 space-y-4">
                {rows.map((r) => (
                  <li key={r.label} className="flex gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-brand-ink">
                      <r.icon size={17} aria-hidden />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-ink/55">{r.label}</span>
                      {r.href ? (
                        <a
                          href={r.href}
                          {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="text-[14px] text-ink underline-offset-2 hover:text-brand-ink hover:underline"
                        >
                          {r.value}
                        </a>
                      ) : (
                        <span className="text-[14px] text-ink">{r.value}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

          </aside>
        </div>
      </section>
    </>
  );
}
