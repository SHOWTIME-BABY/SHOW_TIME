import "server-only";
import { usualTimes } from "./usual-times";
import { addMinutes, differenceInCalendarDays, format, formatDistanceStrict, parseISO } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import type { AudienceMinimum } from "@/i18n/app/audience";
import { applicantsCopy } from "@/i18n/app/applicants";
import { plural, venueAppCopy } from "@/i18n/app/venue-app";
import { venueGigCopy } from "@/i18n/app/venue-gig";
import type { ArtistApplication, ArtistGig } from "@/components/artist-app/types";
import type { ReviewApplication, ReviewCall, ReviewStatus } from "@/components/applicants/types";
import type { GigAct, VenueGigData } from "@/components/venue-gig/gig-overview";
import type { RailCall } from "@/components/venue-app/calls-rail";
import type { AvailabilityStatus, ApplicationStatus } from "@/components/showtime/status-badge";
import { artistPhotoUrls, artistView, readArtist, type ArtistRow } from "./artist-data";
import { backlineLine, readCallsByIds, readOneCall } from "./call-data";
import { readVenue } from "./venue-data";

// The booking loop read from the database (Phase 3, sprint 4): a Call's applicants for its venue,
// the act's own applications, and the night's Gig page for both sides. Every read goes through the
// access rules as whoever is looking: a venue only gets applications to its own Calls, an act only
// its own, and the night contact, the load-in note and the poster only reach the acts on the bill.

const locales = { en: enGB, fr };
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));
const hhmm = (time: string | null | undefined) => (time ? time.slice(0, 5) : undefined);
const day = (iso: string) => iso.slice(0, 10);
type Label = { slug: string; label_en: string; label_fr: string | null };
const label = (lang: Locale) => (row: Label) => (lang === "fr" ? (row.label_fr ?? row.label_en) : row.label_en);

// ——— A Call as its venue sees it ———

type CallRow = {
  id: string;
  venue_id: string;
  date: string;
  title: string | null;
  load_in_time: string | null;
  doors_time: string;
  end_time: string | null;
  set_length_minutes: number | null;
  headliner_set_length_minutes: number | null;
  set_format: "roles" | "coplateau" | null;
  status: AvailabilityStatus;
  pay_type: "fixed_rate" | "door_split" | "other";
  pay_amount: number | null;
  door_split_artist_percent: number | null;
  pay_timing: "on_the_night" | "after_the_night" | null;
  desired_artist_count: number;
  min_audience: AudienceMinimum | null;
  poster_path: string | null;
  poster_per_act: boolean;
  posters_venue_only: boolean;
  poster_added_by: string | null;
  night_contact_id: string | null;
  availability_genres: { genre_tags: Label | null }[];
};

const CALL_COLUMNS =
  "id, venue_id, date, title, load_in_time, doors_time, end_time, set_length_minutes, headliner_set_length_minutes, set_format, status, pay_type, pay_amount, door_split_artist_percent, pay_timing, desired_artist_count, min_audience, poster_path, poster_per_act, posters_venue_only, poster_added_by, night_contact_id, availability_genres(genre_tags(slug, label_en, label_fr))";

export type VenueCallHeader = {
  id: string;
  date: string;
  title: string;
  status: AvailabilityStatus;
  subtitle: string;
  desired: number;
  row: CallRow;
};

/** "Fixed rate €100", "Door split 70/30", "Unpaid". */
function payText(row: CallRow, lang: Locale) {
  const types = venueAppCopy(lang).postCall.payTypes;
  if (row.pay_type === "fixed_rate" && row.pay_amount !== null) return `${types.fixed_rate} ${lang === "fr" ? `${Number(row.pay_amount)} €` : `€${Number(row.pay_amount)}`}`;
  if (row.pay_type === "door_split" && row.door_split_artist_percent !== null) return `${types.door_split} ${row.door_split_artist_percent}/${100 - row.door_split_artist_percent}`;
  return types[row.pay_type];
}

/** One of the venue's own Calls (any status), with what its page header shows. Null when it isn't the venue's. */
export async function readVenueCall(supabase: SupabaseClient, venueId: string, id: string, lang: Locale): Promise<VenueCallHeader | null> {
  const { data, error } = await supabase.from("availabilities").select(CALL_COLUMNS).eq("id", id).eq("venue_id", venueId).maybeSingle();
  if (error) console.error("[booking] read the Call:", error.message);
  if (!data) return null;
  const row = data as unknown as CallRow;
  const genres = row.availability_genres.flatMap((g) => (g.genre_tags ? [label(lang)(g.genre_tags)] : []));
  const title = row.title ?? (genres.slice(0, 2).join(", ") || (lang === "fr" ? "Date" : "Call"));
  const when = format(parseISO(row.date), "EEE d MMMM", { locale: locales[lang] });
  const doors = `${lang === "fr" ? "Portes" : "Doors"} ${hhmm(row.doors_time)}`;
  return {
    id: row.id,
    date: row.date,
    title,
    status: row.status,
    subtitle: [when, doors, genres.join(", "), payText(row, lang)].filter(Boolean).join(" · "),
    desired: row.desired_artist_count,
    row,
  };
}

/** The venue's Calls for the rail beside a Call's pages. */
export async function readRail(supabase: SupabaseClient, venueId: string, lang: Locale, href: (id: string) => string, today: string): Promise<RailCall[]> {
  const { data, error } = await supabase
    .from("availabilities")
    .select("id, date, title, status, desired_artist_count, availability_genres(genre_tags(slug, label_en, label_fr)), applications(status)")
    .eq("venue_id", venueId)
    .neq("status", "cancelled")
    .order("date");
  if (error) console.error("[booking] read the rail:", error.message);
  const t = applicantsCopy(lang).rail.line;
  type Row = { id: string; date: string; title: string | null; status: AvailabilityStatus; desired_artist_count: number; availability_genres: { genre_tags: Label | null }[]; applications: { status: ApplicationStatus }[] };
  return ((data ?? []) as unknown as Row[]).map((c) => {
    const confirmed = c.applications.filter((a) => a.status === "accepted").length;
    const pending = c.applications.filter((a) => a.status === "pending").length;
    const genres = c.availability_genres.flatMap((g) => (g.genre_tags ? [label(lang)(g.genre_tags)] : []));
    const date = parseISO(c.date);
    const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
    return {
      id: c.id,
      title: c.title ?? (genres.slice(0, 2).join(", ") || (lang === "fr" ? "Date" : "Call")),
      day: capital(format(date, "EEE d", { locale: locales[lang] }).replace(".", "")),
      month: capital(format(date, "MMMM", { locale: locales[lang] })),
      line:
        c.status === "filled"
          ? t.complete
          : confirmed
            ? fill(t.confirmed, { n: confirmed, total: c.desired_artist_count })
            : pending
              ? fill(t.pending, { n: pending })
              : t.none,
      past: c.date < today,
      href: href(c.id),
    };
  });
}

// ——— Applications to one Call, as its venue reviews them ———

type ApplicationRow = {
  id: string;
  artist_id: string;
  status: ApplicationStatus;
  initiated_by: "artist" | "venue";
  venue_confirmed: boolean;
  artist_confirmed: boolean;
  performing_as: "full_band" | "individual" | "partial";
  lineup: { instrument: string; count: number }[] | null;
  note: string | null;
  created_at: string;
  decided_at: string | null;
  dropped_out_at: string | null;
  drop_out_reason: "illness" | "member_unavailable" | "double_booked" | "other" | null;
  referred_by_artist_id: string | null;
  application_members: { member_id: string }[];
};

const APPLICATION_COLUMNS =
  "id, artist_id, status, initiated_by, venue_confirmed, artist_confirmed, performing_as, lineup, note, created_at, decided_at, dropped_out_at, drop_out_reason, referred_by_artist_id, application_members(member_id)";

/** Who's coming on this night, as instrument rows: the members picked, the lineup sent, or the whole act. */
function comingLineup(app: ApplicationRow, artist: ArtistRow | null) {
  const members = artist ? [...artist.artist_members].sort((a, b) => a.position - b.position) : [];
  const picked = app.application_members.length ? members.filter((m) => app.application_members.some((p) => p.member_id === m.id)) : members;
  if (Array.isArray(app.lineup) && app.lineup.length && !app.application_members.length) return app.lineup;
  const counts = new Map<string, number>();
  for (const m of picked) for (const i of m.instruments.slice(0, 1)) counts.set(i, (counts.get(i) ?? 0) + 1);
  return [...counts].map(([instrument, count]) => ({ instrument, count }));
}

const people = (lineup: { count: number }[]) => Math.max(1, lineup.reduce((sum, row) => sum + row.count, 0));

/** The Call as the Applicants tab needs it (fit with each act, the confirm dialog). */
export async function reviewCall(supabase: SupabaseClient, call: VenueCallHeader, venueName: string, lang: Locale): Promise<ReviewCall> {
  const { data: gear } = await supabase.from("venue_equipment").select("equipment_tags(slug)").eq("venue_id", call.row.venue_id);
  const when = format(parseISO(call.date), "EEE d MMMM", { locale: locales[lang] });
  return {
    title: call.title,
    line: [call.title, when, venueName].join(" · "),
    setLengthMinutes: call.row.set_length_minutes ?? undefined,
    loadIn: hhmm(call.row.load_in_time),
    doors: hhmm(call.row.doors_time)!,
    pay: payText(call.row, lang),
    subtitle: call.subtitle,
    desiredArtistCount: call.desired,
    minAudience: call.row.min_audience ?? undefined,
    genres: call.row.availability_genres.flatMap((g) => (g.genre_tags ? [g.genre_tags.slug] : [])),
    venueEquipment: ((gear ?? []) as unknown as { equipment_tags: { slug: string } | null }[]).flatMap((g) => (g.equipment_tags ? [g.equipment_tags.slug] : [])),
  };
}

async function readApplicationRows(supabase: SupabaseClient, callId: string) {
  const { data, error } = await supabase.from("applications").select(APPLICATION_COLUMNS).eq("availability_id", callId).order("created_at");
  if (error) console.error("[booking] read applications:", error.message);
  return (data ?? []) as unknown as ApplicationRow[];
}

/** What one application needs on the night (application_needs(): the members coming, plus the night's
 *  changes), as labelled tags. Falls back to the profile's needs when the read fails. */
async function nightNeeds(supabase: SupabaseClient, applicationId: string, lang: Locale, fallback: { slug: string; label: string }[]) {
  const { data, error } = await supabase.rpc("application_needs", { p_application: applicationId });
  if (error) {
    console.error("[booking] read the night's needs:", error.message);
    return fallback;
  }
  const ids = ((data ?? []) as { equipment_tag_id: number }[]).map((r) => r.equipment_tag_id);
  if (!ids.length) return [];
  const { data: tags } = await supabase.from("equipment_tags").select("slug, label_en, label_fr").in("id", ids);
  return ((tags ?? []) as Label[]).map((t) => ({ slug: t.slug, label: label(lang)(t) }));
}

/** Every act that applied (or said yes to a proposal), with its profile, for the Applicants tab. */
export async function readApplicants(supabase: SupabaseClient, callId: string, lang: Locale): Promise<ReviewApplication[]> {
  const rows = (await readApplicationRows(supabase, callId)).filter(
    (a): a is ApplicationRow & { status: ReviewStatus } => ["pending", "retained", "accepted", "declined"].includes(a.status),
  );
  // Acts recommended by an act on the bill who haven't applied: shown first in « En attente »
  // (decision 15 Dec 2026), as "rec:<recommendation id>" so they're told apart from applications.
  const { data: recData, error: recError } = await supabase.from("recommendations").select("id, recommended_artist_id, recommended_by_artist_id, created_at").eq("availability_id", callId).eq("status", "pending_review");
  if (recError) console.error("[booking] read recommendations:", recError.message);
  const applied = new Set(rows.map((a) => a.artist_id));
  const recs = ((recData ?? []) as { id: string; recommended_artist_id: string; recommended_by_artist_id: string; created_at: string }[]).filter((r) => !applied.has(r.recommended_artist_id));
  const ids = [...new Set([...rows.map((a) => a.artist_id), ...rows.flatMap((a) => (a.referred_by_artist_id ? [a.referred_by_artist_id] : [])), ...recs.flatMap((r) => [r.recommended_artist_id, r.recommended_by_artist_id])])];
  const artists = new Map((await Promise.all(ids.map((id) => readArtist(supabase, { id })))).flatMap((a) => (a ? [[a.id, a] as const] : [])));
  const recommended = await Promise.all(
    recs.map(async (r): Promise<ReviewApplication> => {
      const artist = artists.get(r.recommended_artist_id) ?? null;
      const view = artist ? await artistView(supabase, artist, lang) : null;
      return {
        id: `rec:${r.id}`,
        status: "pending",
        venueConfirmed: false,
        artistConfirmed: false,
        appliedAt: r.created_at,
        performingAs: "full_band",
        lineup: comingLineup({ application_members: [], lineup: null } as unknown as ApplicationRow, artist),
        recommendedBy: artists.get(r.recommended_by_artist_id)?.name,
        recommendationOnly: true,
        unseen: true,
        artist: {
          name: artist?.name ?? "",
          photos: view?.photos ?? [],
          videos: view?.videos ?? [],
          genres: view?.genres ?? [],
          homeCity: artist?.home_city ?? undefined,
          usualAudience: view?.usualAudience,
          previousGigs: (view?.pastGigs ?? []).map((g) => g.venueName),
          musicEmbeds: view?.music ?? [],
          socialLinks: view?.socialLinks ?? [],
          backline: view?.backline ?? [],
        },
      };
    }),
  );
  const applications = await Promise.all(
    rows.map(async (a) => {
      const artist = artists.get(a.artist_id) ?? null;
      const view = artist ? await artistView(supabase, artist, lang) : null;
      const needs = await nightNeeds(supabase, a.id, lang, view?.backline ?? []);
      return {
        id: a.id,
        status: a.status,
        venueConfirmed: a.venue_confirmed,
        artistConfirmed: a.artist_confirmed,
        appliedAt: a.created_at,
        note: a.note ?? undefined,
        performingAs: a.performing_as,
        lineup: comingLineup(a, artist),
        recommendedBy: a.referred_by_artist_id ? artists.get(a.referred_by_artist_id)?.name : undefined,
        artist: {
          name: artist?.name ?? "",
          photos: view?.photos ?? [],
          videos: view?.videos ?? [],
          genres: view?.genres ?? [],
          homeCity: artist?.home_city ?? undefined,
          usualAudience: view?.usualAudience,
          previousGigs: (view?.pastGigs ?? []).map((g) => g.venueName),
          musicEmbeds: view?.music ?? [],
          socialLinks: view?.socialLinks ?? [],
          // The night's needs, not the profile's: who's coming and what they changed for this Call.
          backline: needs,
        },
      } satisfies ReviewApplication;
    }),
  );
  return [...recommended, ...applications];
}

// ——— The night, as its venue sees it (Overview) ———

/** "21:30" + 45 min → "22:15". */
const plus = (date: string, time: string, minutes: number | null) => (minutes ? format(addMinutes(parseISO(`${date}T${time}`), minutes), "HH:mm") : "");

type LineupRow = { id: string; artist_id: string; application_id: string; set_time: string | null; soundcheck_time: string | null; set_order: number | null; set_length_minutes: number | null; poster_path: string | null };

/** The bill in running order, and when the venue shared that order with the acts (null: not yet). */
async function readLineup(supabase: SupabaseClient, callId: string): Promise<LineupRow[] & { sharedAt?: string | null }> {
  const { data, error } = await supabase.from("bookings").select("running_order_shared_at, booking_artists(id, artist_id, application_id, set_time, soundcheck_time, set_order, set_length_minutes, poster_path)").eq("availability_id", callId).maybeSingle();
  if (error) console.error("[booking] read the lineup:", error.message);
  const booking = data as { running_order_shared_at: string | null; booking_artists: LineupRow[] } | null;
  const rows: LineupRow[] & { sharedAt?: string | null } = (booking?.booking_artists ?? []).slice().sort((a, b) => (a.set_order ?? 99) - (b.set_order ?? 99));
  rows.sharedAt = booking?.running_order_shared_at ?? null;
  return rows;
}

/** Whether the venue kept usual times, and its usual changeover and soundcheck lengths (for the
 *  suggested times; 15 Dec 2026). */
async function usualGapsOf(supabase: SupabaseClient) {
  const { data } = await supabase.rpc("my_usual_times");
  if (!data) return { usualTimesKept: false };
  const usual = usualTimes(data);
  const minutes = (v: string) => (Number(v) > 0 && Number(v) < 120 ? Number(v) : undefined);
  return { usualTimesKept: true, usualGaps: { changeover: minutes(usual.changeover), soundcheck: minutes(usual.soundcheck) } };
}

/** A signed link to the night's poster (an hour), for the venue and the acts on the bill. */
async function posterOf(supabase: SupabaseClient, path: string | null) {
  if (!path) return undefined;
  const { data } = await supabase.storage.from("posters").createSignedUrl(path, 3600);
  return { name: path.split("/").pop()!.replace(/^\d+-/, ""), src: data?.signedUrl };
}

export async function readVenueGig(
  supabase: SupabaseClient,
  call: VenueCallHeader,
  lang: Locale,
  today: string,
  { message, ...hrefs }: VenueGigData["hrefs"] & { message: (applicationId: string) => string },
): Promise<VenueGigData & { actApplications: Record<string, string>; suggestionId?: string }> {
  const t = venueGigCopy(lang);
  const row = call.row;
  const [lineup, applications, venue, backline, contact] = await Promise.all([
    readLineup(supabase, call.id),
    readApplicationRows(supabase, call.id),
    readVenue(supabase, { id: row.venue_id }),
    backlineLine(supabase, row.venue_id, lang),
    row.night_contact_id ? supabase.from("venue_contacts").select("name, role").eq("id", row.night_contact_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const artists = new Map((await Promise.all(lineup.map((l) => readArtist(supabase, { id: l.artist_id })))).flatMap((a) => (a ? [[a.id, a] as const] : [])));
  const byId = new Map(applications.map((a) => [a.id, a]));
  const genreOf = (artist: ArtistRow | undefined) => artist?.artist_genres[0]?.genre_tags;

  const acts: GigAct[] = await Promise.all(
    lineup.map(async (l) => {
      const artist = artists.get(l.artist_id);
      const app = byId.get(l.application_id);
      const view = artist ? await artistView(supabase, artist, lang) : null;
      const genre = genreOf(artist);
      return {
        id: l.id,
        name: artist?.name ?? "",
        meta: [genre ? label(lang)(genre) : null, app ? plural(t.lineup.people, people(comingLineup(app, artist ?? null))) : null].filter(Boolean).join(" · "),
        photoSrc: view?.photos[0],
        soundcheck: hhmm(l.soundcheck_time),
        setLength: l.set_length_minutes ?? undefined,
        messageHref: message(l.application_id),
        kit: view ? { bio: view.bio, photos: view.photos, links: view.socialLinks, videos: view.videos } : undefined,
        poster: await posterOf(supabase, l.poster_path),
      };
    }),
  );

  // Each slot keeps its time: acts' set times in running order, then the open slots (no time yet).
  // An act's own length, else the headliner's for the last act of a full bill with roles, else the Call's.
  const full = acts.length > 1 && acts.length >= row.desired_artist_count;
  const lengthOf = (i: number) => lineup[i]?.set_length_minutes ?? (row.set_format === "roles" && full && i === acts.length - 1 ? row.headliner_set_length_minutes : null) ?? row.set_length_minutes;
  const slots = Array.from({ length: Math.max(row.desired_artist_count, acts.length) }, (_, i) => {
    const start = hhmm(lineup[i]?.set_time) ?? "";
    return { start, end: start ? plus(row.date, start, lengthOf(i)) : "" };
  });
  const setTimes = lineup.flatMap((l) => (l.set_time ? [l.set_time] : [])).sort();
  const soundchecks = lineup.flatMap((l) => (l.soundcheck_time ? [l.soundcheck_time] : [])).sort();

  // An act that dropped out in the last week, while its slot is still open (Wonder: Venue Drop Out Notice).
  const dropped = applications
    .filter((a) => a.status === "dropped_out" && a.dropped_out_at && Date.now() - Date.parse(a.dropped_out_at) < 7 * 86400_000)
    .sort((a, b) => b.dropped_out_at!.localeCompare(a.dropped_out_at!))[0];
  const shortlisted = applications.filter((a) => a.status === "retained");
  const pending = applications.filter((a) => a.status === "pending").length;
  let dropOut: VenueGigData["dropOut"];
  let suggestionId: string | undefined;
  if (dropped && acts.length < row.desired_artist_count) {
    const [who, said] = await Promise.all([
      readArtist(supabase, { id: dropped.artist_id }),
      supabase.from("messages").select("body").eq("application_id", dropped.id).eq("sender", "artist").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    // Suggest a shortlisted act the venue hasn't already offered the slot to.
    const pick = shortlisted.find((a) => !a.venue_confirmed);
    const pickArtist = pick ? await readArtist(supabase, { id: pick.artist_id }) : null;
    suggestionId = pick?.id;
    dropOut = {
      name: who?.name ?? "",
      slot: slots[acts.length],
      ago: formatDistanceStrict(parseISO(dropped.dropped_out_at!), new Date(), { addSuffix: true, locale: locales[lang] }),
      reason: dropped.drop_out_reason ?? "other",
      message: (said.data as { body: string } | null)?.body ?? "",
      replyHref: message(dropped.id),
      suggestion: pick && pickArtist ? { name: pickArtist.name, meta: [genreOf(pickArtist) ? label(lang)(genreOf(pickArtist)!) : null, plural(t.lineup.people, people(comingLineup(pick, pickArtist)))].filter(Boolean).join(" · ") } : undefined,
      otherApplicants: pending,
    };
  }

  const contactRow = contact.data as { name: string; role: string | null } | null;
  return {
    title: call.title,
    daysUntil: Math.max(0, differenceInCalendarDays(parseISO(row.date), parseISO(today))),
    slots,
    setLengthMinutes: row.set_length_minutes ?? undefined,
    headlinerLengthMinutes: row.set_format === "roles" ? (row.headliner_set_length_minutes ?? undefined) : undefined,
    orderSharedAt: lineup.sharedAt ?? undefined,
    ...(await usualGapsOf(supabase)),
    acts,
    shortlisted: shortlisted.length,
    pending,
    schedule: {
      loadIn: hhmm(row.load_in_time),
      soundchecks: hhmm(soundchecks[0]),
      doors: hhmm(row.doors_time)!,
      firstSet: hhmm(setTimes[0]),
      curfew: hhmm(row.end_time),
    },
    riders: { in: lineup.filter((l) => artists.get(l.artist_id)?.technical_rider_path).length, total: lineup.length },
    poster: await posterOf(supabase, row.poster_path),
    posterPerAct: row.poster_per_act,
    postersVenueOnly: row.posters_venue_only,
    posterAddedBy: row.poster_added_by ? (artists.get(row.poster_added_by)?.name ?? undefined) : undefined,
    actsSee: {
      address: venue?.address ?? "",
      loadInNotes: venue?.load_in_notes ?? undefined,
      backline,
      pay: payText(row, lang),
      payTiming: row.pay_timing ?? undefined,
      contact: contactRow ? { name: contactRow.name, role: contactRow.role ?? undefined } : undefined,
    },
    dropOut,
    hrefs,
    actApplications: Object.fromEntries(lineup.map((l) => [l.id, l.application_id])),
    suggestionId,
  };
}

// ——— The act's side ———

/** Every application of the act, newest first, with the Call it's for. */
export async function readMyApplications(supabase: SupabaseClient, artist: ArtistRow, lang: Locale): Promise<ArtistApplication[]> {
  const { data, error } = await supabase.from("applications").select(`availability_id, ${APPLICATION_COLUMNS}`).eq("artist_id", artist.id).order("created_at", { ascending: false });
  if (error) console.error("[booking] read the act's applications:", error.message);
  const rows = (data ?? []) as unknown as (ApplicationRow & { availability_id: string })[];
  const calls = await readCallsByIds(supabase, [...new Set(rows.map((a) => a.availability_id))], { lang, signedIn: true, artist });
  return rows.flatMap((a) => {
    const call = calls.get(a.availability_id);
    if (!call) return [];
    // A venue's proposal the act hasn't said yes to yet counts as applied the day it was proposed.
    return [
      {
        id: a.id,
        status: a.status,
        appliedOn: day(a.created_at),
        note: a.note ?? undefined,
        decidedOn: a.decided_at ? day(a.decided_at) : undefined,
        venueConfirmed: a.venue_confirmed,
        artistConfirmed: a.artist_confirmed,
        performingAs: a.performing_as,
        people: people(comingLineup(a, artist)),
        call,
      },
    ];
  });
}

/** The act's own application to one Call, for the Call page's bottom bar. */
export async function readMyApplication(supabase: SupabaseClient, artist: ArtistRow, callId: string) {
  const { data } = await supabase.from("applications").select("id, status, created_at, venue_confirmed, artist_confirmed").eq("artist_id", artist.id).eq("availability_id", callId).maybeSingle();
  const row = data as { id: string; status: ApplicationStatus; created_at: string; venue_confirmed: boolean; artist_confirmed: boolean } | null;
  return row ? { id: row.id, status: row.status, appliedOn: day(row.created_at), venueConfirmed: row.venue_confirmed, artistConfirmed: row.artist_confirmed } : undefined;
}

/** A confirmed gig (by application id) as the act sees it. Null when it isn't the act's, or the act isn't on the bill. */
export async function readArtistGig(supabase: SupabaseClient, artist: ArtistRow, applicationId: string, lang: Locale): Promise<ArtistGig | null> {
  const { data } = await supabase.from("applications").select(`availability_id, ${APPLICATION_COLUMNS}`).eq("id", applicationId).eq("artist_id", artist.id).maybeSingle();
  const app = data as (ApplicationRow & { availability_id: string }) | null;
  if (!app || app.status !== "accepted") return null;
  const [call, lineup, extra, follows] = await Promise.all([
    readOneCall(supabase, app.availability_id, { lang, signedIn: true, artist }),
    readLineup(supabase, app.availability_id),
    supabase.from("availabilities").select("poster_path, poster_per_act, posters_venue_only, poster_added_by, night_contact_id").eq("id", app.availability_id).maybeSingle(),
    supabase.from("artist_follows").select("artist_profiles!artist_follows_followee_artist_id_fkey(id, name, home_city)").eq("follower_artist_id", artist.id),
  ]);
  if (!call) return null;
  const { poster_path, poster_per_act, posters_venue_only, poster_added_by, night_contact_id } = (extra.data ?? {}) as { poster_path: string | null; poster_per_act?: boolean; posters_venue_only?: boolean; poster_added_by?: string | null; night_contact_id: string | null };
  const shared = !!lineup.sharedAt;
  const [contact, bill] = await Promise.all([
    night_contact_id ? supabase.from("venue_contacts").select("name, role, phone").eq("id", night_contact_id).maybeSingle() : Promise.resolve({ data: null }),
    Promise.all(
      lineup.map(async (l) => {
        const other = l.artist_id === artist.id ? artist : await readArtist(supabase, { id: l.artist_id });
        const [photo] = other?.photos.length ? await artistPhotoUrls(supabase, other.photos.slice(0, 1)) : [null];
        const genre = other?.artist_genres[0]?.genre_tags;
        return {
          name: other?.name ?? "",
          photoSrc: photo ?? undefined,
          meta: genre ? label(lang)(genre) : "",
          // Until the venue shares the running order, the act's page gets neither order nor times.
          setOrder: shared ? (l.set_order ?? undefined) : undefined,
          setTime: shared ? hhmm(l.set_time) : undefined,
          you: l.artist_id === artist.id,
        };
      }),
    ),
  ]);
  const mine = lineup.find((l) => l.application_id === app.id);
  // One poster per act (the venue's choice): the act gets its own, not the night's.
  const poster = await posterOf(supabase, poster_per_act ? (mine?.poster_path ?? null) : poster_path);
  const contactRow = contact.data as { name: string; role: string | null; phone: string | null } | null;
  type Followed = { artist_profiles: { id: string; name: string; home_city: string | null } | null };
  return {
    application: {
      id: app.id,
      status: app.status,
      appliedOn: day(app.created_at),
      venueConfirmed: app.venue_confirmed,
      artistConfirmed: app.artist_confirmed,
      performingAs: app.performing_as,
      people: people(comingLineup(app, artist)),
      call,
    },
    setTime: shared ? hhmm(mine?.set_time) : undefined,
    soundcheck: shared ? hhmm(mine?.soundcheck_time) : undefined,
    setOrder: shared ? (mine?.set_order ?? undefined) : undefined,
    orderShared: shared,
    bill,
    poster: poster?.src ? { name: poster.name, src: poster.src } : undefined,
    posterPerAct: !!poster_per_act,
    postersVenueOnly: !!posters_venue_only,
    // The night's poster came from the venue: acts can't replace it.
    posterFromVenue: !poster_per_act && !!poster_path && !poster_added_by,
    nightContact: contactRow ? { name: contactRow.name, role: contactRow.role ?? undefined, phone: contactRow.phone ?? undefined } : undefined,
    gearDetails: {},
    following: ((follows.data ?? []) as unknown as Followed[]).flatMap((f) => (f.artist_profiles ? [{ id: f.artist_profiles.id, name: f.artist_profiles.name, meta: f.artist_profiles.home_city ?? "" }] : [])),
  };
}

/** Acts the act can recommend for an open slot (a server search later). */
export async function recommendableActs(supabase: SupabaseClient, artist: ArtistRow) {
  const { data } = await supabase.from("artist_profiles").select("id, name, home_city").neq("id", artist.id).order("name").limit(200);
  return ((data ?? []) as { id: string; name: string; home_city: string | null }[]).map((a) => ({ id: a.id, name: a.name, meta: a.home_city ?? "" }));
}
