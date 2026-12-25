"use client";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { api, Button, Card, EmptyState, Field, inputCls, PageHeader, Spinner, useAdmin } from "@/Components/admin/ui";

type Row = { quote: string; author: string; company: string; key: number };

let nextKey = 1;
const blank = () => ({ quote: "", author: "", company: "", key: nextKey++ });

export default function AdminTestimonialsPage() {
  const { toast, confirm } = useAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<Omit<Row, "key">[]>("/api/admins/testimonials", { cache: "no-store" }).then((r) => {
      if (!r.ok) toast(r.error || "Could not load testimonials.", "error");
      setRows((Array.isArray(r.data) ? r.data : []).map((t) => ({ ...t, key: nextKey++ })));
    });
  }, [toast]);

  if (!rows) return <Spinner />;

  const patch = (i: number, p: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...rows];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setRows(next);
  };

  async function remove(i: number) {
    if (!(await confirm({ title: "Remove this testimonial?", text: "It disappears from the home page when you save.", confirmLabel: "Remove", danger: true }))) return;
    setRows((cur) => cur!.filter((_, j) => j !== i));
  }

  async function save() {
    setSaving(true);
    const r = await api("/api/admins/testimonials", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: rows }) });
    setSaving(false);
    r.ok ? toast("Saved. The home page is updated.") : toast(r.error || "Could not save.", "error");
  }

  return (
    <div>
      <PageHeader
        title="Testimonials"
        subtitle="Shown under “What clients say” on the home page. Only publish words a client has approved."
        actions={
          <>
            <Button variant="secondary" onClick={() => setRows([...rows, blank()])}><Plus size={15} /> Add testimonial</Button>
            <Button onClick={save} loading={saving}><Save size={15} /> Save</Button>
          </>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No testimonials" text="The section is hidden on the home page until you add one." />
      ) : (
        <div className="space-y-4">
          {rows.map((t, i) => (
            <Card key={t.key}>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">Testimonial {i + 1}</p>
                <div className="flex gap-1">
                  <Button variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></Button>
                  <Button variant="ghost" aria-label="Move down" disabled={i === rows.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></Button>
                  <Button variant="ghost" aria-label="Remove" className="text-red-600" onClick={() => remove(i)}><Trash2 size={15} /></Button>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field label="What the client said"><textarea rows={3} maxLength={800} className={inputCls} value={t.quote} onChange={(e) => patch(i, { quote: e.target.value })} /></Field>
                </div>
                <Field label="Client name"><input maxLength={80} className={inputCls} value={t.author} onChange={(e) => patch(i, { author: e.target.value })} /></Field>
                <Field label="Company"><input maxLength={100} className={inputCls} value={t.company} onChange={(e) => patch(i, { company: e.target.value })} /></Field>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
