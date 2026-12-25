import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, Briefcase, MapPin, CalendarClock, Layers, Gauge } from "lucide-react";
import { BRAND } from "@/lib/siteContent";
import { assertPageEnabled, getSiteSettings } from "@/lib/siteSettings";
import { getRoleBySlug, isRoleOpen, TYPE_LABEL, MODE_LABEL, formatDate } from "@/lib/careers";
import ApplyForm from "@/Components/careers/ApplyForm";

export const revalidate = 60;
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = await getRoleBySlug(slug);
  if (!r || r.status === "draft") return { title: "Role not found", robots: { index: false } };
  const title = `${r.position} – Careers at Aroxes Group`;
  const description = r.summary || r.description.slice(0, 155);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/careers/${r.slug}` },
    robots: isRoleOpen(r) ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: { title, description, url: `/careers/${r.slug}` },
  };
}

function List({ title, items }: { title: string; items: string[] | null }) {
  if (!items || items.length === 0) return null;
  return (
    <section className="mt-10 border-t border-line pt-8">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <ul className="mt-3 space-y-2.5">
        {items.map((it) => (
          <li key={it} className="flex gap-3 text-[14.5px] leading-relaxed text-ink/85">
            <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-ink" aria-hidden><Check size={13} strokeWidth={3} /></span>
            {it}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function RolePage({ params }: { params: Promise<{ slug: string }> }) {
  await assertPageEnabled("careers");
  const { slug } = await params;
  const r = await getRoleBySlug(slug);
  if (!r || r.status === "draft") notFound();
  const open = isRoleOpen(r);
  const { careers } = await getSiteSettings();
  const glance = [
    { i: Briefcase, k: "Type", v: TYPE_LABEL[r.employment_type] },
    { i: MapPin, k: "Location", v: [r.location, MODE_LABEL[r.work_mode]].filter(Boolean).join(" · ") },
    r.experience_level ? { i: Gauge, k: "Level", v: r.experience_level } : null,
    r.department ? { i: Layers, k: "Team", v: r.department } : null,
    r.apply_by ? { i: CalendarClock, k: "Apply by", v: formatDate(r.apply_by) } : null,
  ].filter(Boolean) as { i: typeof Layers; k: string; v: string }[];

  const jobSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: r.position,
    description: r.description.replace(/\n/g, "<br/>"),
    datePosted: r.created_at,
    ...(r.apply_by ? { validThrough: r.apply_by } : {}),
    employmentType: { full_time: "FULL_TIME", part_time: "PART_TIME", contract: "CONTRACTOR", internship: "INTERN" }[r.employment_type] ?? "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: BRAND.name, sameAs: BRAND.siteUrl, logo: `${BRAND.siteUrl}/Aroxes%20Logo.png` },
    ...(r.work_mode === "remote" ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "Pakistan" } } : {}),
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: r.location || "Lahore", addressCountry: "PK" },
    },
  };

  return (
    <>
      {open && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jobSchema).replace(/</g, "\\u003c") }} />}
      <div className="bg-surface">
        <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8">
          <Link href="/careers/open-roles" className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-brand-ink hover:underline">
            <ArrowLeft size={16} aria-hidden /> All open roles
          </Link>
          {r.department && <p className="mt-6 text-xs font-bold uppercase tracking-[0.15em] text-brand-ink">{r.department}</p>}
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-4xl">{r.position}</h1>
          <div className="mt-5 flex flex-wrap gap-2.5 text-[14px] text-ink">
            {[
              { i: Briefcase, t: TYPE_LABEL[r.employment_type] },
              { i: MapPin, t: [r.location, MODE_LABEL[r.work_mode]].filter(Boolean).join(" · ") },
              r.experience_level ? { i: Gauge, t: r.experience_level } : null,
              r.apply_by ? { i: CalendarClock, t: `Apply by ${formatDate(r.apply_by)}` } : null,
            ]
              .filter(Boolean)
              .map((m) => {
                const x = m as { i: typeof Layers; t: string };
                return (
                  <span key={x.t} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5">
                    <x.i size={14} aria-hidden /> {x.t}
                  </span>
                );
              })}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <article className="min-w-0">
          <section>
            <h2 className="text-lg font-semibold text-ink">About the role</h2>
            <div className="mt-3 space-y-4 text-[14.5px] leading-[1.75] text-ink/85">
              {r.description.split(/\n{2,}/).map((p) => (
                <p key={p.slice(0, 30)} className="whitespace-pre-line">{p}</p>
              ))}
            </div>
          </section>
          <List title="What you will do" items={r.responsibilities} />
          <List title="What we are looking for" items={r.requirements} />
          <List title="Nice to have" items={r.nice_to_have} />

          <section className="mt-10 border-t border-line pt-8">
            <h2 className="text-lg font-semibold text-ink">Role at a glance</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {glance.map((g) => (
                <div key={g.k} className="card flex items-center gap-3 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-ink"><g.i size={18} aria-hidden /></span>
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-ink/55">{g.k}</dt>
                    <dd className="text-[14px] font-medium text-ink">{g.v}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          {careers.process.length > 0 && (
            <section className="mt-10 border-t border-line pt-8">
              <h2 className="text-lg font-semibold text-ink">What happens after you apply</h2>
              <ol className="mt-5 space-y-0">
                {careers.process.map((p, i) => (
                  <li key={p.title + i} className="relative flex gap-4 pb-6 last:pb-0 before:absolute before:bottom-0 before:left-[15px] before:top-9 before:w-0.5 before:bg-brand/25 last:before:hidden">
                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-[14px] font-semibold text-white">{i + 1}</span>
                    <div>
                      <p className="font-semibold text-ink">{p.title}</p>
                      <p className="text-[14px] leading-relaxed text-ink/70">{p.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </article>

        <aside id="apply" className="scroll-mt-24">
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold text-ink">Apply for this role</h2>
            {open ? (
              <>
                <p className="mb-6 mt-1.5 text-[14px] text-ink/70">Takes about 3 minutes. No file uploads, only links.</p>
                <ApplyForm roleSlug={r.slug} roleTitle={r.position} />
              </>
            ) : (
              <div className="mt-4 rounded-xl border border-line bg-surface p-5 text-[14px] leading-relaxed text-ink/80">
                This role is no longer accepting applications.{" "}
                <Link href="/careers/open-application" className="font-semibold text-brand-ink underline">
                  Send an open application
                </Link>{" "}
                and we will keep your details in mind.
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
