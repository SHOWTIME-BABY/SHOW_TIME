import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { format, type CapacityRange, type VenueOnboardingCopy, type VenueType } from "@/i18n/app/venue-onboarding";
import type { EquipmentGroup } from "@/components/showtime/equipment-checklist";
import type { GearItem, GearModelOption } from "@/components/showtime/gear-details-sheet";
import type { VenueContact } from "@/components/post-call/post-call-form";
import type { VenueProfileValues } from "@/components/venue-profile/venue-profile-editor";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";
import type { VenuePageData } from "@/components/artist-app/venue-page";
import { cleanLinks } from "./validate";

// A venue read from the database for the profile editor and for the venue page artists see.
// Every read goes through the access rules as whoever is looking (a visitor, an artist, the
// venue itself), so this file never decides who may see what.

const VENUE_COLUMNS =
  "id, user_id, name, venue_type, description, address, city, lat, lng, capacity_range, capacity, photos, social_links, venue_equipment(equipment_tag_id, venue_gear(gear_model_id, quantity, notes, photo_path, position))";

type GearRow = { gear_model_id: number | null; quantity: number; notes: string | null; photo_path: string | null; position: number };
export type VenueRow = {
  id: string;
  user_id: string;
  name: string;
  venue_type: VenueType | null;
  description: string | null;
  address: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
  capacity_range: CapacityRange | null;
  capacity: number | null;
  load_in_notes: string | null;
  photos: string[];
  social_links: { platform: string; url: string }[];
  venue_equipment: { equipment_tag_id: number; venue_gear: GearRow[] }[];
};

export async function readVenue(supabase: SupabaseClient, by: { userId: string } | { id: string }): Promise<VenueRow | null> {
  const query = supabase.from("venue_profiles").select(VENUE_COLUMNS);
  const { data, error } = await ("userId" in by ? query.eq("user_id", by.userId) : query.eq("id", by.id)).maybeSingle();
  if (error) console.error("[profiles] read the venue:", error.message);
  if (!data) return null;
  // The load-in note isn't a readable column: only the venue and acts confirmed on one of its
  // Calls get it, through venue_load_in_notes(). Visitors and everyone else get null.
  const { data: notes } = await supabase.rpc("venue_load_in_notes", { p_venue: (data as { id: string }).id });
  return { ...(data as Omit<VenueRow, "load_in_notes">), load_in_notes: (notes as string | null) ?? null };
}

export const venuePhotoUrl = (supabase: SupabaseClient, path: string) => supabase.storage.from("venue-photos").getPublicUrl(path).data.publicUrl;

/** The equipment list (grouped and translated), Showtime's listed models, and the venue's ticks and gear details. */
export async function readEquipment(supabase: SupabaseClient, venue: VenueRow | null, copy: VenueOnboardingCopy, lang: Locale) {
  const [{ data: tags }, { data: modelRows }] = await Promise.all([
    supabase.from("equipment_tags").select("id, slug, label_en, label_fr, category").order("id"),
    supabase.from("gear_models").select("id, brand, model, equipment_tag_id").eq("status", "listed").order("brand"),
  ]);
  const slugOf = new Map((tags ?? []).map((t) => [t.id as number, t.slug as string]));
  const groups: EquipmentGroup[] = groupEquipment((tags ?? []).map((t) => ({ ...t, label_fr: t.label_fr ?? t.label_en })), copy, lang);
  const modelById = new Map((modelRows ?? []).map((m) => [m.id as number, m]));

  const equipment = venue?.venue_equipment ?? [];
  const gearList = equipment.flatMap((e) => e.venue_gear.map((g) => ({ ...g, equipment_tag_id: e.equipment_tag_id })));
  // Suggested models aren't in the listed rows: read the ones this venue uses.
  const missing = gearList.map((g) => g.gear_model_id).filter((id): id is number => !!id && !modelById.has(id));
  if (missing.length) {
    const { data } = await supabase.from("gear_models").select("id, brand, model, equipment_tag_id").in("id", missing);
    for (const m of data ?? []) modelById.set(m.id, m);
  }

  const inListOrder = groups.flatMap((g) => g.items.map((i) => i.id));
  const tickedSet = new Set(equipment.map((e) => slugOf.get(e.equipment_tag_id)));
  const ticked = inListOrder.filter((slug) => tickedSet.has(slug));
  const gear: Record<string, GearItem[]> = {};
  for (const [i, row] of [...gearList].sort((a, b) => a.position - b.position).entries()) {
    const slug = slugOf.get(row.equipment_tag_id);
    if (!slug) continue;
    const model = row.gear_model_id ? modelById.get(row.gear_model_id) : undefined;
    (gear[slug] ??= []).push({
      id: `saved-${i}`,
      modelId: model?.id,
      brand: model?.brand ?? "",
      model: model?.model ?? "",
      quantity: row.quantity,
      note: row.notes ?? "",
      photo: row.photo_path ? { src: venuePhotoUrl(supabase, row.photo_path) } : undefined,
    });
  }
  const models: Record<string, GearModelOption[]> = groupModels(
    (modelRows ?? []).map((m) => ({ id: m.id, tag: slugOf.get(m.equipment_tag_id) ?? "", brand: m.brand, model: m.model })),
  );
  return { groups, models, ticked, gear };
}

/** The editor's values from the saved venue and its contacts. */
export function editorValues(supabase: SupabaseClient, venue: VenueRow, equipment: { ticked: string[]; gear: Record<string, GearItem[]> }, contacts: VenueContact[]): VenueProfileValues {
  return {
    name: venue.name,
    venueType: venue.venue_type ?? "",
    description: venue.description ?? "",
    // id is the storage path, so a photo kept as is needs no upload.
    photos: venue.photos.map((path) => ({ id: path, src: venuePhotoUrl(supabase, path) })),
    ticked: equipment.ticked,
    gear: equipment.gear,
    address: venue.address ?? "",
    city: venue.city ?? "",
    place: venue.lat !== null && venue.lng !== null ? { town: venue.city ?? "", lat: venue.lat, lng: venue.lng } : undefined,
    capacityRange: venue.capacity_range ?? "",
    capacity: venue.capacity ? String(venue.capacity) : "",
    loadInNotes: venue.load_in_notes ?? "",
    contacts,
    links: cleanLinks(venue.social_links),
  };
}

/** The venue's contacts (only the venue itself and acts confirmed on its Calls can read them). */
export async function readContacts(supabase: SupabaseClient, venueId: string): Promise<VenueContact[]> {
  const { data, error } = await supabase.from("venue_contacts").select("id, name, role, phone").eq("venue_id", venueId).order("created_at");
  if (error) console.error("[profiles] read contacts:", error.message);
  return (data ?? []).map((c) => ({ id: c.id, name: c.name, role: c.role ?? undefined, phone: c.phone ?? "" }));
}

/** "Bar · Paris 13e" and, without an exact number, the range: "Bar · Paris 13e · 100–200 capacity". */
export function venueLine(venue: VenueRow, copy: VenueOnboardingCopy, withRange: boolean) {
  return [
    venue.venue_type ? copy.venueTypes[venue.venue_type] : null,
    venue.city,
    withRange && !venue.capacity && venue.capacity_range ? format(copy.review.capacityRange, { range: copy.capacityRangesShort[venue.capacity_range] }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * The venue page artists see. Visitors (not signed in) get the night without its pay: the
 * database refuses them the pay columns (migration …_audience_and_visitor_pay.sql), so their
 * query doesn't ask for them; logged-in people get the pay (decision 2 Dec 2026).
 */
export async function venuePageData(
  supabase: SupabaseClient,
  venue: VenueRow,
  opts: { lang: Locale; copy: VenueOnboardingCopy; signedIn: boolean; artistId?: string; today: string },
): Promise<VenuePageData> {
  const { lang, copy, signedIn, today } = opts;
  const fr = lang === "fr";
  const { groups, gear, ticked: tickedSlugs } = await readEquipment(supabase, venue, copy, lang);

  const callColumns = `id, date, doors_time, title, desired_artist_count, status, availability_genres(genre_tags(slug, label_en, label_fr))${signedIn ? ", pay_type, pay_amount, door_split_artist_percent" : ""}`;
  const [{ data: calls, error: callsError }, past, followed] = await Promise.all([
    supabase.from("availabilities").select(callColumns).eq("venue_id", venue.id).in("status", ["open", "partially_filled"]).gte("date", today).order("date"),
    signedIn
      ? supabase.from("availabilities").select("id, date, bookings(booking_artists(artist_profiles(id, name)))").eq("venue_id", venue.id).eq("status", "filled").lt("date", today).order("date", { ascending: false })
      : Promise.resolve({ data: [] as unknown[] }),
    opts.artistId ? supabase.from("follows").select("venue_id").eq("artist_id", opts.artistId).eq("venue_id", venue.id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  if (callsError) console.error("[profiles] read open calls:", callsError.message);

  type CallRow = {
    id: string;
    date: string;
    doors_time: string;
    title: string | null;
    desired_artist_count: number;
    availability_genres: { genre_tags: { slug: string; label_en: string; label_fr: string | null } | null }[];
    pay_type?: "fixed_rate" | "door_split" | "other";
    pay_amount?: number | null;
    door_split_artist_percent?: number | null;
  };
  const looking = (n: number) => (fr ? `Cherche ${n} groupe${n > 1 ? "s" : ""}` : `Looking for ${n} act${n > 1 ? "s" : ""}`);
  const pay = (c: CallRow) =>
    c.pay_type === "fixed_rate" && c.pay_amount != null
      ? fr ? `${Number(c.pay_amount)} €` : `€${Number(c.pay_amount)}`
      : c.pay_type === "door_split" && c.door_split_artist_percent != null
        ? `${c.door_split_artist_percent} / ${100 - c.door_split_artist_percent}`
        : undefined;

  type PastRow = { id: string; date: string; bookings: { booking_artists: { artist_profiles: { id: string; name: string } | null }[] } | null };
  const pastRows = (past.data ?? []) as unknown as PastRow[];
  const recent = pastRows
    .flatMap((p) => (p.bookings?.booking_artists ?? []).flatMap((b) => (b.artist_profiles ? [{ name: b.artist_profiles.name, date: p.date }] : [])))
    .slice(0, 8);

  // Gear by category, with the exact models where the venue added them ("Fender Twin Reverb ×2").
  const equipment = groups
    .map((g) => {
      const items = g.items.filter((i) => tickedSlugs.includes(i.id));
      const models = (slug: string) =>
        (gear[slug] ?? []).filter((x) => x.brand || x.model).map((x) => `${x.brand} ${x.model}`.trim() + (x.quantity > 1 ? ` ×${x.quantity}` : ""));
      const hasModels = items.some((i) => models(i.id).length);
      // Each item by its model where the venue gave one, by its name otherwise.
      const details = hasModels ? items.flatMap((i) => (models(i.id).length ? models(i.id) : [i.label])).join(", ") : undefined;
      return { category: g.label, items: items.map((i) => ({ slug: i.id, label: i.label })), details };
    })
    .filter((g) => g.items.length);

  return {
    name: venue.name,
    line: venueLine(venue, copy, true),
    capacity: venue.capacity ?? undefined,
    description: venue.description ?? undefined,
    photos: venue.photos.map((path) => venuePhotoUrl(supabase, path)),
    gigsOnShowtime: pastRows.length,
    followed: !!followed.data,
    calls: ((calls ?? []) as unknown as CallRow[]).map((c) => {
      const genres = c.availability_genres.flatMap((g) => (g.genre_tags ? [fr ? (g.genre_tags.label_fr ?? g.genre_tags.label_en) : g.genre_tags.label_en] : []));
      return {
        id: c.id,
        date: c.date,
        doors: c.doors_time.slice(0, 5),
        title: c.title ?? genres.slice(0, 2).join(", "),
        meta: [genres.length > 2 ? `${genres.slice(0, 2).join(", ")} +${genres.length - 2}` : genres.join(", "), looking(c.desired_artist_count)].filter(Boolean).join(" · "),
        pay: signedIn ? pay(c) : undefined,
      };
    }),
    equipment,
    recent,
    address: venue.address ?? "",
    links: cleanLinks(venue.social_links),
  };
}
