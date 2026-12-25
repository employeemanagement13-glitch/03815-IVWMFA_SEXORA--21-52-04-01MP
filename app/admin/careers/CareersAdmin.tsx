"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Pencil, Trash2, Download, ExternalLink, Star, ArrowLeft, Search } from "lucide-react";
import { Smooth, motion, smoothItem } from "@/Components/admin/Motion";
import { PageHeader, Card, Badge, Field, inputCls, Button, EmptyState, Spinner, useAdmin, api } from "@/Components/admin/ui";
import RolesTab from "./RolesTab";
import PageContentTab from "./PageContentTab";

export type RoleRow = {
  id: string;
  slug: string;
  position: string;
  summary: string | null;
  description: string;
  department: string | null;
  employment_type: string;
  work_mode: string;
  location: string | null;
  experience_level: string | null;
  responsibilities: string[] | null;
  requirements: string[] | null;
  nice_to_have: string[] | null;
  apply_by: string | null;
  status: "open" | "closed" | "draft";
  link: string | null;
  created_at: string;
  applications: { total: number; fresh: number };
};

export type AppRow = {
  id: string;
  opportunity_id: string | null;
  role_title: string;
  full_name: string;
  email: string;
  phone: string;
  location: string | null;
  resume_url: string;
  linkedin_url: string | null;
  portfolio_url: string | null;
  availability: string | null;
  cover_note: string | null;
  status: string;
  rating: number | null;
  admin_notes: string | null;
  created_at: string;
};

const TABS = [
  { id: "roles", label: "Roles" },
  { id: "applications", label: "Applications" },
  { id: "content", label: "Page content" },
] as const;

export const STATUS_OPTIONS = ["new", "reviewing", "shortlisted", "interview", "offer", "hired", "rejected"];
const statusTone = (s: string) =>
  ({ new: "blue", reviewing: "gray", shortlisted: "green", interview: "green", offer: "green", hired: "green", rejected: "red" }[s] ?? "gray") as "blue" | "gray" | "green" | "red";

export default function CareersAdmin() {
  const router = useRouter();
  const sp = useSearchParams();
  const tab = (TABS.find((t) => t.id === sp.get("tab"))?.id ?? "roles") as (typeof TABS)[number]["id"];
  const { toast } = useAdmin();

  const [roles, setRoles] = useState<RoleRow[] | null>(null);
  const [apps, setApps] = useState<AppRow[] | null>(null);

  const loadRoles = useCallback(async () => {
    const r = await api<RoleRow[]>("/api/admins/careers");
    r.ok ? setRoles(r.data ?? []) : (setRoles([]), toast(r.error || "Could not load roles.", "error"));
  }, [toast]);
  const loadApps = useCallback(async () => {
    const r = await api<AppRow[]>("/api/admins/applications");
    r.ok ? setApps(r.data ?? []) : (setApps([]), toast(r.error || "Could not load applications.", "error"));
  }, [toast]);

  useEffect(() => {
    loadRoles();
    loadApps();
  }, [loadRoles, loadApps]);

  const fresh = apps?.filter((a) => a.status === "new").length ?? 0;
  const go = (t: string, extra = "") => router.replace(`/admin/careers?tab=${t}${extra}`);

  return (
    <div>
      <PageHeader title="Careers" subtitle="Post roles, review applications and edit what the public Careers page says." />

      <div role="tablist" aria-label="Careers sections" className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-line bg-soft p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => go(t.id)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${tab === t.id ? "bg-surface text-brand-ink shadow-sm" : "text-ink/75 hover:text-brand-ink"}`}
          >
            {t.label}
            {t.id === "applications" && fresh > 0 && <span className="ml-2 rounded-full bg-[#e5484d] px-1.5 py-0.5 text-[10px] font-bold text-white">{fresh}</span>}
          </button>
        ))}
      </div>

      {tab === "roles" && (roles ? <RolesTab roles={roles} reload={loadRoles} openApplications={(id) => go("applications", `&role=${id}`)} /> : <Spinner />)}
      {tab === "applications" && (apps && roles ? <ApplicationsTab apps={apps} roles={roles} reload={() => { loadApps(); loadRoles(); }} initialRole={sp.get("role") ?? ""} /> : <Spinner />)}
      {tab === "content" && <PageContentTab />}
    </div>
  );
}

/* ------------------------------------------------------------------ applications */

function Stars({ value, onChange }: { value: number | null; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-0.5" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => onChange(value === n ? 0 : n)} className="p-0.5">
          <Star size={18} className={n <= (value ?? 0) ? "fill-amber-400 text-amber-400" : "text-ink/25"} />
        </button>
      ))}
    </div>
  );
}

const dt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function ApplicationsTab({ apps, roles, reload, initialRole }: { apps: AppRow[]; roles: RoleRow[]; reload: () => void; initialRole: string }) {
  const { toast, confirm } = useAdmin();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [role, setRole] = useState(initialRole || "all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return apps.filter(
      (a) =>
        (status === "all" || a.status === status) &&
        (role === "all" || (role === "open" ? a.opportunity_id === null : a.opportunity_id === role)) &&
        (!s || [a.full_name, a.email, a.role_title, a.location ?? ""].some((v) => v.toLowerCase().includes(s)))
    );
  }, [apps, q, status, role]);

  const [local, setLocal] = useState<Record<string, Partial<AppRow>>>({});
  const view = (a: AppRow) => ({ ...a, ...(local[a.id] ?? {}) });

  async function patch(id: string, body: Record<string, unknown>) {
    setLocal((l) => ({ ...l, [id]: { ...(l[id] ?? {}), ...body } }));
    const r = await api("/api/admins/applications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...body }) });
    if (!r.ok) {
      toast(r.error || "Could not save.", "error");
      reload();
    } else if ("status" in body) reload();
  }

  async function remove(a: AppRow) {
    const ok = await confirm({ title: `Delete ${a.full_name}'s application?`, text: "This permanently removes the application and cannot be undone.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    const r = await api("/api/admins/applications", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: a.id }) });
    if (r.ok) {
      toast("Application deleted.");
      reload();
    } else toast(r.error || "Could not delete.", "error");
  }

  function exportCsv() {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Date", "Role", "Name", "Email", "Phone", "Location", "Resume", "LinkedIn", "Portfolio", "Availability", "Status", "Rating", "Note", "Admin notes"];
    const rows = filtered.map((a) => [a.created_at, a.role_title, a.full_name, a.email, a.phone, a.location, a.resume_url, a.linkedin_url, a.portfolio_url, a.availability, a.status, a.rating, a.cover_note, a.admin_notes]);
    const csv = [head, ...rows].map((r) => r.map(esc).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const el = document.createElement("a");
    el.href = url;
    el.download = `applications-${new Date().toISOString().slice(0, 10)}.csv`;
    el.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
          <input aria-label="Search applications" className={`${inputCls} pl-10`} placeholder="Search name, email or role" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select aria-label="Filter by role" className={`${inputCls} lg:w-56`} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="all">All roles</option>
          <option value="open">Open applications</option>
          {roles.map((r) => (
            <option key={r.id} value={r.id}>{r.position}</option>
          ))}
        </select>
        <select aria-label="Filter by status" className={`${inputCls} lg:w-44`} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
        <Button variant="secondary" onClick={exportCsv} disabled={filtered.length === 0}><Download size={15} /> Export CSV</Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={apps.length === 0 ? "No applications yet" : "Nothing matches these filters"} text={apps.length === 0 ? "Applications from the Careers page will appear here." : "Try a different search or filter."} />
      ) : (
        <ul className="space-y-3">
          <Smooth>
          {filtered.map((raw) => {
            const a = view(raw);
            const open = openId === a.id;
            return (
              <motion.li key={a.id} {...smoothItem} className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
                <button type="button" onClick={() => setOpenId(open ? null : a.id)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-page">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{a.full_name}</p>
                    <p className="truncate text-sm text-ink/65">{a.role_title} · {dt(a.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    {a.rating ? <span className="hidden items-center gap-1 text-sm text-amber-600 sm:flex"><Star size={14} className="fill-amber-400 text-amber-400" />{a.rating}</span> : null}
                    <Badge tone={statusTone(a.status)}>{a.status[0].toUpperCase() + a.status.slice(1)}</Badge>
                  </div>
                </button>

                {open && (
                  <div className="space-y-5 border-t border-line bg-page px-5 py-5">
                    <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                      <div><dt className="text-xs font-semibold uppercase tracking-wide text-ink/55">Email</dt><dd><a className="text-brand-ink hover:underline" href={`mailto:${a.email}`}>{a.email}</a></dd></div>
                      <div><dt className="text-xs font-semibold uppercase tracking-wide text-ink/55">Phone</dt><dd><a className="text-brand-ink hover:underline" href={`tel:${a.phone}`}>{a.phone}</a></dd></div>
                      <div><dt className="text-xs font-semibold uppercase tracking-wide text-ink/55">Location</dt><dd>{a.location || "—"}</dd></div>
                      <div><dt className="text-xs font-semibold uppercase tracking-wide text-ink/55">Can start</dt><dd>{a.availability || "—"}</dd></div>
                    </dl>
                    <div className="flex flex-wrap gap-2">
                      {[{ l: "CV / resume", u: a.resume_url }, { l: "LinkedIn", u: a.linkedin_url }, { l: "Portfolio", u: a.portfolio_url }].filter((x) => x.u).map((x) => (
                        <a key={x.l} href={x.u!} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-brand-ink hover:border-brand">
                          {x.l} <ExternalLink size={13} />
                        </a>
                      ))}
                    </div>
                    {a.cover_note && <p className="whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed text-ink/85">{a.cover_note}</p>}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Status">
                        <select className={inputCls} value={a.status} onChange={(e) => patch(a.id, { status: e.target.value })}>
                          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
                        </select>
                      </Field>
                      <Field label="Rating"><Stars value={a.rating} onChange={(n) => patch(a.id, { rating: n })} /></Field>
                    </div>
                    <Field label="Private notes" hint="Only admins see these. Saved when you click away.">
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={notes[a.id] ?? a.admin_notes ?? ""}
                        onChange={(e) => setNotes((n) => ({ ...n, [a.id]: e.target.value }))}
                        onBlur={() => notes[a.id] !== undefined && notes[a.id] !== (a.admin_notes ?? "") && patch(a.id, { admin_notes: notes[a.id] })}
                      />
                    </Field>
                    <div className="flex justify-end">
                      <Button variant="ghost" className="text-red-600 hover:!bg-red-500/10" onClick={() => remove(raw)}><Trash2 size={15} /> Delete application</Button>
                    </div>
                  </div>
                )}
              </motion.li>
            );
          })}
          </Smooth>
        </ul>
      )}
    </div>
  );
}
