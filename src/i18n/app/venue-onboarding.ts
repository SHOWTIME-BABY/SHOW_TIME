import type { Locale } from "@/i18n/config";

// Copy for the venue onboarding (Wonder: "Venue Onboarding Basics / Photos / Review").
// Vocabulary follows docs/glossary.md: a venue is "lieu" in French, never "salle".
// Venue types match the `venue_type` enum (migration 20261123130000_venue_type.sql).

export const venueTypes = ["bar", "cafe_concert", "club", "concert_hall", "arts_venue", "restaurant", "other"] as const;
export type VenueType = (typeof venueTypes)[number];

// Copy is plain data (no functions) so it can be passed to client components.
// Fill placeholders with format(): format(copy.stepOf, { n: 1, total: 4 }).
export const format = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));

const copy = {
  en: {
    stepsLabel: "Venue setup",
    steps: [
      { title: "Basics", description: "Name, type, address" },
      { title: "Photos", description: "What artists see first" },
      { title: "Your stage", description: "Gear acts can use" },
      { title: "Review & publish", description: "See it as an artist" },
    ],
    stepOf: "Step {n} of {total}",
    saveAndExit: "Save & exit, finish later",
    basics: {
      title: "Tell artists about your venue",
      intro: "Filled in from your waitlist signup where we could. Takes about five minutes in all.",
      name: "Venue name",
      nameRequired: "Your venue needs a name.",
      type: "What kind of place is it?",
      address: "Address",
      capacity: "Capacity",
      capacityHint: "Optional. Artists filter by capacity, so it helps the right acts find you.",
      capacityInvalid: "Capacity is a number of people, above 0.",
      description: "In a few words",
      descriptionPlaceholder: "What's the room like, what do you programme, how do you treat bands?",
      next: "Continue to photos",
    },
    venueTypes: {
      bar: "Bar",
      cafe_concert: "Café-concert",
      club: "Club",
      concert_hall: "Concert hall",
      arts_venue: "Arts venue",
      restaurant: "Restaurant",
      other: "Other",
    } satisfies Record<VenueType, string>,
  },
  fr: {
    stepsLabel: "Création du lieu",
    steps: [
      { title: "L'essentiel", description: "Nom, type, adresse" },
      { title: "Photos", description: "Ce que les artistes voient en premier" },
      { title: "Votre scène", description: "Le matériel à disposition" },
      { title: "Vérifier et publier", description: "Le voir comme un artiste" },
    ],
    stepOf: "Étape {n} sur {total}",
    saveAndExit: "Enregistrer et finir plus tard",
    basics: {
      title: "Présentez votre lieu aux artistes",
      intro: "Pré-rempli avec votre inscription à la liste d'attente quand c'était possible. Comptez cinq minutes en tout.",
      name: "Nom du lieu",
      nameRequired: "Votre lieu a besoin d'un nom.",
      type: "Quel type de lieu ?",
      address: "Adresse",
      capacity: "Jauge",
      capacityHint: "Facultatif. Les artistes filtrent par jauge : ça aide les bons groupes à vous trouver.",
      capacityInvalid: "La jauge est un nombre de personnes, supérieur à 0.",
      description: "En quelques mots",
      descriptionPlaceholder: "À quoi ressemble le lieu, qu'est-ce que vous programmez, comment vous accueillez les groupes ?",
      next: "Continuer vers les photos",
    },
    venueTypes: {
      bar: "Bar",
      cafe_concert: "Café-concert",
      club: "Club",
      concert_hall: "Salle de concert",
      arts_venue: "Tiers-lieu",
      restaurant: "Restaurant",
      other: "Autre",
    } satisfies Record<VenueType, string>,
  },
} satisfies Record<Locale, unknown>;

export type VenueOnboardingCopy = (typeof copy)["en"];
export const venueOnboardingCopy = (lang: Locale): VenueOnboardingCopy => copy[lang];
