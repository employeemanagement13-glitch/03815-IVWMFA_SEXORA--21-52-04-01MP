"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import BrandLogo from "@/Components/theme/BrandLogo";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/Components/theme/ThemeToggle";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import type { PagesSettings } from "@/lib/siteSettingsShared";
import type { NavProduct } from "@/lib/products";

type NavService = { slug: string; name: string; hook: string };
type Props = { pages: PagesSettings; products: NavProduct[]; services: NavService[] };

type Item = { label: string; href: string; children?: { label: string; href: string; hint?: string }[] };

/** Shifts a wide dropdown left so it stays inside the window. */
function keepOnScreen(el: HTMLDivElement | null) {
  if (!el) return;
  el.style.marginLeft = "0px";
  const over = el.getBoundingClientRect().right - (document.documentElement.clientWidth - 16);
  if (over > 0) el.style.marginLeft = `${-over}px`;
}

export default function Navbar({ pages, products, services }: Props) {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileSub, setMobileSub] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  // Show the Admin link to signed-in visitors. This only reads Clerk's "signed in" cookie, so public
  // pages do not load Clerk. It is not a permission: every admin page and API checks on the server.
  useEffect(() => {
    setIsAdmin(/(?:^|; )__client_uat[^=]*=[1-9]/.test(document.cookie));
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  // close dropdowns on outside click / Escape
  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenMenu(null);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  if (pathname.startsWith("/admin")) return null;

  const items: Item[] = []; // the logo is the link home
  if (pages.services) {
    items.push({
      label: "Services",
      href: "/services",
      children: [
        ...services.map((s) => ({ label: s.name, href: `/services/${s.slug}`, hint: s.hook })),
        { label: "All services", href: "/services" },
      ],
    });
  }
  if (pages.products) {
    items.push({
      label: "Products",
      href: "/products",
      children: [
        ...products.map((p) => ({
          label: p.status === "coming_soon" ? `${p.name} (coming soon)` : p.name,
          href: `/products/${p.slug}`,
          hint: p.tagline ?? undefined,
        })),
        { label: "All products", href: "/products" },
      ],
    });
  }
  if (pages.about) items.push({ label: "About", href: "/about" });
  if (pages.careers) items.push({ label: "Careers", href: "/careers" });
  if (pages.blogs) items.push({ label: "Blog", href: "/blogs" });
  if (pages.publications) items.push({ label: "Publications", href: "/publications" });

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-surface/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-[60] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <nav ref={navRef} aria-label="Main" className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center" aria-label="Aroxes Group home">
          <BrandLogo className="h-8 w-auto sm:h-9 md:h-10" priority />
        </Link>

        <ul className="hidden items-center gap-1 xl:flex">
          {items.map((item) => (
            <li key={item.label} className="relative">
              {item.children ? (
                <>
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={openMenu === item.label}
                    onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                    onMouseEnter={() => setOpenMenu(item.label)}
                    className={`flex items-center gap-1 rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors hover:text-brand-ink ${isActive(item.href) ? "text-brand-ink" : "text-ink"}`}
                  >
                    {item.label}
                    <ChevronDown size={15} className={`transition-transform duration-200 ${openMenu === item.label ? "rotate-180" : ""}`} />
                  </button>
                  {openMenu === item.label && (
                    <div
                      role="menu"
                      ref={keepOnScreen}
                      onMouseLeave={() => setOpenMenu(null)}
                      // Two entries to a column; more entries add columns. "All …" takes the last cell.
                      className="menu-in absolute left-0 top-full z-50 mt-1 grid w-max max-w-[calc(100vw-2rem)] auto-cols-[max-content] grid-flow-col grid-rows-2 gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-2 shadow-xl shadow-black/5"
                    >
                      {item.children.map((c) => (
                        <Link
                          key={c.href}
                          href={c.href}
                          role="menuitem"
                          className="block min-w-[13rem] whitespace-nowrap rounded-xl px-4 py-2.5 transition-colors duration-100 hover:bg-soft"
                        >
                          {c.href === item.href ? (
                            <span className="flex h-full items-center gap-1.5 text-[14px] font-semibold text-brand-ink">{c.label} <ArrowUpRight size={15} aria-hidden /></span>
                          ) : (
                            <>
                              <span className="block text-[14px] font-medium text-ink">{c.label}</span>
                              {c.hint && <span className="mt-0.5 block max-w-[26rem] truncate text-[13px] leading-snug text-ink/65">{c.hint}</span>}
                            </>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`block rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors hover:text-brand-ink ${isActive(item.href) ? "text-brand-ink" : "text-ink"}`}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
          {isAdmin && (
            <li>
              <Link href="/admin" className="block rounded-lg px-3.5 py-2 text-[14px] font-medium text-ink hover:text-brand-ink">
                Admin
              </Link>
            </li>
          )}
        </ul>

        <div className="hidden items-center gap-3 xl:flex">
        <ThemeToggle />
        <Link
          href="/contact"
          className="group hidden shrink-0 items-center gap-4 rounded-full bg-brand py-2 pl-5 pr-2 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-brand-strong xl:inline-flex"
        >Book a consultation
          <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand transition-transform duration-200 group-hover:rotate-45"><ArrowUpRight size={16} /></span>
        </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
        <ThemeToggle />
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((p) => !p)}
          className="inline-flex items-center justify-center rounded-full border border-line p-2 text-ink xl:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`fixed inset-x-0 top-[65px] bottom-0 overflow-y-auto bg-surface transition-opacity duration-200 xl:hidden ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden={!mobileOpen}
      >
        <ul className="flex flex-col gap-1 px-5 pb-28 pt-3 sm:px-8">
          {items.map((item) => (
            <li key={item.label}>
              {item.children ? (
                <>
                  <button
                    type="button"
                    aria-expanded={mobileSub === item.label}
                    onClick={() => setMobileSub(mobileSub === item.label ? null : item.label)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-3.5 text-left text-[15px] font-medium text-ink"
                  >
                    {item.label}
                    <ChevronDown size={18} className={`transition-transform ${mobileSub === item.label ? "rotate-180" : ""}`} />
                  </button>
                  {mobileSub === item.label && (
                    <div className="mb-2 ml-2 border-l-2 border-brand/20 pl-3">
                      {item.children.map((c) => (
                        <Link key={c.href} href={c.href} className="block rounded-lg px-2 py-2.5 text-[14px] text-ink/90 hover:bg-soft">
                          {c.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link href={item.href} className="block rounded-lg px-2 py-3.5 text-[15px] font-medium text-ink hover:bg-soft">
                  {item.label}
                </Link>
              )}
            </li>
          ))}
          {isAdmin && (
            <li>
              <Link href="/admin" className="block rounded-lg px-2 py-3.5 text-[15px] font-medium text-ink">
                Admin
              </Link>
            </li>
          )}
          <li className="pt-4">
            <Link href="/contact" className="flex w-full items-center justify-center rounded-full bg-brand px-5 py-3.5 text-[14.5px] font-semibold text-white">
              Book a consultation
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
