// One number that changes whenever an admin saves something public. Open pages compare it with the
// one they were built with, and only reload their data when it has moved.
import { unstable_cache } from "next/cache";
import { supabaseAdmin } from "@/utils/supabaseAdmin";

export async function readContentVersion(): Promise<number> {
  const { data, error } = await supabaseAdmin.from("site_settings").select("value").eq("key", "content_version").maybeSingle();
  if (error) throw new Error(error.message);
  return Number(data?.value) || 0;
}

export const getContentVersion = unstable_cache(async () => readContentVersion().catch(() => 0), ["content-version-v1"], {
  tags: ["content-version"],
  revalidate: 300,
});

export async function bumpContentVersion() {
  const { error } = await supabaseAdmin
    .from("site_settings")
    .upsert({ key: "content_version", value: Date.now(), updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) console.error("content version not saved:", error.message);
}
