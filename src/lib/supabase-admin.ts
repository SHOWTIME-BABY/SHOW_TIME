import "server-only";
import { createClient } from "@supabase/supabase-js";

// Server-only client with the secret key. It bypasses RLS, so it must never be
// imported from a Client Component ("server-only" makes that a build error).
export function supabaseAdmin() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
