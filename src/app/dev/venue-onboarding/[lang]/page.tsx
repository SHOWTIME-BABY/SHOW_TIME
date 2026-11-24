import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { OnboardingShell } from "@/components/venue-onboarding/onboarding-shell";
import { BasicsPreview } from "./basics-preview";

// Venue onboarding, step 1, with sample data and nothing saved: the screen is built
// before sign-in exists. Moves to the real app route once auth lands (Phase 1).
// Open http://localhost:3000/dev/venue-onboarding/en (or /fr).
// Dev preview: waiting for the language before showing anything is fine here.
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function VenueOnboardingPreview({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = venueOnboardingCopy(lang);

  return (
    <OnboardingShell copy={copy} current={0} saveAndExitHref="/dev/components">
      <BasicsPreview copy={copy} nextHref={`/dev/venue-onboarding/${lang}/photos`} />
    </OnboardingShell>
  );
}
