import { refreshSite } from "@/lib/refreshSite";
// Admin CRUD for job roles (stored in the `opportunities` table).
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { cleanText, slugify, isHttpUrl } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES = ["full_time", "part_time", "contract", "internship"];
const MODES = ["onsite", "hybrid", "remote"];
const STATUSES = ["open", "closed", "draft"];

const list = (v: unknown, max = 15, len = 300): string[] =>
  Array.isArray(v) ? v.map((x) => cleanText(x, len)).filter(Boolean).slice(0, max) : [];

function fail(msg: string, status = 400) {
  return NextResponse.json({ success: false, error: msg }, { status });
}

async function uniqueSlug(base: string, excludeId?: string) {
  // "open-roles" and "open-application" are pages of their own, so a role cannot use those addresses.
  let slug = base === "open-roles" || base === "open-application" ? `${base}-role` : base || "role";
  for (let i = 0; i < 20; i++) {
    let q = supabaseAdmin.from("opportunities").select("id").eq("slug", slug).limit(1);
    if (excludeId) q = q.neq("id", excludeId);
    const { data } = await q;
    if (!data || data.length === 0) return slug;
    slug = `${base}-${i + 2}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

function build(b: any) {
  const position = cleanText(b.position, 120);
  if (!position) return { error: "Job title is required." } as const;
  const description = cleanText(b.description, 6000);
  if (description.length < 20) return { error: "Add a short description of the role (at least 20 characters)." } as const;
  const apply_by = cleanText(b.apply_by, 10);
  if (apply_by && !/^\d{4}-\d{2}-\d{2}$/.test(apply_by)) return { error: "Apply-by date is not valid." } as const;
  const link = cleanText(b.link, 500);
  if (link && !isHttpUrl(link)) return { error: "The external link must start with https://" } as const;
  return {
    row: {
      position,
      description,
      summary: cleanText(b.summary, 300) || null,
      department: cleanText(b.department, 80) || null,
      employment_type: TYPES.includes(b.employment_type) ? b.employment_type : "full_time",
      work_mode: MODES.includes(b.work_mode) ? b.work_mode : "onsite",
      location: cleanText(b.location, 120) || null,
      experience_level: cleanText(b.experience_level, 80) || null,
      responsibilities: list(b.responsibilities),
      requirements: list(b.requirements),
      nice_to_have: list(b.nice_to_have),
      apply_by: apply_by || null,
      status: STATUSES.includes(b.status) ? b.status : "draft",
      link: link || null,
      updated_at: new Date().toISOString(),
    },
  } as const;
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { data, error } = await supabaseAdmin.from("opportunities").select("*").order("created_at", { ascending: false });
  if (error) return fail(error.message, 500);
  const { data: apps } = await supabaseAdmin.from("job_applications").select("opportunity_id, status");
  const counts: Record<string, { total: number; fresh: number }> = {};
  for (const a of apps ?? []) {
    const k = a.opportunity_id ?? "open";
    counts[k] ??= { total: 0, fresh: 0 };
    counts[k].total++;
    if (a.status === "new") counts[k].fresh++;
  }
  return NextResponse.json({ success: true, data: (data ?? []).map((r) => ({ ...r, applications: counts[r.id] ?? { total: 0, fresh: 0 } })) });
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const b = await req.json();
    const r = build(b);
    if ("error" in r) return fail(r.error!);
    const slug = await uniqueSlug(slugify(cleanText(b.slug, 80)) || slugify(r.row.position));
    const { data, error } = await supabaseAdmin.from("opportunities").insert({ ...r.row, slug }).select().single();
    if (error) return fail(error.message, 500);
    refreshSite();
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (e: any) {
    return fail(e?.message ?? "Could not save the role.", 500);
  }
}

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const b = await req.json();
    if (!b.id) return fail("Missing role id.");
    const r = build(b);
    if ("error" in r) return fail(r.error!);
    const slug = await uniqueSlug(slugify(cleanText(b.slug, 80)) || slugify(r.row.position), b.id);
    const { data, error } = await supabaseAdmin.from("opportunities").update({ ...r.row, slug }).eq("id", b.id).select().single();
    if (error) return fail(error.message, 500);
    refreshSite();
    return NextResponse.json({ success: true, data });
  } catch (e: any) {
    return fail(e?.message ?? "Could not save the role.", 500);
  }
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await req.json().catch(() => ({}));
  if (!id) return fail("Missing role id.");
  // Applications stay (opportunity_id becomes null) so no candidate record is lost.
  const { error } = await supabaseAdmin.from("opportunities").delete().eq("id", id);
  if (error) return fail(error.message, 500);
  refreshSite();
  return NextResponse.json({ success: true });
}
