import type { Locale } from "@/i18n/config";
import type { ArtistNotification, VenueNotification } from "@/components/notifications/types";

// Sample notifications (Wonder: Artist Notifications, Notifications Panel), relative to `now` so
// "2h" and the Today / This week groups stay right. Names are made up (docs/context.md, 26 Nov).
const ago = (now: Date, hours: number) => new Date(now.getTime() - hours * 3_600_000).toISOString();

export function sampleArtistNotifications(lang: Locale, now: Date, base: string): ArtistNotification[] {
  const fr = lang === "fr";
  return [
    { id: "n1", kind: "shortlisted", at: ago(now, 2), read: false, venue: { name: "Le Grand Ampli", coverSrc: "/photos/at-the-mic.jpg" }, call: fr ? "Concert indé · mar. 15 sept." : "Indie concert · Tue 15 Sept", href: `${base}/applications` },
    { id: "n2", kind: "message", at: ago(now, 2.5), read: false, venue: { name: "Le Grand Ampli", coverSrc: "/photos/at-the-mic.jpg" }, text: fr ? "Un set de 45 minutes, ça vous va ?" : "Could you do a 45-minute set?", call: fr ? "Concert indé · mar. 15 sept." : "Indie concert · Tue 15 Sept", href: `${base}/inbox` },
    { id: "n3", kind: "confirmed", at: ago(now, 26), read: true, venue: { name: "L’Atelier du Label" }, text: "21:00", call: fr ? "ven. 2 oct." : "Fri 2 Oct", href: `${base}/gig/a-boule` },
    { id: "n4", kind: "new_call", at: ago(now, 50), read: true, venue: { name: "Le Truskel", coverSrc: "/photos/bass-in-the-haze.jpg" }, call: fr ? "jeu. 24 sept. · Rock, Metal · 80 €" : "Thu 24 Sept · Rock, Metal · €80", href: base },
    { id: "n5", kind: "closing_soon", at: ago(now, 74), read: true, venue: { name: "La Fabrique Sonore" }, call: fr ? "La Fabrique Sonore · sam. 26 sept." : "La Fabrique Sonore · Sat 26 Sept", href: base },
    { id: "n6", kind: "proposal", at: ago(now, 24 * 9), read: true, venue: { name: "Point Bascule" }, date: "2026-10-03", text: "Les Marées", call: "", href: `${base}/applications` },
    { id: "n7", kind: "not_selected", at: ago(now, 24 * 11), read: true, venue: { name: "La Mécanique Douce" }, call: fr ? "sam. 19 sept." : "Sat 19 Sept", href: base },
  ];
}

export function sampleVenueNotifications(lang: Locale, now: Date, base: string): VenueNotification[] {
  const fr = lang === "fr";
  const indie = fr ? "Concert indé · mar. 15 sept." : "Indie concert · Tue 15 Sept";
  return [
    { id: "v1", kind: "applied", at: ago(now, 2), read: false, act: "Kiko & the Tides", call: indie, href: base },
    { id: "v2", kind: "applied", at: ago(now, 4), read: false, act: "Rue Oberkampf", call: fr ? "Double plateau post-punk · sam. 19 sept." : "Post-punk double bill · Sat 19 Sept", href: base },
    { id: "v3", kind: "withdrew", at: ago(now, 6), read: false, act: "Pantin Ferry", call: fr ? "Spéciale Halloween · sam. 10 oct." : "Halloween special · Sat 10 Oct", href: base },
    { id: "v4", kind: "lineup_complete", at: ago(now, 26), read: true, call: fr ? "Soirée folk · sam. 26 sept." : "Folk evening · Sat 26 Sept", count: { n: 2, total: 2 }, href: base },
    { id: "v5", kind: "act_confirmed", at: ago(now, 50), read: true, act: "Les Marées", call: indie, href: base },
    { id: "v6", kind: "applications_closed", at: ago(now, 74), read: true, call: fr ? "Scène ouverte jazz · ven. 25 sept." : "Jazz open stage · Fri 25 Sept", count: { n: 6 }, href: base },
    { id: "v7", kind: "recommended", at: ago(now, 98), read: true, act: "Mira Sol", by: "Les Marées", call: fr ? "Sortie d’album · sam. 26 sept." : "Album release · Sat 26 Sept", href: base },
  ];
}
