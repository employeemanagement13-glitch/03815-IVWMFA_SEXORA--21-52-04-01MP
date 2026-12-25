// lib/adminAuth.ts
// One place that answers "is this request from an admin?".
// Every /api/admins/* route calls requireAdmin() first, so the API is protected
// even if someone calls it directly, outside the admin pages.
import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export async function getAdminEmail(): Promise<string | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const email = (
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    ""
  )
    .trim()
    .toLowerCase();
  if (!email) return null;

  const { data, error } = await supabaseAdmin
    .from("admins")
    .select("email")
    .ilike("email", email.replace(/[%_]/g, "\\$&"))
    .limit(1);

  if (error || !data || data.length === 0) return null;
  return email;
}

/** Returns null when the caller is an admin, otherwise a ready-made error response. */
export async function requireAdmin(): Promise<NextResponse | null> {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ success: false, error: "Please sign in." }, { status: 401 });
    }
    const email = await getAdminEmail();
    if (!email) {
      return NextResponse.json({ success: false, error: "You do not have admin access." }, { status: 403 });
    }
    return null;
  } catch {
    return NextResponse.json({ success: false, error: "Could not verify admin access." }, { status: 401 });
  }
}
