import type { Locale } from "@/i18n/config";

// Copy for the group chat per night (decision 29 Nov 2026): the venue opens it, every act on the
// lineup reads and writes in it. Glossary: a Call is "Date" in French.

const copy = {
  en: {
    title: "Group chat",
    members: { one: "You and 1 act", other: "You and {n} acts" },
    start: "Start a group chat",
    startLine: { one: "Write once to the confirmed act", other: "Write once to the {n} confirmed acts" },
    intro: "One message for every act on the lineup: load-in, the poster, who brings the shared gear. Your one-to-one conversations stay private.",
    introNoActs: "Once an act is confirmed, you can write to everyone on the lineup here.",
    placeholder: "Write to everyone…",
    firstPlaceholder: "Write the first message to everyone…",
    send: "Send",
    you: "You",
    youLine: "You: {text}",
    joined: "{name} joined the lineup",
    left: "{name} is no longer on the lineup",
    cancelled: "This night was cancelled. The chat is read-only.",
    unread: "unread",
  },
  fr: {
    title: "Discussion de groupe",
    members: { one: "Vous et 1 groupe", other: "Vous et {n} groupes" },
    start: "Lancer une discussion de groupe",
    startLine: { one: "Écrivez une fois au groupe confirmé", other: "Écrivez une fois aux {n} groupes confirmés" },
    intro: "Un message pour tous les groupes de la soirée : l’arrivée, l’affiche, qui apporte le matériel partagé. Vos conversations individuelles restent privées.",
    introNoActs: "Dès qu’un groupe est confirmé, vous pourrez écrire ici à toute la programmation.",
    placeholder: "Écrire à tout le monde…",
    firstPlaceholder: "Écrire le premier message à tout le monde…",
    send: "Envoyer",
    you: "Vous",
    youLine: "Vous : {text}",
    joined: "{name} a rejoint la programmation",
    left: "{name} ne fait plus partie de la programmation",
    cancelled: "Cette soirée a été annulée. La discussion est en lecture seule.",
    unread: "non lu",
  },
};

export type GroupChatCopy = (typeof copy)["en"];
export const groupChatCopy = (lang: Locale): GroupChatCopy => copy[lang];
