// Sample Calls and a signed-in act for the artist app previews and stories, until the screens
// read Supabase. Tags come from the seeded fixtures so labels match the app.
import { addDays, format, parseISO } from "date-fns";
import type { Locale } from "@/i18n/config";
import { groupEquipment } from "@/components/venue-onboarding/equipment-groups";
import { venueOnboardingCopy } from "@/i18n/app/venue-onboarding";
import type { ArtistApplication, ArtistCall, ArtistGig, ArtistProfileView, ArtistSummary, ArtistThread, PastGig, Tag } from "@/components/artist-app/types";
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
    usualAudience: "30_to_70",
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
    // The same needs, per member (decision 28 Nov 2026).
    members: [
      { id: "nadia", name: "Nadia", instruments: [fr ? "Chant" : "Vocals", fr ? "Guitare" : "Guitar"], needs: ["vocal-mic-dynamic"] },
      { id: "leo", name: "Léo", instruments: [fr ? "Guitare" : "Guitar"], needs: [] },
      { id: "max", name: "Max", instruments: [fr ? "Basse" : "Bass"], needs: ["bass-combo-amp"] },
      { id: "ines", name: "Inès", instruments: [fr ? "Batterie" : "Drums"], needs: ["full-drum-kit"] },
    ],
    bandNeeds: ["main-pa-speakers", "wedge-monitors"],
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
      title: fr ? "Concert indé" : "Indie concert",
      genres: ["rock", "indie", "post-punk", "pop", "folk", "metal", "garage"].map((g) => genre(g, lang)),
      payType: "fixed_rate",
      payAmount: 100,
      perks: fr ? ["2 tickets boisson par personne", "Repas"] : ["2 drink tickets per person", "Catering"],
      description: fr
        ? "Deux premières parties et une tête d'affiche. Public de 150 à 250 personnes, surtout 20-35 ans."
        : "Two openers and a headliner. Crowd of 150 to 250, mostly 20 to 35.",
      status: "partially_filled",
      desiredArtistCount: 3,
      minAudience: "70_to_150",
      applicationsCloseAt: closes(2),
      application: "pending",
      lineup: [{ name: "Les Marées", photoSrc: "/photos/bass-in-the-haze.jpg", meta: fr ? "Dream pop · tête d'affiche, 60 min" : "Dream pop · Headlining, 60 min" }],
      venue: {
        name: "La Dame de Canton",
        coverSrc: "/photos/bass-in-the-haze.jpg",
        city: "Paris",
        address: "Port de la Gare, 75013 Paris",
        capacity: 200,
        followed: true,
        distanceKm: 2,
        equipment: equipment(supersonicGear, lang),
      },
    },
    {
      ...base,
      id: "hasard-postpunk",
      application: "retained",
      date: day(5),
      doors: "21:00",
      setLengthMinutes: 40,
      genres: [genre("post-punk", lang)],
      payType: "fixed_rate",
      payAmount: 150,
      venue: { name: "La Fabrique Sonore", coverSrc: "/photos/at-the-mic.jpg", city: "Paris", address: "31 rue des Lilas, 75019 Paris", capacity: 300, followed: false, distanceKm: 6, equipment: equipment(["main-pa-speakers", "vocal-mic-dynamic", "full-drum-kit", "bass-combo-amp"], lang) },
    },
    {
      ...base,
      id: "truskel-rock",
      application: "retained",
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
      venue: { name: "Le Grand Ampli", coverSrc: "/photos/bass-in-the-haze.jpg", city: "Paris", address: "48 rue des Vinaigriers, 75010 Paris", capacity: 200, followed: false, distanceKm: 4, equipment: equipment(supersonicGear, lang) },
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
      venue: { name: "Chez Mireille", city: "Paris", address: "14 rue Saint-Maur, 75011 Paris", capacity: 60, followed: false, distanceKm: 1, equipment: equipment(["vocal-mic-dynamic", "main-pa-speakers"], lang) },
    },
    {
      ...base,
      id: "lyon-sonic",
      date: day(9),
      doors: "20:00",
      genres: [genre("indie", lang)],
      payType: "other",
      perks: fr ? ["Repas", "Hébergement"] : ["Catering", "A bed for the night"],
      venue: { name: "Le Voltage", city: "Lyon", address: "22 rue de la Charité, 69002 Lyon", capacity: 150, followed: false, equipment: equipment(supersonicGear, lang) },
    },
  ];
}

/** The act's applications: the Calls above plus a few that are no longer open in the feed. */
export function sampleApplications(lang: Locale, today: string): ArtistApplication[] {
  const fr = lang === "fr";
  const day = (n: number) => format(addDays(parseISO(today), n), "yyyy-MM-dd");
  const calls = sampleCalls(lang, today);
  const call = (id: string) => calls.find((c) => c.id === id)!;
  const other = (id: string, n: number, venue: string, coverSrc: string | undefined, title: string | undefined, genres: string[], application: ArtistCall["application"]): ArtistCall => ({
    id,
    date: day(n),
    doors: "20:00",
    setLengthMinutes: 40,
    title,
    genres: genres.map((g) => genre(g, lang)),
    payType: "fixed_rate",
    payAmount: 120,
    perks: [],
    status: n < 0 ? "filled" : "partially_filled",
    desiredArtistCount: 2,
    application,
    lineup: [{ name: "Velours", meta: "Garage" }],
    venue: { name: venue, coverSrc, city: "Paris", address: "Paris", followed: false, equipment: [] },
  });
  const band = { performingAs: "full_band" as const, people: 4 };
  return [
    { id: "a-popup", status: "retained", appliedOn: day(-6), shortlistedOn: day(-1), venueConfirmed: true, artistConfirmed: false, ...band, call: other("popup-label", 20, "L’Atelier du Label", "/photos/at-the-mic.jpg", fr ? "Soirée label" : "Label night", ["indie"], "retained") },
    { id: "a-truskel", status: "retained", appliedOn: day(-4), shortlistedOn: day(-2), note: fr ? "Trio post-punk de Montreuil, on peut ouvrir la soirée." : "Post-punk four-piece from Montreuil, happy to open the night.", venueConfirmed: false, artistConfirmed: false, ...band, call: call("truskel-rock") },
    { id: "a-hasard", status: "retained", appliedOn: day(-5), shortlistedOn: day(-3), venueConfirmed: false, artistConfirmed: true, ...band, call: call("hasard-postpunk") },
    { id: "a-supersonic", status: "pending", appliedOn: day(-1), venueConfirmed: false, artistConfirmed: false, ...band, call: call("supersonic-indie") },
    { id: "a-boule", status: "accepted", appliedOn: day(-9), decidedOn: day(-2), venueConfirmed: true, artistConfirmed: true, ...band, call: call("boule-garage") },
    { id: "a-petitbain", status: "accepted", appliedOn: day(-40), decidedOn: day(-30), venueConfirmed: true, artistConfirmed: true, ...band, call: other("petit-bain", -18, "Péniche Lune", "/photos/bass-in-the-haze.jpg", undefined, ["indie", "rock"], "accepted") },
    { id: "a-disquaires", status: "declined", appliedOn: day(-12), decidedOn: day(-3), venueConfirmed: false, artistConfirmed: false, ...band, call: other("disquaires", 6, "Les Vinyles", undefined, undefined, ["post-punk"], "declined") },
    { id: "a-ephemere", status: "dropped_out", appliedOn: day(-20), decidedOn: day(-4), venueConfirmed: true, artistConfirmed: true, ...band, call: other("point-ephemere", 8, "Point Bascule", "/photos/bass-in-the-haze.jpg", fr ? "Soirée canal" : "Canal night", ["indie", "rock"], "dropped_out") },
    { id: "a-danse", status: "withdrawn", appliedOn: day(-15), decidedOn: day(-10), venueConfirmed: false, artistConfirmed: false, performingAs: "individual", people: 1, call: other("cafe-danse", 2, "Café des Ondes", "/photos/at-the-mic.jpg", fr ? "Scène ouverte" : "Open stage", ["folk"], "withdrawn") },
  ];
}

/** Conversations for the Inbox: `today` is "YYYY-MM-DD"; messages are placed relative to it. */
export function sampleThreads(lang: Locale, today: string): ArtistThread[] {
  const fr = lang === "fr";
  const apps = sampleApplications(lang, today);
  const app = (id: string) => apps.find((a) => a.id === id)!;
  const at = (days: number, time: string) => `${format(addDays(parseISO(today), days), "yyyy-MM-dd")}T${time}:00`;
  let n = 0;
  const venue = (days: number, time: string, body: string, read = true) => ({ id: `m${n++}`, sender: "venue" as const, body, at: at(days, time), read });
  const artist = (days: number, time: string, body: string, read = true) => ({ id: `m${n++}`, sender: "artist" as const, body, at: at(days, time), read });
  return [
    {
      application: app("a-truskel"),
      messages: [
        venue(-2, "10:12", fr ? "Salut ! On a adoré votre live sur Bandcamp. Vous ouvririez la soirée, avant Velours." : "Hi! We loved the live set on Bandcamp. You'd open the night, before Velours."),
        artist(-2, "11:40", fr ? "Génial, merci ! Le set durerait combien de temps ?" : "Amazing, thank you! How long would our set be?"),
        venue(0, "14:02", fr ? "Vous pourriez faire 45 minutes ? Balances à 18h30." : "Could you do a 45-minute set? Soundcheck would be at 18:30.", false),
      ],
    },
    {
      application: app("a-popup"),
      messages: [venue(-1, "18:20", fr ? "On vous garde la première partie si ça vous va. On a confirmé de notre côté !" : "We'd love you to open the night. We've confirmed on our side!", false)],
    },
    {
      application: app("a-supersonic"),
      messages: [venue(0, "09:30", fr ? "Petite question avant de décider : vous pouvez jouer sans ampli basse ? On n'en a pas." : "Quick question before we decide: can you play without a bass amp? We don't have one.", false)],
    },
    {
      application: app("a-hasard"),
      messages: [
        venue(-3, "16:00", fr ? "On vous a présélectionnés ! 40 minutes, ça vous va ?" : "We shortlisted you! Would 40 minutes work?"),
        artist(-1, "11:20", fr ? "40 minutes c'est parfait, à la balance !" : "40 minutes works for us, see you at soundcheck.", false),
      ],
    },
    {
      application: app("a-boule"),
      messages: [
        venue(-3, "12:00", fr ? "Vous avez besoin de la batterie de la salle ?" : "Do you need the house drum kit?"),
        artist(-2, "09:15", fr ? "Parfait, on apporte notre propre batterie." : "Perfect, we'll bring our own drum kit."),
      ],
    },
    {
      application: app("a-petitbain"),
      messages: [venue(-17, "11:00", fr ? "Merci encore pour samedi, la salle a adoré." : "Thanks again for Saturday, the room loved it.")],
    },
  ];
}

/** The act's profile, matching sampleArtist (Wonder: Artist Profile). */
export function sampleProfile(lang: Locale): ArtistProfileView {
  const fr = lang === "fr";
  const artist = sampleArtist(lang);
  return {
    actName: artist.actName,
    homeBase: "Paris",
    bio: fr
      ? "Guitares fortes, voix douces. On joue dans les bars parisiens depuis 2023 et on prépare notre première vraie tournée."
      : "Loud guitars, quiet vocals. We've been playing the Paris bar circuit since 2023 and are looking for our first proper tour.",
    photos: ["/photos/at-the-mic.jpg"],
    genres: artist.genres,
    lineup: artist.lineup,
    music: [
      { provider: "spotify", url: "https://open.spotify.com/", title: "Night Shift" },
      { provider: "bandcamp", url: "https://bandcamp.com/", title: fr ? "Static Room (live)" : "Static Room (live)" },
    ],
    videos: [
      { provider: "youtube", url: "https://www.youtube.com/", title: fr ? "Live à la Dame de Canton" : "Live at La Dame de Canton" },
      { provider: "vimeo", url: "https://vimeo.com/", title: "Live at La Mécanique Douce" },
    ],
    backline: artist.backline,
    technicalRiderUrl: "#",
    pastGigs: samplePastGigs(lang),
    socialLinks: [
      { platform: "Instagram", url: "https://instagram.com/" },
      { platform: "Bandcamp", url: "https://bandcamp.com/" },
      { platform: "Spotify", url: "https://open.spotify.com/" },
    ],
  };
}

/** Confirmed gigs (Gig page), keyed by application id: Le Grand Ampli coming up, Péniche Lune played. */
export function sampleGig(lang: Locale, today: string, applicationId: string): ArtistGig | undefined {
  const fr = lang === "fr";
  const application = sampleApplications(lang, today).find((a) => a.id === applicationId && a.status === "accepted");
  if (!application) return undefined;
  const people = (n: number) => (fr ? `${n} personnes` : `${n} people`);
  const you = { name: "The Low End", photoSrc: "/photos/at-the-mic.jpg", meta: fr ? `Groupe, ${people(4)}` : `Full band, ${people(4)}`, you: true };
  const following = [
    { id: "mira-sol", name: "Mira Sol", meta: fr ? "Folk · solo" : "Folk · solo" },
    { id: "kiko", name: "Kiko & the Tides", meta: fr ? "Surf rock · 3 personnes" : "Surf rock · 3 people" },
  ];
  if (applicationId === "a-boule") {
    // Velours and Night Tram were already on the lineup; The Low End plays second of three.
    return {
      application: {
        ...application,
        call: { ...application.call, venue: { ...application.call.venue, loadInNotes: fr ? "Entrée artistes par la cour, à gauche du bar" : "Artists' entrance through the courtyard, left of the bar" }, payTiming: "on_the_night", title: fr ? "Concert garage" : "Garage concert", loadIn: "18:00", setLengthMinutes: 45, perks: fr ? ["2 tickets boisson par personne", "Repas"] : ["2 drink tickets each", "Catering"], lineup: [...application.call.lineup, { name: you.name, meta: you.meta }], desiredArtistCount: 4 },
      },
      setTime: "21:30",
      soundcheck: "18:30",
      setOrder: 2,
      bill: [
        { name: "Velours", photoSrc: "/photos/bass-in-the-haze.jpg", meta: fr ? `Garage · ${people(3)}` : `Garage · ${people(3)}`, setOrder: 1, setTime: "20:30" },
        { ...you, setOrder: 2, setTime: "21:30" },
        { name: "Night Tram", meta: fr ? `Indie · ${people(2)}` : `Indie · ${people(2)}`, setOrder: 3, setTime: "22:30" },
      ],
      nightContact: { name: "Tom", role: fr ? "Ingé son" : "Sound engineer", phone: "+33 6 12 34 56 78" },
      poster: { src: "/photos/stage-mic.jpg", name: fr ? "affiche-soiree-garage.jpg" : "garage-night-poster.jpg" },
      groupChat: { preview: fr ? "Night Tram : Salut ! Hâte de jouer avec vous." : "Night Tram: Hi! Can't wait to play with you all.", time: "16:40", unread: true },
      gearDetails: { "guitar-combo-amp": "Fender Twin Reverb ×2", "full-drum-kit": "Pearl Export", "vocal-mic-dynamic": "Shure SM58 ×6", "mixing-console": "Behringer X32" },
      following,
    };
  }
  return {
    application: { ...application, call: { ...application.call, loadIn: "18:30", setLengthMinutes: 40 } },
    setTime: "21:00",
    soundcheck: "19:00",
    setOrder: 1,
    bill: [{ ...you, setOrder: 1, setTime: "21:00" }, { name: "Velours", meta: "Garage", setOrder: 2, setTime: "22:00" }],
    gearDetails: {},
    following,
  };
}

/** Acts on Showtime, for searching when recommending (a server search later). */
export function sampleActs(lang: Locale) {
  const fr = lang === "fr";
  const people = (n: number) => (fr ? `${n} personnes` : `${n} people`);
  return [
    { id: "mira-sol", name: "Mira Sol", meta: "Folk · solo" },
    { id: "kiko", name: "Kiko & the Tides", meta: `Surf rock · ${people(3)}` },
    { id: "les-cassettes", name: "Les Cassettes", meta: `Pop · ${people(4)}` },
    { id: "night-tram", name: "Night Tram", meta: `Indie · ${people(2)}` },
    { id: "salt-flats", name: "Salt Flats", meta: `Post-punk · ${people(3)}` },
    { id: "velvet-dogs", name: "Velvet Dogs", meta: `Garage · ${people(4)}` },
  ];
}

/** Past gigs in every state (venues invented, except the partners La Dame de Canton and Le Truskel). */
export function samplePastGigs(lang: Locale): PastGig[] {
  const fr = lang === "fr";
  return [
    { id: "pg-1", venueName: "La Dame de Canton", town: "Paris", playedOn: "2025-10-18", status: "valid", proof: { kind: "link", url: "https://www.instagram.com/p/example" } },
    { id: "pg-2", venueName: "Les Vinyles", town: "Rennes", playedOn: "2025-06-07", status: "to_check", proof: { kind: "file", name: "affiche.jpg" } },
    { id: "pg-3", venueName: "La Mécanique Douce", town: "Nantes", playedOn: "2025-03-14", status: "waiting_for_proof" },
    {
      id: "pg-4",
      venueName: "Le Grand Ampli",
      town: "Lyon",
      playedOn: "2024-11-22",
      status: "rejected",
      reason: fr ? "L’affiche annonce un autre groupe ce soir-là." : "The poster lists a different act that night.",
      proof: { kind: "file", name: "poster.png" },
    },
    { id: "pg-5", venueName: "Le Voltage", status: "waiting_for_proof" },
  ];
}
