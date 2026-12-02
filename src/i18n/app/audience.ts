import type { Locale } from "@/i18n/config";

// The audience an act usually brings, and the minimum a venue can ask for on a Call (decided
// 2 Dec 2026 after the venue interviews, docs/research/insights.md §3). Values match the
// `audience_size` enum, smallest first: comparing positions says whether an act meets a minimum.

export const audienceSizes = ["up_to_30", "30_to_70", "70_to_150", "over_150"] as const;
export type AudienceSize = (typeof audienceSizes)[number];

/** A Call's minimum: never "up to 30" (that's no minimum). */
export const audienceMinimums = ["30_to_70", "70_to_150", "over_150"] as const satisfies readonly AudienceSize[];
export type AudienceMinimum = (typeof audienceMinimums)[number];

export function meetsMinimum(usual: AudienceSize | undefined, minimum: AudienceMinimum | undefined): boolean | undefined {
  if (!minimum) return true;
  if (!usual) return undefined;
  return audienceSizes.indexOf(usual) >= audienceSizes.indexOf(minimum);
}

const copy = {
  en: {
    /** The act's range, as a short value: "70–150". */
    range: { up_to_30: "Up to 30", "30_to_70": "30–70", "70_to_150": "70–150", over_150: "150+" },
    /** The Call's minimum, as a short value: "70+". */
    minimum: { "30_to_70": "30+", "70_to_150": "70+", over_150: "150+" },
    any: "Any",
    people: "people",
    usualAudience: "Usual audience",
    profileLabel: "How many people usually come to see you?",
    profileHint: "At a show in your city. Venues decide with it; a range is fine.",
    callLabel: "Audience you need",
    callHint: "Acts below it can still apply: you'll see it when you review them.",
    // Applicant review (venue) and Call page (artist), as fit rows.
    venueMeets: "Usually brings {range} people, as you asked ({minimum})",
    venueBelow: "Usually brings {range} people: below your {minimum}",
    venueUnknown: "Hasn't said how many people they bring (you asked {minimum})",
    artistMeets: "The venue wants acts that bring {minimum} people: you do",
    artistBelow: "The venue wants acts that bring {minimum} people. You can still apply, maybe with another act",
    artistUnknown: "The venue wants acts that bring {minimum} people. Add your usual audience to your profile",
  },
  fr: {
    range: { up_to_30: "Jusqu'à 30", "30_to_70": "30 à 70", "70_to_150": "70 à 150", over_150: "150 et +" },
    minimum: { "30_to_70": "30+", "70_to_150": "70+", over_150: "150+" },
    any: "Peu importe",
    people: "personnes",
    usualAudience: "Public habituel",
    profileLabel: "Combien de personnes viennent vous voir, en général ?",
    profileHint: "À un concert dans votre ville. Les salles en tiennent compte ; une fourchette suffit.",
    callLabel: "Public attendu",
    callHint: "Les groupes en dessous peuvent quand même postuler : vous le verrez dans les candidatures.",
    venueMeets: "Attire en général {range} personnes, comme demandé ({minimum})",
    venueBelow: "Attire en général {range} personnes : moins que vos {minimum}",
    venueUnknown: "N'a pas indiqué son public habituel (vous demandez {minimum})",
    artistMeets: "La salle cherche des groupes qui attirent {minimum} personnes : c'est votre cas",
    artistBelow: "La salle cherche des groupes qui attirent {minimum} personnes. Vous pouvez quand même postuler, par exemple avec un autre groupe",
    artistUnknown: "La salle cherche des groupes qui attirent {minimum} personnes. Ajoutez votre public habituel à votre profil",
  },
} satisfies Record<Locale, unknown>;

export type AudienceCopy = (typeof copy)["en"];
export const audienceCopy = (lang: Locale): AudienceCopy => copy[lang];

/** The fit row text for one side, or nothing when the Call asks no minimum. */
export function audienceFit(
  side: "venue" | "artist",
  usual: AudienceSize | undefined,
  minimum: AudienceMinimum | undefined,
  t: AudienceCopy,
): { ok: boolean; text: string } | undefined {
  if (!minimum) return undefined;
  const meets = meetsMinimum(usual, minimum);
  const key = meets === undefined ? "Unknown" : meets ? "Meets" : "Below";
  const text = t[`${side}${key}`]
    .replace("{minimum}", t.minimum[minimum])
    .replace("{range}", usual ? t.range[usual].toLowerCase() : "");
  return { ok: meets === true, text };
}
