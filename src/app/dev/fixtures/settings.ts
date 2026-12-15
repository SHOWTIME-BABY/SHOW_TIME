import type { Locale } from "@/i18n/config";
import type { AffectedNight } from "@/components/showtime/delete-account-dialog";
import type { SettingsPrefs } from "@/components/settings/venue-settings";
import type { FollowedVenue } from "@/components/settings/artist-settings";

// Sample Settings (no sign-in yet). Made-up names except the partners Le Truskel and La Dame de Canton.
// Emails are always @example.com, a domain reserved so mail can never reach anyone (Mía, 15 Dec 2026).

export function sampleVenuePrefs(lang: Locale): SettingsPrefs {
  return { email: "salle.test@example.com", locale: lang, emailDigest: true, muted: ["applications_closed"] };
}

export function sampleArtistPrefs(lang: Locale): SettingsPrefs {
  return { email: "groupe.test@example.com", locale: lang, emailDigest: true, muted: ["not_selected", "group_message"] };
}

export function sampleVenueAffected(lang: Locale): AffectedNight[] {
  const fr = lang === "fr";
  return [
    { id: "indie", name: fr ? "Concert indé · mar. 15 sept." : "Indie concert · Tue 15 Sept", impact: fr ? "2 groupes confirmés sont prévenus de l’annulation" : "2 confirmed acts are told it's cancelled" },
    { id: "postpunk", name: fr ? "Double plateau post-punk · ven. 25 sept." : "Post-punk double bill · Fri 25 Sept", impact: fr ? "5 candidats sont prévenus de l’annulation" : "5 applicants are told it's cancelled" },
  ];
}

export function sampleArtistAffected(lang: Locale): AffectedNight[] {
  const fr = lang === "fr";
  return [
    { id: "boule", name: fr ? "Le Grand Ampli · sam. 12 sept." : "Le Grand Ampli · Sat 12 Sept", impact: fr ? "La salle est prévenue de votre désistement" : "The venue is told you dropped out" },
    { id: "truskel", name: fr ? "Le Truskel · ven. 2 oct." : "Le Truskel · Fri 2 Oct", impact: fr ? "Votre candidature est retirée" : "Your application is withdrawn" },
  ];
}

export function sampleFollowedVenues(lang: Locale, base: string): FollowedVenue[] {
  const fr = lang === "fr";
  const cap = (n: number) => (fr ? `jauge ${n}` : `${n} cap.`);
  return [
    { id: "truskel", name: "Le Truskel", details: `Paris 2e · ${cap(120)}`, photoSrc: "/photos/at-the-mic.jpg", href: `${base}/venue` },
    { id: "canton", name: "La Dame de Canton", details: `Paris 13e · ${cap(250)}`, photoSrc: "/photos/bass-in-the-haze.jpg", href: `${base}/venue` },
    { id: "ampli", name: "Le Grand Ampli", details: `Paris 10e · ${cap(200)}`, href: `${base}/venue` },
    { id: "voltage", name: "Le Voltage", details: `Lyon 2e · ${cap(150)}`, href: `${base}/venue` },
  ];
}
