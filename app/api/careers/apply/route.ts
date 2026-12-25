// Public job application endpoint. Links only, no file uploads.
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { cleanText, isEmail, isPhone, isHttpUrl, normalizeUrl } from "@/lib/validate";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { isPageEnabled } from "@/lib/siteSettings";

export const runtime = "nodejs";

const AVAIL = ["Immediately", "Within 2 weeks", "Within 1 month", "More than 1 month"];

function fail(error: string, status = 400, field?: string) {
  return NextResponse.json({ success: false, error, field }, { status });
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`apply:${ip}`, 5, 60 * 60 * 1000).ok) return fail("Too many applications from this connection. Please try again later.", 429);

  let b: any;
  try {
    b = await req.json();
  } catch {
    return fail("Something went wrong. Please try again.");
  }

  // honeypot + minimum time on the form (bots fill instantly)
  if (b.website_hp) return NextResponse.json({ success: true });
  const started = Number(b.t);
  if (!started || Date.now() - started < 4000) return fail("Please take a moment to check your details, then submit again.");

  if (!(await isPageEnabled("careers"))) return fail("Applications are closed right now.", 404);

  const full_name = cleanText(b.full_name, 100);
  const email = cleanText(b.email, 254).toLowerCase();
  const phone = cleanText(b.phone, 30);
  const location = cleanText(b.location, 100);
  const resume_url = normalizeUrl(cleanText(b.resume_url, 600));
  const linkedin_url = cleanText(b.linkedin_url, 600) ? normalizeUrl(cleanText(b.linkedin_url, 600)) : "";
  const portfolio_url = cleanText(b.portfolio_url, 600) ? normalizeUrl(cleanText(b.portfolio_url, 600)) : "";
  const availability = cleanText(b.availability, 40);
  const cover_note = cleanText(b.cover_note, 1500);

  if (full_name.length < 2) return fail("Please enter your full name.", 400, "full_name");
  if (!isEmail(email)) return fail("Please enter a valid email address.", 400, "email");
  if (!isPhone(phone)) return fail("Please enter a valid phone number.", 400, "phone");
  if (!location) return fail("Please tell us where you are based.", 400, "location");
  if (!isHttpUrl(resume_url)) return fail("Please paste a link to your CV or resume (Google Drive, Dropbox, LinkedIn or a personal site).", 400, "resume_url");
  if (linkedin_url && !isHttpUrl(linkedin_url)) return fail("The LinkedIn link does not look right.", 400, "linkedin_url");
  if (portfolio_url && !isHttpUrl(portfolio_url)) return fail("The portfolio link does not look right.", 400, "portfolio_url");
  if (availability && !AVAIL.includes(availability)) return fail("Please choose when you could start.", 400, "availability");
  if (b.consent !== true) return fail("Please confirm that we may store your details for hiring.", 400, "consent");

  let opportunity_id: string | null = null;
  let role_title = "Open application";

  if (b.role_slug && b.role_slug !== "open-application") {
    const { data: role } = await supabaseAdmin
      .from("opportunities")
      .select("id, position, status, apply_by")
      .eq("slug", String(b.role_slug))
      .maybeSingle();
    if (!role || role.status !== "open") return fail("This role is no longer open for applications.", 410);
    if (role.apply_by && new Date(role.apply_by + "T23:59:59Z").getTime() < Date.now()) return fail("The deadline for this role has passed.", 410);
    opportunity_id = role.id;
    role_title = role.position;
  }

  // one application per person per role
  let dup = supabaseAdmin.from("job_applications").select("id").ilike("email", email.replace(/[%_]/g, "\\$&")).limit(1);
  dup = opportunity_id ? dup.eq("opportunity_id", opportunity_id) : dup.is("opportunity_id", null);
  const { data: existing } = await dup;
  if (existing && existing.length > 0) return fail("You have already applied for this role. We will be in touch if there is a match.", 409);

  const { error } = await supabaseAdmin.from("job_applications").insert({
    opportunity_id,
    role_title,
    full_name,
    email,
    phone,
    location,
    resume_url,
    linkedin_url: linkedin_url || null,
    portfolio_url: portfolio_url || null,
    availability: availability || null,
    cover_note: cover_note || null,
    consent: true,
  });
  if (error) {
    if ((error as any).code === "23505") return fail("You have already applied for this role.", 409);
    console.error("apply error", error.message);
    return fail("We could not save your application. Please try again.", 500);
  }
  return NextResponse.json({ success: true });
}
