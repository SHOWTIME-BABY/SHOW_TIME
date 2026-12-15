// Sample "Waiting on you" items for the venue app previews, as the Wonder panel shows them.
import type { Locale } from "@/i18n/config";
import type { WaitingItem } from "@/components/showtime/waiting-on-you";

export function sampleWaiting(lang: Locale, applicantsHref: string): WaitingItem[] {
  const fr = lang === "fr";
  return [
    {
      id: "low-end-confirmed",
      group: "urgent",
      kind: "artist_confirmed",
      title: fr ? "Night Tram a confirmé de son côté" : "Night Tram confirmed on their side",
      shortTitle: fr ? "Night Tram a confirmé" : "Night Tram confirmed",
      call: fr ? "Concert indé · mar. 15 sept." : "Indie concert · Tue 15 Sept",
      shortLine: fr ? "Concert indé · à vous" : "Indie concert · your turn",
      detail: fr ? "Confirmez pour les ajouter à la programmation." : "Confirm to add them to the lineup.",
      actions: [
        { label: fr ? "Voir" : "View", href: applicantsHref },
        { label: fr ? "Confirmer" : "Confirm", href: applicantsHref, primary: true },
      ],
    },
    {
      id: "garage-closing",
      group: "urgent",
      kind: "closing_soon",
      title: fr ? "Candidatures closes demain" : "Applications close tomorrow",
      shortTitle: fr ? "Clôture demain" : "Closing tomorrow",
      call: fr ? "Concert garage · sam. 12 sept." : "Garage concert · Sat 12 Sept",
      shortLine: fr ? "Concert garage · 2 en attente" : "Garage concert · 2 waiting",
      detail: fr ? "2 candidatures attendent encore une réponse." : "2 applicants are still waiting for an answer.",
      actions: [{ label: fr ? "Examiner" : "Review", href: applicantsHref }],
    },
    {
      id: "postpunk-new",
      group: "review",
      kind: "new_applications",
      title: fr ? "5 nouvelles candidatures" : "5 new applications",
      shortTitle: fr ? "5 nouvelles candidatures" : "5 new applications",
      call: fr ? "Double plateau post-punk · sam. 19 sept." : "Post-punk double bill · Sat 19 Sept",
      shortLine: fr ? "Double plateau post-punk" : "Post-punk double bill",
      detail: fr ? "0 sur 2 groupes confirmés, J-11." : "0 of 2 acts confirmed, 11 days to go.",
      actions: [{ label: fr ? "Examiner" : "Review", href: applicantsHref }],
    },
    {
      id: "indie-slot",
      group: "review",
      kind: "open_slot",
      title: fr ? "1 place encore libre" : "1 slot still open",
      shortTitle: fr ? "1 place libre" : "1 slot open",
      call: fr ? "Concert indé · mar. 15 sept." : "Indie concert · Tue 15 Sept",
      shortLine: fr ? "Concert indé" : "Indie concert",
      detail: fr ? "1 groupe présélectionné n'a pas encore confirmé." : "1 shortlisted act hasn't confirmed yet.",
      actions: [{ label: fr ? "Candidatures" : "Applicants", href: applicantsHref }],
    },
    {
      id: "velours-message",
      group: "reply",
      kind: "message",
      title: fr ? "Velours demande pour la batterie" : "Velours asked about the drum kit",
      shortTitle: fr ? "Message de Velours" : "Velours asked a question",
      call: fr ? "Concert indé · mar. 15 sept." : "Indie concert · Tue 15 Sept",
      shortLine: fr ? "Concert indé" : "Indie concert",
      detail: fr ? "« On peut utiliser votre batterie ? On apporterait… »" : "“Can we use your drum kit? We'd bring…”",
      actions: [{ label: fr ? "Répondre" : "Reply", href: "#" }],
    },
  ];
}
