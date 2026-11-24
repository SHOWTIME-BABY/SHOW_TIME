import type { EquipmentGroup } from "@/components/showtime/equipment-checklist";
import type { Locale } from "@/i18n/config";
import { equipmentCategories, type VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

// Plain module (no "use client"): server pages call it to prepare the checklist's data.
/** Groups equipment_tags rows by category, in the enum's order, with labels in the UI language. */
export function groupEquipment(
  rows: { slug: string; label_en: string; label_fr: string; category: string }[],
  copy: VenueOnboardingCopy,
  lang: Locale,
): EquipmentGroup[] {
  return equipmentCategories
    .map((category) => ({
      id: category,
      label: copy.equipmentCategories[category],
      items: rows
        .filter((row) => row.category === category)
        .map((row) => ({ id: row.slug, label: lang === "fr" ? row.label_fr : row.label_en })),
    }))
    .filter((group) => group.items.length > 0);
}

/** gear_models rows (listed) grouped by tag slug, for the details panel's search. */
export function groupModels(rows: { id: number; tag: string; brand: string; model: string }[]) {
  const byTag: Record<string, { id: number; brand: string; model: string }[]> = {};
  for (const row of rows) (byTag[row.tag] ??= []).push({ id: row.id, brand: row.brand, model: row.model });
  return byTag;
}
