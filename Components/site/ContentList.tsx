"use client";
import { useMemo, useState } from "react";
import MediaFrame from "@/Components/site/MediaFrame";
import { FileText, Search } from "lucide-react";
import CardArrow from "./CardArrow";
import Pagination, { usePage } from "./Pagination";

export type ContentItem = {
  key: string;
  href: string;
  external?: boolean;
  title: string;
  summary?: string;
  image?: string;
  date?: string;
  tag?: string;
};

const PAGE = 6;

function fmt(d?: string) {
  if (!d) return "";
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? "" : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Search, filter and pages for blog posts and publications. Plain markup, no animation libraries. */
export default function ContentList({
  items,
  noun,
  emptyText,
  actionLabel,
  heading,
}: {
  items: ContentItem[];
  noun: string;
  emptyText: string;
  actionLabel: string;
  heading?: string;
}) {
  const [q, setQ] = useState("");
  const [tag, setTag] = useState("All");

  const tags = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.tag).filter(Boolean) as string[]))], [items]);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return items.filter((i) => (tag === "All" || i.tag === tag) && (!s || i.title.toLowerCase().includes(s) || (i.summary ?? "").toLowerCase().includes(s)));
  }, [items, q, tag]);
  const { page, pages, start, end, go } = usePage(list.length, PAGE);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-surface p-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand-ink">
          <FileText size={26} aria-hidden />
        </span>
        <p className="mt-4 text-[15px] leading-relaxed text-ink/80">{emptyText}</p>
      </div>
    );
  }

  return (
    <div>
      {heading && <h1 className="mb-8 text-center text-3xl font-medium tracking-tight text-ink md:text-4xl">{heading}</h1>}
      <div className="flex flex-col gap-5">
        <label className="relative block">
          <span className="sr-only">Search {noun}</span>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-ink" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              go(1);
            }}
            placeholder={`Search ${noun}...`}
            className="w-full rounded-lg border border-line bg-surface py-3 pl-11 pr-4 text-[14px] text-ink outline-none transition-all placeholder:text-ink/45 focus:border-brand focus:ring-1 focus:ring-brand"
          />
        </label>
        {tags.length > 2 && (
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter by category">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tag === t}
                onClick={() => {
                  setTag(t);
                  go(1);
                }}
                className={`rounded-md border px-4 py-1.5 text-[14px] font-medium transition-colors ${tag === t ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink/80 hover:border-brand/50 hover:text-brand-ink"}`}
              >
                {t}
              </button>
            ))}
          </div>
        )}
        <p className="text-[13.5px] text-ink/60" aria-live="polite">
          Showing {list.length ? start + 1 : 0}–{Math.min(end, list.length)} of {list.length} {noun}
        </p>
      </div>

      {list.length === 0 ? (
        <p className="mt-12 text-center text-[14.5px] text-ink/70">Nothing matches that search. Try a different word or category.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.slice(start, end).map((i) => (
            <li key={i.key} className="card-in list-none">
              <a
                href={i.href}
                {...(i.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="card group flex h-full flex-col p-5"
              >
                <div className="h-48 w-full shrink-0 overflow-hidden rounded-xl bg-tint">
                  {i.image ? (
                    <MediaFrame src={i.image} alt={i.title} className="h-48" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-brand-ink/40">
                      <FileText size={40} aria-hidden />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col pt-6">
                  <p className="text-sm text-ink/70">
                    {fmt(i.date)}
                    {i.tag && <span>{fmt(i.date) ? " — " : ""}{i.tag}</span>}
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-[18px] font-medium leading-snug text-ink">{i.title}</h3>
                  {i.summary && <p className="mt-3 line-clamp-3 flex-1 text-[14.5px] leading-relaxed text-ink/75">{i.summary}</p>}
                  <span className="mt-5 flex items-center text-sm font-medium text-brand-ink">
                    {actionLabel}
                    <CardArrow size={18} className="ml-2" />
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} pages={pages} go={go} />
    </div>
  );
}
