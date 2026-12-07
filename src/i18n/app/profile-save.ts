import type { Locale } from "@/i18n/config";

// Copy for saving the profile editors with a button (review round 2026-12-07 round 1: Mía prefers
// an explicit Save to "Saved automatically"). Shared by the venue and artist editors.

const copy = {
  en: {
    saved: "Everything is saved",
    savedJustNow: "Saved · just now",
    saving: "Saving…",
    unsaved: "Unsaved changes",
    failed: "Your changes didn't save. Check your connection and try again.",
    save: "Save",
    cancel: "Cancel",
    /** Read after a section's title in the list. */
    unsavedLabel: "unsaved changes",
    leave: {
      title: "Save your changes?",
      /** {sections}: "Genres" or "Genres and Photos". */
      body: "Your changes to {sections} aren't saved yet. If you don't save them, they're lost.",
      and: "and",
      /** How a section's title is quoted in the body. */
      quote: "“{s}”",
      save: "Save",
      discard: "Don't save",
    },
  },
  fr: {
    saved: "Tout est enregistré",
    savedJustNow: "Enregistré · à l’instant",
    saving: "Enregistrement…",
    unsaved: "Modifications non enregistrées",
    failed: "Vos modifications n’ont pas été enregistrées. Vérifiez votre connexion et réessayez.",
    save: "Enregistrer",
    cancel: "Annuler",
    unsavedLabel: "modifications non enregistrées",
    leave: {
      title: "Enregistrer vos modifications ?",
      body: "Vos modifications dans {sections} ne sont pas encore enregistrées. Sans enregistrer, elles seront perdues.",
      and: "et",
      quote: "« {s} »",
      save: "Enregistrer",
      discard: "Ne pas enregistrer",
    },
  },
};

export type ProfileSaveCopy = (typeof copy)["en"];
export const profileSaveCopy = (lang: Locale): ProfileSaveCopy => copy[lang];
