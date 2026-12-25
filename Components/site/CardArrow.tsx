import { ArrowUpRight } from "lucide-react";

/** Card arrow: points to the top right and turns to the right when the card (the "group") is hovered. */
export default function CardArrow({ size = 16, className = "" }: { size?: number; className?: string }) {
  return <ArrowUpRight size={size} className={`shrink-0 transition-transform duration-200 group-hover:rotate-45 ${className}`} aria-hidden />;
}
