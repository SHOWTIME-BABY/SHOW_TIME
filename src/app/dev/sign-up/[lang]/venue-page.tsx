import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/config";
import { format, venueOnboardingCopy, type CapacityRange, type VenueType } from "@/i18n/app/venue-onboarding";
import type { GearItem } from "@/components/showtime/gear-details-sheet";
import { OnboardingShell } from "@/components/venue-onboarding/onboarding-shell";
import { PhotoTips } from "@/components/venue-onboarding/photos-step";
import { ReviewPreview, type ReviewData } from "@/components/venue-onboarding/review-step";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";
import { VenueFlow, type VenueStep } from "./venue-flow";
import { SignOutButton } from "./sign-out-button";

const steps: VenueStep[] = ["basics", "photos", "stage", "review"];

// The venue side of /dev/sign-up: the onboarding step asked for (?step=…), read from and saved to
// the test project. With a saved venue and no step, it shows what the database holds.
export async function VenuePage({ supabase, userId, email, lang, step: asked }: { supabase: SupabaseClient; userId: string; email?: string; lang: Locale; step?: string }) {
  const copy = venueOnboardingCopy(lang);
  const here = `/dev/sign-up/${lang}`;

  const { data: venue, error } = await supabase
    .from("venue_profiles")
    .select("id, name, venue_type, address, city, lat, lng, capacity_range, description, photos, created_at, venue_equipment(equipment_tag_id, venue_gear(gear_model_id, quantity, notes, photo_path, position))")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) console.error("[sign-up] read the venue:", error.message);

  const step: VenueStep | null = !venue ? "basics" : steps.includes(asked as VenueStep) ? (asked as VenueStep) : null;

  if (!step && venue)
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-md px-inset-md pt-xl pb-inset-md">
        <p className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">Saved in the test database</p>
        <h1 className="text-title-md font-title">{venue.name}</h1>
        <p className="text-body text-muted-foreground">
          Signed in as {email}. This is what Supabase holds for your venue, read back just now. The same rows are in the dashboard&rsquo;s Table Editor (venue_profiles,
          venue_equipment, venue_gear) and the photos in Storage (venue-photos).
        </p>
        <p className="flex flex-col gap-1 text-body">
          <a href={`/dev/app/${lang}/profile`} className="text-primary underline">
            Edit your venue profile
          </a>
          <a href={`/dev/app/${lang}/venues/${venue.id}`} className="text-primary underline">
            See your venue page as artists do
          </a>
          <a href={`${here}?step=basics`} className="text-primary underline">
            Go through the onboarding again
          </a>
        </p>
        <pre className="overflow-x-auto rounded-card border bg-card p-inset-md font-mono text-caption text-muted-foreground">{JSON.stringify(venue, null, 2)}</pre>
        <SignOutButton />
      </div>
    );

  // venue_gear hangs off each ticked tag (venue_equipment), not off the venue directly.
  type GearRow = { equipment_tag_id: number; gear_model_id: number | null; quantity: number; notes: string | null; photo_path: string | null; position: number };
  const equipment = (venue?.venue_equipment ?? []) as { equipment_tag_id: number; venue_gear: Omit<GearRow, "equipment_tag_id">[] }[];
  const gearList: GearRow[] = equipment.flatMap((e) => e.venue_gear.map((g) => ({ ...g, equipment_tag_id: e.equipment_tag_id })));
  const photoUrl = (path: string) => supabase.storage.from("venue-photos").getPublicUrl(path).data.publicUrl;
  const stepHrefs = venue ? steps.map((s) => `${here}?step=${s}`) : undefined;
  const current = steps.indexOf(step!);
  const shell = (children: React.ReactNode, aside?: React.ReactNode) => (
    <OnboardingShell copy={copy} current={current} stepHrefs={stepHrefs} saveAndExitHref={here} aside={aside}>
      {children}
    </OnboardingShell>
  );

  const basics = venue
    ? {
        name: venue.name,
        venueType: (venue.venue_type ?? "") as VenueType | "",
        address: venue.address ?? "",
        place: venue.lat !== null && venue.lng !== null ? { town: venue.city ?? "", lat: venue.lat, lng: venue.lng } : undefined,
        capacityRange: (venue.capacity_range ?? "") as CapacityRange | "",
        description: venue.description ?? "",
      }
    : undefined;
  const photos = ((venue?.photos ?? []) as string[]).map((path) => ({ id: path, src: photoUrl(path) }));

  if (step === "basics") return shell(<VenueFlow step="basics" copy={copy} here={here} basics={basics} />);
  if (step === "photos") return shell(<VenueFlow step="photos" copy={copy} here={here} venueId={venue!.id} photos={photos} />, <PhotoTips copy={copy} />);

  // Stage and review need the equipment list and the venue's ticks and details.
  const [{ data: tags }, { data: modelRows }] = await Promise.all([
    supabase.from("equipment_tags").select("id, slug, label_en, label_fr, category").order("id"),
    supabase.from("gear_models").select("id, brand, model, equipment_tag_id").eq("status", "listed").order("brand"),
  ]);
  const slugOf = new Map((tags ?? []).map((t) => [t.id as number, t.slug as string]));
  const groups = groupEquipment((tags ?? []).map((t) => ({ ...t, label_fr: t.label_fr ?? t.label_en })), copy, lang);
  const modelName = new Map((modelRows ?? []).map((m) => [m.id as number, m]));
  // Suggested models aren't in the listed rows: read the ones this venue uses.
  const missing = gearList.map((g) => g.gear_model_id).filter((id): id is number => !!id && !modelName.has(id));
  if (missing.length) {
    const { data } = await supabase.from("gear_models").select("id, brand, model, equipment_tag_id").in("id", missing);
    for (const m of data ?? []) modelName.set(m.id, m);
  }

  const inListOrder = groups.flatMap((g) => g.items.map((i) => i.id));
  const tickedSet = new Set(equipment.map((e) => slugOf.get(e.equipment_tag_id)));
  const ticked = inListOrder.filter((slug) => tickedSet.has(slug));
  const gear: Record<string, GearItem[]> = {};
  const gearRows = [...gearList].sort((a, b) => a.position - b.position);
  for (const [i, row] of gearRows.entries()) {
    const slug = slugOf.get(row.equipment_tag_id);
    if (!slug) continue;
    const model = row.gear_model_id ? modelName.get(row.gear_model_id) : undefined;
    (gear[slug] ??= []).push({
      id: `saved-${i}`,
      modelId: model?.id,
      brand: model?.brand ?? "",
      model: model?.model ?? "",
      quantity: row.quantity,
      note: row.notes ?? "",
      photo: row.photo_path ? { src: photoUrl(row.photo_path) } : undefined,
    });
  }

  if (step === "stage") {
    const models = groupModels((modelRows ?? []).map((m) => ({ id: m.id, tag: slugOf.get(m.equipment_tag_id) ?? "", brand: m.brand, model: m.model })));
    return shell(<VenueFlow step="stage" copy={copy} here={here} venueId={venue!.id} groups={groups} models={models} ticked={ticked} gear={gear} />);
  }

  const label = new Map(groups.flatMap((g) => g.items.map((i) => [i.id, i.label] as const)));
  const review: ReviewData = {
    name: venue!.name,
    venueTypeLabel: venue!.venue_type ? copy.venueTypes[venue!.venue_type as VenueType] : undefined,
    city: venue!.city ?? undefined,
    capacityLabel: venue!.capacity_range
      ? format(copy.review.capacityRange, { range: copy.capacityRangesShort[venue!.capacity_range as CapacityRange] })
      : undefined,
    description: venue!.description ?? undefined,
    photos: photos.map((p) => ({ src: p.src })),
    ticked: ticked.map((id) => ({ id, label: label.get(id) ?? id })),
    gear,
  };
  return shell(
    <VenueFlow step="review" copy={copy} here={here} review={review} />,
    <div className="hidden xl:block">
      <ReviewPreview copy={copy} venue={review} />
    </div>,
  );
}
