import type { Locale } from "@/i18n/config";
import type { VenueGigData } from "@/components/venue-gig/gig-overview";
import type { VenueThread } from "@/components/venue-gig/gig-messages";

// Indie concert, Tue 15 Sept, as the venue's Overview shows it (Wonder: Venue Desktop Gig Page): two
// acts confirmed, one open slot. With `droppedOut`, The Low End has just dropped out (Wonder: Venue
// Drop Out Notice). Made-up names (docs/context.md, 26 Nov).
export function sampleVenueGig(lang: Locale, base: string, droppedOut = false): VenueGigData {
  const fr = lang === "fr";
  const acts = [
    { id: "les-marees", name: "Les Marées", meta: fr ? "Folk pop · 3 personnes" : "Folk pop · 3 people", photoSrc: "/photos/at-the-mic.jpg", soundcheck: "19:00", messageHref: `${base}/messages`, kit: { bio: fr ? "Folk pop à trois voix, entre Nantes et Paris." : "Three-voice folk pop, between Nantes and Paris.", photos: ["/photos/at-the-mic.jpg", "/photos/guitar-close.jpg"], links: [{ platform: "Instagram", url: "https://instagram.com/" }, { platform: "Bandcamp", url: "https://bandcamp.com/" }], videos: [{ provider: "youtube" as const, url: "https://www.youtube.com/", title: "Live" }] } },
    { id: "low-end", name: "The Low End", meta: fr ? "Rock indé · groupe complet, 4 personnes" : "Indie rock · Full band, 4 people", photoSrc: "/photos/bass-in-the-haze.jpg", soundcheck: "18:00", messageHref: `${base}/messages`, kit: { photos: ["/photos/bass-in-the-haze.jpg"], links: [], videos: [] } },
  ];
  return {
    title: fr ? "Concert indé" : "Indie concert",
    daysUntil: 24,
    slots: [
      { start: "20:30", end: "21:15" },
      { start: "21:30", end: "22:15" },
      { start: "22:30", end: "23:15" },
    ],
    acts: droppedOut ? acts.slice(0, 1) : acts,
    shortlisted: 1,
    pending: 4,
    schedule: { loadIn: "17:30", soundchecks: "18:00", doors: "20:00", firstSet: "20:30", curfew: "00:30" },
    setLengthMinutes: 45,
    riders: { in: 1, total: 2 },
    actsSee: {
      address: "Port de la Gare, 75013 Paris",
      loadInNotes: fr ? "Accès par la passerelle côté quai, sonnez au bar" : "Gangway on the quay side, ring at the bar",
      backline: fr ? "Batterie, 2 amplis guitare, sono, 4 micros" : "Drum kit, 2 guitar amps, PA, 4 mics",
      pay: fr ? "Cachet de 100 € par groupe" : "€100 fixed per act",
      payTiming: "on_the_night",
      contact: { name: "Tom", role: fr ? "ingé son" : "sound engineer" },
    },
    dropOut: droppedOut
      ? {
          name: "The Low End",
          slot: { start: "21:30", end: "22:15" },
          ago: fr ? "il y a 2 h" : "2h ago",
          reason: "illness",
          message: fr ? "Notre batteur s’est cassé le poignet dimanche. Vraiment désolés, on adorerait jouer un autre soir." : "Our drummer broke his wrist on Sunday. Really sorry, we'd love to play another night.",
          replyHref: `${base}/messages`,
          suggestion: { name: "Velours", meta: fr ? "Garage rock · 40 min · vous parliez de la batterie" : "Garage rock · 40 min · you were talking about the drum kit" },
          otherApplicants: 4,
        }
      : undefined,
    hrefs: { applicants: `${base}/applicants`, edit: `${base}/edit`, profile: "/dev/venue-profile" },
  };
}


// Indie concert's conversations (Wonder: Venue Desktop Gig Messages).
export function sampleVenueThreads(lang: Locale, base: string): VenueThread[] {
  const fr = lang === "fr";
  return [
    {
      id: "velours",
      act: { name: "Velours", meta: fr ? "Garage rock · 3 personnes · groupe complet, 40 min" : "Garage rock · 3 people · Full band, 40 min" },
      status: "retained",
      strip: fr ? "Présélectionné · Personne n’a encore confirmé. Chacun peut confirmer en premier." : "Shortlisted · Neither side has confirmed yet. Either of you can confirm first.",
      time: "14:02",
      unread: true,
      note: fr ? "Trio garage de Montreuil. On peut ouvrir ou jouer en deuxième, 40 minutes max." : "Garage trio from Montreuil. We can open or play second, 40 minutes max.",
      events: [
        { before: 0, text: fr ? "lun. 7 sept. · Vous avez présélectionné Velours" : "Mon 7 Sept · You shortlisted Velours" },
      ],
      messages: [
        { from: "venue", text: fr ? "Salut ! On vous verrait bien en deuxième, à 21:30. 40 minutes, ça marche toujours ?" : "Hi! We'd love you in the second slot, 21:30. Does 40 minutes still work?", time: fr ? "lun. 10:12" : "Mon 10:12", seen: true },
        { from: "artist", text: fr ? "Oui, 40 c’est parfait. On peut utiliser votre batterie ? On apporte notre caisse claire et nos cymbales." : "Yes, 40 is perfect. Can we use your drum kit? We'd bring our own snare and cymbals.", time: "14:02" },
      ],
      canConfirm: true,
      quickReplies: fr ? ["Oui, la batterie est à vous", "Envoyer les infos d’accès"] : ["Yes, the kit is yours", "Share load-in details"],
      applicationHref: `${base}/applicants`,
    },
    {
      id: "kiko",
      act: { name: "Kiko & the Tides", meta: fr ? "Rock · 3 personnes" : "Rock · 3 people", photoSrc: "/photos/at-the-mic.jpg" },
      status: "pending",
      strip: fr ? "En attente · Vous lui avez écrit avant de décider" : "Applied · You wrote before deciding",
      time: "11:40",
      unread: true,
      events: [],
      messages: [
        { from: "venue", text: fr ? "Vous pourriez faire 45 minutes ?" : "Could you do 45 minutes?", time: fr ? "hier" : "Yesterday", seen: true },
        { from: "artist", text: fr ? "Merci ! 45 minutes, ça nous va." : "Thanks! 45 minutes works for us.", time: "11:40" },
      ],
      canConfirm: false,
      applicationHref: `${base}/applicants`,
    },
    {
      id: "low-end",
      act: { name: "The Low End", meta: fr ? "Rock indé · 4 personnes" : "Indie rock · 4 people", photoSrc: "/photos/bass-in-the-haze.jpg" },
      status: "accepted",
      strip: fr ? "Confirmé · Dans la programmation, set à 21:30" : "Confirmed · On the lineup, set at 21:30",
      time: fr ? "hier" : "Yesterday",
      unread: false,
      events: [],
      messages: [{ from: "venue", text: fr ? "Balance à 18:00, à bientôt." : "Soundcheck at 18:00, see you then.", time: fr ? "hier" : "Yesterday", seen: false }],
      canConfirm: false,
      applicationHref: `${base}/applicants`,
    },
    {
      id: "les-marees",
      act: { name: "Les Marées", meta: fr ? "Folk pop · 3 personnes" : "Folk pop · 3 people" },
      status: "accepted",
      strip: fr ? "Confirmé · Dans la programmation, set à 20:30" : "Confirmed · On the lineup, set at 20:30",
      time: fr ? "lun." : "Mon",
      unread: false,
      events: [],
      messages: [{ from: "artist", text: fr ? "Parfait, merci de nous accueillir !" : "Perfect, thanks for having us!", time: fr ? "lun." : "Mon" }],
      canConfirm: false,
      applicationHref: `${base}/applicants`,
    },
  ];
}

/** Every Call's conversations, for the venue's Messages section (review 29 Nov 2026: one list,
 *  newest first, the night's name on each row). Indie concert's, plus one from Garage concert. */
export function sampleVenueInbox(lang: Locale, base: string): VenueThread[] {
  const fr = lang === "fr";
  const indie = fr ? "Concert indé" : "Indie concert";
  const [velours, kiko, ...rest] = sampleVenueThreads(lang, base).map((th) => ({ ...th, call: indie }));
  const saltFlats: VenueThread = {
    id: "salt-flats",
    call: fr ? "Concert garage" : "Garage concert",
    act: { name: "Salt Flats", meta: fr ? "Garage · 2 personnes" : "Garage · 2 people" },
    status: "pending",
    strip: fr ? "Candidature envoyée · Pas encore présélectionné" : "Applied · Not shortlisted yet",
    time: "12:20",
    unread: true,
    events: [],
    messages: [{ from: "artist", text: fr ? "Merci pour la réponse ! On peut jouer 30 minutes." : "Thanks for the reply! We can play 30 minutes.", time: "12:20" }],
    canConfirm: false,
    applicationHref: `${base}/applicants`,
  };
  return [velours, saltFlats, kiko, ...rest];
}
