"use server";

import { headers } from "next/headers";
import type { Locale } from "@/i18n/config";
import type { OnboardingResult } from "@/components/artist-onboarding/artist-onboarding";
import { supabaseServer } from "@/lib/supabase/server";

// Sign-up and artist onboarding against Supabase, as the signed-in person: the access rules (RLS)
// decide what each call may do, not this file. Dev only until the dev has reviewed sign-in.
// Errors are logged here and thrown without detail; the screens show a plain "try again".

async function client() {
  if (process.env.NODE_ENV === "production") throw new Error("Not available");
  const supabase = await supabaseServer();
  if (!supabase) throw new Error("Supabase isn't configured");
  return supabase;
}

const back = (origin: string, lang: Locale) => `${origin}/auth/confirm?next=/dev/sign-up/${lang === "en" ? "en" : "fr"}`;

async function origin() {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

function fail(step: string, error: { message: string } | null): never {
  console.error(`[sign-up] ${step}:`, error?.message);
  throw new Error(`Couldn't ${step}`);
}

/** Emails a sign-in link (creates the account the first time). */
export async function sendEmailLink(email: string, lang: Locale) {
  const supabase = await client();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: back(await origin(), lang), data: { locale: lang } },
  });
  if (error) fail("send the link", error);
}

/** The Google page to send the person to. */
export async function googleSignInUrl(lang: Locale) {
  const supabase = await client();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: back(await origin(), lang), skipBrowserRedirect: true },
  });
  if (error || !data.url) fail("start Google sign-in", error);
  return data.url;
}

/** Sets profiles.role, once (choose_role ignores later calls). */
export async function chooseRole(role: "artist" | "venue") {
  const supabase = await client();
  const { error } = await supabase.rpc("choose_role", { p_role: role });
  if (error) fail("choose the role", error);
}

export async function signOut() {
  const supabase = await client();
  await supabase.auth.signOut();
}

type ArtistAnswers = Omit<OnboardingResult, "rider">;

/**
 * Saves what the artist onboarding collected: artist_profiles, then its genres, members and needs.
 * Safe to run again: it updates the profile and replaces the lists, so a retry after a failure
 * doesn't leave half a profile behind. Returns the artist id (the rider is uploaded from the
 * browser into riders/<artist id>/, since a 20 MB file is too big for a Server Action).
 */
export async function saveArtistOnboarding(answers: ArtistAnswers): Promise<string> {
  const supabase = await client();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) fail("save: not signed in", null);

  const video = (p: string) => p === "youtube" || p === "vimeo";
  // The older {instrument, count} lineup is still read by some screens (lineup_members migration).
  const counts = new Map<string, number>();
  for (const m of answers.members) for (const i of m.instruments) counts.set(i, (counts.get(i) ?? 0) + 1);
  const fields = {
    name: answers.name,
    home_city: answers.city || null,
    home_lat: answers.cityPosition?.lat ?? null,
    home_lng: answers.cityPosition?.lng ?? null,
    music_embeds: answers.music.filter((m) => !video(m.provider)),
    video_links: answers.music.filter((m) => video(m.provider)),
    lineup: [...counts].map(([instrument, count]) => ({ instrument, count })),
  };

  const { data: existing, error: readError } = await supabase.from("artist_profiles").select("id").eq("user_id", user.id).maybeSingle();
  if (readError) fail("read the profile", readError);
  const { data: saved, error: saveError } = existing
    ? await supabase.from("artist_profiles").update(fields).eq("id", existing.id).select("id").single()
    : await supabase.from("artist_profiles").insert({ user_id: user.id, ...fields }).select("id").single();
  if (saveError || !saved) fail("save the profile", saveError);
  const artistId: string = saved.id;

  // Replace the lists (members first: removing one also removes its needs).
  for (const table of ["artist_members", "artist_backline_requirements", "artist_genres"] as const) {
    const { error } = await supabase.from(table).delete().eq("artist_id", artistId);
    if (error) fail(`clear ${table}`, error);
  }

  if (answers.genres.length) {
    const { data: tags, error } = await supabase.from("genre_tags").select("id, slug").in("slug", answers.genres);
    if (error) fail("read genres", error);
    const { error: insertError } = await supabase.from("artist_genres").insert(tags.map((t) => ({ artist_id: artistId, genre_tag_id: t.id })));
    if (insertError) fail("save genres", insertError);
  }

  const { data: members, error: membersError } = await supabase
    .from("artist_members")
    .insert(answers.members.map((m, position) => ({ artist_id: artistId, name: m.name, instruments: m.instruments, position })))
    .select("id, position");
  if (membersError || !members) fail("save members", membersError);
  const memberId = (position: number) => members.find((m) => m.position === position)?.id ?? null;

  const slugs = [...new Set([...answers.bandNeeds, ...answers.members.flatMap((m) => m.needs)])];
  if (slugs.length) {
    const { data: tags, error } = await supabase.from("equipment_tags").select("id, slug").in("slug", slugs);
    if (error) fail("read equipment", error);
    const tagId = new Map(tags.map((t) => [t.slug as string, t.id as number]));
    const rows = [
      ...answers.bandNeeds.map((slug) => ({ slug, member_id: null as string | null })),
      ...answers.members.flatMap((m, position) => m.needs.map((slug) => ({ slug, member_id: memberId(position) }))),
    ]
      .filter((r) => tagId.has(r.slug))
      .map((r) => ({ artist_id: artistId, equipment_tag_id: tagId.get(r.slug)!, member_id: r.member_id }));
    if (rows.length) {
      const { error: insertError } = await supabase.from("artist_backline_requirements").insert(rows);
      if (insertError) fail("save needs", insertError);
    }
  }

  return artistId;
}

// ——— Venues ———
// The venue onboarding saves step by step (each Continue), so "Save & exit" keeps what's done.

export type VenueBasicsAnswers = {
  name: string;
  venueType: string;
  address: string;
  /** Picked from the address suggestions: the town and position, so no lookup is needed. */
  place?: { town: string; lat: number; lng: number };
  /** A venue_capacity value, or "" when not picked. */
  capacityRange: string;
  description: string;
};

/** Town and position from the address, with the government's free address list (no account). */
async function locate(address: string): Promise<{ city: string; lat: number; lng: number } | null> {
  if (address.trim().length < 3) return null;
  try {
    const res = await fetch(`https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(address)}&limit=1`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const hit = (await res.json()).features?.[0];
    if (!hit || hit.properties.score < 0.5) return null;
    // "Paris 11e Arrondissement" → "Paris 11e", as the profile shows it.
    const city: string = (hit.properties.district ?? hit.properties.city ?? "").replace(/ Arrondissement$/i, "");
    return { city, lng: hit.geometry.coordinates[0], lat: hit.geometry.coordinates[1] };
  } catch {
    return null;
  }
}

/** Step 1: creates or updates venue_profiles. Returns the venue id. */
export async function saveVenueBasics(answers: VenueBasicsAnswers): Promise<string> {
  const supabase = await client();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) fail("save: not signed in", null);

  // A picked address brings its town; a typed one is looked up, as best we can.
  const place = answers.place ? { city: answers.place.town, lat: answers.place.lat, lng: answers.place.lng } : await locate(answers.address);
  const fields = {
    name: answers.name.trim(),
    venue_type: answers.venueType || null,
    address: answers.address.trim() || null,
    city: place?.city ?? null,
    lat: place?.lat ?? null,
    lng: place?.lng ?? null,
    capacity_range: answers.capacityRange || null,
    description: answers.description.trim() || null,
  };
  const { data: existing, error: readError } = await supabase.from("venue_profiles").select("id").eq("user_id", user.id).maybeSingle();
  if (readError) fail("read the venue", readError);
  const { data: saved, error } = existing
    ? await supabase.from("venue_profiles").update(fields).eq("id", existing.id).select("id").single()
    : await supabase.from("venue_profiles").insert({ user_id: user.id, ...fields }).select("id").single();
  if (error || !saved) fail("save the venue", error);
  return saved.id;
}

async function myVenueId(supabase: Awaited<ReturnType<typeof client>>): Promise<string> {
  const { data, error } = await supabase.rpc("my_venue_id");
  if (error || !data) fail("find the venue", error);
  return data as string;
}

/**
 * Step 2: the photo paths in order (the first is the cover). The files are uploaded from the
 * browser first; this saves the order and deletes the files no longer used.
 */
export async function saveVenuePhotos(paths: string[]) {
  const supabase = await client();
  const venueId = await myVenueId(supabase);
  const own = paths.filter((p) => p.startsWith(`${venueId}/`));
  const { data: before, error: readError } = await supabase.from("venue_profiles").select("photos").eq("id", venueId).single();
  if (readError) fail("read the photos", readError);
  const { error } = await supabase.from("venue_profiles").update({ photos: own }).eq("id", venueId);
  if (error) fail("save the photos", error);
  const dropped = (before.photos as string[]).filter((p) => !own.includes(p));
  if (dropped.length) await supabase.storage.from("venue-photos").remove(dropped);
}

export type VenueGearAnswer = { modelId?: number; brand: string; model: string; quantity: number; note: string; photoPath?: string };

/**
 * Step 3: the ticked equipment and the optional details under each. Replaces what was there
 * (unticking removes the details, as venue_gear cascades). A model typed as written is added to
 * Showtime's list as a suggestion, for the team to check.
 */
export async function saveVenueStage(ticked: string[], gear: Record<string, VenueGearAnswer[]>) {
  const supabase = await client();
  const venueId = await myVenueId(supabase);

  const { error: clearError } = await supabase.from("venue_equipment").delete().eq("venue_id", venueId);
  if (clearError) fail("clear the equipment", clearError);
  if (!ticked.length) return;

  const { data: tags, error: tagsError } = await supabase.from("equipment_tags").select("id, slug").in("slug", ticked);
  if (tagsError) fail("read equipment", tagsError);
  const tagId = new Map(tags.map((t) => [t.slug as string, t.id as number]));
  const { error: tickError } = await supabase
    .from("venue_equipment")
    .insert(ticked.filter((s) => tagId.has(s)).map((s) => ({ venue_id: venueId, equipment_tag_id: tagId.get(s)! })));
  if (tickError) fail("save the equipment", tickError);

  const rows = [];
  for (const [slug, items] of Object.entries(gear)) {
    const tag = tagId.get(slug);
    if (!tag) continue;
    for (const [position, item] of items.entries()) {
      let modelId = item.modelId ?? null;
      if (!modelId && item.brand.trim() && item.model.trim()) modelId = await suggestModel(supabase, venueId, tag, item.brand.trim(), item.model.trim());
      rows.push({
        venue_id: venueId,
        equipment_tag_id: tag,
        gear_model_id: modelId,
        quantity: Math.min(50, Math.max(1, item.quantity || 1)),
        notes: item.note.trim() || null,
        photo_path: item.photoPath?.startsWith(`${venueId}/`) ? item.photoPath : null,
        position,
      });
    }
  }
  if (rows.length) {
    const { error } = await supabase.from("venue_gear").insert(rows);
    if (error) fail("save the gear details", error);
  }
}

/** ilike without wildcards: matches the text as typed, case ignored. */
const literal = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

async function suggestModel(supabase: Awaited<ReturnType<typeof client>>, venueId: string, tag: number, brand: string, model: string): Promise<number | null> {
  const { data: found } = await supabase.from("gear_models").select("id").eq("equipment_tag_id", tag).ilike("brand", literal(brand)).ilike("model", literal(model)).maybeSingle();
  if (found) return found.id;
  const { data, error } = await supabase
    .from("gear_models")
    .insert({ equipment_tag_id: tag, brand, model, status: "suggested", suggested_by: venueId })
    .select("id")
    .single();
  if (error) {
    console.error("[sign-up] suggest a model:", error.message);
    return null;
  }
  return data.id;
}
