"use client";

import React, { useState } from "react";
import { ArrowUp, ArrowDown, Trash2, Link2, Film } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { detectSource, videoThumb, MAX_VIDEOS, type ProductVideo } from "@/lib/videos";
import { useAdmin } from "@/Components/admin/ui";
import FileDrop from "@/Components/admin/FileDrop";

const field = "w-full rounded-lg border border-line bg-surface p-2.5 text-sm text-ink shadow-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand";
const MAX_MB = 50;

/** Add product videos by pasting a link (YouTube, Vimeo or any video file URL) or by uploading a file. */
export default function VideosEditor({ videos, onChange, slug }: { videos: ProductVideo[]; onChange: (v: ProductVideo[]) => void; slug: string }) {
  const { toast } = useAdmin();
  const [link, setLink] = useState("");
  const [uploading, setUploading] = useState(false);

  const full = videos.length >= MAX_VIDEOS;
  const patch = (i: number, p: Partial<ProductVideo>) => onChange(videos.map((v, j) => (j === i ? { ...v, ...p } : v)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= videos.length) return;
    const next = [...videos];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  function addLink() {
    const url = link.trim();
    let ok = false;
    try {
      ok = new URL(url).protocol === "https:";
    } catch {}
    if (!ok) return toast("Paste a full link that starts with https://", "error");
    onChange([...videos, { id: `v-${Date.now().toString(36)}`, title: "", source: detectSource(url), url }]);
    setLink("");
  }

  async function upload(file: File) {
    if (file.size > MAX_MB * 1024 * 1024) return toast(`This file is larger than ${MAX_MB} MB. Upload it to YouTube or Vimeo and paste the link instead.`, "error");
    setUploading(true);
    try {
      const r = await fetch("/api/admins/video-upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contentType: file.type, slug }) });
      const j = await r.json();
      if (!r.ok || !j.success) throw new Error(j.error || "Could not start the upload.");
      const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const { error } = await sb.storage.from("product-images").uploadToSignedUrl(j.path, j.token, file, { contentType: file.type });
      if (error) throw new Error(error.message);
      onChange([...videos, { id: `v-${Date.now().toString(36)}`, title: file.name.replace(/\.[^.]+$/, ""), source: "file", url: j.publicUrl }]);
      toast("Video uploaded. Save the product to publish it.", "info");
    } catch (e: any) {
      toast(e?.message || "Upload failed.", "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink/70">
        Videos show on the product page under “See it in action”. Paste a YouTube or Vimeo link (best for long videos), or upload a short MP4/WebM/MOV up to {MAX_MB} MB.
      </p>

      {videos.length > 0 && (
        <ul className="space-y-3">
          {videos.map((v, i) => {
            const thumb = videoThumb(v);
            return (
              <li key={v.id} className="rounded-xl border border-line p-3">
                <div className="flex gap-3">
                  <div className="flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#1c2a26] text-white/70">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt="" className="h-full w-full object-cover" />
                    ) : v.source === "file" ? (
                      <video src={v.url} preload="metadata" muted className="h-full w-full object-cover" />
                    ) : (
                      <Film size={22} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <input aria-label="Video title" className={field} placeholder="Video title (for example: Taking an order in 60 seconds)" value={v.title} onChange={(e) => patch(i, { title: e.target.value })} />
                    <input aria-label="Video description" className={field} placeholder="One line about what it shows (optional)" value={v.description ?? ""} onChange={(e) => patch(i, { description: e.target.value })} />
                    <p className="truncate text-xs text-ink/55">{v.source === "file" ? "Uploaded file" : v.source === "youtube" ? "YouTube" : v.source === "vimeo" ? "Vimeo" : "Link"} · {v.url}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded p-1.5 hover:bg-soft disabled:opacity-30"><ArrowUp size={15} /></button>
                    <button type="button" aria-label="Move down" disabled={i === videos.length - 1} onClick={() => move(i, 1)} className="rounded p-1.5 hover:bg-soft disabled:opacity-30"><ArrowDown size={15} /></button>
                    <button type="button" aria-label="Remove video" onClick={() => onChange(videos.filter((_, j) => j !== i))} className="rounded p-1.5 text-red-600 hover:!bg-red-500/10"><Trash2 size={15} /></button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {full ? (
        <p className="text-sm text-amber-700">You have reached the limit of {MAX_VIDEOS} videos.</p>
      ) : (
        <div className="space-y-3">
          <FileDrop accept="video/mp4,video/webm,video/quicktime" busy={uploading} title="Drag and drop a video here" hint={`MP4, WebM or MOV, up to ${MAX_MB} MB. Or click to browse.`} onFile={upload} />
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="relative">
            <Link2 size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              aria-label="Video link"
              className={`${field} pl-9`}
              placeholder="https://www.youtube.com/watch?v=…"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addLink();
                }
              }}
            />
          </div>
          <button type="button" onClick={addLink} className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-strong">Add link</button>
          </div>
                  </div>
      )}
    </div>
  );
}
