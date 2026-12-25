// /proxy.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAdminPage = createRouteMatcher(["/admin(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  const { userId, redirectToSignIn } = await auth();

  // Admin pages: send signed-out visitors to sign in. The admin role itself is checked on the
  // server in app/admin/layout.tsx, and again inside every /api/admins/* route (requireAdmin).
  if (!userId && isAdminPage(req)) {
    return redirectToSignIn();
  }
  return NextResponse.next();
});

export const config = {
  // Runs Clerk on admin pages and admin APIs so auth() works inside them.
  matcher: ["/admin(.*)", "/api/admins(.*)"],
};
