"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Edit2, ExternalLink, Plus, Trash2 } from "lucide-react";
import { api, Button, Card, EmptyState, Field, inputCls, PageHeader, Spinner, useAdmin } from "@/Components/admin/ui";
import { Smooth, motion, smoothItem } from "@/Components/admin/Motion";
import type { ServicePage } from "@/lib/siteContent";
import FileDrop from "@/Components/admin/FileDrop";
import IconInput from "@/Components/admin/IconInput";
import { uploadMedia } from "@/Components/admin/upload";
import ServiceIllustration from "@/Components/site/ServiceIllustration";

const ART = [
  ["mobile-erp", "Phone app"],
  ["retail-pos-systems", "Point of sale"],
  ["ai-automation-agents", "AI and automation"],
  ["custom-saas-development", "Web application"],
] as const;

const blank = (): ServicePage => ({
  slug: "", art: "custom-saas-development", name: "", icon: "Check", hook: "", cardText: "", cardCta: "", overviewText: "",
  seo: { title: "", description: "" },
  hero: { headline: "", subheadline: "", primary: { label: "Book a free consultation", href: "/contact" } },
  youGetTitle: "What you get", youGet: [],
  closing: { headline: "Let's talk about your business.", button: { label: "Book a free consultation", href: "/contact" } },
});

const slugify = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** One labelled text box. */
function T({ label, value, onChange, hint, rows, max }: { label: string; value?: string; onChange: (v: string) => void; hint?: string; rows?: number; max?: number }) {
  return (
    <Field label={label} hint={hint}>
      {rows ? (
        <textarea aria-label={label} rows={rows} className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input aria-label={label} maxLength={max} className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

/** A list of small repeating entries: cards, steps, roles, questions. */
function Rows({ title, items, fields, onChange }: { title: string; items: Record<string, string | undefined>[]; fields: [string, string, boolean?][]; onChange: (v: any[]) => void }) {
  const patch = (i: number, k: string, v: string) => onChange(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <Card>
      <h2 className="mb-4 font-semibold text-ink">{title}</h2>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="flex gap-3 rounded-xl border border-line p-4">
            <div className="flex-1 space-y-2">
              {fields.map(([k, label, long]) =>
                k === "icon" ? (
                  <IconInput key={k} value={item[k]} onChange={(v) => patch(i, k, v)} />
                ) : long ? (
                  <textarea key={k} aria-label={label} placeholder={label} rows={2} className={inputCls} value={item[k] ?? ""} onChange={(e) => patch(i, k, e.target.value)} />
                ) : (
                  <input key={k} aria-label={label} placeholder={label} className={inputCls} value={item[k] ?? ""} onChange={(e) => patch(i, k, e.target.value)} />
                ),
              )}
            </div>
            <Button type="button" variant="ghost" aria-label="Remove" className="self-start text-red-600 hover:!bg-red-500/10" onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 size={15} /></Button>
          </div>
        ))}
        <Button type="button" variant="secondary" onClick={() => onChange([...items, {}])}><Plus size={15} /> Add</Button>
      </div>
    </Card>
  );
}

export default function AdminServicesPage() {
  const { toast, confirm } = useAdmin();
  const [list, setList] = useState<ServicePage[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [edit, setEdit] = useState<{ index: number; s: ServicePage } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api<ServicePage[]>("/api/admins/services", { cache: "no-store" }).then((r) => {
      if (!r.ok || !Array.isArray(r.data)) {
        setFailed(true);
        toast(r.error || "Could not load the services.", "error");
      }
      setList(Array.isArray(r.data) ? r.data : []);
    });
  }, [toast]);

  if (!list) return <Spinner />;

  async function persist(items: ServicePage[], done: string) {
    setSaving(true);
    const r = await api<ServicePage[]>("/api/admins/services", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) });
    setSaving(false);
    if (!r.ok || !Array.isArray(r.data)) {
      toast(r.error || "Could not save.", "error");
      return false;
    }
    setList(r.data);
    toast(done);
    return true;
  }

  async function remove(i: number) {
    const s = list![i];
    if (!(await confirm({ title: `Delete “${s.name}”?`, text: "Its page and card disappear from the website. This cannot be undone.", confirmLabel: "Delete service", danger: true }))) return;
    await persist(list!.filter((_, j) => j !== i), "Service deleted.");
  }

  function move(i: number, d: -1 | 1) {
    const next = [...list!];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    persist(next, "Order saved.");
  }

  if (edit) {
    const s = edit.s;
    const isNew = edit.index < 0;
    const set = (p: Partial<ServicePage>) => setEdit({ ...edit, s: { ...s, ...p } });
    const hero = (p: Partial<ServicePage["hero"]>) => set({ hero: { ...s.hero, ...p } });
    const closing = (p: Partial<ServicePage["closing"]>) => set({ closing: { ...s.closing, ...p } });
    const story = { title: "Picture this", paragraphs: [], ...s.story };
    const problem = { title: "", text: "", points: [], ...s.problem };
    const lines = (v: string) => v.split("\n");

    async function upload(file: File) {
      setUploading(true);
      try {
        const url = await uploadMedia(file, "services", s.slug);
        setEdit((cur) => cur && { ...cur, s: { ...cur.s, media: url } });
        toast("Uploaded. Save the service to publish it.", "info");
      } catch (e: any) {
        toast(e?.message || "Upload failed.", "error");
      } finally {
        setUploading(false);
      }
    }

    async function submit(e: React.FormEvent) {
      e.preventDefault();
      const next = isNew ? [...list!, s] : list!.map((x, j) => (j === edit!.index ? s : x));
      if (await persist(next, isNew ? "Service added." : "Saved. The website is updated.")) setEdit(null);
    }

    return (
      <form onSubmit={submit} className="space-y-6">
        <button type="button" onClick={() => setEdit(null)} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-brand-ink hover:underline"><ArrowLeft size={15} /> Back to services</button>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-ink">{isNew ? "New service" : "Edit service"}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <T label="Name" max={80} value={s.name} onChange={(v) => set({ name: v, ...(isNew ? { slug: slugify(v) } : {}) })} />
            <Field label="Page address" hint={isNew ? "Built from the name. You can change it now, not later." : "Cannot change, so existing links keep working."}>
              <input aria-label="Page address" className={inputCls} disabled={!isNew} value={s.slug} onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} />
            </Field>
            <Field label="Icon" hint="Type a Lucide icon name, for example Smartphone, Store or Bot.">
              <IconInput label="Icon name" value={s.icon} onChange={(v) => set({ icon: v })} />
            </Field>
            <Field label="Built-in illustration" hint="Used when nothing is uploaded.">
              <select aria-label="Built-in illustration" className={inputCls} value={s.art || s.slug} onChange={(e) => set({ art: e.target.value })}>
                {ART.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <T label="Menu line" max={160} hint="Short line under the name in the top menu." value={s.hook} onChange={(v) => set({ hook: v })} />
            <T label="Explore button text" max={40} hint="The button on this service's card. Empty uses “Explore” and the name." value={s.cardCta} onChange={(v) => set({ cardCta: v })} />
            <div className="sm:col-span-2"><T label="Card text" rows={2} value={s.cardText} onChange={(v) => set({ cardText: v })} /></div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-1 font-semibold text-ink">Picture, GIF or video</h2>
          <p className="mb-4 text-xs text-ink/60">Shown on the home page, the services page and this service’s page. Smaller files load faster: GIF up to 15 MB, video up to 50 MB.</p>
          {!s.media && (
            <div className="mb-3 max-w-sm">
              <p className="mb-1.5 text-xs font-medium text-ink/70">Showing now (built-in illustration)</p>
              <div className="aspect-[5/3] overflow-hidden rounded-xl border border-line"><ServiceIllustration slug={s.art || s.slug} className="h-full w-full" /></div>
            </div>
          )}
          <FileDrop accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" busy={uploading} value={s.media ?? null} title="Drag and drop a picture, GIF or video here" onFile={upload} onRemove={() => set({ media: undefined })} />
          {s.media && <p className="mt-2 text-xs text-ink/60">Remove it with the cross to go back to the built-in illustration.</p>}
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold text-ink">Top of the service page</h2>
          <div className="grid gap-4">
            <T label="Headline" value={s.hero.headline} onChange={(v) => hero({ headline: v })} />
            <T label="Text under the headline" rows={3} value={s.hero.subheadline} onChange={(v) => hero({ subheadline: v })} />
            <T label="Button text" value={s.hero.primary.label} onChange={(v) => hero({ primary: { ...s.hero.primary, label: v } })} />
            <T label="WhatsApp button text" hint="Leave empty to hide it." value={s.hero.secondary?.label} onChange={(v) => hero({ secondary: { href: "#whatsapp", ...s.hero.secondary, label: v } })} />
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold text-ink">Story and problem (optional)</h2>
          <div className="grid gap-4">
            <T label="Story heading" value={story.title} onChange={(v) => set({ story: { ...story, title: v } })} />
            <T label="Story paragraphs" hint="One paragraph per line. Empty hides the story." rows={5} value={story.paragraphs.join("\n")} onChange={(v) => set({ story: { ...story, paragraphs: lines(v) } })} />
            <T label="Story closing line" value={story.closing} onChange={(v) => set({ story: { ...story, closing: v } })} />
            <T label="Problem heading" hint="Empty hides this block." value={problem.title} onChange={(v) => set({ problem: { ...problem, title: v } })} />
            <T label="Problem text" rows={3} value={problem.text} onChange={(v) => set({ problem: { ...problem, text: v } })} />
            <T label="Problem points" hint="One point per line." rows={3} value={problem.points.join("\n")} onChange={(v) => set({ problem: { ...problem, points: lines(v) } })} />
          </div>
        </Card>

        <Card><T label="Feature cards heading" value={s.youGetTitle} onChange={(v) => set({ youGetTitle: v })} /></Card>
        <Rows title="Feature cards" items={s.youGet} fields={[["icon", "Icon name"], ["title", "Title"], ["text", "Text", true]]} onChange={(v) => set({ youGet: v })} />
        <Rows title="Who sees what (optional)" items={s.roles ?? []} fields={[["role", "Role"], ["sees", "What they see", true]]} onChange={(v) => set({ roles: v })} />
        <Rows title="How it works steps (optional)" items={s.steps ?? []} fields={[["title", "Title"], ["text", "Text", true]]} onChange={(v) => set({ steps: v })} />

        <Card>
          <h2 className="mb-4 font-semibold text-ink">After the steps (optional)</h2>
          <div className="grid gap-4">
            <T label="Works with" rows={2} value={s.worksWith} onChange={(v) => set({ worksWith: v })} />
            <T label="Why start with this" rows={2} value={s.whyStart} onChange={(v) => set({ whyStart: v })} />
            <T label="Result heading" hint="Empty shows “The result”." value={s.resultLabel} onChange={(v) => set({ resultLabel: v })} />
            <T label="Result" rows={2} value={s.result} onChange={(v) => set({ result: v })} />
            <T label="Best for" rows={2} value={s.bestFor} onChange={(v) => set({ bestFor: v })} />
          </div>
        </Card>

        <Rows title="Questions and answers (optional)" items={s.faqs ?? []} fields={[["q", "Question"], ["a", "Answer", true]]} onChange={(v) => set({ faqs: v })} />

        <Card>
          <h2 className="mb-4 font-semibold text-ink">Closing band and search engines</h2>
          <div className="grid gap-4">
            <T label="Closing headline" value={s.closing.headline} onChange={(v) => closing({ headline: v })} />
            <T label="Closing text" rows={2} value={s.closing.text} onChange={(v) => closing({ text: v })} />
            <T label="Closing button text" value={s.closing.button.label} onChange={(v) => closing({ button: { ...s.closing.button, label: v } })} />
            <T label="Search result title" hint="Empty uses the name." value={s.seo.title} onChange={(v) => set({ seo: { ...s.seo, title: v } })} />
            <T label="Search result description" hint="Empty uses the card text." rows={2} value={s.seo.description} onChange={(v) => set({ seo: { ...s.seo, description: v } })} />
          </div>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" loading={saving} disabled={uploading}>{isNew ? "Add service" : "Save changes"}</Button>
          <Button type="button" variant="secondary" onClick={() => setEdit(null)}>Cancel</Button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <PageHeader
        title="Services"
        subtitle="Add, edit, reorder or delete the services on the website."
        actions={<Button onClick={() => setEdit({ index: -1, s: blank() })} disabled={failed}><Plus size={15} /> Add service</Button>}
      />
      {list.length === 0 ? (
        <EmptyState title="No services" text={failed ? "They could not be loaded. Reload the page." : "Add your first service."} />
      ) : (
        <ul className="space-y-3">
          <Smooth>
            {list.map((s, i) => (
              <motion.li key={s.slug} {...smoothItem} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{s.name}</p>
                  <p className="truncate text-sm text-ink/65">/services/{s.slug} · Button: {s.cardCta}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" aria-label={`Move ${s.name} up`} disabled={saving || i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></Button>
                  <Button variant="ghost" aria-label={`Move ${s.name} down`} disabled={saving || i === list.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></Button>
                  <a href={`/services/${s.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`Open ${s.name}`} className="rounded-lg p-2.5 text-ink hover:bg-ink/10"><ExternalLink size={15} /></a>
                  <Button variant="secondary" onClick={() => setEdit({ index: i, s })}><Edit2 size={14} /> Edit</Button>
                  <Button variant="ghost" aria-label={`Delete ${s.name}`} disabled={saving} className="text-red-600 hover:!bg-red-500/10" onClick={() => remove(i)}><Trash2 size={15} /></Button>
                </div>
              </motion.li>
            ))}
          </Smooth>
        </ul>
      )}
    </div>
  );
}
