"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { FileText, Film, ImageIcon, Loader2, UploadCloud, X } from "lucide-react";
import { useAdmin } from "./ui";
import MediaFrame from "@/Components/site/MediaFrame";

/** Does the file match an input `accept` string such as "image/*,application/pdf"? */
function matches(file: File, accept: string) {
  return accept.split(",").some((raw) => {
    const a = raw.trim().toLowerCase();
    if (!a) return false;
    if (a.startsWith(".")) return file.name.toLowerCase().endsWith(a);
    if (a.endsWith("/*")) return file.type.startsWith(a.slice(0, -1));
    return file.type === a;
  });
}

const size = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Upload box: drag a file onto it, or click (or press Enter) to browse. */
export default function FileDrop({
  accept,
  onFile,
  title = "Drag and drop a file here",
  hint,
  busy = false,
  compact = false,
  id,
  value,
  onRemove,
}: {
  accept: string;
  onFile: (file: File) => void;
  title?: string;
  hint?: string;
  busy?: boolean;
  compact?: boolean;
  id?: string;
  /** What is in this slot now: a newly chosen file or the saved address. */
  value?: File | string | null;
  /** Shows a cross on a filled box that empties it. */
  onRemove?: () => void;
}) {
  const { toast } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const autoId = useId();
  const [over, setOver] = useState(false);
  const [picked, setPicked] = useState<File | null>(null);
  const depth = useRef(0);

  const current: File | string | null = value !== undefined ? value : picked;
  const [preview, setPreview] = useState<{ url: string; video: boolean } | null>(null);
  useEffect(() => {
    if (!current || busy) return setPreview(null);
    if (typeof current === "string") return setPreview({ url: current, video: /\.(mp4|webm|mov|ogg)(\?|$)/i.test(current) });
    if (!/^(image|video)\//.test(current.type)) return setPreview(null);
    const url = URL.createObjectURL(current);
    setPreview({ url, video: current.type.startsWith("video/") });
    return () => URL.revokeObjectURL(url);
  }, [current, busy]);

  function take(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (!matches(file, accept)) return toast(`"${file.name}" is not an accepted file type.`, "error");
    if (files!.length > 1) toast("Only one file can go here. The first one was used.", "info");
    setPicked(file);
    onFile(file);
  }

  const Kind = accept.includes("pdf") ? FileText : accept.startsWith("video") ? Film : ImageIcon;
  const Lead = busy ? Loader2 : picked ? Kind : UploadCloud;

  const filled = Boolean(current) && !busy;

  return (
    <div className="relative w-full">
    <div
      role="button"
      tabIndex={0}
      aria-busy={busy}
      aria-describedby={hint ? `${autoId}-hint` : undefined}
      onClick={() => !busy && input.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !busy) {
          e.preventDefault();
          input.current?.click();
        }
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        depth.current += 1;
        setOver(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => {
        depth.current -= 1;
        if (depth.current <= 0) setOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        depth.current = 0;
        setOver(false);
        if (!busy) take(e.dataTransfer.files);
      }}
      className={`flex w-full cursor-pointer items-center rounded-xl border-2 border-dashed text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        compact && !preview ? "gap-3 px-4 py-3 text-left" : "flex-col justify-center gap-2 px-5 py-7"
      } ${over ? "border-brand bg-brand/10" : "border-line bg-surface hover:border-brand/60 hover:bg-brand/5"}`}
    >
      {preview ? (
        <span className="pointer-events-none block w-full overflow-hidden rounded-lg">
          <MediaFrame video={preview.video} src={preview.url} alt="" className={compact ? "h-28" : "h-48"} />
        </span>
      ) : (
        <span className={`flex shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand-ink ${compact ? "h-9 w-9" : "h-12 w-12"}`}>
          <Lead size={compact ? 18 : 22} className={busy ? "animate-spin" : ""} aria-hidden />
        </span>
      )}
      <span className="min-w-0 max-w-full">
        <span className="block truncate text-sm font-semibold text-ink">{busy ? "Uploading…" : over ? "Drop to add" : current instanceof File ? current.name : preview ? "Current file" : title}</span>
        <span id={`${autoId}-hint`} className="mt-0.5 block text-xs text-ink/60">
          {current instanceof File && !busy ? `${size(current.size)} · drop or click to replace` : preview ? "Drop another file here, or click, to replace it" : hint ?? "or click to browse"}
        </span>
      </span>
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          take(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
      {onRemove && filled && (
        <button
          type="button"
          aria-label="Remove file"
          title="Remove file"
          onClick={() => {
            setPicked(null);
            onRemove();
          }}
          className="absolute -right-2 -top-2 z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-red-600 shadow-md hover:bg-red-600 hover:text-white"
        >
          <X size={15} aria-hidden />
        </button>
      )}
    </div>
  );
}
