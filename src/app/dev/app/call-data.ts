import "server-only";
import { format } from "date-fns";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import type { AudienceMinimum } from "@/i18n/app/audience";
import { venueAppCopy } from "@/i18n/app/venue-app";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import type { CallFormValues } from "@/components/post-call/post-call-form";
import type { VenueCall } from "@/components/venue-calendar/types";
import type { ArtistCall, ArtistSummary, Tag } from "@/components/artist-app/types";
import type { AvailabilityStatus } from "@/components/showtime/status-badge";
import type { ArtistRow } from "./artist-data";
import { readEquipment, readVenue, venuePhotoUrl } from "./venue-data";

// Calls read from the database (Phase 2, sprint 3): the venue's own for its Calendar and the edit
// form, and the open ones artists browse. Every read goes through the access rules as whoever is
// looking. Visitors (not signed in) are refused the pay columns and anything about artists, so
// their queries never ask for them (decisions 21 Nov and 2 Dec 2026).

type Label = { slug: string; label_en: string; label_fr: string | null };
type PayType = "fixed_rate" | "door_split" | "other";
type GenreJoin = { genre_tags: Label | null }[];

const label = (lang: Locale) => (row: Label) => (lang === "fr" ? (row.label_fr ?? row.label_en) : row.label_en);
const genresOf = (rows: GenreJoin, lang: Locale): Tag[] => rows.flatMap((g) => (g.genre_tags ? [{ slug: g.genre_tags.slug, label: label(lang)(g.genre_tags) }] : []));
const hhmm = (time: string | null) => (time ? time.slice(0, 5) : undefined);
const asNumber = (value: unknown) => (value === null || value === undefined ? undefined : Number(value));

/** The last day applications are open, "YYYY-MM-DD": applications_close_at is the midnight after it. */
const closeDay = (closeAt: string | null) => (closeAt ? format(new Date(new Date(closeAt).getTime() - 1), "yyyy-MM-dd") : null);

// ——— The venue's own Calls ———

type VenueCallRow = {
  id: string;
  date: string;
  title: string | null;
  load_in_time: string | null;
  doors_time: string;
  set_length_minutes: number | null;
  set_format: "roles" | "coplateau" | null;
  headliner_set_length_minutes: number | null;
  status: AvailabilityStatus;
  pay_type: PayType;
  pay_amount: number | null;
  door_split_artist_percent: number | null;
  pay_timing: "on_the_night" | "after_the_night" | null;
  perks: string[];
  night_contact_id: string | null;
  desired_artist_count: number;
  min_audience: AudienceMinimum | null;
  description: string | null;
  applications_close_at: string | null;
  availability_genres: GenreJoin;
  applications: { status: string; venue_confirmed: boolean; artist_profiles: { name: string } | null }[];
};

const VENUE_CALL_COLUMNS =
  "id, date, title, load_in_time, doors_time, set_length_minutes, set_format, headliner_set_length_minutes, status, pay_type, pay_amount, door_split_artist_percent, pay_timing, perks, night_contact_id, desired_artist_count, min_audience, description, applications_close_at, availability_genres(genre_tags(slug, label_en, label_fr)), applications(status, venue_confirmed, artist_profiles!applications_artist_id_fkey(name))";

/** "Fixed rate €100", "Door split 70/30", "Unpaid". */
function payText(row: Pick<VenueCallRow, "pay_type" | "pay_amount" | "door_split_artist_percent">, lang: Locale) {
  const types = venueAppCopy(lang).postCall.payTypes;
  const amount = asNumber(row.pay_amount);
  if (row.pay_type === "fixed_rate" && amount !== undefined) return `${types.fixed_rate} ${lang === "fr" ? `${amount} €` : `€${amount}`}`;
  if (row.pay_type === "door_split" && row.door_split_artist_percent !== null) return `${types.door_split} ${row.door_split_artist_percent}/${100 - row.door_split_artist_percent}`;
  return types[row.pay_type];
}

/** Every Call of the venue (cancelled ones too, for the List), as its Calendar shows them. */
export async function readVenueCalls(
  supabase: SupabaseClient,
  venueId: string,
  lang: Locale,
  hrefs: { review: (id: string) => string; edit: (id: string) => string; lineup: (id: string) => string; share: (id: string) => string },
): Promise<VenueCall[]> {
  const { data, error } = await supabase.from("availabilities").select(VENUE_CALL_COLUMNS).eq("venue_id", venueId).order("date");
  if (error) console.error("[calls] read the venue's Calls:", error.message);
  return ((data ?? []) as unknown as VenueCallRow[]).map((c) => {
    const genres = genresOf(c.availability_genres, lang).map((g) => g.label);
    return {
      id: c.id,
      date: c.date,
      title: c.title ?? (genres.slice(0, 2).join(", ") || (lang === "fr" ? "Date" : "Call")),
      doors: hhmm(c.doors_time)!,
      loadIn: hhmm(c.load_in_time),
      status: c.status,
      genres,
      pay: payText(c, lang),
      total: c.desired_artist_count,
      lineup: c.applications
        .filter((a) => a.status === "accepted" || a.status === "retained")
        .map((a) => ({ name: a.artist_profiles?.name ?? "", meta: "", status: a.status as "accepted" | "retained", venueConfirmed: a.venue_confirmed })),
      // Opening an application isn't tracked yet: every undecided one is "pending".
      newApplications: 0,
      pending: c.applications.filter((a) => a.status === "pending").length,
      hrefs: { review: hrefs.review(c.id), edit: hrefs.edit(c.id), lineup: hrefs.lineup(c.id), share: hrefs.share(c.id) },
    };
  });
}

/** One of the venue's Calls as the edit form starts from it, with the acts already confirmed. */
export async function readCallForEdit(supabase: SupabaseClient, venueId: string, id: string): Promise<{ values: CallFormValues; status: AvailabilityStatus; confirmed: number } | null> {
  const { data, error } = await supabase.from("availabilities").select(VENUE_CALL_COLUMNS).eq("venue_id", venueId).eq("id", id).maybeSingle();
  if (error) console.error("[calls] read the Call:", error.message);
  if (!data) return null;
  const c = data as unknown as VenueCallRow;
  return {
    status: c.status,
    confirmed: c.applications.filter((a) => a.status === "accepted").length,
    values: {
      date: c.date,
      title: c.title ?? "",
      loadIn: hhmm(c.load_in_time) ?? "",
      doors: hhmm(c.doors_time)!,
      setLength: c.set_length_minutes ? String(c.set_length_minutes) : "",
      setFormat: c.set_format ?? undefined,
      headlinerLength: c.headliner_set_length_minutes ? String(c.headliner_set_length_minutes) : undefined,
      closesOn: closeDay(c.applications_close_at),
      acts: c.desired_artist_count,
      genres: c.availability_genres.flatMap((g) => (g.genre_tags ? [g.genre_tags.slug] : [])),
      minAudience: c.min_audience ?? "",
      about: c.description ?? "",
      payType: c.pay_type,
      amount: c.pay_amount !== null ? String(Number(c.pay_amount)) : "",
      split: c.door_split_artist_percent !== null ? String(c.door_split_artist_percent) : "70",
      payTiming: c.pay_timing ?? "",
      perks: c.perks.join(", "),
      contact: c.night_contact_id ?? "none",
    },
  };
}

/** "Drum kit, 4 mics, PA…": the equipment line Post a Call shows from the venue profile. */
export async function backlineLine(supabase: SupabaseClient, venueId: string, lang: Locale) {
  const venue = await readVenue(supabase, { id: venueId });
  const { groups, ticked } = await readEquipment(supabase, venue, venueOnboardingCopy(lang), lang);
  const labels = groups.flatMap((g) => g.items.filter((i) => ticked.includes(i.id)).map((i) => i.label));
  return labels.join(", ");
}

// ——— Open Calls, as artists and visitors see them ———

type OpenCallRow = {
  id: string;
  date: string;
  title: string | null;
  load_in_time: string | null;
  doors_time: string;
  set_length_minutes: number | null;
  set_format: "roles" | "coplateau" | null;
  headliner_set_length_minutes: number | null;
  status: AvailabilityStatus;
  desired_artist_count: number;
  min_audience: AudienceMinimum | null;
  description: string | null;
  applications_close_at: string | null;
  availability_genres: GenreJoin;
  venue_profiles: { id: string; name: string; city: string | null; address: string | null; lat: number | null; lng: number | null; capacity: number | null; photos: string[] } | null;
  // Signed in only:
  pay_type?: PayType;
  pay_amount?: number | null;
  door_split_artist_percent?: number | null;
  pay_timing?: "on_the_night" | "after_the_night" | null;
  perks?: string[];
  bookings?: { booking_artists: { artist_profiles: { name: string } | null }[] } | null;
  applications?: { status: ArtistCall["application"] }[];
};

const OPEN_CALL_COLUMNS =
  "id, date, title, load_in_time, doors_time, set_length_minutes, set_format, headliner_set_length_minutes, status, desired_artist_count, min_audience, description, applications_close_at, availability_genres(genre_tags(slug, label_en, label_fr)), venue_profiles(id, name, city, address, lat, lng, capacity, photos)";
// Logged in only: the pay (2 Dec 2026), the lineup so far, and the act's own application (the
// access rules return only its own).
const SIGNED_IN_COLUMNS = ", pay_type, pay_amount, door_split_artist_percent, pay_timing, perks, bookings(booking_artists(artist_profiles(name)))";

/** Kilometres between two points (the Nearby chip). */
function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** "Paris 11e" → "Paris", "Lyon 1er" → "Lyon". */
export const town = (city: string | null | undefined) => (city ?? "").replace(/\s+\d{1,2}(e|er|ème)$/i, "");

type Viewer = { lang: Locale; signedIn: boolean; artist?: ArtistRow | null; followed?: Set<string> };

function toArtistCall(supabase: SupabaseClient, c: OpenCallRow, viewer: Viewer): ArtistCall {
  const venue = c.venue_profiles;
  const home = viewer.artist?.home_lat != null && viewer.artist?.home_lng != null ? { lat: viewer.artist.home_lat, lng: viewer.artist.home_lng } : null;
  return {
    id: c.id,
    date: c.date,
    doors: hhmm(c.doors_time)!,
    loadIn: hhmm(c.load_in_time),
    setLengthMinutes: c.set_length_minutes ?? undefined,
    sets: c.desired_artist_count > 1 && c.set_format === "coplateau" ? { format: "coplateau" } : c.desired_artist_count > 1 && c.set_format === "roles" && c.set_length_minutes && c.headliner_set_length_minutes ? { format: "roles", opener: c.set_length_minutes, headliner: c.headliner_set_length_minutes } : undefined,
    title: c.title ?? undefined,
    genres: genresOf(c.availability_genres, viewer.lang),
    // Visitors get no pay columns; the screens show "Sign up to see the pay" instead (signUpHref).
    payType: c.pay_type ?? "other",
    payAmount: asNumber(c.pay_amount),
    payTiming: c.pay_timing ?? undefined,
    doorSplit: asNumber(c.door_split_artist_percent),
    perks: c.perks ?? [],
    description: c.description ?? undefined,
    status: c.status,
    desiredArtistCount: c.desired_artist_count,
    minAudience: c.min_audience ?? undefined,
    applicationsCloseAt: c.applications_close_at ?? undefined,
    application: c.applications?.[0]?.status,
    lineup: (c.bookings?.booking_artists ?? []).flatMap((b) => (b.artist_profiles ? [{ name: b.artist_profiles.name, meta: "" }] : [])),
    venue: {
      name: venue?.name ?? "",
      coverSrc: venue?.photos[0] ? venuePhotoUrl(supabase, venue.photos[0]) : undefined,
      // The town, not the arrondissement ("Paris 11e" → "Paris"), so the feed's city picker groups a city.
      city: town(venue?.city),
      address: venue?.address ?? "",
      capacity: venue?.capacity ?? undefined,
      followed: !!venue && !!viewer.followed?.has(venue.id),
      distanceKm: home && venue?.lat != null && venue?.lng != null ? Math.round(distanceKm(home, { lat: venue.lat, lng: venue.lng }) * 10) / 10 : undefined,
      equipment: [],
    },
  };
}

function columns(viewer: Viewer) {
  return OPEN_CALL_COLUMNS + (viewer.signedIn ? SIGNED_IN_COLUMNS : "") + (viewer.artist ? ", applications(status)" : "");
}

async function followedVenues(supabase: SupabaseClient, artist: ArtistRow | null | undefined) {
  if (!artist) return new Set<string>();
  const { data, error } = await supabase.from("follows").select("venue_id").eq("artist_id", artist.id);
  if (error) console.error("[calls] read follows:", error.message);
  return new Set((data ?? []).map((f) => f.venue_id as string));
}

/** Open Calls from today on, every venue (the feed and its calendar view). */
export async function readOpenCalls(supabase: SupabaseClient, viewer: Viewer, today: string): Promise<ArtistCall[]> {
  const [{ data, error }, followed] = await Promise.all([
    supabase.from("availabilities").select(columns(viewer)).in("status", ["open", "partially_filled"]).gte("date", today).order("date").order("doors_time").limit(300),
    followedVenues(supabase, viewer.artist),
  ]);
  if (error) console.error("[calls] read open Calls:", error.message);
  return ((data ?? []) as unknown as OpenCallRow[]).map((c) => toArtistCall(supabase, c, { ...viewer, followed }));
}

/** Several Calls by id, any status the reader may see (the act's applications, cancelled ones included). */
export async function readCallsByIds(supabase: SupabaseClient, ids: string[], viewer: Viewer): Promise<Map<string, ArtistCall>> {
  if (!ids.length) return new Map();
  const [{ data, error }, followed] = await Promise.all([supabase.from("availabilities").select(columns(viewer)).in("id", ids), followedVenues(supabase, viewer.artist)]);
  if (error) console.error("[calls] read Calls:", error.message);
  return new Map(((data ?? []) as unknown as OpenCallRow[]).map((c) => [c.id, toArtistCall(supabase, c, { ...viewer, followed })]));
}

/** One Call for its page, with the venue's gear and load-in note. Null when the reader may not see it. */
export async function readOneCall(supabase: SupabaseClient, id: string, viewer: Viewer): Promise<ArtistCall | null> {
  const [{ data, error }, followed] = await Promise.all([
    supabase.from("availabilities").select(columns(viewer)).eq("id", id).maybeSingle(),
    followedVenues(supabase, viewer.artist),
  ]);
  if (error) console.error("[calls] read the Call:", error.message);
  if (!data) return null;
  const row = data as unknown as OpenCallRow;
  const call = toArtistCall(supabase, row, { ...viewer, followed });
  const venue = row.venue_profiles ? await readVenue(supabase, { id: row.venue_profiles.id }) : null;
  if (venue) {
    const { groups, ticked } = await readEquipment(supabase, venue, venueOnboardingCopy(viewer.lang), viewer.lang);
    call.venue.equipment = groups
      .map((g) => ({ category: g.label, items: g.items.filter((i) => ticked.includes(i.id)).map((i) => ({ slug: i.id, label: i.label })) }))
      .filter((g) => g.items.length);
    call.venue.loadInNotes = venue.load_in_notes ?? undefined;
  }
  return call;
}

// ——— The act looking ———

/** The signed-in act as the Call page needs it (its backline needs, audience, members). */
export function artistSummary(artist: ArtistRow, lang: Locale): ArtistSummary {
  const name = label(lang);
  const members = [...artist.artist_members].sort((a, b) => a.position - b.position);
  const counts = new Map<string, number>();
  for (const m of members) for (const i of m.instruments) counts.set(i, (counts.get(i) ?? 0) + 1);
  const backline = new Map<string, Tag>();
  for (const n of artist.artist_backline_requirements) if (n.equipment_tags) backline.set(n.equipment_tags.slug, { slug: n.equipment_tags.slug, label: name(n.equipment_tags) });
  const needsOf = (memberId: string | null) => artist.artist_backline_requirements.filter((n) => n.member_id === memberId && n.equipment_tags).map((n) => n.equipment_tags!.slug);
  return {
    actName: artist.name,
    personName: members[0]?.name ?? artist.name,
    personInstrument: members[0]?.instruments.join(" + ") ?? "",
    lineup: [...counts].map(([instrument, count]) => ({ instrument, count })),
    genres: artist.artist_genres.flatMap((g) => (g.genre_tags ? [{ slug: g.genre_tags.slug, label: name(g.genre_tags) }] : [])),
    usualAudience: artist.usual_audience ?? undefined,
    backline: [...backline.values()],
    members: members.map((m) => ({ id: m.id, name: m.name, instruments: m.instruments, needs: needsOf(m.id) })),
    bandNeeds: needsOf(null),
  };
}

/** A visitor's stand-in for the act: no needs, no audience, so nothing is matched. */
export const visitorSummary: ArtistSummary = { actName: "", personName: "", personInstrument: "", lineup: [], genres: [], backline: [] };
