"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Users, ExternalLink, X, ArrowLeft } from "lucide-react";
import { Card, Badge, Field, inputCls, Button, EmptyState, useAdmin, api } from "@/Components/admin/ui";
import type { RoleRow } from "./CareersAdmin";

const TYPES = [["full_time", "Full-time"], ["part_time", "Part-time"], ["contract", "Contract"], ["internship", "Internship"]];
const MODES = [["onsite", "On-site"], ["hybrid", "Hybrid"], ["remote", "Remote"]];
const STATUS = [["draft", "Draft (hidden)"], ["open", "Open (visible, accepting applications)"], ["closed", "Closed (not accepting)"]];

type Form = {
  id?: string;
  position: string;
  slug: string;
  department: string;
  employment_type: string;
  work_mode: string;
  location: string;
  experience_level: string;
  summary: string;
  description: string;
  responsibilities: string;
  requirements: string;
  nice_to_have: string;
  apply_by: string;
  status: string;
};

const blank: Form = {
  position: "", slug: "", department: "", employment_type: "full_time", work_mode: "hybrid", location: "Lahore, Pakistan",
  experience_level: "", summary: "", description: "", responsibilities: "", requirements: "", nice_to_have: "", apply_by: "", status: "draft",
};

const toLines = (a: string[] | null) => (a ?? []).join("\n");
const fromLines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export default function RolesTab({ roles, reload, openApplications }: { roles: RoleRow[]; reload: () => void; openApplications: (id: string) => void }) {
  const { toast, confirm } = useAdmin();
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);

  const edit = (r: RoleRow) =>
    setForm({
      id: r.id, position: r.position, slug: r.slug, department: r.department ?? "", employment_type: r.employment_type, work_mode: r.work_mode,
      location: r.location ?? "", experience_level: r.experience_level ?? "", summary: r.summary ?? "", description: r.description,
      responsibilities: toLines(r.responsibilities), requirements: toLines(r.requirements), nice_to_have: toLines(r.nice_to_have),
      apply_by: r.apply_by ?? "", status: r.status,
    });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    const body = { ...form, responsibilities: fromLines(form.responsibilities), requirements: fromLines(form.requirements), nice_to_have: fromLines(form.nice_to_have) };
    const r = await api("/api/admins/careers", { method: form.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setSaving(false);
    if (r.ok) {
      toast(form.id ? "Role updated." : "Role created.");
      setForm(null);
      reload();
    } else toast(r.error || "Could not save the role.", "error");
  }

  async function setStatus(r: RoleRow, status: string) {
    const res = await api("/api/admins/careers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...r, id: r.id, status }) });
    res.ok ? (toast(`“${r.position}” is now ${status}.`), reload()) : toast(res.error || "Could not update.", "error");
  }

  async function remove(r: RoleRow) {
    const ok = await confirm({
      title: `Delete “${r.position}”?`,
      text: r.applications.total > 0 ? `Its ${r.applications.total} application(s) are kept in the Applications tab. The job page will disappear.` : "The job page will disappear. This cannot be undone.",
      confirmLabel: "Delete role",
      danger: true,
    });
    if (!ok) return;
    const res = await api("/api/admins/careers", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: r.id }) });
    res.ok ? (toast("Role deleted."), reload()) : toast(res.error || "Could not delete.", "error");
  }

  if (form) {
    const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
    return (
      <form onSubmit={save} className="space-y-6">
        <button type="button" onClick={() => setForm(null)} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-ink hover:underline"><ArrowLeft size={15} /> Back to roles</button>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-ink">{form.id ? "Edit role" : "New role"}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Job title" htmlFor="r-title"><input id="r-title" required className={inputCls} value={form.position} onChange={set("position")} placeholder="Flutter Developer" /></Field></div>
            <Field label="Category (team)" htmlFor="r-dept" hint="Used as the filter on the open roles page. Pick one or type a new one.">
              <input id="r-dept" list="r-dept-list" className={inputCls} value={form.department} onChange={set("department")} placeholder="Engineering" />
              <datalist id="r-dept-list">{Array.from(new Set(roles.map((r) => r.department).filter(Boolean))).map((d) => <option key={d} value={d!} />)}</datalist>
            </Field>
            <Field label="Experience level" htmlFor="r-exp"><input id="r-exp" className={inputCls} value={form.experience_level} onChange={set("experience_level")} placeholder="2+ years" /></Field>
            <Field label="Employment type" htmlFor="r-type"><select id="r-type" className={inputCls} value={form.employment_type} onChange={set("employment_type")}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
            <Field label="Work mode" htmlFor="r-mode"><select id="r-mode" className={inputCls} value={form.work_mode} onChange={set("work_mode")}>{MODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
            <Field label="Location" htmlFor="r-loc"><input id="r-loc" className={inputCls} value={form.location} onChange={set("location")} /></Field>
            <Field label="Apply by" htmlFor="r-by" hint="Optional. The role closes itself after this date."><input id="r-by" type="date" className={inputCls} value={form.apply_by} onChange={set("apply_by")} /></Field>
            <div className="sm:col-span-2"><Field label="One-line summary" htmlFor="r-sum" hint="Shown on the roles list."><input id="r-sum" maxLength={300} className={inputCls} value={form.summary} onChange={set("summary")} /></Field></div>
            <div className="sm:col-span-2"><Field label="About the role" htmlFor="r-desc"><textarea id="r-desc" required rows={6} className={inputCls} value={form.description} onChange={set("description")} /></Field></div>
            <Field label="What you will do" htmlFor="r-resp" hint="One point per line."><textarea id="r-resp" rows={6} className={inputCls} value={form.responsibilities} onChange={set("responsibilities")} /></Field>
            <Field label="What we are looking for" htmlFor="r-req" hint="One point per line."><textarea id="r-req" rows={6} className={inputCls} value={form.requirements} onChange={set("requirements")} /></Field>
            <div className="sm:col-span-2"><Field label="Nice to have" htmlFor="r-nice" hint="One point per line. Optional."><textarea id="r-nice" rows={3} className={inputCls} value={form.nice_to_have} onChange={set("nice_to_have")} /></Field></div>
            <Field label="Status" htmlFor="r-status"><select id="r-status" className={inputCls} value={form.status} onChange={set("status")}>{STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
            <Field label="Page address" htmlFor="r-slug" hint="Leave empty to build it from the title."><input id="r-slug" className={inputCls} value={form.slug} onChange={set("slug")} placeholder="flutter-developer" /></Field>
          </div>
        </Card>
        <div className="flex gap-3">
          <Button type="submit" loading={saving}>{form.id ? "Save changes" : "Create role"}</Button>
          <Button type="button" variant="secondary" onClick={() => setForm(null)}>Cancel</Button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-ink/65">Visitors who click an open role land on its page with the application form.</p>
        <Button onClick={() => setForm(blank)}><Plus size={16} /> New role</Button>
      </div>
      {roles.length === 0 ? (
        <EmptyState title="No roles yet" text="Create your first role. Keep it as a draft until you are ready to publish." action={<Button onClick={() => setForm(blank)}><Plus size={16} /> New role</Button>} />
      ) : (
        <ul className="space-y-3">
          {roles.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-ink">{r.position}</h3>
                    <Badge tone={r.status === "open" ? "green" : r.status === "draft" ? "amber" : "gray"}>{r.status === "open" ? "Open" : r.status === "draft" ? "Draft" : "Closed"}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-ink/65">{[r.department, r.location, r.apply_by ? `Apply by ${r.apply_by}` : ""].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => openApplications(r.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink hover:border-brand hover:text-brand-ink">
                    <Users size={14} /> {r.applications.total} applicant{r.applications.total === 1 ? "" : "s"}
                    {r.applications.fresh > 0 && <span className="rounded-full bg-[#e5484d] px-1.5 text-[10px] font-bold text-white">{r.applications.fresh} new</span>}
                  </button>
                  {r.status === "open" && <a href={`/careers/${r.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-brand-ink hover:bg-brand/5"><ExternalLink size={14} /> View</a>}
                  {r.status === "draft" && <Button variant="secondary" onClick={() => setStatus(r, "open")}>Publish</Button>}
                  {r.status === "open" && <Button variant="secondary" onClick={() => setStatus(r, "closed")}>Close</Button>}
                  {r.status === "closed" && <Button variant="secondary" onClick={() => setStatus(r, "open")}>Reopen</Button>}
                  <Button variant="ghost" aria-label={`Edit ${r.position}`} onClick={() => edit(r)}><Pencil size={15} /></Button>
                  <Button variant="ghost" aria-label={`Delete ${r.position}`} className="text-red-600 hover:!bg-red-500/10" onClick={() => remove(r)}><Trash2 size={15} /></Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
