"use client";
import FileDrop from "@/Components/admin/FileDrop";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, ExternalLink, Save } from "lucide-react";
import { DEFAULT_SETTINGS, type CareersSettings } from "@/lib/siteSettingsShared";
import { Card, Field, inputCls, Button, Spinner, useAdmin, api } from "@/Components/admin/ui";

export default function PageContentTab() {
  const { toast } = useAdmin();
  const [c, setC] = useState<CareersSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      const r = await api<{ careers: CareersSettings }>("/api/admins/settings");
      setC(r.ok && r.data ? r.data.careers : DEFAULT_SETTINGS.careers);
      if (!r.ok) toast(r.error || "Could not load page content.", "error");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!c) return <Spinner />;

  const upd = (patch: Partial<CareersSettings>) => setC({ ...c, ...patch });

  async function save() {
    setSaving(true);
    const r = await api("/api/admins/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ careers: c }) });
    setSaving(false);
    r.ok ? toast("Careers page updated. It goes live within a minute.") : toast(r.error || "Could not save.", "error");
  }

  async function upload(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admins/upload", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok || !j.success) throw new Error(j.error || "Upload failed.");
      setC((cur) => (cur ? { ...cur, culture_images: [...cur.culture_images, { url: j.url, alt: "" }] } : cur));
      toast("Photo uploaded. Remember to save.", "info");
    } catch (e: any) {
      toast(e?.message || "Upload failed.", "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/65">Everything below appears on the public Careers page, in the same order.</p>
        <div className="flex gap-2">
          <a href="/careers" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-ink hover:bg-soft">Preview <ExternalLink size={14} /></a>
          <Button onClick={save} loading={saving}><Save size={15} /> Save page</Button>
        </div>
      </div>

      <Card>
        <h2 className="mb-4 font-semibold text-ink">1. Top of the page</h2>
        <div className="grid gap-4">
          <Field label="Headline"><input className={inputCls} value={c.hero.headline} onChange={(e) => upd({ hero: { ...c.hero, headline: e.target.value } })} /></Field>
          <Field label="Short intro"><textarea rows={3} className={inputCls} value={c.hero.subheadline} onChange={(e) => upd({ hero: { ...c.hero, subheadline: e.target.value } })} /></Field>
          <Field label="Button text"><input className={inputCls} value={c.hero.button_label} onChange={(e) => upd({ hero: { ...c.hero, button_label: e.target.value } })} /></Field>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold text-ink">2. Open roles section</h2>
        <div className="grid gap-4">
          <Field label="Section title"><input className={inputCls} value={c.roles_title} onChange={(e) => upd({ roles_title: e.target.value })} /></Field>
          <Field label="Message when there are no open roles"><textarea rows={2} className={inputCls} value={c.roles_empty} onChange={(e) => upd({ roles_empty: e.target.value })} /></Field>
        </div>
        <p className="mt-3 text-xs text-ink/60">The roles themselves are managed in the Roles tab.</p>
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold text-ink">3. Hiring process</h2>
        <Field label="Section title"><input className={inputCls} value={c.process_title} onChange={(e) => upd({ process_title: e.target.value })} /></Field>
        <div className="mt-4 space-y-3">
          {c.process.map((p, i) => (
            <div key={i} className="grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-[32px_1fr_auto]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">{i + 1}</span>
              <div className="space-y-2">
                <input aria-label="Step title" className={inputCls} value={p.title} onChange={(e) => upd({ process: c.process.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} placeholder="Step title" />
                <textarea aria-label="Step description" rows={2} className={inputCls} value={p.description} onChange={(e) => upd({ process: c.process.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })} placeholder="What happens in this step" />
              </div>
              <Button variant="ghost" aria-label="Remove step" className="self-start text-red-600 hover:!bg-red-500/10" onClick={() => upd({ process: c.process.filter((_, j) => j !== i) })}><Trash2 size={15} /></Button>
            </div>
          ))}
          <Button variant="secondary" onClick={() => upd({ process: [...c.process, { title: "", description: "" }] })}><Plus size={15} /> Add a step</Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold text-ink">4. Life at the company (photos)</h2>
        <p className="mb-4 text-sm text-ink/65">This section only appears when you add at least one photo. Use real photos of your team and office.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Section title"><input className={inputCls} value={c.culture_title} onChange={(e) => upd({ culture_title: e.target.value })} /></Field>
          <Field label="Subtitle"><input className={inputCls} value={c.culture_subtitle} onChange={(e) => upd({ culture_subtitle: e.target.value })} /></Field>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {c.culture_images.map((img, i) => (
            <div key={img.url + i} className="rounded-xl border border-line p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" className="h-32 w-full rounded-lg object-cover" />
              <input aria-label="Photo description" className={`${inputCls} mt-2`} placeholder="Describe the photo" value={img.alt} onChange={(e) => upd({ culture_images: c.culture_images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)) })} />
              <Button variant="ghost" className="mt-1 text-red-600 hover:!bg-red-500/10" onClick={() => upd({ culture_images: c.culture_images.filter((_, j) => j !== i) })}><Trash2 size={14} /> Remove</Button>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <FileDrop accept="image/jpeg,image/png,image/webp" busy={uploading} title="Drag and drop a photo here" hint="JPG, PNG or WebP, up to 5 MB. Or click to browse." onFile={upload} />
        </div>
      </Card>

      <div className="flex justify-end"><Button onClick={save} loading={saving}><Save size={15} /> Save page</Button></div>
    </div>
  );
}
