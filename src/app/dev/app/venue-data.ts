import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { format, type CapacityRange, type VenueOnboardingCopy, type VenueType } from "@/i18n/app/venue-onboarding";
import type { EquipmentGroup } from "@/components/showtime/equipment-checklist";
import type { GearItem, GearModelOption } from "@/components/showtime/gear-details-sheet";
import type { VenueContact } from "@/components/post-call/post-call-form";
import type { VenueProfileValues } from "@/components/venue-profile/venue-profile-editor";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";

// A venue read from the database for the profile editor and for the venue page artists see.
// Every read goes through the access rules as whoever is looking (a visitor, an artist, the
// venue itself), so this file never decides who may see what.

const VENUE_COLUMNS =
  "id, user_id, name, venue_type, description, address, city, lat, lng, capacity_range, capacity, load_in_notes, photos, social_links, venue_equipment(equipment_tag_id, venue_gear(gear_model_id, quantity, notes, photo_path, position))";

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
  return (data as VenueRow | null) ?? null;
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
    links: venue.social_links ?? [],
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
