import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import type { AudienceSize } from "@/i18n/app/audience";
import type { ArtistProfileValues } from "@/components/artist-profile/artist-profile-editor";
import type { ArtistProfileView, PastGig, Tag } from "@/components/artist-app/types";
import type { PastGigStatus } from "@/components/showtime/status-badge";
import { cleanLinks, cleanMusic } from "./validate";

// An act read from the database for its profile editor, its own profile and the profile venues
// see. Logged-in people only: visitors see nothing about artists (decision 21 Nov 2026, RLS).
// Photos and the rider are in private buckets, so they come as links that expire after an hour.

const ARTIST_COLUMNS =
  "id, user_id, name, bio, photos, music_embeds, video_links, technical_rider_path, social_links, home_city, home_lat, home_lng, usual_audience, artist_genres(genre_tags(slug, label_en, label_fr)), artist_members(id, name, instruments, position), artist_backline_requirements(member_id, equipment_tags(slug, label_en, label_fr)), past_gigs(id, venue_name, town, played_on, status, created_at)";

type Label = { slug: string; label_en: string; label_fr: string | null };
export type ArtistRow = {
  id: string;
  user_id: string;
  name: string;
  bio: string | null;
  photos: string[];
  music_embeds: unknown;
  video_links: unknown;
  technical_rider_path: string | null;
  social_links: unknown;
  home_city: string | null;
  home_lat: number | null;
  home_lng: number | null;
  usual_audience: AudienceSize | null;
  artist_genres: { genre_tags: Label | null }[];
  artist_members: { id: string; name: string; instruments: string[]; position: number }[];
  artist_backline_requirements: { member_id: string | null; equipment_tags: Label | null }[];
  /**
   * As the access rules let the reader see them: the act gets all of its own (with proof and reason,
   * through my_past_gigs()), others the checked ones without them.
   */
  past_gigs: PastGigRow[];
};

export type PastGigRow = {
  id: string;
  venue_name: string;
  town: string | null;
  played_on: string | null;
  status: PastGigStatus;
  /** Only on the act's own gigs (my_past_gigs()); other readers can't select these columns. */
  check_reason?: string | null;
  proof_path?: string | null;
  proof_url?: string | null;
  created_at: string;
};

/** A past gig as the screens use it. The proof and the reason only go to the act itself. */
export function pastGig(row: PastGigRow, forOwner: boolean): PastGig {
  const gig: PastGig = { id: row.id, venueName: row.venue_name, town: row.town ?? undefined, playedOn: row.played_on ?? undefined, status: row.status };
  if (!forOwner) return gig;
  if (row.check_reason) gig.reason = row.check_reason;
  if (row.proof_path) gig.proof = { kind: "file", name: row.proof_path.split("/").pop()!.replace(/^[0-9a-f-]{36}-/, "") };
  else if (row.proof_url) gig.proof = { kind: "link", url: row.proof_url };
  return gig;
}

/** Newest first; gigs without a date (carried over from the old list) last, as added. */
export function pastGigs(artist: ArtistRow, forOwner: boolean): PastGig[] {
  return [...artist.past_gigs]
    .filter((g) => forOwner || g.status === "valid")
    .sort((a, b) => (b.played_on ?? "").localeCompare(a.played_on ?? "") || a.created_at.localeCompare(b.created_at))
    .map((g) => pastGig(g, forOwner));
}

export async function readArtist(supabase: SupabaseClient, by: { userId: string } | { id: string }): Promise<ArtistRow | null> {
  const query = supabase.from("artist_profiles").select(ARTIST_COLUMNS);
  const { data, error } = await ("userId" in by ? query.eq("user_id", by.userId) : query.eq("id", by.id)).maybeSingle();
  if (error) console.error("[profiles] read the act:", error.message);
  const artist = (data as unknown as ArtistRow | null) ?? null;
  if (!artist) return null;
  // The act's own gigs come in full (proof, reason) only through my_past_gigs().
  const { data: mine } = await supabase.rpc("my_past_gigs");
  const own = (mine ?? []) as (PastGigRow & { artist_id: string })[];
  if (own.length && own[0].artist_id === artist.id) artist.past_gigs = own;
  return artist;
}

/** One of the signed-in act's own gigs, in full. */
export async function myPastGig(supabase: SupabaseClient, id: string): Promise<PastGigRow | null> {
  const { data, error } = await supabase.rpc("my_past_gigs").eq("id", id).maybeSingle();
  if (error) console.error("[profiles] read the gig:", error.message);
  return (data as PastGigRow | null) ?? null;
}

const label = (lang: Locale) => (row: Label) => (lang === "fr" ? (row.label_fr ?? row.label_en) : row.label_en);

/** Signed links to the act's photos, in order (an hour). */
export async function artistPhotoUrls(supabase: SupabaseClient, paths: string[]) {
  if (!paths.length) return [];
  const { data, error } = await supabase.storage.from("artist-photos").createSignedUrls(paths, 3600);
  if (error) console.error("[profiles] sign photo links:", error.message);
  return paths.map((path) => data?.find((d) => d.path === path)?.signedUrl ?? null);
}

/** The rider, for the act and for venues it applied to (storage rules decide); none otherwise. */
export async function riderUrl(supabase: SupabaseClient, artist: ArtistRow) {
  if (!artist.technical_rider_path) return undefined;
  const { data } = await supabase.storage.from("riders").createSignedUrl(artist.technical_rider_path, 3600);
  return data?.signedUrl;
}

const members = (artist: ArtistRow) => [...artist.artist_members].sort((a, b) => a.position - b.position);

/** The editor's values. Photo ids are their storage paths, so a photo kept as is needs no upload. */
export async function artistEditorValues(supabase: SupabaseClient, artist: ArtistRow): Promise<ArtistProfileValues> {
  const urls = await artistPhotoUrls(supabase, artist.photos);
  const needsOf = (memberId: string | null) =>
    artist.artist_backline_requirements.filter((n) => n.member_id === memberId && n.equipment_tags).map((n) => n.equipment_tags!.slug);
  const { music, videos } = cleanMusic([...asArray(artist.music_embeds), ...asArray(artist.video_links)]);
  return {
    name: artist.name,
    city: artist.home_city ?? "",
    cityPosition: artist.home_lat !== null && artist.home_lng !== null ? { lat: artist.home_lat, lng: artist.home_lng } : undefined,
    bio: artist.bio ?? "",
    usualAudience: artist.usual_audience ?? undefined,
    photos: artist.photos.flatMap((path, i) => (urls[i] ? [{ id: path, src: urls[i]! }] : [])),
    members: members(artist).map((m) => ({ id: m.id, name: m.name, instruments: m.instruments, needs: needsOf(m.id) })),
    genres: artist.artist_genres.flatMap((g) => (g.genre_tags ? [g.genre_tags.slug] : [])),
    links: [...music, ...videos].map((m) => m.url),
    needs: needsOf(null),
    riderName: artist.technical_rider_path ? "rider.pdf" : undefined,
    socials: cleanLinks(artist.social_links),
  };
}

/** The profile as the act and venues see it, tags translated. */
export async function artistView(supabase: SupabaseClient, artist: ArtistRow, lang: Locale, viewerIsOwner = false): Promise<ArtistProfileView> {
  const name = label(lang);
  const urls = await artistPhotoUrls(supabase, artist.photos);
  const { music, videos } = cleanMusic([...asArray(artist.music_embeds), ...asArray(artist.video_links)]);
  // The lineup as instrument rows, from the members ("2 × Guitar").
  const counts = new Map<string, number>();
  for (const m of members(artist)) for (const i of m.instruments) counts.set(i, (counts.get(i) ?? 0) + 1);
  const backline = new Map<string, Tag>();
  for (const n of artist.artist_backline_requirements) if (n.equipment_tags) backline.set(n.equipment_tags.slug, { slug: n.equipment_tags.slug, label: name(n.equipment_tags) });
  return {
    actName: artist.name,
    homeBase: artist.home_city ?? "",
    bio: artist.bio ?? undefined,
    usualAudience: artist.usual_audience ?? undefined,
    photos: urls.filter((u): u is string => !!u),
    genres: artist.artist_genres.flatMap((g) => (g.genre_tags ? [{ slug: g.genre_tags.slug, label: name(g.genre_tags) }] : [])),
    lineup: [...counts].map(([instrument, count]) => ({ instrument, count })),
    music,
    videos,
    backline: [...backline.values()],
    technicalRiderUrl: await riderUrl(supabase, artist),
    // A past gig is public once its proof is checked (decision 6 Dec 2026): the access rules only
    // return checked ones to others, and this keeps it so even for a row read another way.
    pastGigs: pastGigs(artist, viewerIsOwner),
    socialLinks: cleanLinks(artist.social_links),
  };
}

const asArray = (value: unknown) => (Array.isArray(value) ? value : []);

/** Gigs booked on Showtime: the act's accepted applications, with the night's date and venue. */
export async function readGigs(supabase: SupabaseClient, artistId: string) {
  const { data, error } = await supabase
    .from("applications")
    .select("id, availabilities(date, venue_id, venue_profiles(name))")
    .eq("artist_id", artistId)
    .eq("status", "accepted");
  if (error) console.error("[profiles] read gigs:", error.message);
  type Row = { id: string; availabilities: { date: string; venue_id: string; venue_profiles: { name: string } | null } | null };
  return ((data ?? []) as unknown as Row[]).flatMap((a) =>
    a.availabilities ? [{ id: a.id, date: a.availabilities.date, venueId: a.availabilities.venue_id, venueName: a.availabilities.venue_profiles?.name ?? "" }] : [],
  );
}
