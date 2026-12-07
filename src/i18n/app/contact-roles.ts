import type { Locale } from "@/i18n/config";

// The roles offered for a venue contact (Post a Call and the venue profile), then « Other » to type
// one (review round 2026-12-06-3, 7 Dec 2026). The label is stored as typed, in the venue's language.
const copy = {
  en: {
    none: "Choose…",
    roles: ["Sound engineer", "Stage manager", "Venue manager", "Booker"],
    other: "Other",
    otherLabel: "Their role",
    otherPlaceholder: "Bar manager",
  },
  fr: {
    none: "Choisir…",
    roles: ["Ingé son", "Régisseur", "Responsable de salle", "Programmateur"],
    other: "Autre",
    otherLabel: "Son rôle",
    otherPlaceholder: "Responsable du bar",
  },
};

export type ContactRoleCopy = (typeof copy)["en"];
export const contactRoleCopy = (lang: Locale): ContactRoleCopy => copy[lang];
