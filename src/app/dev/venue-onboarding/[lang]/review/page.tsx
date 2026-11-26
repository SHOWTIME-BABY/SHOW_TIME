import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import { OnboardingShell } from "@/components/venue-onboarding/onboarding-shell";
import { ReviewPreview, type ReviewData } from "@/components/venue-onboarding/review-step";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { ReviewPreviewStep } from "./review-preview";

// Venue onboarding, step 4, with a sample venue (the steps don't save yet: no sign-in).
// Open http://localhost:3000/dev/venue-onboarding/en/review (or /fr/review).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function ReviewPreviewPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();

  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const copy = venueOnboardingCopy(lang);
  const base = `/dev/venue-onboarding/${lang}`;
  const label = (slug: string) => {
    const row = equipmentTags.find((tag) => tag.slug === slug)!;
    return lang === "fr" ? row.label_fr : row.label_en;
  };

  const venue: ReviewData = {
    name: "La Dame de Canton",
    venueTypeLabel: copy.venueTypes.bar,
    city: "Paris 13e",
    capacity: 250,
    description:
      lang === "fr"
        ? "Bar rock en entrée libre près de Bastille, concerts six soirs par semaine. On aime le son fort, les nouveaux groupes, et on vous nourrit toujours."
        : "Free-entry rock bar near Bastille, live music six nights a week. We like loud, we like new bands, and we always feed you.",
    photos: [{ src: "/photos/bass-in-the-haze.jpg" }, { src: "/photos/at-the-mic.jpg" }],
    ticked: ["main-pa-speakers", "mixing-console", "vocal-mic-dynamic", "wedge-monitors", "guitar-combo-amp", "full-drum-kit", "mic-stands"].map(
      (id) => ({ id, label: label(id) }),
    ),
    gear: {
      "vocal-mic-dynamic": [{ id: "g1", modelId: 62, brand: "Shure", model: "SM58", quantity: 6, note: "" }],
      "guitar-combo-amp": [{ id: "g2", modelId: 132, brand: "Fender", model: "Twin Reverb ('65 Reissue)", quantity: 2, note: "" }],
      "mixing-console": [{ id: "g3", modelId: 34, brand: "Behringer", model: "X32", quantity: 1, note: "" }],
    },
  };

  return (
    <OnboardingShell
      copy={copy}
      current={3}
      stepHrefs={[base, `${base}/photos`, `${base}/stage`, `${base}/review`]}
      saveAndExitHref="/dev/components"
      aside={
        <div className="hidden xl:block">
          <ReviewPreview copy={copy} venue={venue} />
        </div>
      }
    >
      <ReviewPreviewStep copy={copy} venue={venue} editHrefs={{ basics: base, photos: `${base}/photos`, stage: `${base}/stage` }} />
    </OnboardingShell>
  );
}
