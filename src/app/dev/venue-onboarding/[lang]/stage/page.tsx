import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { OnboardingShell } from "@/components/venue-onboarding/onboarding-shell";
import { groupEquipment, groupModels } from "@/components/venue-onboarding/equipment-groups";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { gearModels } from "@/app/dev/fixtures/gear-models";
import { StagePreview } from "./stage-preview";

// Venue onboarding, step 3, with the seeded equipment list and nothing saved (no sign-in yet).
// Open http://localhost:3000/dev/venue-onboarding/en/stage (or /fr/stage).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function StagePreviewPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = venueOnboardingCopy(lang);
  const base = `/dev/venue-onboarding/${lang}`;

  return (
    <OnboardingShell copy={copy} current={2} stepHrefs={[base, `${base}/photos`, `${base}/stage`, `${base}/review`]} saveAndExitHref="/dev/components">
      <StagePreview copy={copy} groups={groupEquipment(equipmentTags, copy, lang)} models={groupModels(gearModels)} backHref={`${base}/photos`} nextHref={`${base}/review`} />
    </OnboardingShell>
  );
}
