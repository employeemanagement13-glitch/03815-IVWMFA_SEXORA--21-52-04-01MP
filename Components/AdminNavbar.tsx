"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/Components/theme/ThemeToggle";
import BrandLogo from "@/Components/theme/BrandLogo";
import { usePathname } from "next/navigation";
import { Briefcase, ExternalLink, FileText, Inbox, LayoutDashboard, LayoutGrid, Menu, Newspaper, Package, Quote, Settings, X } from "lucide-react";

type Counts = { applications: number; messages: number };
type Item = { label: string; href: string; icon: React.ElementType; exact?: boolean; badge?: keyof Counts };

const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Overview", items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true }] },
  {
    title: "Inbox",
    items: [
      { label: "Messages", href: "/admin/contact", icon: Inbox, badge: "messages" },
      { label: "Careers", href: "/admin/careers", icon: Briefcase, badge: "applications" },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Services", href: "/admin/services", icon: LayoutGrid },
      { label: "Products", href: "/admin/products", icon: Package },
      { label: "Blogs", href: "/admin/blogs", icon: Newspaper },
      { label: "Publications", href: "/admin/publications", icon: FileText },
      { label: "Testimonials", href: "/admin/testimonials", icon: Quote },
    ],
  },
  { title: "System", items: [{ label: "Settings", href: "/admin/settings", icon: Settings }] },
];

/** Admin navigation: a fixed sidebar on large screens, a slide-in drawer on small ones. */
export default function AdminNavbar() {
  const pathname = usePathname() || "";
  const [open, setOpen] = useState(false);
  const [counts, setCounts] = useState<Counts>({ applications: 0, messages: 0 });

  useEffect(() => {
    let off = false;
    const load = () =>
      fetch("/api/admins/stats", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => !off && d?.data && setCounts({ applications: d.data.newApplications ?? 0, messages: d.data.unreadMessages ?? 0 }))
        .catch(() => {});
    load();
    // Pages fire this after changing something that has a number in the sidebar.
    window.addEventListener("admin-counts", load);
    return () => {
      off = true;
      window.removeEventListener("admin-counts", load);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  const active = (l: Item) => (l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(l.href + "/"));

  const menu = (
    <>
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-line px-5">
        <Link href="/admin" aria-label="Admin dashboard" className="flex items-center gap-2.5">
          <BrandLogo className="h-8 w-auto" priority />
          <span className="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-ink">Admin</span>
        </Link>
      </div>
      <nav aria-label="Admin" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">{g.title}</p>
            <ul className="space-y-1">
              {g.items.map((l) => {
                const on = active(l);
                const n = l.badge ? counts[l.badge] : 0;
                return (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={on ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${on ? "bg-brand text-white" : "text-ink/80 hover:bg-soft hover:text-ink"}`}
                    >
                      <l.icon size={18} aria-hidden />
                      <span className="flex-1">{l.label}</span>
                      {n > 0 && (
                        <span className={`min-w-[20px] rounded-full px-1.5 text-center text-[11px] font-bold leading-5 ${on ? "bg-white text-brand" : "bg-[#e5484d] text-white"}`}>{n > 99 ? "99+" : n}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="shrink-0 space-y-3 border-t border-line p-3">
        <div className="flex justify-center"><ThemeToggle /></div>
        <Link href="/" target="_blank" className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand-ink">
          View website <ExternalLink size={15} aria-hidden />
        </Link>
      </div>
    </>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-surface lg:flex">{menu}</aside>

      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Link href="/admin" aria-label="Admin dashboard">
          <BrandLogo className="h-8 w-auto" priority />
        </Link>
        <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="rounded-lg p-2 text-ink hover:bg-soft">
          <Menu size={22} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 lg:hidden" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <aside className="relative flex h-full w-64 flex-col bg-surface shadow-2xl">
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-2 top-4 rounded-lg p-1.5 text-ink hover:bg-soft">
              <X size={20} />
            </button>
            {menu}
          </aside>
        </div>
      )}
    </>
  );
}
