"use client";
import React from "react";
import Link from "next/link";
import BrandLogo from "@/Components/theme/BrandLogo";
import { usePathname } from "next/navigation";
import { BRAND } from "@/lib/siteContent";
import type { PagesSettings, ContactSettings } from "@/lib/siteSettingsShared";
import { formatPhone, phoneTelHref } from "@/lib/siteSettingsShared";
import type { NavProduct } from "@/lib/products";

type NavService = { slug: string; name: string; hook: string };
type Props = { pages: PagesSettings; services: NavService[]; products: NavProduct[]; contact: ContactSettings; year: number };

const socialCls = "flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink/75 transition-colors duration-200 hover:border-brand hover:bg-brand hover:text-white";
const linkCls = "text-[14px] text-ink/75 transition-colors duration-200 hover:text-brand-ink";

export default function Footer({ pages, products, services, contact, year }: Props) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const company: { name: string; href: string }[] = [];
  if (pages.about) company.push({ name: "About", href: "/about" });
  if (pages.careers) company.push({ name: "Careers", href: "/careers" });
  if (pages.blogs) company.push({ name: "Blog", href: "/blogs" });
  if (pages.publications) company.push({ name: "Publications", href: "/publications" });
  company.push({ name: "Contact", href: "/contact" });

  return (
    <footer className="border-t border-line bg-surface font-sans text-ink">
      <div className="mx-auto w-full max-w-[1400px] px-5 py-14 sm:px-8 lg:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link href="/" className="mb-5 inline-block" aria-label="Aroxes Group home">
              <BrandLogo className="h-9 w-auto sm:h-10" />
            </Link>
            <p className="max-w-xs text-[14px] leading-relaxed text-ink/80">{BRAND.tagline}</p>
          </div>

          {pages.services && (
            <nav aria-label="Services" className="lg:col-span-2">
              <h4 className="mb-5 text-[14px] font-semibold text-ink">Services</h4>
              <ul className="space-y-3">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className={linkCls}>
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {pages.products && (
            <nav aria-label="Products" className="lg:col-span-2">
              <h4 className="mb-5 text-[14px] font-semibold text-ink">Products</h4>
              <ul className="space-y-3">
                {products.map((p) => (
                  <li key={p.id}>
                    <Link href={`/products/${p.slug}`} className={linkCls}>
                      {p.name}
                      {p.status === "coming_soon" ? " (coming soon)" : ""}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <nav aria-label="Company" className="lg:col-span-2">
            <h4 className="mb-5 text-[14px] font-semibold text-ink">Company</h4>
            <ul className="space-y-3">
              {company.map((c) => (
                <li key={c.href}>
                  <Link href={c.href} className={linkCls}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h4 className="mb-5 text-[14px] font-semibold text-ink">Contact</h4>
            <ul className="space-y-3">
              <li>
                <a href={`mailto:${contact.email}`} className={linkCls}>
                  {contact.email}
                </a>
              </li>
              <li>
                <a href={phoneTelHref(contact.phone)} className={linkCls}>
                  {formatPhone(contact.phone)}
                </a>
              </li>
              <li className="max-w-[220px] text-[14px] leading-snug text-ink/75">{contact.address}</li>
            </ul>
            <div className="mt-5 flex gap-3">
              {contact.linkedin_url && (
                <a href={contact.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="Aroxes Group on LinkedIn" className={socialCls}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M4.98 3.5a2.5 2.5 0 11-.01 5 2.5 2.5 0 01.01-5zM3 9.75h4v11.5H3zM9.75 9.75h3.83v1.57h.05c.53-1 1.84-2.07 3.79-2.07 4.05 0 4.8 2.66 4.8 6.12v5.88h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75v5.29h-4z" /></svg>
                </a>
              )}
              {contact.instagram_url && (
                <a href={contact.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Aroxes Group on Instagram" className={socialCls}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></svg>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-[14px] text-ink/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Aroxes Group. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy" className="hover:text-brand-ink">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
