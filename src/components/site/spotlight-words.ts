import type { Locale } from "@/i18n/config";

// What the app pieces on the landing pages say: sample app content (the way the screenshots
// carried their own text), not site copy, so it lives here rather than in the Website Text
// sheet. Artist-side pieces say tu, venue-side pieces vous (docs/website-copy.md). Venue names follow the partners-only rule: Le Truskel and La Dame de Canton are real
// partners, every other venue is invented.

const fr = {
  post: { venue: "La Dame de Canton", payType: "Cachet fixe", pay: "100 €", date: "Sam. 12 déc. · Concert indé", genres: ["Rock", "Indé", "Garage"], count: "Cherche 2 groupes", stepper: "Groupes recherchés", fewer: "un de moins", more: "un de plus" },
  stage: { heading: "Ampli guitare combo", brand: "Fender", model: "Twin Reverb ('65 Reissue)", note: "Réverbe à ressort OK, pédale fournie", rows: [["Façade", "QSC K12.2"], ["Console", "Behringer X32"], ["Micros chant", "Shure SM58 ×6"], ["Batterie", "Pearl Export"]], match: "Le lieu a 4 de tes 5 besoins en matériel" },
  applicants: { heading: "Candidatures", rows: [{ name: "Kiko & the Tides", photoSrc: "/photos/red-guitar-purple.jpg", meta: "Rock, Garage · 3 membres", ago: "2 h", unseen: true }, { name: "Rue Oberkampf", meta: "Post-punk · 4 membres", ago: "1 j" }, { name: "Mira Sol", meta: "Folk · solo", ago: "3 j", recommendedBy: "Recommandée par Les Marées" }], unseen: "nouveau", slots: "1 sur 3 groupes confirmés" },
  gig: { heading: "Ordre de passage", rows: [["Velours", "Garage · 3 personnes", "20:30"], ["The Low End · toi", "Full band · 4 personnes", "21:30"], ["Night Tram", "Indé · 2 personnes", "22:30"]], warn: "Apporte ton ampli basse : Le Grand Ampli n’en a pas." },
  feed: {
    heading: "Cette semaine à Paris",
    rows: [
      { venueName: "Le Truskel", when: "Jeu. 10 déc. · 20:00", payAmount: "80 €", subtitle: "Concert garage", payType: "Cachet fixe", countLine: "Cherche 2 groupes", genres: [] },
      { venueName: "La Dame de Canton", when: "Sam. 12 déc. · 20:30", payAmount: "100 €", subtitle: "Concert indé", payType: "Cachet fixe", countLine: "1 sur 3 groupes confirmés", genres: [] },
      { venueName: "Le Voltage", when: "Dim. 13 déc. · 19:00", payAmount: "70 / 30", subtitle: "Folk, Acoustique", payType: "Partage", countLine: "Cherche 1 groupe", genres: [] },
    ],
    ping: "Le Truskel a publié une Date",
    pingWhen: "il y a 2 h · un lieu que tu suis",
  },
  call: { venue: "La Dame de Canton", title: "Concert indé", date: "Sam. 12 décembre 2026 · 20:30", facts: [["Set", "45 min"], ["Arrivée", "18:00"], ["Jauge", "200"]], match: "Le lieu a 4 de tes 5 besoins en matériel", left: "Plus que 2 jours", leftNote: "Candidatures jusqu’au jeu. 10 déc.", apply: "Candidater" },
  set: { label: "Ton set", time: "21:30 – 22:15", rank: "2e sur 3 · 45 min", facts: [["Arrivée", "18:00"], ["Balances", "18:30"], ["Portes", "20:00"]], contactLabel: "Le soir même", contact: "Tom, ingé son", call: "Appeler Tom", warn: "Apporte ton ampli basse : Le Grand Ampli n’en a pas." },
};

type Words = typeof fr;

const en: Words = {
  post: { venue: "La Dame de Canton", payType: "Fixed rate", pay: "€100", date: "Sat 12 Dec · Indie concert", genres: ["Rock", "Indie", "Garage"], count: "Looking for 2 artists", stepper: "Artists wanted", fewer: "one fewer", more: "one more" },
  stage: { heading: "Guitar combo amp", brand: "Fender", model: "Twin Reverb ('65 Reissue)", note: "Spring reverb works, footswitch included", rows: [["Front of house", "QSC K12.2"], ["Desk", "Behringer X32"], ["Vocal mics", "Shure SM58 ×6"], ["Drums", "Pearl Export"]], match: "The venue has 4 of your 5 backline needs" },
  applicants: { heading: "Applications", rows: [{ name: "Kiko & the Tides", photoSrc: "/photos/red-guitar-purple.jpg", meta: "Rock, Garage · 3 members", ago: "2 h", unseen: true }, { name: "Rue Oberkampf", meta: "Post-punk · 4 members", ago: "1 d" }, { name: "Mira Sol", meta: "Folk · solo", ago: "3 d", recommendedBy: "Recommended by Les Marées" }], unseen: "new", slots: "1 of 3 artists confirmed" },
  gig: { heading: "Running order", rows: [["Velours", "Garage · 3 people", "20:30"], ["The Low End · you", "Full band · 4 people", "21:30"], ["Night Tram", "Indie · 2 people", "22:30"]], warn: "Bring your bass amp: Le Grand Ampli doesn’t have one." },
  feed: {
    heading: "This week in Paris",
    rows: [
      { venueName: "Le Truskel", when: "Thu 10 Dec · 20:00", payAmount: "€80", subtitle: "Garage concert", payType: "Fixed rate", countLine: "Looking for 2 artists", genres: [] },
      { venueName: "La Dame de Canton", when: "Sat 12 Dec · 20:30", payAmount: "€100", subtitle: "Indie concert", payType: "Fixed rate", countLine: "1 of 3 artists confirmed", genres: [] },
      { venueName: "Le Voltage", when: "Sun 13 Dec · 19:00", payAmount: "70 / 30", subtitle: "Folk, Acoustic", payType: "Door split", countLine: "Looking for 1 artist", genres: [] },
    ],
    ping: "Le Truskel posted a Call",
    pingWhen: "2 h ago · a venue you follow",
  },
  call: { venue: "La Dame de Canton", title: "Indie concert", date: "Saturday 12 December 2026 · 20:30", facts: [["Set", "45 min"], ["Load-in", "18:00"], ["Capacity", "200"]], match: "The venue has 4 of your 5 backline needs", left: "2 days left", leftNote: "Applications close Thu 10 Dec", apply: "Apply now" },
  set: { label: "Your set", time: "21:30 – 22:15", rank: "2nd of 3 · 45 min", facts: [["Load-in", "18:00"], ["Soundcheck", "18:30"], ["Doors", "20:00"]], contactLabel: "On the night", contact: "Tom, sound engineer", call: "Call Tom", warn: "Bring your bass amp: Le Grand Ampli doesn’t have one." },
};

export const spotlightWords: Record<Locale, Words> = { fr, en };
