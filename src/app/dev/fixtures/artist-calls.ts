// Sample Calls and a signed-in act for the artist app previews and stories, until the screens
// read Supabase. Tags come from the seeded fixtures so labels match the app.
import { addDays, format, parseISO } from "date-fns";
import type { Locale } from "@/i18n/config";
import { groupEquipment } from "@/components/venue-onboarding/equipment-groups";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import type { ArtistCall, ArtistSummary, Tag } from "@/components/artist-app/types";
import { equipmentTags } from "./equipment-tags";
import { genreTags } from "./genre-tags";

const genre = (slug: string, lang: Locale): Tag => {
  const row = genreTags.find((g) => g.slug === slug)!;
  return { slug, label: lang === "fr" ? row.label_fr : row.label_en };
};
const gear = (slug: string, lang: Locale): Tag => {
  const row = equipmentTags.find((g) => g.slug === slug)!;
  return { slug, label: lang === "fr" ? row.label_fr : row.label_en };
};
function equipment(slugs: string[], lang: Locale) {
  const rows = equipmentTags.filter((row) => slugs.includes(row.slug));
  return groupEquipment(rows, venueOnboardingCopy(lang), lang).map((g) => ({ category: g.label, items: g.items.map((i) => ({ slug: i.id, label: i.label })) }));
}

const supersonicGear = ["main-pa-speakers", "subwoofers", "mixing-console", "vocal-mic-dynamic", "instrument-mic-dynamic", "drum-mic-kit", "wedge-monitors", "guitar-combo-amp", "full-drum-kit", "cymbals", "mic-stands"];

export function sampleArtist(lang: Locale): ArtistSummary {
  const fr = lang === "fr";
  return {
    actName: "The Low End",
    personName: "Nadia Ruiz",
    personInstrument: fr ? "Chant + guitare" : "Vocals + guitar",
    lineup: [
      { instrument: fr ? "Chant + guitare" : "Vocals + guitar", count: 1 },
      { instrument: fr ? "Guitare" : "Guitar", count: 1 },
      { instrument: fr ? "Basse" : "Bass", count: 1 },
      { instrument: fr ? "Batterie" : "Drums", count: 1 },
    ],
    genres: [genre("indie", lang), genre("rock", lang), genre("post-punk", lang)],
    backline: [gear("full-drum-kit", lang), gear("vocal-mic-dynamic", lang), gear("main-pa-speakers", lang), gear("wedge-monitors", lang), gear("bass-combo-amp", lang)],
  };
}

/** `today` is "YYYY-MM-DD"; Calls are placed relative to it so the groups always show. */
export function sampleCalls(lang: Locale, today: string): ArtistCall[] {
  const fr = lang === "fr";
  const day = (n: number) => format(addDays(parseISO(today), n), "yyyy-MM-dd");
  const closes = (n: number) => addDays(parseISO(today), n + 1).toISOString();
  const base = { perks: [] as string[], lineup: [] as ArtistCall["lineup"], desiredArtistCount: 2, status: "open" as const };
  return [
    {
      ...base,
      id: "supersonic-indie",
      date: day(3),
      doors: "20:00",
      loadIn: "18:00",
      setLengthMinutes: 45,
      title: fr ? "Soirée indé" : "Indie night",
      genres: ["rock", "indie", "post-punk", "pop", "folk", "metal", "garage"].map((g) => genre(g, lang)),
      payType: "fixed_rate",
      payAmount: 100,
      perks: fr ? ["2 tickets boisson par personne", "Repas"] : ["2 drink tickets per person", "Catering"],
      description: fr
        ? "Deux premières parties et une tête d'affiche. Public de 150 à 250 personnes, surtout 20-35 ans."
        : "Two openers and a headliner. Crowd of 150 to 250, mostly 20 to 35.",
      status: "partially_filled",
      desiredArtistCount: 3,
      applicationsCloseAt: closes(2),
      application: "pending",
      lineup: [{ name: "Les Marées", photoSrc: "/photos/bass-in-the-haze.jpg", meta: fr ? "Dream pop · tête d'affiche, 60 min" : "Dream pop · Headlining, 60 min" }],
      venue: {
        name: "Supersonic",
        coverSrc: "/photos/bass-in-the-haze.jpg",
        city: "Paris",
        address: "9 Rue Biscornet, 75012 Paris",
        capacity: 200,
        followed: true,
        distanceKm: 2,
        equipment: equipment(supersonicGear, lang),
      },
    },
    {
      ...base,
      id: "hasard-postpunk",
      date: day(5),
      doors: "21:00",
      setLengthMinutes: 40,
      genres: [genre("post-punk", lang)],
      payType: "fixed_rate",
      payAmount: 150,
      venue: { name: "Le Hasard Ludique", coverSrc: "/photos/at-the-mic.jpg", city: "Paris", address: "128 Avenue de Saint-Ouen, 75018 Paris", capacity: 300, followed: false, distanceKm: 6, equipment: equipment(["main-pa-speakers", "vocal-mic-dynamic", "full-drum-kit", "bass-combo-amp"], lang) },
    },
    {
      ...base,
      id: "truskel-rock",
      date: day(12),
      doors: "20:30",
      genres: ["rock", "metal", "punk", "garage"].map((g) => genre(g, lang)),
      payType: "door_split",
      doorSplit: 70,
      applicationsCloseAt: closes(8),
      venue: { name: "Le Truskel", coverSrc: "/photos/at-the-mic.jpg", city: "Paris", address: "12 Rue Feydeau, 75002 Paris", capacity: 120, followed: true, distanceKm: 3, equipment: equipment(["main-pa-speakers", "vocal-mic-dynamic"], lang) },
    },
    {
      ...base,
      id: "boule-garage",
      application: "accepted",
      date: day(14),
      doors: "20:00",
      genres: [genre("garage", lang), genre("punk", lang)],
      payType: "fixed_rate",
      payAmount: 120,
      status: "partially_filled",
      desiredArtistCount: 3,
      lineup: [
        { name: "Velours", meta: "Garage" },
        { name: "Night Tram", meta: "Indie" },
      ],
      venue: { name: "La Boule Noire", coverSrc: "/photos/bass-in-the-haze.jpg", city: "Paris", address: "120 Boulevard de Rochechouart, 75018 Paris", capacity: 200, followed: false, distanceKm: 4, equipment: equipment(supersonicGear, lang) },
    },
    {
      ...base,
      id: "mireille-folk",
      date: day(33),
      doors: "18:00",
      genres: [genre("folk", lang), genre("acoustic", lang)],
      payType: "fixed_rate",
      payAmount: 80,
      desiredArtistCount: 1,
      venue: { name: "Chez Mireille", city: "Paris", address: "4 Rue de la Fontaine au Roi, 75011 Paris", capacity: 60, followed: false, distanceKm: 1, equipment: equipment(["vocal-mic-dynamic", "main-pa-speakers"], lang) },
    },
    {
      ...base,
      id: "lyon-sonic",
      date: day(9),
      doors: "20:00",
      genres: [genre("indie", lang)],
      payType: "other",
      perks: fr ? ["Repas", "Hébergement"] : ["Catering", "A bed for the night"],
      venue: { name: "Le Sonic", city: "Lyon", address: "4 Quai des Étroits, 69005 Lyon", capacity: 150, followed: false, equipment: equipment(supersonicGear, lang) },
    },
  ];
}
