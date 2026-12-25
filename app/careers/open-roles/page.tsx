import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import RoleList from "@/Components/careers/RoleList";
import { Section } from "@/Components/site/ui";
import { getOpenRoles, TYPE_LABEL, MODE_LABEL, formatDate } from "@/lib/careers";
import { assertPageEnabled, getSiteSettings } from "@/lib/siteSettings";

export const metadata: Metadata = {
  title: { absolute: "Open Roles – Careers at Aroxes Group" },
  description: "Search and filter the open roles at Aroxes Group in Lahore, and apply online.",
  alternates: { canonical: "/careers/open-roles" },
};

export const revalidate = 60;

export default async function OpenRolesPage() {
  await assertPageEnabled("careers");
  const [{ careers: c }, roles] = await Promise.all([getSiteSettings(), getOpenRoles()]);
  const cards = roles.map((r) => ({
    id: r.id,
    slug: r.slug,
    position: r.position,
    category: r.department?.trim() ?? "",
    summary: r.summary || r.description || "",
    type: TYPE_LABEL[r.employment_type] ?? r.employment_type,
    place: [r.location, MODE_LABEL[r.work_mode]].filter(Boolean).join(" · "),
    applyBy: r.apply_by ? formatDate(r.apply_by) : "",
  }));

  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <Link href="/careers" className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-brand-ink hover:underline">
          <ArrowLeft size={16} aria-hidden /> Careers
        </Link>
        <h1 className="mb-8 mt-6 text-center text-3xl font-medium tracking-tight text-ink md:text-4xl">{c.roles_title}</h1>
      </div>
      {cards.length === 0 ? (
        <p className="mx-auto max-w-xl text-center text-[14.5px] leading-relaxed text-ink/80">{c.roles_empty}</p>
      ) : (
        <RoleList roles={cards} />
      )}
    </Section>
  );
}
