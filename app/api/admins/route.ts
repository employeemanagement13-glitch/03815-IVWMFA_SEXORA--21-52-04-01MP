// GET /api/admins -> { isAdmin: boolean } for the signed-in visitor only.
// It used to return the list of every admin email to anyone. It no longer does.
import { NextResponse } from "next/server";
import { getAdminEmail } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const email = await getAdminEmail();
    return NextResponse.json({ isAdmin: !!email }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ isAdmin: false }, { headers: { "Cache-Control": "no-store" } });
  }
}
