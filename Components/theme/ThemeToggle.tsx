"use client";
import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type Theme = "system" | "light" | "dark";
const OPTIONS = [
  { value: "system", label: "Use system theme", icon: Monitor },
  { value: "light", label: "Light theme", icon: Sun },
  { value: "dark", label: "Dark theme", icon: Moon },
] as const;

const read = (): Theme => {
  try {
    const t = localStorage.getItem("theme");
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
};

function apply(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

/** System / Light / Dark switch. "System" follows the device and is the default. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    setTheme(read());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      setTheme(read());
      apply(read());
    };
    mq.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("themechange", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("themechange", sync);
    };
  }, []);

  function choose(t: Theme) {
    try {
      localStorage.setItem("theme", t);
    } catch {}
    setTheme(t);
    apply(t);
    window.dispatchEvent(new Event("themechange"));
  }

  return (
    <div role="group" aria-label="Colour theme" className={`inline-flex items-center gap-0.5 rounded-full border border-line p-0.5 ${className}`}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-label={o.label}
          title={o.label}
          aria-pressed={theme === o.value}
          onClick={() => choose(o.value)}
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${theme === o.value ? "bg-brand text-white" : "text-ink/60 hover:text-ink"}`}
        >
          <o.icon size={14} aria-hidden />
        </button>
      ))}
    </div>
  );
}
