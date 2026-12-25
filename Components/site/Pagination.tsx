"use client";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** The current page, kept in the address (?page=2) so Back returns to the same place. */
export function usePage(total: number, size: number) {
  const pages = Math.max(1, Math.ceil(total / size));
  const [page, setPage] = useState(1);
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("page"));
    if (Number.isInteger(n) && n > 1) setPage(n);
  }, []);
  const go = (n: number) => {
    setPage(n);
    const url = new URL(window.location.href);
    if (n > 1) url.searchParams.set("page", String(n));
    else url.searchParams.delete("page");
    window.history.replaceState(window.history.state, "", url);
  };
  const current = Math.min(page, pages);
  return { page: current, pages, start: (current - 1) * size, end: current * size, go };
}

const box = "flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border px-3 text-[14px] font-medium transition-colors disabled:cursor-default disabled:opacity-35";
const idle = "border-line bg-surface text-ink/80 enabled:hover:border-brand/50 enabled:hover:text-brand-ink";

export default function Pagination({ page, pages, go }: { page: number; pages: number; go: (n: number) => void }) {
  if (pages < 2) return null;
  const move = (n: number, from: HTMLElement) => {
    go(n);
    // Bring the start of the list back into view.
    from.closest("section")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={(e) => move(page - 1, e.currentTarget)} className={`${box} ${idle}`}>
        <ChevronLeft size={17} aria-hidden />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} onClick={(e) => move(n, e.currentTarget)} className={`${box} ${n === page ? "border-brand bg-brand text-white" : idle}`}>
          {n}
        </button>
      ))}
      <button type="button" aria-label="Next page" disabled={page === pages} onClick={(e) => move(page + 1, e.currentTarget)} className={`${box} ${idle}`}>
        <ChevronRight size={17} aria-hidden />
      </button>
    </nav>
  );
}
