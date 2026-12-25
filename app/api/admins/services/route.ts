import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { readServices, refreshServices } from "@/lib/services";
import { refreshSite } from "@/lib/refreshSite";
import type { ServicePage } from "@/lib/siteContent";
import { cleanText } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const t = (v: unknown, max = 300) => cleanText(v, max);
const opt = (v: unknown, max = 300) => cleanText(v, max) || undefined;
const rows = <T>(v: unknown, max: number, map: (x: any) => T, keep: (x: T) => unknown): T[] =>
  (Array.isArray(v) ? v.slice(0, max) : []).map(map).filter(keep);
const lines = (v: unknown, max = 12, len = 600) => rows(v, max, (x) => t(x, len), Boolean);
// Buttons may only point inside this site, to WhatsApp, or to a web address.
const href = (v: unknown, fallback: string) => {
  const h = t(v, 300);
  return /^(\/(?!\/)|#|https:\/\/)/.test(h) ? h : fallback;
};

// Only files from our own storage are accepted as service pictures.
const stored = (v: unknown) => {
  const u = t(v, 600);
  return u.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/product-images/services/`) ? u : undefined;
};

function clean(s: any): ServicePage {
  const name = t(s?.name, 80);
  const story = { title: t(s?.story?.title, 80), paragraphs: lines(s?.story?.paragraphs, 8, 900), closing: opt(s?.story?.closing) };
  const problem = { title: t(s?.problem?.title, 120), text: t(s?.problem?.text, 900), points: lines(s?.problem?.points, 8) };
  const youGet = rows(s?.youGet, 18, (g) => ({ icon: opt(g?.icon, 40), title: t(g?.title, 80), text: t(g?.text, 400) }), (g) => g.title);
  const roles = rows(s?.roles, 15, (r) => ({ role: t(r?.role, 80), sees: t(r?.sees, 300) }), (r) => r.role);
  const steps = rows(s?.steps, 8, (p) => ({ title: t(p?.title, 80), text: t(p?.text, 400) }), (p) => p.title);
  const faqs = rows(s?.faqs, 15, (f) => ({ q: t(f?.q, 200), a: t(f?.a, 900) }), (f) => f.q && f.a);
  return {
    slug: t(s?.slug, 60),
    art: opt(s?.art, 60),
    media: stored(s?.media),
    name,
    icon: t(s?.icon, 40) || "Check",
    hook: t(s?.hook, 160),
    cardText: t(s?.cardText, 400),
    cardCta: t(s?.cardCta, 40) || `Explore ${name}`.slice(0, 40),
    overviewText: t(s?.overviewText, 400),
    seo: { title: t(s?.seo?.title, 120) || `${name} – Aroxes Group`, description: t(s?.seo?.description, 300) || t(s?.cardText, 300) },
    hero: {
      headline: t(s?.hero?.headline, 160) || name,
      subheadline: t(s?.hero?.subheadline, 500) || t(s?.cardText, 400),
      primary: { label: t(s?.hero?.primary?.label, 60) || "Book a free consultation", href: href(s?.hero?.primary?.href, "/contact") },
      secondary: t(s?.hero?.secondary?.label, 60) ? { label: t(s.hero.secondary.label, 60), href: href(s.hero.secondary.href, "#whatsapp") } : undefined,
    },
    story: story.paragraphs.length ? { ...story, title: story.title || "Picture this" } : undefined,
    problem: problem.title ? { ...problem, points: problem.points.length ? problem.points : undefined } : undefined,
    youGetTitle: t(s?.youGetTitle, 100) || "What you get",
    youGet,
    roles: roles.length ? roles : undefined,
    rolesNote: opt(s?.rolesNote),
    steps: steps.length ? steps : undefined,
    stepsTitle: opt(s?.stepsTitle, 80),
    worksWith: opt(s?.worksWith, 400),
    whyStart: opt(s?.whyStart, 500),
    result: opt(s?.result, 600),
    resultLabel: opt(s?.resultLabel, 60),
    bestFor: opt(s?.bestFor, 500),
    faqs: faqs.length ? faqs : undefined,
    sample: !!s?.sample,
    closing: {
      headline: t(s?.closing?.headline, 160) || "Let's talk about your business.",
      text: opt(s?.closing?.text, 400),
      button: { label: t(s?.closing?.button?.label, 60) || "Book a free consultation", href: href(s?.closing?.button?.href, "/contact") },
      whatsapp: !!s?.closing?.whatsapp,
    },
  };
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ success: true, data: await readServices() });
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (!Array.isArray(body?.items)) return NextResponse.json({ success: false, error: "Nothing to save." }, { status: 400 });
  const items: ServicePage[] = body.items.slice(0, 20).map(clean);
  const bad = items.some((s) => !s.name || !s.cardText || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug));
  if (bad) return NextResponse.json({ success: false, error: "Each service needs a name, a page address (small letters, numbers and dashes) and card text." }, { status: 400 });
  if (new Set(items.map((s) => s.slug)).size !== items.length) {
    return NextResponse.json({ success: false, error: "Two services cannot use the same page address." }, { status: 400 });
  }
  const { error } = await supabaseAdmin
    .from("site_settings")
    .upsert({ key: "services", value: items, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) return NextResponse.json({ success: false, error: "Could not save." }, { status: 500 });
  refreshServices();
  refreshSite();
  return NextResponse.json({ success: true, data: items });
}
