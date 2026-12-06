"use server";

import { supabaseServer } from "@/lib/supabase/server";
import { UUID, cleanLinks, orNull, position, text } from "./validate";

// Saving the signed-in person's profile from the profile editors, as that person: the access
// rules (RLS) decide what each call may change, not this file. What this file does check is the
// shape of what arrives, since anyone can call a Server Action with anything: links must be web
// links (they become <a href> on public pages), ids must be ids, lists have a ceiling.
// Dev only until the dev has reviewed sign-in. Errors are logged and thrown without detail.

async function client() {
  if (process.env.NODE_ENV === "production") throw new Error("Not available");
  const supabase = await supabaseServer();
  if (!supabase) throw new Error("Supabase isn't configured");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) fail("save: not signed in", null);
  return { supabase, user };
}

function fail(step: string, error: { message: string } | null): never {
  console.error(`[profiles] ${step}:`, error?.message);
  throw new Error(`Couldn't ${step}`);
}

/** Town and position from a typed address (the government's free address list, no account). */
async function locate(address: string): Promise<{ city: string; lat: number; lng: number } | null> {
  if (address.length < 3) return null;
  try {
    const res = await fetch(`https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(address)}&limit=1`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const hit = (await res.json()).features?.[0];
    if (!hit || hit.properties.score < 0.5) return null;
    const city: string = (hit.properties.district ?? hit.properties.city ?? "").replace(/ Arrondissement$/i, "");
    return { city, lng: hit.geometry.coordinates[0], lat: hit.geometry.coordinates[1] };
  } catch {
    return null;
  }
}

// ——— Venues ———

export type VenueProfileFields = {
  name: string;
  venueType: string;
  description: string;
  address: string;
  /** Picked from the address suggestions; none when typed freely. */
  place?: { town: string; lat: number; lng: number };
  capacityRange: string;
  /** Digits, or "". */
  capacity: string;
  loadInNotes: string;
  links: { platform: string; url: string }[];
};

/** The venue's own fields (everything but photos, equipment and contacts). */
export async function saveVenueProfile(answers: VenueProfileFields) {
  const { supabase, user } = await client();
  const { data: venue, error: readError } = await supabase.from("venue_profiles").select("id, address").eq("user_id", user.id).maybeSingle();
  if (readError || !venue) fail("find the venue", readError);

  const address = text(answers.address, 300);
  const capacity = Number.parseInt(text(answers.capacity, 6), 10);
  const fields: Record<string, unknown> = {
    name: text(answers.name, 120),
    venue_type: orNull(text(answers.venueType, 40)),
    description: orNull(text(answers.description, 2000)),
    address: orNull(address),
    capacity_range: orNull(text(answers.capacityRange, 20)),
    capacity: capacity > 0 ? capacity : null,
    load_in_notes: orNull(text(answers.loadInNotes, 300)),
    social_links: cleanLinks(answers.links),
  };
  if (!fields.name) return; // The editor shows "Enter your venue's name"; keep what's saved.

  // A picked address brings its town; a newly typed one is looked up; an unchanged one keeps its own.
  const picked = position(answers.place);
  const place = picked ?? (address !== (venue.address ?? "") ? await locate(address) : undefined);
  if (place !== undefined) Object.assign(fields, { city: place?.city || null, lat: place?.lat ?? null, lng: place?.lng ?? null });

  const { error } = await supabase.from("venue_profiles").update(fields).eq("id", venue.id);
  if (error) fail("save the venue", error);
}

export type ContactAnswer = { id: string; name: string; role?: string; phone: string };

/** The contacts acts can call: adds the new ones, updates the rest, removes the ones taken off. */
export async function saveVenueContacts(contacts: ContactAnswer[]) {
  const { supabase } = await client();
  const { data: venueId, error: idError } = await supabase.rpc("my_venue_id");
  if (idError || !venueId) fail("find the venue", idError);

  const rows = (Array.isArray(contacts) ? contacts : [])
    .slice(0, 30)
    .filter((c) => UUID.test(String(c?.id)) && text(c?.name, 120))
    .map((c) => ({ id: String(c.id), venue_id: venueId as string, name: text(c.name, 120), role: orNull(text(c.role, 80)), phone: orNull(text(c.phone, 40)) }));

  const { data: before, error: readError } = await supabase.from("venue_contacts").select("id").eq("venue_id", venueId);
  if (readError) fail("read contacts", readError);
  const keep = new Set(rows.map((r) => r.id));
  const dropped = (before ?? []).map((r) => r.id as string).filter((id) => !keep.has(id));
  if (dropped.length) {
    // A Call that had this contact keeps the night without one (availabilities_night_contact_fk).
    const { error } = await supabase.from("venue_contacts").delete().eq("venue_id", venueId).in("id", dropped);
    if (error) fail("remove contacts", error);
  }
  if (rows.length) {
    const { error } = await supabase.from("venue_contacts").upsert(rows, { onConflict: "id" });
    if (error) fail("save contacts", error);
  }
}
