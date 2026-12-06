import "server-only";
import { format } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { appHrefs } from "../../session";
import { backlineLine } from "../../call-data";
import { readContacts, venuePhotoUrl, type VenueRow } from "../../venue-data";

/** What Post a Call needs from the database, for posting and for editing. */
export async function postCallProps(supabase: SupabaseClient, venue: VenueRow, lang: Locale, editingId?: string) {
  const today = format(new Date(), "yyyy-MM-dd");
  const [{ data: genres }, { data: live }, contacts, backline] = await Promise.all([
    supabase.from("genre_tags").select("slug, label_en, label_fr").order("id"),
    supabase.from("availabilities").select("id, date").eq("venue_id", venue.id).neq("status", "cancelled").gte("date", today),
    readContacts(supabase, venue.id),
    backlineLine(supabase, venue.id, lang),
  ]);
  const copy = venueAppCopy(lang);
  return {
    copy: copy.postCall,
    lang,
    today,
    genres: (genres ?? []).map((g) => ({ value: g.slug as string, label: (lang === "fr" ? (g.label_fr ?? g.label_en) : g.label_en) as string })),
    popularGenres: ["rock", "indie", "folk", "electronic", "jazz", "hip-hop", "metal"],
    // The Call being edited doesn't block its own night.
    existingCallDates: (live ?? []).filter((c) => c.id !== editingId).map((c) => c.date as string),
    contacts,
    loadInNotes: venue.load_in_notes ?? undefined,
    venue: { name: venue.name, coverSrc: venue.photos[0] ? venuePhotoUrl(supabase, venue.photos[0]) : undefined },
    backline: backline || (lang === "fr" ? "Aucun matériel sur votre profil." : "No equipment on your profile."),
    editBacklineHref: appHrefs(lang).profile,
    closeHref: appHrefs(lang).calendar,
    doneHref: appHrefs(lang).calendar,
  };
}
