"use client";
// Type a Lucide icon name: the icon shows beside the box, with matching names to pick from.
import { useState } from "react";
import { icons } from "lucide-react";
import { inputCls } from "./ui";
import { SafeIcon } from "@/Components/SafeIcon";

const NAMES = Object.keys(icons);
const flat = (v: string) => v.replace(/[-_ ]/g, "").toLowerCase();

export default function IconInput({ value, onChange, label = "Icon name (Lucide)", placeholder = "Smartphone" }: { value?: string; onChange: (v: string) => void; label?: string; placeholder?: string }) {
  const [focused, setFocused] = useState(false);
  const q = flat(value ?? "");
  const exact = NAMES.find((n) => flat(n) === q);
  const matches = q
    ? [...NAMES.filter((n) => flat(n).startsWith(q)), ...NAMES.filter((n) => flat(n).indexOf(q) > 0)].slice(0, 10)
    : [];

  return (
    <div onFocus={() => setFocused(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}>
      <div className="flex items-center gap-2">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-brand/10 text-brand-ink">
          {exact ? <SafeIcon name={exact} size={20} /> : <span aria-hidden className="text-xs text-ink/40">?</span>}
        </span>
        <input aria-label={label} placeholder={`${label}, e.g. ${placeholder}`} autoComplete="off" className={inputCls} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
      </div>
      {q && !exact && matches.length === 0 && <p className="mt-1 text-xs text-red-600">No icon has that name.</p>}
      {focused && matches.length > (exact ? 1 : 0) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {matches.map((n) => (
            <button key={n} type="button" onClick={() => onChange(n)} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-xs text-ink hover:border-brand hover:text-brand-ink">
              <SafeIcon name={n} size={14} /> {n}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
