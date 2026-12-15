// Sample applications for one Call ("Indie concert"), for the Applicants preview and stories,
// until the screens read Supabase. Tags come from the seeded fixtures so labels match the app.
import type { Locale } from "@/i18n/config";
import type { ReviewApplication, ReviewCall, Tag } from "@/components/applicants/types";
import type { RailCall } from "@/components/venue-app/calls-rail";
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
const instrument = (en: string, fr: string, lang: Locale, count = 1) => ({ instrument: lang === "fr" ? fr : en, count });

/** ISO time `hours` before `now`. */
const before = (now: Date, hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();

export function sampleCall(lang: Locale): ReviewCall {
  return {
    title: lang === "fr" ? "Concert indé" : "Indie concert",
    line: lang === "fr" ? "Concert indé · Mar 15 septembre · La Dame de Canton" : "Indie concert · Tue 15 September · La Dame de Canton",
    setLengthMinutes: 45,
    loadIn: "18:00",
    doors: "20:00",
    pay: lang === "fr" ? "Cachet de 100 € par groupe" : "Fixed rate €100 per act",
    subtitle: lang === "fr" ? "Mar 15 septembre · Portes 20:00 · Rock, Indé · Cachet 100 €" : "Tue 15 September · Doors 20:00 · Rock, Indie · Fixed rate €100",
    desiredArtistCount: 3,
    minAudience: "70_to_150",
    genres: ["rock", "indie"],
    venueEquipment: ["full-drum-kit", "vocal-mic-dynamic", "main-pa-speakers", "guitar-combo-amp", "wedge-monitors"],
  };
}

export function sampleApplications(lang: Locale, now: Date): ReviewApplication[] {
  const base = {
    venueConfirmed: false,
    artistConfirmed: false,
    performingAs: "full_band" as const,
  };
  return [
    {
      ...base,
      id: "kiko",
      status: "pending",
      appliedAt: before(now, 2),
      unseen: true,
      note: lang === "fr" ? "Surf rock instrumental, on joue fort et court. Dispo pour ouvrir." : "Instrumental surf rock, loud and short. Happy to open.",
      lineup: [instrument("Guitar", "Guitare", lang, 2), instrument("Drums", "Batterie", lang)],
      artist: {
        name: "Kiko & the Tides",
        photos: ["/photos/bass-in-the-haze.jpg"],
        genres: [genre("rock", lang), genre("garage", lang)],
        homeCity: "Montreuil",
        usualAudience: "70_to_150",
        videos: [{ provider: "youtube", url: "https://www.youtube.com/", title: lang === "fr" ? "Live à L’Atelier du Label" : "Live at L’Atelier du Label" }, { provider: "vimeo", url: "https://vimeo.com/" }],
        previousGigs: ["L’Atelier du Label", "La Dame de Canton"],
        musicEmbeds: [{ provider: "bandcamp", url: "https://bandcamp.com" }],
        socialLinks: [{ platform: "Instagram", url: "https://instagram.com" }],
        backline: [gear("full-drum-kit", lang), gear("guitar-combo-amp", lang)],
      },
    },
    {
      ...base,
      id: "rue",
      status: "pending",
      appliedAt: before(now, 26),
      unseen: true,
      lineup: [instrument("Vocals", "Chant", lang), instrument("Guitar", "Guitare", lang), instrument("Bass", "Basse", lang), instrument("Drums", "Batterie", lang)],
      artist: {
        name: "Rue Oberkampf",
        photos: [],
        genres: [genre("post-punk", lang)],
        homeCity: "Paris",
        usualAudience: "30_to_70",
        previousGigs: [],
        musicEmbeds: [],
        socialLinks: [],
        backline: [gear("bass-head-cabinet", lang), gear("full-drum-kit", lang)],
      },
    },
    {
      ...base,
      id: "low-end",
      status: "pending",
      appliedAt: before(now, 50),
      unseen: true,
      note:
        lang === "fr"
          ? "On a joué à L’Atelier du Label en juin. Partants pour ouvrir la soirée, notre set fait 45 min. On vient avec des amis de Pantin, on attire environ 60 personnes."
          : "We played L’Atelier du Label in June. Happy to open the night, our set fits 45 min. We can bring friends from Pantin, we usually pull around 60 people.",
      lineup: [instrument("Vocals + guitar", "Chant + guitare", lang), instrument("Guitar", "Guitare", lang), instrument("Bass", "Basse", lang), instrument("Drums", "Batterie", lang)],
      artist: {
        name: "The Low End",
        photos: ["/photos/at-the-mic.jpg", "/photos/bass-in-the-haze.jpg"],
        genres: [genre("indie", lang), genre("rock", lang)],
        homeCity: "Paris",
        usualAudience: "over_150",
        previousGigs: ["L’Atelier du Label", "Le Grand Ampli", "La Dame de Canton", "Le Truskel"],
        musicEmbeds: [
          { provider: "bandcamp", url: "https://bandcamp.com" },
          { provider: "spotify", url: "https://open.spotify.com" },
        ],
        socialLinks: [
          { platform: "Instagram", url: "https://instagram.com" },
          { platform: "Spotify", url: "https://open.spotify.com" },
          { platform: "Bandcamp", url: "https://bandcamp.com" },
        ],
        backline: [gear("full-drum-kit", lang), gear("vocal-mic-dynamic", lang), gear("main-pa-speakers", lang), gear("bass-combo-amp", lang)],
      },
    },
    {
      ...base,
      id: "mira",
      status: "pending",
      appliedAt: before(now, 74),
      unseen: true,
      performingAs: "individual",
      recommendedBy: "Les Marées",
      lineup: [instrument("Vocals + guitar", "Chant + guitare", lang)],
      artist: {
        name: "Mira Sol",
        photos: [],
        genres: [genre("folk", lang), genre("singer-songwriter", lang)],
        homeCity: "Lyon",
        previousGigs: ["Le Voltage"],
        musicEmbeds: [{ provider: "soundcloud", url: "https://soundcloud.com" }],
        socialLinks: [],
        backline: [gear("vocal-mic-dynamic", lang)],
      },
    },
    {
      ...base,
      id: "lanterns",
      status: "retained",
      appliedAt: before(now, 120),
      venueConfirmed: true,
      lineup: [instrument("Vocals", "Chant", lang), instrument("Keyboard", "Clavier", lang)],
      artist: {
        name: "Paper Lanterns",
        photos: [],
        genres: [genre("indie", lang), genre("pop", lang)],
        homeCity: "Paris",
        previousGigs: [],
        musicEmbeds: [],
        socialLinks: [],
        backline: [gear("keyboard-amp", lang)],
      },
    },
    {
      ...base,
      id: "night-tram",
      status: "retained",
      appliedAt: before(now, 96),
      artistConfirmed: true,
      note: lang === "fr" ? "Merci pour la présélection ! On est partants pour le 15." : "Thanks for shortlisting us! We're in for the 15th.",
      lineup: [instrument("Vocals + guitar", "Chant + guitare", lang), instrument("Bass", "Basse", lang), instrument("Drums", "Batterie", lang)],
      artist: {
        name: "Night Tram",
        photos: ["/photos/bass-in-the-haze.jpg"],
        genres: [genre("indie", lang), genre("post-punk", lang)],
        homeCity: "Paris",
        previousGigs: ["Le Truskel"],
        musicEmbeds: [{ provider: "spotify", url: "https://open.spotify.com" }],
        socialLinks: [],
        backline: [gear("full-drum-kit", lang), gear("bass-combo-amp", lang)],
      },
    },
    {
      ...base,
      id: "marees",
      status: "accepted",
      appliedAt: before(now, 240),
      venueConfirmed: true,
      artistConfirmed: true,
      lineup: [instrument("Vocals", "Chant", lang), instrument("Guitar", "Guitare", lang), instrument("Drums", "Batterie", lang)],
      artist: {
        name: "Les Marées",
        photos: [],
        genres: [genre("indie", lang)],
        homeCity: "Paris",
        previousGigs: ["La Dame de Canton"],
        musicEmbeds: [],
        socialLinks: [],
        backline: [gear("full-drum-kit", lang)],
      },
    },
    {
      ...base,
      id: "velours",
      status: "declined",
      appliedAt: before(now, 200),
      lineup: [instrument("DJ", "DJ", lang)],
      artist: { name: "Velours", photos: [], genres: [genre("electronic", lang)], previousGigs: [], musicEmbeds: [], socialLinks: [], backline: [] },
    },
  ];
}

export function sampleRail(lang: Locale): RailCall[] {
  const fr = lang === "fr";
  const sept = fr ? "Septembre" : "September";
  const oct = fr ? "Octobre" : "October";
  return [
    { id: "garage-12", title: fr ? "Concert garage" : "Garage concert", day: fr ? "Sam 12" : "Sat 12", month: sept, line: fr ? "2 en attente" : "2 pending", href: "#" },
    { id: "indie-15", title: fr ? "Concert indé" : "Indie concert", day: fr ? "Mar 15" : "Tue 15", month: sept, line: fr ? "1 sur 3 confirmés" : "1 of 3 confirmed", newCount: 4, href: "#" },
    { id: "postpunk-19", title: fr ? "Double plateau post-punk" : "Post-punk double bill", day: fr ? "Sam 19" : "Sat 19", month: sept, line: fr ? "0 sur 2 confirmés" : "0 of 2 confirmed", newCount: 5, href: "#" },
    { id: "jazz-25", title: fr ? "Scène ouverte jazz" : "Jazz open stage", day: fr ? "Ven 25" : "Fri 25", month: sept, line: fr ? "Programmation complète" : "Lineup complete", href: "#" },
    { id: "garage-2", title: fr ? "Concert garage" : "Garage concert", day: fr ? "Ven 2" : "Fri 2", month: oct, line: fr ? "Pas encore de candidature" : "No applications yet", href: "#" },
    { id: "halloween-10", title: fr ? "Spéciale Halloween" : "Halloween special", day: fr ? "Sam 10" : "Sat 10", month: oct, line: fr ? "0 sur 3 confirmés" : "0 of 3 confirmed", newCount: 3, href: "#" },
    { id: "folk-aug", title: fr ? "Session folk" : "Folk session", day: fr ? "Sam 22" : "Sat 22", month: fr ? "Août" : "August", line: fr ? "Programmation complète" : "Lineup complete", past: true, href: "#" },
  ];
}
