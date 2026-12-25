// utils/supabaseAdmin.ts
// Server-only client that uses the service-role key. Never import this from a client component.
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";

// Deliberately NO fallback to the public anon key: if the service key is missing,
// admin and server queries fail loudly instead of quietly running with the wrong privileges.
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "missing-service-role-key";

export const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
