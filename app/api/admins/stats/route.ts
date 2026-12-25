import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function count(table: string, f?: (q: any) => any) {
  let q = supabaseAdmin.from(table).select("id", { count: "exact", head: true });
  if (f) q = f(q);
  const { count: c } = await q;
  return c ?? 0;
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const [newApplications, totalApplications, newMessages, liveProducts, openRoles, blogs, publications, unreadMessages] = await Promise.all([
    count("job_applications", (q) => q.eq("status", "new")),
    count("job_applications"),
    count("contacts", (q) => q.gte("created_at", weekAgo)),
    count("products", (q) => q.eq("status", "live")),
    count("opportunities", (q) => q.eq("status", "open")),
    count("blogs"),
    count("publications"),
    count("contacts", (q) => q.eq("is_read", false)),
  ]);
  const { data: recentMessages } = await supabaseAdmin
    .from("contacts")
    .select("id, full_name, first_name, last_name, company_name, required_service, created_at")
    .order("created_at", { ascending: false })
    .limit(5);
  const { data: recentApps } = await supabaseAdmin
    .from("job_applications")
    .select("id, full_name, role_title, status, created_at")
    .order("created_at", { ascending: false })
    .limit(5);
  return NextResponse.json({
    success: true,
    data: { unreadMessages, newApplications, totalApplications, newMessages, liveProducts, openRoles, blogs, publications, recentMessages: recentMessages ?? [], recentApps: recentApps ?? [] },
  });
}
