import type { Locale } from "@/i18n/config";
import type { GroupChatItem } from "@/components/showtime/group-chat";
import { groupChatName } from "@/components/showtime/group-chat-name";
import { shortDate } from "@/components/artist-app/format";
import type { VenueGroupChat } from "@/components/venue-gig/gig-messages";
import type { ArtistGroupChat } from "@/components/artist-app/types";
import { sampleApplications } from "./artist-calls";

// Group chats per night (decision 29 Nov 2026). Made-up names except La Dame de Canton (partner).

/** Indie concert at La Dame de Canton, as the venue sees it. Not started: "Start a group chat". */
export function sampleVenueGroupChat(lang: Locale, started = true): VenueGroupChat {
  const fr = lang === "fr";
  const marees = { name: "Les Marées", kind: "act" as const, photoSrc: "/photos/at-the-mic.jpg" };
  const lowEnd = { name: "The Low End", kind: "act" as const, photoSrc: "/photos/bass-in-the-haze.jpg" };
  const you = { name: fr ? "Vous" : "You", kind: "venue" as const };
  const items: GroupChatItem[] = started
    ? [
        { type: "message", id: "v1", author: you, mine: true, day: fr ? "Hier" : "Yesterday", time: "10:04", body: fr ? "Salut à tous ! Arrivée à 17:30 par la passerelle côté quai. L’affiche est dans l’onglet Aperçu, partagez-la sans hésiter." : "Hi all! Load-in at 17:30 by the gangway on the quay side. The poster is on the Overview: please share it." },
        { type: "message", id: "v2", author: marees, mine: false, time: "10:31", body: fr ? "Super, merci ! On peut partager la batterie avec The Low End ?" : "Great, thanks! Can we share the drum kit with The Low End?" },
        { type: "message", id: "v3", author: lowEnd, mine: false, day: fr ? "Aujourd’hui" : "Today", time: "09:12", body: fr ? "Oui, sans problème. On apporte nos cymbales." : "Yes, no problem. We'll bring our cymbals." },
        { type: "message", id: "v4", author: lowEnd, mine: false, time: "09:13", body: fr ? "Et la pédale de grosse caisse." : "And the kick pedal." },
      ]
    : [];
  return {
    // Les Marées play last on the venue's running order: the headliner, named first without a title.
    title: groupChatName(fr ? "mar. 15 sept." : "Tue 15 Sept", { title: fr ? "Concert indé" : "Indie concert", actsHeadlinerFirst: ["Les Marées", "The Low End"] }),
    acts: [marees, lowEnd],
    items,
    time: started ? "09:13" : undefined,
    unread: started,
  };
}

/** The Low End's group chats: Garage concert, opened by the venue, with Velours and Night Tram. */
export function sampleArtistGroupChats(lang: Locale, today: string): ArtistGroupChat[] {
  const fr = lang === "fr";
  const app = sampleApplications(lang, today).find((a) => a.id === "a-boule")!;
  const venue = { name: app.call.venue.name, kind: "venue" as const, photoSrc: app.call.venue.coverSrc };
  const velours = { name: "Velours", kind: "act" as const, photoSrc: "/photos/bass-in-the-haze.jpg" };
  const tram = { name: "Night Tram", kind: "act" as const };
  return [
    {
      id: "group-a-boule",
      applicationId: app.id,
      date: app.call.date,
      title: groupChatName(shortDate(app.call.date, lang), { title: fr ? "Concert garage" : "Garage concert", actsHeadlinerFirst: ["Night Tram", "The Low End", "Velours"] }),
      people: [venue, velours, tram],
      lastAt: `${today}T16:40:00`,
      unread: true,
      items: [
        { type: "message", id: "g1", author: venue, mine: false, day: fr ? "Hier" : "Yesterday", time: "11:00", body: fr ? "Bonjour à tous ! Entrée artistes par la cour. Repas à 19:00 pour tout le monde." : "Hi everyone! Artists' entrance through the courtyard. Dinner at 19:00 for all of you." },
        { type: "message", id: "g2", author: velours, mine: false, time: "11:20", body: fr ? "Merci ! Quelqu’un a une DI en plus ?" : "Thanks! Does anyone have a spare DI box?" },
        { type: "message", id: "g3", author: { name: fr ? "Vous" : "You", kind: "act" }, mine: true, time: "12:05", body: fr ? "Oui, on en apporte deux." : "Yes, we'll bring two." },
        { type: "event", id: "g4", text: fr ? "Night Tram a rejoint la programmation" : "Night Tram joined the lineup" },
        { type: "message", id: "g5", author: tram, mine: false, day: fr ? "Aujourd’hui" : "Today", time: "16:40", body: fr ? "Salut ! Hâte de jouer avec vous." : "Hi! Can't wait to play with you all." },
      ],
    },
  ];
}
