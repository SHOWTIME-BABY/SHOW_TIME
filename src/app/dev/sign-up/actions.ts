"use server";

import { headers } from "next/headers";
import type { Locale } from "@/i18n/config";
import type { OnboardingResult } from "@/components/artist-onboarding/artist-onboarding";
import { supabaseServer } from "@/lib/supabase/server";
import { replaceRows, tagIds } from "../app/replace";
import { cleanMusic, cleanNames, cleanSlugs, orNull, position, text } from "../app/validate";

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

/**
 * This site's address, for the link back from the sign-in email and Google. The request's Origin
 * header is only used when it's one we know (any caller can set it), so a sign-in link can't be
 * pointed at another site; Supabase's redirect allow list checks it again.
 */
async function origin() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const known = new Set([site, "http://localhost:3000", "http://127.0.0.1:3000"]);
  const sent = (await headers()).get("origin");
  return sent && known.has(sent) ? sent : site;
}

function fail(step: string, error: { message: string } | null): never {
  console.error(`[sign-up] ${step}:`, error?.message);
  throw new Error(`Couldn't ${step}`);
}

/** Emails a sign-in link (creates the account the first time). */
export async function sendEmailLink(email: string, lang: Locale) {
  if (typeof email !== "string" || email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Not an email");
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
  if (role !== "artist" && role !== "venue") throw new Error("Not a role");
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

  // Anyone can call a Server Action with anything: the same checks as the profile editor.
  const name = text(answers?.name, 120);
  if (!name) fail("save: no name", null);
  const members = (Array.isArray(answers?.members) ? answers.members : [])
    .slice(0, 20)
    .map((m) => ({ name: text(m?.name, 80), instruments: cleanNames(m?.instruments, 6, 40), needs: cleanSlugs(m?.needs, 60) }))
    .filter((m) => m.name && m.instruments.length);
  const genres = cleanSlugs(answers?.genres, 5);
  const bandNeeds = cleanSlugs(answers?.bandNeeds, 60);
  const { music, videos } = cleanMusic(answers?.music);
  const city = text(answers?.city, 120);
  const picked = position(answers?.cityPosition);

  const counts = new Map<string, number>();
  for (const m of members) for (const i of m.instruments) counts.set(i, (counts.get(i) ?? 0) + 1);
  const fields = {
    name,
    home_city: orNull(city),
    home_lat: picked?.lat ?? null,
    home_lng: picked?.lng ?? null,
    music_embeds: music,
    video_links: videos,
    lineup: [...counts].map(([instrument, count]) => ({ instrument, count })),
  };

  // Read the tags first, so nothing changes if that fails.
  let genreId: Map<string, number>, needId: Map<string, number>;
  try {
    [genreId, needId] = await Promise.all([
      tagIds(supabase, "genre_tags", genres),
      tagIds(supabase, "equipment_tags", [...new Set([...bandNeeds, ...members.flatMap((m) => m.needs)])]),
    ]);
  } catch (error) {
    fail("read the tags", error as Error);
  }

  const { data: existing, error: readError } = await supabase.from("artist_profiles").select("id").eq("user_id", user.id).maybeSingle();
  if (readError) fail("read the profile", readError);
  const { data: saved, error: saveError } = existing
    ? await supabase.from("artist_profiles").update(fields).eq("id", existing.id).select("id").single()
    : await supabase.from("artist_profiles").insert({ user_id: user.id, ...fields }).select("id").single();
  if (saveError || !saved) fail("save the profile", saveError);
  const artistId: string = saved.id;

  // Safe to run again (a retry after a failure): the new members are added before the old ones go,
  // and genres and needs are replaced without a moment where they're empty.
  const { data: oldMembers, error: oldError } = await supabase.from("artist_members").select("id").eq("artist_id", artistId);
  if (oldError) fail("read members", oldError);
  const { data: newMembers, error: membersError } = members.length
    ? await supabase
        .from("artist_members")
        .insert(members.map((m, position) => ({ artist_id: artistId, name: m.name, instruments: m.instruments, position })))
        .select("id, position")
    : { data: [] as { id: string; position: number }[], error: null };
  if (membersError || !newMembers) fail("save members", membersError);
  const memberId = (position: number) => newMembers.find((m) => m.position === position)?.id ?? null;

  try {
    const needs = [
      ...bandNeeds.map((slug) => ({ slug, member_id: null as string | null })),
      ...members.flatMap((m, position) => m.needs.map((slug) => ({ slug, member_id: memberId(position) }))),
    ]
      .filter((n) => needId.has(n.slug))
      .map((n) => ({ equipment_tag_id: needId.get(n.slug)!, member_id: n.member_id }));
    await replaceRows(supabase, "artist_backline_requirements", { artist_id: artistId }, ["equipment_tag_id", "member_id"], needs, { byId: true });
    await replaceRows(supabase, "artist_genres", { artist_id: artistId }, ["genre_tag_id"], [...genreId.values()].map((id) => ({ genre_tag_id: id })));
  } catch (error) {
    fail("save genres and needs", error as Error);
  }

  const stale = (oldMembers ?? []).map((m) => m.id as string);
  if (stale.length) {
    const { error } = await supabase.from("artist_members").delete().eq("artist_id", artistId).in("id", stale);
    if (error) fail("remove old members", error);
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

const CAPACITY_RANGES = ["under_50", "50_to_100", "100_to_200", "200_to_500", "over_500"];

/** Step 1: creates or updates venue_profiles. Returns the venue id. */
export async function saveVenueBasics(answers: VenueBasicsAnswers): Promise<string> {
  const supabase = await client();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) fail("save: not signed in", null);

  // A picked address brings its town; a typed one is looked up, as best we can.
  // Anyone can call a Server Action with anything: the same checks as the profile editor.
  const name = text(answers?.name, 120);
  if (!name) fail("save: no venue name", null);
  const address = text(answers?.address, 300);
  const place = position(answers?.place) ?? (await locate(address));
  const fields = {
    name,
    venue_type: orNull(text(answers?.venueType, 40)),
    address: orNull(address),
    city: place?.city || null,
    lat: place?.lat ?? null,
    lng: place?.lng ?? null,
    capacity_range: CAPACITY_RANGES.includes(answers?.capacityRange) ? answers.capacityRange : null,
    description: orNull(text(answers?.description, 2000)),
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
  const own = (Array.isArray(paths) ? paths : [])
    .filter((p): p is string => typeof p === "string" && p.length <= 300 && p.startsWith(`${venueId}/`) && !p.includes(".."))
    .slice(0, 20);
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
  const slugs = cleanSlugs(ticked, 80);
  const details = gear && typeof gear === "object" ? gear : {};

  // Ticked equipment: added before the unticked ones are removed (removing one also removes its
  // details, as venue_gear cascades), so a failed save never leaves the stage empty.
  let tagId: Map<string, number>;
  try {
    tagId = await tagIds(supabase, "equipment_tags", slugs);
    await replaceRows(supabase, "venue_equipment", { venue_id: venueId }, ["equipment_tag_id"], [...tagId.values()].map((id) => ({ equipment_tag_id: id })));
  } catch (error) {
    fail("save the equipment", error as Error);
  }

  const rows = [];
  for (const [slug, items] of Object.entries(details)) {
    const tag = tagId.get(slug);
    if (!tag || !Array.isArray(items)) continue;
    for (const [position, item] of items.slice(0, 20).entries()) {
      const brand = text(item?.brand, 80);
      const model = text(item?.model, 120);
      let modelId = Number.isInteger(item?.modelId) ? (item.modelId as number) : null;
      if (!modelId && brand && model) modelId = await suggestModel(supabase, venueId, tag, brand, model);
      const photo = text(item?.photoPath, 300);
      rows.push({
        venue_id: venueId,
        equipment_tag_id: tag,
        gear_model_id: modelId,
        quantity: Math.min(50, Math.max(1, Math.trunc(Number(item?.quantity)) || 1)),
        notes: orNull(text(item?.note, 300)),
        photo_path: photo.startsWith(`${venueId}/`) && !photo.includes("..") ? photo : null,
        position,
      });
    }
  }

  // Details: the new rows go in before the old ones are removed, for the same reason.
  const { data: old, error: readError } = await supabase.from("venue_gear").select("id").eq("venue_id", venueId);
  if (readError) fail("read the gear details", readError);
  if (rows.length) {
    const { error } = await supabase.from("venue_gear").insert(rows);
    if (error) fail("save the gear details", error);
  }
  const stale = (old ?? []).map((g) => g.id as string);
  if (stale.length) {
    const { error } = await supabase.from("venue_gear").delete().eq("venue_id", venueId).in("id", stale);
    if (error) fail("remove old gear details", error);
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
