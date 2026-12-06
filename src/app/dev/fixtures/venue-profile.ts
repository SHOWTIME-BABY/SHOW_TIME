import type { Locale } from "@/i18n/config";
import type { VenueProfileValues } from "@/components/venue-profile/venue-profile-editor";

// A venue a few weeks in (Wonder: Venue Desktop Profile Edit): most sections done, Links empty.
// Made-up name (docs/context.md, 26 Nov).
export function sampleVenueProfile(lang: Locale): VenueProfileValues {
  const fr = lang === "fr";
  return {
    name: "La Dame de Canton",
    venueType: "bar",
    description: fr
      ? "Une péniche au pied de la BnF, 250 personnes debout. Rock, indé et folk du mardi au samedi."
      : "A boat moored by the national library, 250 standing. Rock, indie and folk from Tuesday to Saturday.",
    photos: [
      { id: "p1", src: "/photos/at-the-mic.jpg" },
      { id: "p2", src: "/photos/bass-in-the-haze.jpg" },
      { id: "p3", src: "/photos/drums-backlit.jpg" },
      { id: "p4", src: "/photos/stage-mic.jpg" },
    ],
    ticked: ["main-pa-speakers", "mixing-console", "vocal-mic-dynamic", "guitar-combo-amp", "full-drum-kit", "wedge-monitors"],
    gear: {},
    address: "Port de la Gare, 75013 Paris",
    city: "Paris 13e",
    place: { town: "Paris 13e", lat: 48.8358, lng: 2.3797 },
    capacityRange: "200_to_500",
    capacity: "250",
    loadInNotes: fr ? "Accès par la passerelle côté quai, sonnez au bar" : "Gangway on the quay side, ring at the bar",
    contacts: [{ id: "tom", name: "Tom", role: fr ? "Ingé son" : "Sound engineer", phone: "+33 6 12 34 56 78" }],
    links: [],
  };
}
