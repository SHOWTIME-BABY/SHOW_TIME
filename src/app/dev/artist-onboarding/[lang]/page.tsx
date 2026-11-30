import { connection } from "next/server";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { hasLocale, locales } from "@/i18n/config";
import { artistOnboardingCopy } from "@/i18n/app/artist-onboarding";
import { genreTags } from "@/app/dev/fixtures/genre-tags";
import { equipmentTags } from "@/app/dev/fixtures/equipment-tags";
import { sampleCalls } from "@/app/dev/fixtures/artist-calls";
import { payAmount, shortDate, subtitle } from "@/components/artist-app/format";
import { OnboardingFlow } from "./onboarding-flow";

// Sign-up, role choice and the artist onboarding, one after the other, with nothing saved (no
// sign-in yet). Open http://localhost:3000/dev/artist-onboarding/en (or /fr).
export const instant = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

// The ten things acts ask for most come first (Wonder: Onboarding Artist Stage); "See all" shows the rest.
const mostAsked = ["main-pa-speakers", "vocal-mic-dynamic", "full-drum-kit", "bass-combo-amp", "guitar-combo-amp", "wedge-monitors", "di-box-passive", "keyboard-stand", "drum-mic-kit", "wash-spot-lighting"];

export default async function ArtistOnboardingPage({ params }: { params: Promise<{ lang: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  await connection(); // "today" is read per request.
  const today = format(new Date(), "yyyy-MM-dd");
  const label = (row: { label_en: string; label_fr: string }) => (lang === "fr" ? row.label_fr : row.label_en);
  const equipment = [...equipmentTags].sort((a, b) => {
    const rank = (slug: string) => (mostAsked.includes(slug) ? mostAsked.indexOf(slug) : 99);
    return rank(a.slug) - rank(b.slug);
  });
  const base = `/dev/artist/${lang}`;
  const calls = sampleCalls(lang, today)
    .filter((c) => c.status === "open" || c.status === "partially_filled")
    .map((c) => ({
      id: c.id,
      when: `${shortDate(c.date, lang)} · ${c.doors}`,
      venue: c.venue.name,
      meta: [subtitle(c), payAmount(c, lang)].filter(Boolean).join(" · "),
      genres: c.genres.map((g) => g.slug),
      href: `${base}/call/${c.id}`,
    }));

  return (
    <OnboardingFlow
      copy={artistOnboardingCopy(lang)}
      lang={lang}
      genres={genreTags.map((g) => ({ value: g.slug, label: label(g) }))}
      equipment={equipment.map((e) => ({ value: e.slug, label: label(e) }))}
      calls={calls}
      base={base}
    />
  );
}
