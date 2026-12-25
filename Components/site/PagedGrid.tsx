"use client";
// Cards in pages. Every card stays in the page's HTML (so search engines see all links); only one page shows.
import { Children, useEffect, type ReactNode } from "react";
import Pagination, { usePage } from "./Pagination";

export default function PagedGrid({ children, size, className, id }: { children: ReactNode; size: number; className: string; id?: string }) {
  const items = Children.toArray(children);
  const { page, pages, start, end, go } = usePage(items.length, size);
  // Arriving from a link to this list ("Explore More"): bring it into view.
  useEffect(() => {
    if (!id || window.location.hash !== `#${id}`) return;
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView(), 150);
    return () => clearTimeout(t);
  }, [id]);
  return (
    <>
      <div id={id} className={`scroll-mt-24 ${className}`}>
        {items.map((child, i) => (
          <div key={i} hidden={i < start || i >= end} className="card-in">
            {child}
          </div>
        ))}
      </div>
      <Pagination page={page} pages={pages} go={go} />
    </>
  );
}
