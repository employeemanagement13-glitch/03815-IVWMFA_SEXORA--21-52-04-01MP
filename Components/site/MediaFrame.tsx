"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isVideoUrl } from "@/lib/media";

type Props = {
  src: string;
  alt: string;
  video?: boolean;
  poster?: string;
  /** Shape and size of the box, e.g. "aspect-video" or "h-48". */
  className?: string;
  /** For the picture at the top of a page: load it at once. */
  eager?: boolean;
};

// Only our own storage (or a local preview) is known to allow reading pixels.
const readable = (src: string) => /^(blob:|data:|\/)|\.supabase\.co\/storage\//.test(src);

// Photos on our own site are resized to the screen by Next's image service (GIFs are left alone).
const resizable = (src: string) => /^\/(?!\/)[^?]*\.(jpe?g|png|webp)$/i.test(src);
const resized = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

/** Average colour of the top and bottom halves of a picture or video frame. */
function sample(el: HTMLImageElement | HTMLVideoElement): [string, string] | null {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 16;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(el, 0, 0, 16, 16);
    const data = ctx.getImageData(0, 0, 16, 16).data;
    const half = (from: number) => {
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = from; i < from + data.length / 2; i += 4) {
        if (data[i + 3] < 128) continue;
        r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
      }
      return n ? `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})` : "rgb(34, 94, 77)";
    };
    return [half(0), half(data.length / 2)];
  } catch {
    return null;
  }
}

/**
 * Shows any picture, GIF or video neatly in a fixed box. Landscape and square media fill the box.
 * Portrait media is shown whole, in the middle. Only portrait videos get a backdrop made from their
 * own colours; pictures are never tinted.
 */
export default function MediaFrame({ src, alt, eager = false, video: asVideo = false, poster, className = "aspect-video" }: Props) {
  const video = asVideo || isVideoUrl(src);
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [tall, setTall] = useState(false);
  const [colors, setColors] = useState<[string, string] | null>(null);
  const [muted, setMuted] = useState(true);
  // A video is only downloaded once it is about to be seen.
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(""); // the resized copy could not be made: use the original
  const small = resizable(src) && failed !== src;

  const measure = useCallback(() => {
    const el = video ? vid.current : img.current;
    const frame = box.current;
    if (!el || !frame || !frame.clientHeight) return;
    const w = "videoWidth" in el ? el.videoWidth : el.naturalWidth;
    const h = "videoHeight" in el ? el.videoHeight : el.naturalHeight;
    if (!w || !h) return;
    // "Tall" means portrait. A landscape picture in a very wide box is not tall, it just gets trimmed.
    const isTall = h > w;
    setTall(isTall);
    if (video && isTall && readable(src)) setColors(sample(el));
  }, [src, video]);

  useEffect(() => {
    setTall(false);
    setColors(null);
    measure(); // already loaded before the page became interactive
    if (!box.current) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [src, measure]);

  useEffect(() => {
    const v = vid.current;
    if (!video || !v) return;
    if (!near) {
      const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
      io.observe(v);
      return () => io.disconnect();
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, [video, src, near]);

  const fit = tall
    ? "relative z-10 mx-auto block h-full w-auto max-w-full rounded-lg object-contain py-2 drop-shadow-xl"
    : "block h-full w-full object-cover";
  const cors = readable(src) ? ("anonymous" as const) : undefined;
  const [a, b] = colors ?? ["#225e4d", "#14382e"];

  return (
    <div
      ref={box}
      className={`relative w-full overflow-hidden bg-tint ${className}`}
      style={tall && video ? { background: `linear-gradient(160deg, ${a}, ${b})` } : undefined}
    >
      {video ? (
        <>
          <video ref={vid} src={near ? src : undefined} poster={poster} crossOrigin={cors} aria-label={alt} muted={muted} loop playsInline preload="metadata" onLoadedData={measure} className={fit} />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMuted((m) => !m);
            }}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75"
          >
            {muted ? <VolumeX size={17} aria-hidden /> : <Volume2 size={17} aria-hidden />}
          </button>
        </>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={img} src={small ? resized(src, 828) : src} srcSet={small ? `${resized(src, 640)} 640w, ${resized(src, 1200)} 1200w` : undefined} sizes={small ? "(min-width: 768px) 50vw, 100vw" : undefined} onError={() => small && setFailed(src)} alt={alt} crossOrigin={cors} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" onLoad={measure} className={fit} />
      )}
    </div>
  );
}
