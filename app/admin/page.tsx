import Link from "next/link";
import { Briefcase, Inbox, Package, Users, Eye, EyeOff } from "lucide-react";
import CardArrow from "@/Components/site/CardArrow";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { getSiteSettings, PAGE_META } from "@/lib/siteSettings";
import { PageHeader, Card, Badge } from "@/Components/admin/ui";

export const dynamic = "force-dynamic";

async function count(table: string, f?: (q: any) => any) {
  let q = supabaseAdmin.from(table).select("id", { count: "exact", head: true });
  if (f) q = f(q);
  const { count: c } = await q;
  return c ?? 0;
}

const ago = (d: string) => {
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 60) return `${Math.max(m, 1)} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
};

export default async function AdminHome() {
  const [settings, newApps, msgs7, live, open] = await Promise.all([
    getSiteSettings(),
    count("job_applications", (q) => q.eq("status", "new")),
    count("contacts", (q) => q.gte("created_at", new Date(Date.now() - 7 * 864e5).toISOString())),
    count("products", (q) => q.eq("status", "live")),
    count("opportunities", (q) => q.eq("status", "open")),
  ]);
  const { data: messages } = await supabaseAdmin
    .from("contacts")
    .select("id, full_name, first_name, last_name, company_name, required_service, created_at")
    .order("created_at", { ascending: false })
    .limit(5);
  const { data: apps } = await supabaseAdmin
    .from("job_applications")
    .select("id, full_name, role_title, status, created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  const tiles = [
    { label: "New applications", value: newApps, href: "/admin/careers?tab=applications", icon: Users, hot: newApps > 0 },
    { label: "Messages this week", value: msgs7, href: "/admin/contact", icon: Inbox, hot: false },
    { label: "Live products", value: live, href: "/admin/products", icon: Package, hot: false },
    { label: "Open roles", value: open, href: "/admin/careers", icon: Briefcase, hot: false },
  ];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="What needs your attention today." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="group rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md">
            <div className="flex items-center justify-between">
              <t.icon size={20} className="text-brand-ink" />
              {t.hot && <span className="h-2.5 w-2.5 rounded-full bg-[#e5484d]" aria-label="needs attention" />}
            </div>
            <p className="mt-4 text-3xl font-semibold text-ink">{t.value}</p>
            <p className="mt-1 text-sm text-ink/65">{t.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink">Latest messages</h2>
            <Link href="/admin/contact" className="group inline-flex items-center gap-1 text-sm font-medium text-brand-ink hover:underline">View all <CardArrow size={14} /></Link>
          </div>
          {(messages ?? []).length === 0 ? (
            <p className="py-6 text-center text-sm text-ink/60">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {messages!.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{m.full_name || `${m.first_name ?? ""} ${m.last_name ?? ""}`.trim() || "Unknown"}</p>
                    <p className="truncate text-xs text-ink/60">{[m.company_name, m.required_service].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className="shrink-0 text-xs text-ink/55">{ago(m.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink">Latest applications</h2>
            <Link href="/admin/careers?tab=applications" className="group inline-flex items-center gap-1 text-sm font-medium text-brand-ink hover:underline">View all <CardArrow size={14} /></Link>
          </div>
          {(apps ?? []).length === 0 ? (
            <p className="py-6 text-center text-sm text-ink/60">No applications yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {apps!.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{a.full_name}</p>
                    <p className="truncate text-xs text-ink/60">{a.role_title}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {a.status === "new" && <Badge tone="blue">New</Badge>}
                    <span className="text-xs text-ink/55">{ago(a.created_at)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-ink">Pages on the website</h2>
          <Link href="/admin/settings" className="group inline-flex items-center gap-1 text-sm font-medium text-brand-ink hover:underline">Manage <CardArrow size={14} /></Link>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {PAGE_META.map((p) => {
            const on = settings.pages[p.key];
            return (
              <li key={p.key} className="flex items-center justify-between rounded-xl border border-line px-4 py-3">
                <span className="text-sm font-medium text-ink">{p.label}</span>
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${on ? "text-emerald-700" : "text-ink/50"}`}>
                  {on ? <Eye size={14} /> : <EyeOff size={14} />} {on ? "Visible" : "Hidden"}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
