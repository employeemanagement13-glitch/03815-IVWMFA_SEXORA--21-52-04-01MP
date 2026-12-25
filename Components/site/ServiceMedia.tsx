// The picture for a service: what the admin uploaded, otherwise the built-in illustration.
import MediaFrame from "./MediaFrame";
import ServiceIllustration from "./ServiceIllustration";
import { isVideoUrl, mediaUrl } from "@/lib/media";

export default function ServiceMedia({ service, className = "", eager = false }: { service: { slug: string; art?: string; media?: string; name: string }; className?: string; eager?: boolean }) {
  if (!service.media) return <ServiceIllustration slug={service.art || service.slug} className={className} />;
  const src = mediaUrl(service.media);
  return <MediaFrame video={isVideoUrl(src)} src={src} alt={service.name} eager={eager} className={className} />;
}
