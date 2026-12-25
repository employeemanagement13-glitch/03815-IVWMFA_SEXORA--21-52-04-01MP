"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Quote } from "lucide-react";

type Item = { quote: string; author: string; company: string };

/** One testimonial in focus, the others peeking at the sides. Swipe, use the arrows, or let it advance by itself. */
export default function TestimonialSlider({ items }: { items: Item[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  const goTo = useCallback((i: number) => {
    const t = track.current;
    const el = t?.children[i] as HTMLElement | undefined;
    if (!t || !el) return;
    t.scrollTo({ left: el.offsetLeft - (t.clientWidth - el.clientWidth) / 2, behavior: "smooth" });
  }, []);

  const onScroll = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const mid = t.scrollLeft + t.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    Array.from(t.children).forEach((c, i) => {
      const el = c as HTMLElement;
      const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setActive(best);
  }, []);

  useEffect(() => {
    if (n < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => goTo((active + 1) % n), 7000);
    return () => clearInterval(id);
  }, [active, n, paused, goTo]);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(Math.min(n - 1, active + 1));
        if (e.key === "ArrowLeft") goTo(Math.max(0, active - 1));
      }}
    >
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto py-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-8"
        style={{ paddingInline: "calc(50% - min(240px, 42vw))" }}
      >
        {items.map((t, i) => (
          <figure
            key={t.author}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}`}
            className={`flex w-[min(480px,84vw)] flex-none snap-center flex-col card p-6 transition-all duration-500 md:p-7 ${i === active ? "scale-100 opacity-100" : "scale-[0.93] opacity-40"}`}
          >
            <Quote size={24} className="text-brand-ink/60" aria-hidden />
            <blockquote className="mt-3 flex-1 text-[14.5px] leading-[1.7] text-ink">{t.quote}</blockquote>
            <figcaption className="mt-5 border-t border-line pt-4">
              <span className="block text-[14px] font-semibold text-ink">{t.author}</span>
              {t.company && <span className="block text-[13px] text-ink/60">{t.company}</span>}
            </figcaption>
          </figure>
        ))}
      </div>

      {n > 1 && (
        <div className="mt-6 flex items-center justify-center gap-5">
          <div className="flex items-center gap-2">
            {items.map((t, i) => (
              <button
                key={t.author}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show testimonial ${i + 1}`}
                aria-current={i === active}
                className={`h-2.5 rounded-full transition-all duration-300 ${i === active ? "w-7 bg-brand" : "w-2.5 bg-line hover:bg-brand/50"}`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
