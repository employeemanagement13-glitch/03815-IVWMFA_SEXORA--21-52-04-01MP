"use client";

import React, { useEffect, useState } from "react";
import { Save, ExternalLink } from "lucide-react";
import { PAGE_META, type PageKey, type ContactSettings, DEFAULT_SETTINGS } from "@/lib/siteSettingsShared";
import { PageHeader, Card, Field, inputCls, Button, Toggle, Spinner, useAdmin, api } from "@/Components/admin/ui";

type Pages = Record<PageKey, boolean>;

export default function SettingsPage() {
  const { toast, confirm } = useAdmin();
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState<Pages>(DEFAULT_SETTINGS.pages);
  const [savedPages, setSavedPages] = useState<Pages>(DEFAULT_SETTINGS.pages);
  const [contact, setContact] = useState<ContactSettings>(DEFAULT_SETTINGS.contact);
  const [savingPages, setSavingPages] = useState(false);
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    (async () => {
      const r = await api<{ pages: Pages; contact: ContactSettings }>("/api/admins/settings");
      if (r.ok && r.data) {
        setPages(r.data.pages);
        setSavedPages(r.data.pages);
        setContact(r.data.contact);
      } else toast(r.error || "Could not load settings.", "error");
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dirty = PAGE_META.some((p) => pages[p.key] !== savedPages[p.key]);

  async function savePages() {
    const turningOff = PAGE_META.filter((p) => savedPages[p.key] && !pages[p.key]).map((p) => p.label);
    if (turningOff.length) {
      const ok = await confirm({
        title: `Hide ${turningOff.join(", ")}?`,
        text: "Visitors will no longer see these pages, menu links or search results. You can turn them back on any time.",
        confirmLabel: "Hide pages",
        danger: true,
      });
      if (!ok) return;
    }
    setSavingPages(true);
    const r = await api<{ pages: Pages }>("/api/admins/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pages }) });
    setSavingPages(false);
    if (r.ok) {
      setSavedPages(pages);
      toast("Page visibility saved. The site updates within a minute.");
    } else toast(r.error || "Could not save.", "error");
  }

  async function saveContact(e: React.FormEvent) {
    e.preventDefault();
    setSavingContact(true);
    const r = await api("/api/admins/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contact }) });
    setSavingContact(false);
    r.ok ? toast("Contact details saved.") : toast(r.error || "Could not save.", "error");
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader title="Settings" subtitle="Choose which pages visitors can see, and keep your contact details in one place." />

      <Card>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-ink">Pages</h2>
          <Button onClick={savePages} loading={savingPages} disabled={!dirty}>
            <Save size={15} /> Save changes
          </Button>
        </div>
        <p className="mb-5 text-sm text-ink/65">A hidden page disappears from the menu, footer and sitemap, and its address shows a “not found” page.</p>
        <ul className="divide-y divide-line rounded-xl border border-line">
          {[{ key: "home", label: "Home", path: "/", description: "Always on." }, ...PAGE_META, { key: "contact", label: "Contact", path: "/contact", description: "Always on, so visitors can always reach you." }].map((p) => {
            const locked = p.key === "home" || p.key === "contact";
            const on = locked ? true : pages[p.key as PageKey];
            return (
              <li key={p.key} className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    {p.label}
                    <a href={p.path} target="_blank" rel="noopener noreferrer" className="text-ink/40 hover:text-brand-ink" aria-label={`Open ${p.label} page`}>
                      <ExternalLink size={13} />
                    </a>
                  </p>
                  <p className="mt-0.5 text-xs text-ink/60">{p.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`hidden text-xs font-semibold sm:inline ${on ? "text-emerald-700" : "text-ink/50"}`}>{on ? "Visible" : "Hidden"}</span>
                  <Toggle label={`Show ${p.label} page`} checked={on} disabled={locked} onChange={(v) => setPages((s) => ({ ...s, [p.key]: v }))} />
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-ink">Contact details</h2>
        <p className="mb-5 mt-1 text-sm text-ink/65">Shown in the footer, on the Contact page and in search results. One phone number is used for the text, tap-to-call and WhatsApp, so they never disagree.</p>
        <form onSubmit={saveContact} className="grid gap-5 sm:grid-cols-2">
          <Field label="Email" htmlFor="s-email">
            <input id="s-email" type="email" className={inputCls} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} required />
          </Field>
          <Field label="Phone / WhatsApp number" htmlFor="s-phone" hint="Include the country code, for example +923001234567.">
            <input id="s-phone" className={inputCls} value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} required />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Office address" htmlFor="s-addr">
              <input id="s-addr" className={inputCls} value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} />
            </Field>
          </div>
          <Field label="Office hours" htmlFor="s-hours">
            <input id="s-hours" className={inputCls} value={contact.hours} onChange={(e) => setContact({ ...contact, hours: e.target.value })} />
          </Field>
          <Field label="LinkedIn page" htmlFor="s-li" hint="Leave empty to hide the LinkedIn link.">
            <input id="s-li" type="url" className={inputCls} placeholder="https://www.linkedin.com/company/…" value={contact.linkedin_url} onChange={(e) => setContact({ ...contact, linkedin_url: e.target.value })} />
          </Field>
          <Field label="Instagram page" htmlFor="s-ig" hint="Leave empty to hide the Instagram link.">
            <input id="s-ig" type="url" className={inputCls} placeholder="https://www.instagram.com/…" value={contact.instagram_url ?? ""} onChange={(e) => setContact({ ...contact, instagram_url: e.target.value })} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="WhatsApp first message" htmlFor="s-wa" hint="The text that is ready to send when someone taps the WhatsApp button.">
              <input id="s-wa" className={inputCls} value={contact.whatsapp_message} onChange={(e) => setContact({ ...contact, whatsapp_message: e.target.value })} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" loading={savingContact}><Save size={15} /> Save contact details</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
