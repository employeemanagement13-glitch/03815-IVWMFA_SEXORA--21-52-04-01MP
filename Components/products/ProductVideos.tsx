"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { embedUrl, videoThumb, type ProductVideo } from "@/lib/videos";

/** Click-to-play videos. Nothing from YouTube or Vimeo loads until the visitor presses play. */
export default function ProductVideos({ videos, productName }: { videos: ProductVideo[]; productName: string }) {
  const [playing, setPlaying] = useState<Record<string, boolean>>({});
  if (!videos || videos.length === 0) return null;

  return (
    <section className="mb-16" aria-labelledby="product-videos">
      <h2 id="product-videos" className="heading3 mb-2">
        See {productName} in action
      </h2>
      <p className="mb-6 text-ink/70">Short videos that show how it works.</p>
      <div className={`grid gap-6 ${videos.length === 1 ? "" : "md:grid-cols-2"}`}>
        {videos.map((v) => {
          const embed = embedUrl(v);
          const thumb = videoThumb(v);
          const on = !!playing[v.id];
          return (
            <figure key={v.id} className="card overflow-hidden">
              <div className="relative aspect-video bg-[#1c2a26]">
                {v.source === "file" ? (
                  <video src={v.url} poster={v.poster} controls preload="metadata" playsInline className="h-full w-full object-contain" />
                ) : on && embed ? (
                  <iframe
                    src={embed}
                    title={v.title}
                    className="absolute inset-0 h-full w-full"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : embed ? (
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => ({ ...p, [v.id]: true }))}
                    aria-label={`Play video: ${v.title}`}
                    className="group absolute inset-0 flex items-center justify-center"
                  >
                    {thumb && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-90" />
                    )}
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
                      <Play size={26} className="ml-1" fill="currentColor" aria-hidden />
                    </span>
                  </button>
                ) : (
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center text-white underline"
                  >
                    Watch video
                  </a>
                )}
              </div>
              <figcaption className="p-4">
                <p className="font-semibold text-ink">{v.title}</p>
                {v.description && <p className="mt-1 text-[14.5px] text-ink/70">{v.description}</p>}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
