"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Star, Trash2, Download, Mail, Phone, ChevronDown, Check } from "lucide-react";
import { Smooth, motion, smoothItem } from "@/Components/admin/Motion";
import { PageHeader, Badge, inputCls, Button, EmptyState, Spinner, useAdmin, api } from "@/Components/admin/ui";

type ContactRow = {
  id: string;
  source: string;
  solution_title?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  email: string;
  company_name?: string | null;
  phone?: string | null;
  country?: string | null;
  business_type?: string | null;
  team_size?: string | null;
  required_service?: string | null;
  details?: string | null;
  is_highlighted?: boolean;
  is_read?: boolean;
  created_at: string;
};

const nameOf = (c: ContactRow) => c.full_name || `${c.first_name ?? ""} ${c.last_name ?? ""}`.trim() || "Unknown";
const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function AdminContactPage() {
  const { toast, confirm } = useAdmin();
  const [rows, setRows] = useState<ContactRow[] | null>(null);
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<"all" | "unread" | "starred">("all");
  const [service, setService] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await api<ContactRow[]>("/api/admins/contacts-get");
    if (r.ok) setRows(Array.isArray(r.data) ? r.data : []);
    else {
      setRows([]);
      toast(r.error || "Could not load messages.", "error");
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const services = useMemo(() => Array.from(new Set((rows ?? []).map((r) => r.required_service).filter(Boolean))) as string[], [rows]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return (rows ?? []).filter(
      (r) =>
        (only === "all" || (only === "starred" ? r.is_highlighted : !r.is_read)) &&
        (service === "all" || r.required_service === service) &&
        (!s || [nameOf(r), r.email, r.company_name ?? "", r.phone ?? "", r.details ?? ""].some((v) => v.toLowerCase().includes(s)))
    );
  }, [rows, q, only, service]);

  async function star(c: ContactRow) {
    setRows((rs) => rs!.map((r) => (r.id === c.id ? { ...r, is_highlighted: !c.is_highlighted } : r)));
    const r = await api("/api/admins/contacts-toggle-highlight", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, is_highlighted: !c.is_highlighted }) });
    if (!r.ok) {
      toast(r.error || "Could not update.", "error");
      load();
    }
  }

  async function markRead(c: ContactRow) {
    setRows((rs) => rs!.map((r) => (r.id === c.id ? { ...r, is_read: !c.is_read } : r)));
    const r = await api("/api/admins/contacts-read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, is_read: !c.is_read }) });
    if (!r.ok) {
      toast(r.error || "Could not update.", "error");
      load();
    } else window.dispatchEvent(new Event("admin-counts"));
  }

  async function remove(c: ContactRow) {
    const ok = await confirm({ title: `Delete the message from ${nameOf(c)}?`, text: "This cannot be undone.", confirmLabel: "Delete", danger: true });
    if (!ok) return;
    const r = await api("/api/admins/contacts-delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) });
    if (r.ok) {
      toast("Message deleted.");
      window.dispatchEvent(new Event("admin-counts"));
      setRows((rs) => rs!.filter((x) => x.id !== c.id));
    } else toast(r.error || "Could not delete.", "error");
  }

  function exportCsv() {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const head = ["Date", "Name", "Company", "Email", "Phone", "Country", "Business type", "Team size", "Help with", "Details"];
    const lines = filtered.map((c) => [c.created_at, nameOf(c), c.company_name, c.email, c.phone, c.country, c.business_type, c.team_size, c.required_service, c.details]);
    const csv = [head, ...lines].map((r) => r.map(esc).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `messages-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!rows) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle="Consultation requests sent from the website."
        actions={<Button variant="secondary" onClick={exportCsv} disabled={filtered.length === 0}><Download size={15} /> Export CSV</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
          <input aria-label="Search messages" className={`${inputCls} pl-10`} placeholder="Search name, company, email or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select aria-label="Filter by topic" className={`${inputCls} lg:w-60`} value={service} onChange={(e) => setService(e.target.value)}>
          <option value="all">All topics</option>
          {services.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="flex rounded-lg border border-line bg-surface p-1" role="group" aria-label="Show">
          {(["all", "unread", "starred"] as const).map((o) => (
            <button key={o} onClick={() => setOnly(o)} aria-pressed={only === o} className={`rounded-md px-4 py-1.5 text-sm font-medium ${only === o ? "bg-brand text-white" : "text-ink"}`}>{o === "all" ? "All" : o === "unread" ? "Unread" : "Starred"}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={rows.length === 0 ? "No messages yet" : "Nothing matches"} text={rows.length === 0 ? "When someone books a consultation it will appear here." : "Try another search or filter."} />
      ) : (
        <ul className="space-y-3">
          <Smooth>
          {filtered.map((c) => {
            const open = openId === c.id;
            return (
              <motion.li key={c.id} {...smoothItem} className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
                <div className="flex items-center gap-2 px-3 py-3 sm:px-4">
                  <button type="button" aria-label={c.is_highlighted ? "Remove star" : "Star message"} aria-pressed={!!c.is_highlighted} onClick={() => star(c)} className="rounded-lg p-2 hover:bg-soft">
                    <Star size={18} className={c.is_highlighted ? "fill-amber-400 text-amber-400" : "text-ink/25"} />
                  </button>
                  <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : c.id)} className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left">
                    <div className="min-w-0">
                      <p className={`truncate text-ink ${c.is_read ? "font-medium" : "font-semibold"}`}>{!c.is_read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-brand align-middle" aria-label="Unread" />}{nameOf(c)}{c.company_name && <span className="font-normal text-ink/65"> · {c.company_name}</span>}</p>
                      <p className="truncate text-sm text-ink/60">{[c.required_service, c.country, when(c.created_at)].filter(Boolean).join(" · ")}</p>
                    </div>
                    <ChevronDown size={18} className={`shrink-0 text-ink/50 transition-transform ${open ? "rotate-180" : ""}`} />
                  </button>
                  <button type="button" onClick={() => markRead(c)} aria-pressed={!!c.is_read} title={c.is_read ? "Mark as unread" : "Mark as read"} className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${c.is_read ? "border-line text-ink/55 hover:bg-soft" : "border-brand bg-brand text-white hover:bg-brand-strong"}`}>
                    <Check size={13} aria-hidden /> Read
                  </button>
                </div>
                {open && (
                  <div className="space-y-4 border-t border-line bg-page px-5 py-5">
                    <div className="flex flex-wrap gap-2">
                      <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-brand-ink hover:border-brand"><Mail size={14} /> {c.email}</a>
                      {c.phone && <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-brand-ink hover:border-brand"><Phone size={14} /> {c.phone}</a>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {c.business_type && <Badge>{c.business_type}</Badge>}
                      {c.team_size && <Badge>Team {c.team_size}</Badge>}
                      {c.country && <Badge>{c.country}</Badge>}
                      {c.required_service && <Badge tone="green">{c.required_service}</Badge>}
                      {c.solution_title && <Badge tone="blue">{c.solution_title}</Badge>}
                    </div>
                    {c.details && <p className="whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed text-ink/85">{c.details}</p>}
                    <div className="flex justify-end">
                      <Button variant="ghost" className="text-red-600 hover:!bg-red-500/10" onClick={() => remove(c)}><Trash2 size={15} /> Delete</Button>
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
