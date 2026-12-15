import type { Locale } from "@/i18n/config";

// Copy for Notifications (Wonder: Artist Notifications, Notifications Panel). News only: what
// needs the venue lives in Waiting on you (decision 21 Nov 2026). Glossary: a Call is "Date" in
// French, a Gig "concert".

const copy = {
  en: {
    title: "Notifications",
    back: "Back",
    markAllRead: "Mark all as read",
    settings: "Notification settings",
    unread: "unread",
    groups: { today: "Today", week: "This week", earlier: "Earlier" },
    time: { now: "now", minutes: "{n}m", hours: "{n}h", days: "{n}d" },
    empty: "Nothing new yet.",
    push: {
      title: "Hear back the moment a venue replies",
      body: "Turn on notifications and we'll tell you as soon as a venue shortlists you or writes to you.",
      turnOn: "Turn on",
      notNow: "Not now",
    },
    artist: {
      footer: "Notifications from the last 30 days. Your conversations are in Inbox.",
      kinds: {
        shortlisted: { label: "Shortlisted", title: "{venue} shortlisted you", action: "Confirm availability" },
        message: { label: "Message", title: "{venue}: “{text}”", action: "Reply" },
        confirmed: { label: "Confirmed", title: "You're on the lineup at {venue}", action: "View gig" },
        new_call: { label: "New Call", title: "{venue}, a venue you follow, posted a Call", action: "View Call" },
        closing_soon: { label: "Closing soon", title: "Applications close tomorrow", action: "Apply" },
        proposal: { label: "Proposal", title: "{venue} wants you for {date}", action: "See proposal" },
        not_selected: { label: "Not selected", title: "{venue} went with other acts", action: "Similar Calls" },
        cancelled: { label: "Cancelled", title: "{venue} cancelled the night", action: "Similar Calls" },
        group_message: { label: "Group chat", title: "New messages in the group chat", action: "Open the chat" },
      },
      recommendedBy: "Recommended by {name}",
      yourSet: "your set {time}",
    },
    venue: {
      footer: "Updates from the last 30 days. Things that need you are in Waiting on you.",
      kinds: {
        applied: "{act} applied",
        withdrew: "{act} withdrew",
        recommended: "{act} was recommended by {by}",
        act_confirmed: "{act} confirmed",
        dropped_out: "{act} dropped out",
        lineup_complete: "Lineup complete",
        applications_closed: "Applications closed",
        group_message: "New messages in the group chat",
      },
      ofActs: "{n} of {total} acts",
      applied: { one: "1 applied", other: "{n} applied" },
    },
  },
  fr: {
    title: "Notifications",
    back: "Retour",
    markAllRead: "Tout marquer comme lu",
    settings: "Réglages des notifications",
    unread: "non lu",
    groups: { today: "Aujourd’hui", week: "Cette semaine", earlier: "Plus tôt" },
    time: { now: "maintenant", minutes: "{n} min", hours: "{n} h", days: "{n} j" },
    empty: "Rien de nouveau pour l’instant.",
    push: {
      title: "Sachez tout de suite quand une salle répond",
      body: "Activez les notifications : on vous prévient dès qu’une salle vous présélectionne ou vous écrit.",
      turnOn: "Activer",
      notNow: "Plus tard",
    },
    artist: {
      footer: "Notifications des 30 derniers jours. Vos conversations sont dans Messages.",
      kinds: {
        shortlisted: { label: "Présélectionné", title: "{venue} vous a présélectionné", action: "Confirmer" },
        message: { label: "Message", title: "{venue} : « {text} »", action: "Répondre" },
        confirmed: { label: "Confirmé", title: "Vous êtes dans la programmation de {venue}", action: "Voir le concert" },
        new_call: { label: "Nouvelle date", title: "{venue}, une salle que vous suivez, a publié une date", action: "Voir la date" },
        closing_soon: { label: "Bientôt fermé", title: "Les candidatures ferment demain", action: "Candidater" },
        proposal: { label: "Proposition", title: "{venue} vous propose le {date}", action: "Voir la proposition" },
        not_selected: { label: "Non retenu", title: "{venue} a choisi d’autres groupes", action: "Dates similaires" },
        cancelled: { label: "Annulé", title: "{venue} a annulé le concert", action: "Dates similaires" },
        group_message: { label: "Discussion de groupe", title: "Nouveaux messages dans la discussion de groupe", action: "Ouvrir la discussion" },
      },
      recommendedBy: "Recommandé par {name}",
      yourSet: "votre set {time}",
    },
    venue: {
      footer: "Actualités des 30 derniers jours. Ce qui vous attend est dans « À vous de jouer ».",
      kinds: {
        applied: "{act} a candidaté",
        withdrew: "{act} s’est retiré",
        recommended: "{act} a été recommandé par {by}",
        act_confirmed: "{act} a confirmé",
        dropped_out: "{act} s’est désisté",
        lineup_complete: "Programmation complète",
        applications_closed: "Candidatures fermées",
        group_message: "Nouveaux messages dans la discussion de groupe",
      },
      ofActs: "{n} sur {total} groupes",
      applied: { one: "1 candidature", other: "{n} candidatures" },
    },
  },
};

export type NotificationsCopy = (typeof copy)["en"];
export const notificationsCopy = (lang: Locale): NotificationsCopy => copy[lang];
