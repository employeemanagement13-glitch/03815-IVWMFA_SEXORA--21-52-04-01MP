import { refreshSite } from "@/lib/refreshSite";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { DEFAULT_SETTINGS, PAGE_META, refreshSiteSettings } from "@/lib/siteSettings";
import { cleanText, isEmail, isPhone, isHttpUrl } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sanitizeCareers(c: any) {
  const d = DEFAULT_SETTINGS.careers;
  const t = (v: unknown, fb: string, n = 300) => (typeof v === "string" ? cleanText(v, n) : fb);
  const arr = (v: unknown, max: number) => (Array.isArray(v) ? v.slice(0, max) : []);
  return {
    hero: { headline: t(c?.hero?.headline, d.hero.headline, 160), subheadline: t(c?.hero?.subheadline, d.hero.subheadline, 500), button_label: t(c?.hero?.button_label, d.hero.button_label, 40) },
    roles_title: t(c?.roles_title, d.roles_title, 80),
    roles_empty: t(c?.roles_empty, d.roles_empty, 400),
    why_title: t(c?.why_title, d.why_title, 80),
    benefits: arr(c?.benefits, 12).map((b: any) => ({ icon: t(b?.icon, "Check", 40) || "Check", title: t(b?.title, "", 80), description: t(b?.description, "", 300) })).filter((b) => b.title),
    process_title: t(c?.process_title, d.process_title, 80),
    process: arr(c?.process, 8).map((p: any) => ({ title: t(p?.title, "", 80), description: t(p?.description, "", 300) })).filter((p) => p.title),
    culture_title: t(c?.culture_title, d.culture_title, 80),
    culture_subtitle: t(c?.culture_subtitle, d.culture_subtitle, 200),
    culture_images: arr(c?.culture_images, 12).map((i: any) => ({ url: t(i?.url, "", 600), alt: t(i?.alt, "", 160) })).filter((i) => isHttpUrl(i.url) && i.url.startsWith("https://")),
    open_title: t(c?.open_title, d.open_title, 80),
    open_text: t(c?.open_text, d.open_text, 300),
    open_button_label: t(c?.open_button_label, d.open_button_label, 40),
  };
}

async function readFresh() {
  const { data } = await supabaseAdmin.from("site_settings").select("key, value");
  const by = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  return {
    pages: { ...DEFAULT_SETTINGS.pages, ...(by.pages ?? {}) },
    contact: { ...DEFAULT_SETTINGS.contact, ...(by.contact ?? {}) },
    careers: { ...DEFAULT_SETTINGS.careers, ...(by.careers ?? {}) },
  };
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ success: true, data: await readFresh() });
}

async function save(key: string, value: unknown) {
  const { error } = await supabaseAdmin
    .from("site_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(error.message);
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const body = await req.json();

    if (body.pages) {
      const pages: Record<string, boolean> = {};
      for (const p of PAGE_META) pages[p.key] = body.pages[p.key] !== false;
      await save("pages", pages);
    }

    if (body.contact) {
      const c = body.contact;
      const email = cleanText(c.email, 120);
      const phone = cleanText(c.phone, 30);
      const linkedin = cleanText(c.linkedin_url, 300);
      const instagram = cleanText(c.instagram_url, 300);
      if (!isEmail(email)) return NextResponse.json({ success: false, error: "Enter a valid email address." }, { status: 400 });
      if (!isPhone(phone)) return NextResponse.json({ success: false, error: "Enter a valid phone number, for example +923001234567." }, { status: 400 });
      if (linkedin && !isHttpUrl(linkedin)) return NextResponse.json({ success: false, error: "The LinkedIn link must start with https://" }, { status: 400 });
      if (instagram && !isHttpUrl(instagram)) return NextResponse.json({ success: false, error: "The Instagram link must start with https://" }, { status: 400 });
      await save("contact", {
        email,
        phone,
        address: cleanText(c.address, 250),
        hours: cleanText(c.hours, 150),
        linkedin_url: linkedin,
        instagram_url: instagram,
        whatsapp_message: cleanText(c.whatsapp_message, 250),
      });
    }

    if (body.careers) await save("careers", sanitizeCareers(body.careers));

    refreshSiteSettings();
    refreshSite();
    return NextResponse.json({ success: true, data: await readFresh() });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e?.message ?? "Could not save settings." }, { status: 500 });
  }
}
