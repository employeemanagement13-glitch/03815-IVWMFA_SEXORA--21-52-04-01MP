import { NextResponse } from "next/server";
import { getServices, helpOptions } from "@/lib/services";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { cleanText, isEmail, isPhone } from "@/lib/validate";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { CONTACT_PAGE } from "@/lib/siteContent";

export const runtime = "nodejs";

function fail(error: string, status = 400, field?: string) {
  return NextResponse.json({ success: false, error, field }, { status });
}

const inList = (v: string, list: string[]) => (list.includes(v) ? v : "");

export async function POST(req: Request) {
  try {
    if (!rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60 * 1000).ok) {
      return fail("Too many messages in a short time. Please try again in a few minutes.", 429);
    }
    const b = await req.json();

    // honeypot: real people never see this field
    if (b.website_hp) return NextResponse.json({ success: true });

    const full_name = cleanText(b.full_name, 100);
    const email = cleanText(b.email, 254).toLowerCase();
    const phone = cleanText(b.phone, 30);
    const company_name = cleanText(b.company_name, 120);
    const country = inList(cleanText(b.country, 40), CONTACT_PAGE.countries);
    const business_type = inList(cleanText(b.business_type, 40), CONTACT_PAGE.businessTypes);
    const team_size = inList(cleanText(b.team_size, 20), CONTACT_PAGE.teamSizes);
    const required_service = inList(cleanText(b.required_service, 60), helpOptions(await getServices()).map((o) => o.value));
    const details = cleanText(b.details, 2000);

    if (full_name.length < 2) return fail("Please enter your full name.", 400, "full_name");
    if (!isEmail(email)) return fail("Please enter a valid email address.", 400, "email");
    if (!isPhone(phone)) return fail("Please enter a phone or WhatsApp number we can reach you on.", 400, "phone");
    if (!company_name) return fail("Please enter your company name.", 400, "company_name");
    if (!country) return fail("Please choose your country.", 400, "country");
    if (!business_type) return fail("Please choose your type of business.", 400, "business_type");
    if (!required_service) return fail("Please tell us what you would like help with.", 400, "required_service");

    const { error } = await supabaseAdmin.from("contacts").insert({
      source: cleanText(b.source, 40) || "contact",
      solution_slug: cleanText(b.solution_slug, 80) || null,
      solution_title: cleanText(b.solution_title, 120) || null,
      full_name,
      email,
      phone,
      company_name,
      country,
      business_type,
      team_size: team_size || null,
      required_service,
      details: details || null,
      is_highlighted: false,
    });
    if (error) {
      console.error("contact insert", error.message);
      return fail("We could not send your message. Please try again, or email us directly.", 500);
    }
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contact", err);
    return fail("Something went wrong. Please try again.", 500);
  }
}
