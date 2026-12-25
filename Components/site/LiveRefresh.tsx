"use client";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const EVERY = 30_000;
const SLOW_EVERY = 120_000;
const LONGEST = 300_000;

/**
 * Keeps an open public page current without reloading it for nothing. It asks a tiny address whether
 * an admin has saved something, and only then re-reads the page data. It waits while the tab is hidden
 * or offline, asks less often on slow or data-saving connections, and backs off when requests fail.
 */
export default function LiveRefresh({ version }: { version: number }) {
  const router = useRouter();
  const pathname = usePathname() || "";
  const known = useRef(version);

  useEffect(() => {
    known.current = Math.max(known.current, version);
  }, [version]);

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/sign-")) return;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let busy = false;
    let failures = 0;
    let last = Date.now();

    const wait = () => {
      const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
      const slow = c?.saveData || /(^|-)(2g|3g)$/.test(c?.effectiveType ?? "");
      return Math.min((slow ? SLOW_EVERY : EVERY) * 2 ** failures, LONGEST);
    };
    const schedule = () => {
      clearTimeout(timer);
      if (!stopped) timer = setTimeout(check, wait());
    };

    async function check() {
      if (busy || stopped) return;
      if (document.visibilityState !== "visible" || !navigator.onLine) return schedule();
      busy = true;
      last = Date.now();
      const giveUp = new AbortController();
      const limit = setTimeout(() => giveUp.abort(), 10_000);
      try {
        const res = await fetch("/live-version", { signal: giveUp.signal, credentials: "omit" });
        if (!res.ok) throw new Error(String(res.status));
        const { v } = await res.json();
        failures = 0;
        if (!stopped && typeof v === "number" && v > known.current) {
          known.current = v;
          router.refresh();
        }
      } catch {
        failures = Math.min(failures + 1, 4);
      } finally {
        clearTimeout(limit);
        busy = false;
        schedule();
      }
    }

    const soon = () => {
      if (document.visibilityState === "visible" && Date.now() - last > 5000) check();
    };
    schedule();
    document.addEventListener("visibilitychange", soon);
    window.addEventListener("focus", soon);
    window.addEventListener("online", soon);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", soon);
      window.removeEventListener("focus", soon);
      window.removeEventListener("online", soon);
    };
  }, [pathname, router]);

  return null;
}
