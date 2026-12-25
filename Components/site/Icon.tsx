// Server-rendered icon. Looks the Lucide icon up by name on the server, so the full
// icon library never ships to the visitor's browser.
import { icons } from "lucide-react";

function toPascal(name: string) {
  return name
    .trim()
    .replace(/[-_ ]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
    .replace(/^(.)/, (c) => c.toUpperCase());
}

export default function Icon({ name, size = 22, className }: { name?: string; size?: number; className?: string }) {
  if (!name) return null;
  const Cmp = (icons as Record<string, React.ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>>)[toPascal(name)];
  if (!Cmp) return null;
  return <Cmp size={size} className={className} aria-hidden />;
}
