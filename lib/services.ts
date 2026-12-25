// Services shown on the website, edited in /admin/services and stored in site_settings.
// Until the admin saves once, the built-in ones in siteContent.ts are used.
import { unstable_cache, revalidateTag } from "next/cache";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { CONTACT_PAGE, SERVICES, type ServicePage } from "./siteContent";

export async function readServices(): Promise<ServicePage[]> {
  const { data, error } = await supabaseAdmin.from("site_settings").select("value").eq("key", "services").maybeSingle();
  if (error || !data || !Array.isArray(data.value)) return SERVICES;
  return data.value as ServicePage[];
}

export const getServices = unstable_cache(readServices, ["services-v1"], { tags: ["services"], revalidate: 300 });

export function refreshServices() {
  revalidateTag("services", { expire: 0 });
}

/** Choices for "what do you need help with": every service, then the products and "not sure". */
export function helpOptions(services: ServicePage[]) {
  const builtIn = new Set(SERVICES.map((s) => s.slug));
  const fixed = CONTACT_PAGE.helpOptions;
  return [
    // Built-in services keep the value already stored on older messages.
    ...services.map((s) => ({ value: fixed.find((o) => o.topic === s.slug)?.value ?? s.name.slice(0, 60), label: s.name, topic: s.slug })),
    ...fixed.filter((o) => !builtIn.has(o.topic)),
  ];
}
