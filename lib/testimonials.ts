// Testimonials for the home page, edited in /admin/testimonials and stored in site_settings.
import { unstable_cache, revalidateTag } from "next/cache";
import { supabaseAdmin } from "@/utils/supabaseAdmin";
import { TESTIMONIALS } from "./siteContent";

export type Testimonial = { quote: string; author: string; company: string };

export async function readTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabaseAdmin.from("site_settings").select("value").eq("key", "testimonials").maybeSingle();
  // Nothing saved yet: start from the built-in ones.
  if (error || !data || !Array.isArray(data.value)) return TESTIMONIALS.filter((t) => t.quote.trim());
  return data.value as Testimonial[];
}

export const getTestimonials = unstable_cache(readTestimonials, ["testimonials-v1"], { tags: ["testimonials"], revalidate: 300 });

export function refreshTestimonials() {
  revalidateTag("testimonials", { expire: 0 });
}
