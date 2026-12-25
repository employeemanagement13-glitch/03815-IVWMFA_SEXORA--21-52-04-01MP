// lib/careers.ts — public queries and labels for the Careers pages.
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export type Role = {
  id: string;
  slug: string;
  position: string;
  summary: string | null;
  description: string;
  department: string | null;
  employment_type: string;
  work_mode: string;
  location: string | null;
  experience_level: string | null;
  responsibilities: string[] | null;
  requirements: string[] | null;
  nice_to_have: string[] | null;
  apply_by: string | null;
  status: string;
  created_at: string;
  updated_at: string | null;
};

export const TYPE_LABEL: Record<string, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
};
export const MODE_LABEL: Record<string, string> = { onsite: "On-site", hybrid: "Hybrid", remote: "Remote" };

const COLS =
  "id, slug, position, summary, description, department, employment_type, work_mode, location, experience_level, responsibilities, requirements, nice_to_have, apply_by, status, created_at, updated_at";

function stillOpen(r: Role) {
  if (r.status !== "open") return false;
  if (!r.apply_by) return true;
  return new Date(r.apply_by + "T23:59:59Z").getTime() >= Date.now();
}

export async function getOpenRoles(): Promise<Role[]> {
  try {
    const { data } = await supabaseAdmin.from("opportunities").select(COLS).eq("status", "open").order("created_at", { ascending: false });
    return ((data ?? []) as Role[]).filter(stillOpen);
  } catch {
    return [];
  }
}

export async function getRoleBySlug(slug: string): Promise<Role | null> {
  try {
    const { data } = await supabaseAdmin.from("opportunities").select(COLS).eq("slug", slug).maybeSingle();
    return (data as Role) ?? null;
  } catch {
    return null;
  }
}

export const isRoleOpen = stillOpen;

export function formatDate(d: string) {
  return new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
