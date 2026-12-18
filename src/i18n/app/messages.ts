import type { Locale } from "@/i18n/config";

// Copy for messaging on real data (sprint 5): what the venue's thread says about where an
// application stands, and why a message didn't go. Glossary: a Call is "Date" in French; the
// lineup is "la programmation".

const copy = {
  en: {
    /** The venue's thread: "Status · what it means". The first part is also the row's line. */
    strip: {
      pending: "Applied · Not shortlisted yet",
      retained: "Shortlisted · Neither side has confirmed yet. Either of you can confirm first.",
      retainedYouConfirmed: "Shortlisted · You confirmed. Waiting for {name}.",
      retainedTheyConfirmed: "Shortlisted · {name} confirmed. Your turn.",
      accepted: "Confirmed · On the lineup",
      acceptedAt: "Confirmed · On the lineup, set at {time}",
      declined: "Not selected · You can still write to {name}",
      withdrawn: "Withdrawn · {name} withdrew the application",
      dropped_out: "Dropped out · {name} left the lineup. You can still reply.",
    },
    applied: "{date} · {name} applied",
    withdrawnNote: "{name} withdrew, so this conversation is closed.",
    yesterday: "Yesterday",
    errors: {
      not_allowed: "This message can't be sent here any more. The page now shows where things stand.",
      failed: "Your message didn't go through. Check your connection and try again.",
    },
  },
  fr: {
    strip: {
      pending: "Candidature envoyée · Pas encore présélectionné",
      retained: "Présélectionné · Personne n’a encore confirmé. Chacun peut confirmer en premier.",
      retainedYouConfirmed: "Présélectionné · Vous avez confirmé. En attente de {name}.",
      retainedTheyConfirmed: "Présélectionné · {name} a confirmé. À vous.",
      accepted: "Confirmé · Dans la programmation",
      acceptedAt: "Confirmé · Dans la programmation, set à {time}",
      declined: "Non retenu · Vous pouvez encore écrire à {name}",
      withdrawn: "Retiré · {name} a retiré sa candidature",
      dropped_out: "Désisté · {name} a quitté la programmation. Vous pouvez encore répondre.",
    },
    applied: "{date} · {name} a candidaté",
    withdrawnNote: "{name} a retiré sa candidature : la conversation est fermée.",
    yesterday: "Hier",
    errors: {
      not_allowed: "Ce message ne peut plus être envoyé ici. La page montre maintenant où en sont les choses.",
      failed: "Votre message n’est pas parti. Vérifiez votre connexion et réessayez.",
    },
  },
};

export type MessagesCopy = (typeof copy)["en"];
export type MessageError = keyof MessagesCopy["errors"];
export const messagesCopy = (lang: Locale): MessagesCopy => copy[lang];
