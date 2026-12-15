"use client";

import { createBrowserClient } from "@supabase/ssr";

// Supabase in the browser, as the signed-in person (same session cookie as the server).
// Only for what can't go through a Server Action, like uploading a 20 MB rider.
export function supabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase isn't configured (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).");
  return createBrowserClient(url, key);
}
