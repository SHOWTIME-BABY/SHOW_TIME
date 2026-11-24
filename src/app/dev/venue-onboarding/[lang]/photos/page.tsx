import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { OnboardingShell } from "@/components/venue-onboarding/onboarding-shell";
import { PhotoTips } from "@/components/venue-onboarding/photos-step";
import { PhotosPreview } from "./photos-preview";

// Venue onboarding, step 2, with sample photos and nothing uploaded (no sign-in yet).
// Open http://localhost:3000/dev/venue-onboarding/en/photos (or /fr/photos).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function PhotosPreviewPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = venueOnboardingCopy(lang);
  const base = `/dev/venue-onboarding/${lang}`;

  return (
    <OnboardingShell
      copy={copy}
      current={1}
      stepHrefs={[base, `${base}/photos`, `${base}/stage`, `${base}/review`]}
      saveAndExitHref="/dev/components"
      aside={<PhotoTips copy={copy} />}
    >
      <PhotosPreview copy={copy} backHref={base} nextHref={`${base}/stage`} />
    </OnboardingShell>
  );
}
