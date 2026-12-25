import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { assertPageEnabled, getSiteSettings } from "@/lib/siteSettings";
import ApplyForm from "@/Components/careers/ApplyForm";

export const metadata: Metadata = {
  title: { absolute: "Open Application – Careers at Aroxes Group" },
  description: "Don't see your role? Tell us what you do best and we will keep you in mind.",
  alternates: { canonical: "/careers/open-application" },
};

export default async function OpenApplicationPage() {
  await assertPageEnabled("careers");
  const { careers: c } = await getSiteSettings();
  return (
    <div className="bg-surface">
      <div className="mx-auto max-w-2xl px-5 pb-20 pt-8 sm:px-8">
        <Link href="/careers" className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-brand-ink hover:underline">
          <ArrowLeft size={16} aria-hidden /> Careers
        </Link>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{c.open_title}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{c.open_text}</p>
        <div className="mt-8 rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
          <ApplyForm roleSlug="open-application" roleTitle="an open application" />
        </div>
      </div>
    </div>
  );
}
