import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";

// Placeholder until the artist editor is on real data (next piece of this sprint).
export async function ArtistProfilePage({ lang }: { supabase: SupabaseClient; userId: string; lang: Locale }) {
  return <p className="p-inset-md">{lang === "fr" ? "Bientôt" : "Coming next"}</p>;
}
