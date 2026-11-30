import type { Locale } from "@/i18n/config";
import type { VenuePageData } from "@/components/artist-app/venue-page";
import { payAmount, subtitle } from "@/components/artist-app/format";
import { sampleCalls } from "./artist-calls";

// La Dame de Canton as artists see it (Wonder: Artist Venue Profile), with its open Calls taken
// from the sample feed. Made-up names (docs/context.md, 26 Nov).
export function sampleVenuePage(lang: Locale, today: string): VenuePageData {
  const fr = lang === "fr";
  const name = "La Dame de Canton";
  const calls = sampleCalls(lang, today).filter((c) => c.venue.name === name && (c.status === "open" || c.status === "partially_filled"));
  const first = calls[0];
  const confirmedOf = (n: number, total: number) => (fr ? `${n} sur ${total} groupes confirmés` : `${n} of ${total} acts confirmed`);
  const looking = (n: number) => (fr ? `Cherche ${n} groupe${n > 1 ? "s" : ""}` : `Looking for ${n} act${n > 1 ? "s" : ""}`);
  return {
    name,
    line: "Bar · Paris 13e",
    capacity: 250,
    description: fr
      ? "Une péniche au pied de la BnF, entrée libre, concerts six soirs sur sept. On aime le son fort, les nouveaux groupes, et on nourrit toujours les musiciens."
      : "A free-entry boat by the national library, live music six nights a week. We like it loud, we like new bands, and we always feed you.",
    photos: ["/photos/bass-in-the-haze.jpg", "/photos/at-the-mic.jpg", "/photos/drums-backlit.jpg", "/photos/stage-mic.jpg", "/photos/guitar-and-pedals.jpg", "/photos/keys-in-red.jpg"],
    gigsOnShowtime: 48,
    followed: false,
    calls: calls.map((c) => ({
      id: c.id,
      date: c.date,
      doors: c.doors,
      title: subtitle(c),
      meta: [c.genres.length > 2 ? `${c.genres.slice(0, 2).map((g) => g.label).join(", ")} +${c.genres.length - 2}` : c.genres.map((g) => g.label).join(", "), c.lineup.length ? confirmedOf(c.lineup.length, c.desiredArtistCount) : looking(c.desiredArtistCount)].filter(Boolean).join(" · "),
      pay: payAmount(c, lang),
    })),
    equipment: [
      { category: fr ? "Façade" : "PA / Front of house", items: first?.venue.equipment.flatMap((g) => g.items).slice(0, 3) ?? [], details: fr ? "Façade principale, Behringer X32" : "Main PA, Behringer X32" },
      { category: fr ? "Batterie" : "Drums", items: [{ slug: "full-drum-kit", label: fr ? "Batterie complète" : "Full drum kit" }, { slug: "cymbals", label: fr ? "Cymbales" : "Cymbals" }], details: fr ? "Pearl Export, cymbales, accessoires" : "Pearl Export, cymbals, hardware" },
      { category: fr ? "Amplis" : "Amps", items: [{ slug: "guitar-combo-amp", label: fr ? "Ampli guitare combo" : "Guitar combo amp" }], details: "Fender Twin Reverb ×2" },
      { category: fr ? "Micros" : "Microphones", items: [{ slug: "vocal-mic-dynamic", label: fr ? "Micro chant dynamique" : "Vocal mic - dynamic" }, { slug: "drum-mic-kit", label: fr ? "Kit micros batterie" : "Drum mic kit" }], details: fr ? "Shure SM58 ×6, kit micros batterie" : "Shure SM58 ×6, drum mic kit" },
      { category: fr ? "Retours" : "Monitors", items: [{ slug: "wedge-monitors", label: fr ? "Retours de scène" : "Wedge monitors" }] },
      { category: fr ? "Lumières" : "Lighting", items: [{ slug: "wash-spot-lighting", label: fr ? "Lumières wash / spot" : "Wash / spot lighting" }], details: fr ? "Wash et spots" : "Wash and spot lights" },
    ],
    recent: [
      { name: "The Low End", photoSrc: "/photos/bass-in-the-haze.jpg", date: "2026-09-05" },
      { name: "Velours", photoSrc: "/photos/at-the-mic.jpg", date: "2026-09-05" },
      { name: "Les Marées", photoSrc: "/photos/drums-backlit.jpg", date: "2026-08-28" },
      { name: "Mira Sol", date: "2026-08-28" },
    ],
    address: "Port de la Gare, 75013 Paris",
    transit: "Métro Quai de la Gare",
    links: [
      { platform: "Instagram", url: "https://instagram.com/" },
      { platform: fr ? "Site" : "Website", url: "https://example.com/" },
      { platform: "Facebook", url: "https://facebook.com/" },
    ],
  };
}
