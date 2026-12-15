"use server";

import { usualTimes } from "./usual-times";
import { supabaseServer } from "@/lib/supabase/server";
import type { PastGig } from "@/components/artist-app/types";
import { myPastGig, pastGig } from "./artist-data";
import { replaceRows, tagIds } from "./replace";
import { UUID, cleanLinks, cleanMusic, cleanNames, cleanSlugs, orNull, position, proofLink, text } from "./validate";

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
  /** The venue's usual times (decision 15 Dec 2026); unchanged when left out. */
  usualTimes?: unknown;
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
  if (answers.usualTimes !== undefined) {
    const usual = usualTimes(answers.usualTimes);
    fields.usual_times = Object.values(usual).some(Boolean) ? usual : null;
  }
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

// ——— Artists ———

async function myArtistId(supabase: Awaited<ReturnType<typeof client>>["supabase"]): Promise<string> {
  const { data, error } = await supabase.rpc("my_artist_id");
  if (error || !data) fail("find the act", error);
  return data as string;
}

export type ArtistProfileFields = {
  name: string;
  city: string;
  /** The picked town's position; none when typed freely. */
  cityPosition?: { lat: number; lng: number };
  bio: string;
  usualAudience?: string;
  /** Music and video links as typed. */
  links: string[];
  socials: { platform: string; url: string }[];
};

/** The act's own fields (everything but photos, lineup, genres and rider). */
export async function saveArtistProfile(answers: ArtistProfileFields) {
  const { supabase, user } = await client();
  const { data: artist, error: readError } = await supabase.from("artist_profiles").select("id, home_city").eq("user_id", user.id).maybeSingle();
  if (readError || !artist) fail("find the act", readError);

  const city = text(answers.city, 120);
  const { music, videos } = cleanMusic(answers.links);
  const fields: Record<string, unknown> = {
    name: text(answers.name, 120),
    home_city: orNull(city),
    bio: orNull(text(answers.bio, 2000)),
    usual_audience: orNull(text(answers.usualAudience, 20)),
    music_embeds: music,
    video_links: videos,
    social_links: cleanLinks(answers.socials),
  };
  if (!fields.name) return; // The editor asks for a name; keep what's saved.
  // A picked town brings its position; a newly typed one has none; an unchanged one keeps its own.
  const picked = position(answers.cityPosition);
  if (picked) Object.assign(fields, { home_lat: picked.lat, home_lng: picked.lng });
  else if (city !== (artist.home_city ?? "")) Object.assign(fields, { home_lat: null, home_lng: null });

  const { error } = await supabase.from("artist_profiles").update(fields).eq("id", artist.id);
  if (error) fail("save the act", error);
}

/** Wraps a replaceRows step so its error is logged and thrown like the others here. */
async function step(name: string, run: () => Promise<unknown>) {
  try {
    await run();
  } catch (error) {
    fail(name, error as Error);
  }
}

/** Genres, 1 to 5 slugs (replaces the list; a failed save never leaves it empty). */
export async function saveArtistGenres(slugs: string[]) {
  const { supabase } = await client();
  const artistId = await myArtistId(supabase);
  await step("save genres", async () => {
    const ids = await tagIds(supabase, "genre_tags", cleanSlugs(slugs, 5));
    await replaceRows(supabase, "artist_genres", { artist_id: artistId }, ["genre_tag_id"], [...ids.values()].map((id) => ({ genre_tag_id: id })));
  });
}

export type MemberAnswer = { id: string; name: string; instruments: string[]; needs: string[] };

/**
 * The lineup: members keep their ids (a Call's "who's coming" points at them), new ones are added,
 * removed ones deleted with their needs. Then the needs are written again: each member's and the
 * whole act's (no member).
 */
export async function saveArtistLineup(members: MemberAnswer[], bandNeeds: string[]) {
  const { supabase } = await client();
  const artistId = await myArtistId(supabase);

  const listed = (Array.isArray(members) ? members : []).slice(0, 20);
  const rows = listed
    .map((m, position) => ({
      id: UUID.test(String(m?.id)) ? String(m.id) : crypto.randomUUID(),
      artist_id: artistId,
      name: text(m?.name, 80),
      instruments: cleanNames(m?.instruments, 6, 40),
      position,
      needs: cleanSlugs(m?.needs, 60),
    }))
    // A member still being filled in (no name or instrument yet) waits for the next save.
    .filter((m) => m.name && m.instruments.length);

  const { data: before, error: readError } = await supabase.from("artist_members").select("id").eq("artist_id", artistId);
  if (readError) fail("read members", readError);
  // Every member still in the list stays, even one whose name is being retyped.
  const keep = new Set(listed.map((m) => String(m?.id)));
  const dropped = (before ?? []).map((r) => r.id as string).filter((id) => !keep.has(id));
  if (dropped.length) {
    const { error } = await supabase.from("artist_members").delete().eq("artist_id", artistId).in("id", dropped);
    if (error) fail("remove members", error);
  }
  if (rows.length) {
    const { error } = await supabase.from("artist_members").upsert(
      rows.map((m) => ({ id: m.id, artist_id: m.artist_id, name: m.name, instruments: m.instruments, position: m.position })),
      { onConflict: "id" },
    );
    if (error) fail("save members", error);
  }

  // Needs: the act's own (no member) and each member's, added before the old ones are removed.
  const band = cleanSlugs(bandNeeds, 60);
  await step("save needs", async () => {
    const tagId = await tagIds(supabase, "equipment_tags", [...new Set([...band, ...rows.flatMap((m) => m.needs)])]);
    const needs = [
      ...band.map((slug) => ({ slug, member_id: null as string | null })),
      ...rows.flatMap((m) => m.needs.map((slug) => ({ slug, member_id: m.id as string | null }))),
    ]
      .filter((n) => tagId.has(n.slug))
      .map((n) => ({ equipment_tag_id: tagId.get(n.slug)!, member_id: n.member_id }));
    await replaceRows(supabase, "artist_backline_requirements", { artist_id: artistId }, ["equipment_tag_id", "member_id"], needs, { byId: true });
  });

  // The older {instrument, count} lineup is still read by some screens (lineup_members migration).
  const counts = new Map<string, number>();
  for (const m of rows) for (const i of m.instruments) counts.set(i, (counts.get(i) ?? 0) + 1);
  const { error } = await supabase
    .from("artist_profiles")
    .update({ lineup: [...counts].map(([instrument, count]) => ({ instrument, count })) })
    .eq("id", artistId);
  if (error) fail("save the lineup", error);
}

/**
 * Photo paths in order (the first is the one venues see). The files are uploaded from the browser
 * to artist-photos/<artist id>/ first; this saves the order and deletes the ones no longer used.
 */
export async function saveArtistPhotos(paths: string[]) {
  const { supabase } = await client();
  const artistId = await myArtistId(supabase);
  const own = (Array.isArray(paths) ? paths : []).filter((p): p is string => typeof p === "string" && p.startsWith(`${artistId}/`) && !p.includes("..")).slice(0, 20);
  const { data: before, error: readError } = await supabase.from("artist_profiles").select("photos").eq("id", artistId).single();
  if (readError) fail("read the photos", readError);
  const { error } = await supabase.from("artist_profiles").update({ photos: own }).eq("id", artistId);
  if (error) fail("save the photos", error);
  const dropped = (before.photos as string[]).filter((p) => !own.includes(p));
  if (dropped.length) await supabase.storage.from("artist-photos").remove(dropped);
}

/** After the browser uploaded riders/<artist id>/rider.pdf: points the profile at it. */
export async function saveArtistRider() {
  const { supabase } = await client();
  const artistId = await myArtistId(supabase);
  const { error } = await supabase.from("artist_profiles").update({ technical_rider_path: `${artistId}/rider.pdf` }).eq("id", artistId);
  if (error) fail("save the rider", error);
}

export type PastGigFields = {
  /** Missing for a new gig. */
  id?: string;
  venueName: string;
  town: string;
  /** "YYYY-MM-DD", or "". */
  playedOn: string;
  /**
   * A new proof: a file the browser already uploaded to past-gig-proofs/<artist id>/, or a link.
   * null removes the proof; undefined keeps what's saved.
   */
  proof?: { path: string } | { url: string } | null;
};

/**
 * Adds or changes one past gig (decision 6 Dec 2026). The database sets its status from what
 * changed (waiting for proof, or to check) and refuses a proof outside the act's own folder; a
 * replaced or removed proof file is deleted.
 */
export async function savePastGig(answers: PastGigFields): Promise<PastGig> {
  const { supabase } = await client();
  const artistId = await myArtistId(supabase);
  const venueName = text(answers?.venueName, 120);
  if (!venueName) fail("save the gig: no venue", null);
  const playedOn = text(answers?.playedOn, 10);
  if (playedOn && !/^\d{4}-\d{2}-\d{2}$/.test(playedOn)) fail("save the gig: not a date", null);
  const fields: Record<string, unknown> = { venue_name: venueName, town: orNull(text(answers?.town, 120)), played_on: orNull(playedOn) };

  const proof = answers?.proof;
  if (proof === null) Object.assign(fields, { proof_path: null, proof_url: null });
  else if (proof && "path" in proof) {
    const path = text(proof.path, 300);
    // Same rule as the past_gigs_proof_path_check constraint: one file in the act's own folder.
    if (!new RegExp(`^${artistId}/[A-Za-z0-9_-][A-Za-z0-9._-]*$`).test(path) || path.includes("..")) fail("save the gig: proof outside the act's folder", null);
    Object.assign(fields, { proof_path: path, proof_url: null });
  } else if (proof && "url" in proof) {
    const url = proofLink(proof.url);
    if (!url) fail("save the gig: not a link", null);
    Object.assign(fields, { proof_path: null, proof_url: url });
  }

  let before: string | null = null;
  let saved;
  if (answers?.id) {
    if (!UUID.test(String(answers.id))) fail("save the gig: not a gig", null);
    before = (await myPastGig(supabase, answers.id))?.proof_path ?? null;
    const { data, error } = await supabase.from("past_gigs").update(fields).eq("id", answers.id).eq("artist_id", artistId).select("id").single();
    if (error) fail("save the gig", error);
    saved = await myPastGig(supabase, data.id);
  } else {
    const { data, error } = await supabase.from("past_gigs").insert({ ...fields, artist_id: artistId }).select("id").single();
    if (error) fail("add the gig", error);
    saved = await myPastGig(supabase, data.id);
  }
  if (!saved) fail("read the saved gig", null);
  if (before && before !== saved.proof_path) await supabase.storage.from("past-gig-proofs").remove([before]);
  return pastGig(saved, true);
}

/** Removes one of the act's past gigs, and its proof file. */
export async function removePastGig(id: string) {
  const { supabase } = await client();
  if (!UUID.test(String(id))) fail("remove the gig: not a gig", null);
  const artistId = await myArtistId(supabase);
  const proofPath = (await myPastGig(supabase, id))?.proof_path;
  const { error } = await supabase.from("past_gigs").delete().eq("id", id).eq("artist_id", artistId);
  if (error) fail("remove the gig", error);
  if (proofPath) await supabase.storage.from("past-gig-proofs").remove([proofPath]);
}

/** An artist follows or unfollows a venue (Follow on the venue page). */
export async function followVenue(venueId: string, following: boolean) {
  const { supabase } = await client();
  if (!UUID.test(String(venueId))) fail("follow: not a venue", null);
  const artistId = await myArtistId(supabase);
  const { error } = following
    ? await supabase.from("follows").upsert({ artist_id: artistId, venue_id: venueId }, { onConflict: "artist_id,venue_id", ignoreDuplicates: true })
    : await supabase.from("follows").delete().eq("artist_id", artistId).eq("venue_id", venueId);
  if (error) fail("follow the venue", error);
}
