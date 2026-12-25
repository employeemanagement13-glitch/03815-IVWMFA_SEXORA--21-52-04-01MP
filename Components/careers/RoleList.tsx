"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, CalendarClock, MapPin, Search } from "lucide-react";
import CardArrow from "@/Components/site/CardArrow";
import Pagination, { usePage } from "@/Components/site/Pagination";

export type RoleCard = {
  id: string;
  slug: string;
  position: string;
  category: string;
  summary: string;
  type: string;
  place: string;
  applyBy: string;
};

/** Open roles with search, category filter and smooth re-ordering. */
export default function RoleList({ roles }: { roles: RoleCard[] }) {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => ["All", ...Array.from(new Set(roles.map((r) => r.category).filter(Boolean)))], [roles]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return roles.filter(
      (r) => (category === "All" || r.category === category) && (!s || [r.position, r.summary, r.category, r.type, r.place].some((v) => v.toLowerCase().includes(s))),
    );
  }, [roles, q, category]);
  const { page, pages, start, end, go } = usePage(list.length, 4);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-col gap-5">
        <label className="relative block">
          <span className="sr-only">Search roles</span>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-ink" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              go(1);
            }}
            placeholder="Search roles..."
            className="w-full rounded-lg border border-line bg-surface py-3 pl-11 pr-4 text-[14px] text-ink outline-none transition-all placeholder:text-ink/45 focus:border-brand focus:ring-1 focus:ring-brand"
          />
        </label>
        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter by category">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={category === c}
                onClick={() => {
                  setCategory(c);
                  go(1);
                }}
                className={`cursor-pointer rounded-md border px-4 py-1.5 text-[14px] font-medium transition-colors ${category === c ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink/80 hover:border-brand/50 hover:text-brand-ink"}`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <p className="text-[13.5px] text-ink/60" aria-live="polite">
          Showing {list.length ? start + 1 : 0}–{Math.min(end, list.length)} of {list.length} roles
        </p>
      </div>

      <ul className="relative mt-6 space-y-4">
          {list.slice(start, end).map((r) => (
            <li key={r.id} className="card-in list-none">
              <Link href={`/careers/${r.slug}`} className="card group block p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    {r.category && <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-ink">{r.category}</p>}
                    <h3 className="mt-1 text-lg font-semibold text-ink">{r.position}</h3>
                  </div>
                  <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-ink transition-colors group-hover:bg-brand group-hover:text-white">
                    <CardArrow size={17} />
                  </span>
                </div>
                {r.summary && <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-ink/75">{r.summary}</p>}
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-ink/70">
                  <span className="inline-flex items-center gap-1.5"><Briefcase size={15} aria-hidden /> {r.type}</span>
                  <span className="inline-flex items-center gap-1.5"><MapPin size={15} aria-hidden /> {r.place}</span>
                  {r.applyBy && <span className="inline-flex items-center gap-1.5"><CalendarClock size={15} aria-hidden /> Apply by {r.applyBy}</span>}
                </div>
              </Link>
            </li>
          ))}
      </ul>
      <Pagination page={page} pages={pages} go={go} />

      {list.length === 0 && <p className="mt-12 text-center text-[14.5px] text-ink/70">No role matches that search. Try a different word or category.</p>}
    </div>
  );
}
