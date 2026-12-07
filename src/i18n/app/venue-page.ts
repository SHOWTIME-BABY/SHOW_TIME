import type { Locale } from "@/i18n/config";

// Copy for the venue page as artists see it (Wonder: Artist Venue Profile). Glossary: a Call is
// "Date" in French, a venue "salle".

const copy = {
  en: {
    back: "Back",
    share: "Share",
    photo: "Photo {n} of {total}",
    follow: "Follow",
    following: "Following",
    capacity: "{n} capacity",
    stats: { gigs: { one: "gig on Showtime", other: "gigs on Showtime" }, openCalls: { one: "open Call", other: "open Calls" } },
    openCalls: "Open Calls",
    seeAll: "See all {n}",
    noOpenCalls: "No open Calls right now. Follow the venue to hear when it posts one.",
    lookingFor: { one: "Looking for 1 act", other: "Looking for {n} acts" },
    confirmedOf: "{confirmed} of {total} acts confirmed",
    onStage: "On stage here",
    allItems: "All {n} items",
    fewerItems: "Show fewer",
    fitAll: { one: "Has your backline need.", other: "Has all {total} of your backline needs." },
    fitSome: "Has {n} of your {total} backline needs. Missing: {missing}.",
    fitNone: "None of your {total} backline needs. Bring: {missing}.",
    recent: "Recently on stage",
    where: "Where",
    openInMaps: "Open in Maps",
    newTab: "(opens in a new tab)",
    links: "Links",
  },
  fr: {
    back: "Retour",
    share: "Partager",
    photo: "Photo {n} sur {total}",
    follow: "Suivre",
    following: "Suivi",
    capacity: "jauge {n}",
    stats: { gigs: { one: "concert sur Showtime", other: "concerts sur Showtime" }, openCalls: { one: "date ouverte", other: "dates ouvertes" } },
    openCalls: "Dates ouvertes",
    seeAll: "Tout voir ({n})",
    noOpenCalls: "Pas de date ouverte pour l’instant. Suivez la salle pour être prévenu de la prochaine.",
    lookingFor: { one: "Cherche 1 groupe", other: "Cherche {n} groupes" },
    confirmedOf: "{confirmed} sur {total} groupes confirmés",
    onStage: "Sur scène ici",
    allItems: "Les {n} éléments",
    fewerItems: "Voir moins",
    fitAll: { one: "A ce dont vous avez besoin.", other: "A les {total} éléments dont vous avez besoin." },
    fitSome: "A {n} des {total} éléments dont vous avez besoin. Manque : {missing}.",
    fitNone: "Aucun des {total} éléments dont vous avez besoin. À apporter : {missing}.",
    recent: "Récemment sur scène",
    where: "Où",
    openInMaps: "Ouvrir dans Plans",
    newTab: "(s’ouvre dans un nouvel onglet)",
    links: "Liens",
  },
};

export type VenuePageCopy = (typeof copy)["en"];
export const venuePageCopy = (lang: Locale): VenuePageCopy => copy[lang];
