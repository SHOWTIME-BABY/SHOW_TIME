import type { Locale } from "@/i18n/config";
import type { BookingError } from "@/app/dev/app/booking-actions";

// What the booking loop says when the database refuses a step (sprint 4, real data). Short, says
// what happened and what to do; the screen then shows the night as it really is.

const copy = {
  en: {
    errors: {
      call_not_open: "This night isn't taking applications any more.",
      applications_closed: "Applications for this night are closed.",
      already_applied: "You've already applied to this night.",
      lineup_full: "The lineup is full. Raise the acts wanted to confirm one more.",
      not_shortlisted: "Only a shortlisted act can be confirmed.",
      call_cancelled: "This night was cancelled.",
      cannot_undo: "This can't be undone any more: the act already answered.",
      gig_over: "This night has already happened.",
      failed: "That didn't go through. Check your connection and try again.",
    } satisfies Record<BookingError, string>,
  },
  fr: {
    errors: {
      call_not_open: "Cette date ne prend plus de candidatures.",
      applications_closed: "Les candidatures pour cette date sont closes.",
      already_applied: "Vous avez déjà candidaté à cette date.",
      lineup_full: "La programmation est complète. Augmentez le nombre de groupes pour en confirmer un de plus.",
      not_shortlisted: "Seul un groupe présélectionné peut être confirmé.",
      call_cancelled: "Cette date a été annulée.",
      cannot_undo: "Ce n’est plus annulable : le groupe a déjà répondu.",
      gig_over: "Cette date est déjà passée.",
      failed: "Ça n’est pas passé. Vérifiez votre connexion et réessayez.",
    } satisfies Record<BookingError, string>,
  },
};

export type BookingCopy = (typeof copy)["en"];
export const bookingCopy = (lang: Locale): BookingCopy => copy[lang];
