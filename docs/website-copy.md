# Website copy (showtime.baby)

The waitlist site's text in English and French, section by section, matching the Wonder designs (page "Website": Home desktop, Artists mobile, Venues desktop). This file mirrors the site's translation files (`src/i18n/dictionaries/`); each row's key is the dictionary path, the same key as in the Website Text sheet. Mía edits text in the sheet; this file is regenerated from the dictionaries after each change.

## Choices to confirm

- **French by default** at `showtime.baby`, English at `showtime.baby/en`.
- **Tu and vous (decided 18 Nov 2026):** *vous* on Home and Venues (venue owners are a business audience), *tu* on Artists (how musicians talk to each other). The app follows the same rule: *tu* on artist screens, *vous* on venue screens.
- **French site wording (decided 18 Nov 2026):** general mentions say “les salles et bars”; short labels say “Salles” (nav, lamp label “salles”, closing line “ou salle ?”); the form says “Je gère une salle ou un bar”; sentences about one venue keep “le lieu”. The live copy is in `src/i18n/dictionaries/fr.json`.
- **No “small”:** the site says “venues” in English and “les salles et bars” in French, never “small venues” / “petits lieux” (decided 18 Nov 2026).
- **Product words follow the [glossary](glossary.md):** a Call is *une Date* (capital D, feminine, so *Ouverte*, *Retenue*, *Confirmée*), a venue is *un lieu* (never *salle*), a gig is *un concert*, an application is *une candidature*, the lineup is *la programmation* / *l'affiche*. "Date" never means a calendar day in French copy: days are written *sam. 10 oct.*
- **Length:** French runs 15–20% longer. Lines marked ⚠︎ are longer than their English and need their box widened or a check at that size.
- **Promises to confirm before launch:** "free during early access" and "your email stays in Europe" (the Supabase project must be in the EU).
- **Sample content:** venue names (La Boîte Bleue, Le Hangar, Chez Mireille, La Cave, Le Quai, Studio Ménil) and band names are invented examples. Real venues only when they are partners or clients: Le Truskel and La Dame de Canton (decided 26 Nov 2026, see `docs/context.md`).

---

## Home (`/`): *vous*

Order (decided 26 Nov 2026, `docs/landing-challenge.md`): hero, the dark stage, two lights and the form (lamps left, form right on desktop), a night proved with real app screens, what we'll never do, questions, artist or venue, footer. Wording (26 Nov): say *artists*, not *acts*, and *apply*, not *answer*.

### Hero

| Key | English | Français |
| --- | --- | --- |
| `home.sentence` | Venues post the nights that need music. Artists apply to the ones that fit. | Les salles et bars publient les soirées qui cherchent de la musique. Les artistes postulent à celles qui leur correspondent. |
| `home.cta` | Join the waitlist | Rejoindre la waitlist |
| `home.city` | France · venues and artists | France · salles, bars et artistes |
| `nav.artists` | For artists | Artistes |
| `nav.venues` | For venues | Salles |
| `nav.questions` | Questions | Questions |
| `nav.home` | Showtime | Showtime |
| `nav.switchLabel` | Version française | English version |
| `nav.switchShort` | FR | EN |

### Too many stages are dark

| Key | English | Français |
| --- | --- | --- |
| `dark.home.heading` | Too many stages are dark | Trop de scènes restent éteintes |
| `dark.home.lead` | People want to play. People want to listen. The bar that wants a band and the band that wants a night just can’t see each other. | Des gens veulent jouer, d’autres veulent écouter. Mais le bar qui cherche un groupe et le groupe qui cherche une date ne se voient pas. |
| `dark.home.play.title` | If you play | Si vous jouez |
| `dark.home.play.text` | You write to twelve venues. Two read it. None answer. Nobody told you the bar down the road wanted a band on Thursdays. | Vous écrivez à douze lieux. Deux lisent. Aucun ne répond. Personne ne vous a dit que le bar d’à côté cherchait un groupe pour le jeudi. |
| `dark.home.book.title` | If you book | Si vous programmez |
| `dark.home.book.text` | Five inboxes, DMs, people walking in mid-service. You book whoever got through, not whoever fit the night. | Cinq boîtes mail, des DM, des groupes qui passent en plein service. Vous programmez celles et ceux qui ont réussi à passer, pas forcément les bons pour la soirée. |
| `dark.home.photoAlt` | A bassist on stage, seen from behind, facing a crowd in the haze | Un bassiste sur scène, de dos, face à un public dans la fumée |

### Two lights (the form)

| Key | English | Français |
| --- | --- | --- |
| `lamp.headingOne` | Two lights. | Deux lumières. |
| `lamp.headingTwo` | One stage. | Une scène. |
| `lamp.paragraph` | Showtime puts the nights that need music where every artist can see them, with the stage attached. Pick your side and we’ll keep you a spot. | Showtime met les soirées qui cherchent de la musique là où tous les artistes peuvent les voir, avec la scène qui va avec. Choisissez votre côté, on vous garde une place. |
| `lamp.venueTitle` | venues | salles |
| `lamp.venueSub` | post the date | publient la soirée |
| `lamp.artistTitle` | artists | artistes |
| `lamp.artistSub` | play the night | jouent le concert |
| `lamp.printAlt` | Two stage lights crossing their beams on a black square | Deux projecteurs de scène qui croisent leurs faisceaux sur un carré noir |
| `form.sideLabel` | I’m signing up as | Je m’inscris en tant que |
| `form.artist` | I’m an artist | Je suis artiste |
| `form.venue` | I run a venue | Je gère une salle ou un bar |
| `form.emailLabel` | Email | E-mail |
| `form.emailPlaceholder` | your@email.com | votre@email.com |
| `form.venueEmailPlaceholder` | you@yourvenue.fr | vous@votrelieu.fr |
| `form.venueNameLabel` | Venue name | Nom du lieu |
| `form.submit` | Save my spot | Garder ma place |
| `form.submitVenue` | Save our spot | Garder notre place |
| `form.submitting` | Saving… | Envoi… |
| `form.note` | One email when Showtime opens, then only what you ask for. No spam, unsubscribe in one click. | Un seul e-mail à l’ouverture de Showtime, puis seulement ce que vous demandez. Pas de spam, désinscription en un clic. |
| `form.noteShort` | One email when we launch the app. Unsubscribe in one click. | Un seul e-mail au lancement de l’app. Désinscription en un clic. |
| `form.privacyLink` | How we use your email | Ce qu’on fait de votre e-mail |
| `form.success` | Check your inbox: we sent you a link to confirm your spot. | Lien de confirmation envoyé : il ne reste qu’un clic dans l’e-mail. |
| `form.already` | You’re already on the list. We sent the confirmation link again, just in case. | Cette adresse est déjà sur la liste. Le lien de confirmation vient d’être renvoyé, au cas où. |
| `form.errorEmail` | That email doesn’t look right. Check it and try again. | Cette adresse e-mail semble incorrecte. Merci de vérifier. |
| `form.errorServer` | Something went wrong on our side. Try again in a minute. | Un souci de notre côté. Merci de réessayer dans une minute. |
| `form.emailPlaceholderTu` | your@email.com | ton@email.com |
| `form.privacyLinkTu` | How we use your email | Ce qu’on fait de ton e-mail |
| `form.optionalIntro` | Optional, so we know who you are and where: | Facultatif, pour savoir qui vous êtes et où : |
| `form.optionalIntroTu` | Optional, so we know who you are and where you play: | Facultatif, pour savoir qui tu es et où tu joues : |
| `form.actLabel` | You play | Tu joues |
| `form.actBand` | As a band | En groupe |
| `form.actSolo` | Solo | En solo |
| `form.venueRoleLabel` | Your role | Votre rôle |
| `form.roleBooker` | Booking | Programmation |
| `form.roleOwner` | Owner / manager | Patron·ne / gérant·e |
| `form.roleTechnical` | Sound / tech | Régie / technique |
| `form.roleOther` | Other | Autre |
| `form.venueKindLabel` | Type of venue | Type de lieu |
| `form.kindBar` | Bar | Bar |
| `form.kindSmall` | Small venue (under 300 capacity) | Petite salle (moins de 300 places) |
| `form.kindMedium` | Mid-size venue (300 to 1,000) | Salle moyenne (300 à 1 000 places) |
| `form.cityLabel` | City where you play most | Ville où vous jouez le plus |
| `form.cityLabelTu` | City where you play most (or want to) | Ville où tu joues le plus (ou veux jouer) |
| `form.cityLabelVenue` | City | Ville |
| `form.countryLabel` | Country | Pays |
| `form.countries.FR` | France | France |
| `form.countries.BE` | Belgium | Belgique |
| `form.countries.CH` | Switzerland | Suisse |
| `form.countries.LU` | Luxembourg | Luxembourg |
| `form.countries.CA` | Canada | Canada |
| `form.countries.ES` | Spain | Espagne |
| `form.countries.DE` | Germany | Allemagne |
| `form.countries.IT` | Italy | Italie |
| `form.countries.GB` | United Kingdom | Royaume-Uni |
| `form.countries.XX` | Another country | Autre pays |

### From a free Thursday to showtime

Screens: `src/components/site/proof-screens.ts`, captured from the `/dev` app screens into `public/screens/landing/`. Real venue names only for partners (Le Truskel, La Dame de Canton).

| Key | English | Français |
| --- | --- | --- |
| `proof.home.heading` | From a free Thursday to showtime | Du jeudi libre au soir du concert |
| `proof.home.paragraph` | One night from start to finish, in the app as we’re building it. | Une soirée du début à la fin, dans l’appli telle qu’on la construit. |
| `proof.home.steps.0.title` | The venue posts the night | Le lieu publie la soirée |
| `proof.home.steps.0.caption` | The venue’s screen: posting a Call. | L’écran du lieu : publier une Date. |
| `proof.home.steps.0.text` | Date, style, what it pays, how many artists. Fixed fee, door split or perks: it’s on the Call before anyone applies. | Le jour, le style, le cachet, le nombre de groupes. Cachet fixe, billetterie ou avantages : c’est sur la Date, avant toute candidature. |
| `proof.home.steps.0.alts.0` | The venue app: posting a Call, with the calendar, the times and a preview of what artists see | L’appli lieu : publier une Date, avec le calendrier, les horaires et l’aperçu vu par les artistes |
| `proof.home.steps.1.title` | Artists see the stage first | Les artistes voient la scène d’abord |
| `proof.home.steps.1.caption` | Behind, the venue ticks its gear. In front, the artist sees it on the Call. | Derrière, le lieu coche son matériel. Devant, l’artiste le voit sur la Date. |
| `proof.home.steps.1.text` | The venue ticks what’s on its stage once. Every artist sees it on the Call: the PA, the drum kit, the amp they’ll actually plug into, and what to bring. | Le lieu coche une fois ce qu’il y a sur sa scène. Chaque artiste le voit sur la Date : la sono, la batterie, l’ampli sur lequel on va vraiment se brancher, et ce qu’il faut apporter. |
| `proof.home.steps.1.alts.0` | The venue app: the stage gear checklist with models filled in, and two Fender Twin Reverb amps being added | L’appli lieu : la liste du matériel de scène avec les modèles renseignés, et deux amplis Fender Twin Reverb en cours d’ajout |
| `proof.home.steps.1.alts.1` | The artist app: a Call with set length, load-in time and how much of your gear the venue has | L’appli artiste : une Date avec l’horaire de passage, l’arrivée et le matériel disponible |
| `proof.home.steps.2.title` | The booker chooses | Le lieu choisit |
| `proof.home.steps.2.caption` | The venue’s screen: one applicant at a time. | L’écran du lieu : les candidatures, une par une. |
| `proof.home.steps.2.text` | Every artist with their music, who’s coming and what they need, in one place instead of five inboxes. Nothing is matched for you: you listen, you choose. | Chaque groupe avec sa musique, qui vient et ce dont il a besoin, au même endroit plutôt que dans cinq boîtes mail. Rien n’est choisi à votre place : vous écoutez, vous décidez. |
| `proof.home.steps.2.alts.0` | The venue app: a night’s applicants one by one, with each artist’s music and needs | L’appli lieu : les candidatures d’une soirée, une par une, avec la musique et les besoins de chaque groupe |
| `proof.home.steps.3.title` | It’s showtime | C’est showtime |
| `proof.home.steps.3.caption` | The artist’s gig page, and what’s on stage. | La page concert de l’artiste, et ce qu’il y a sur scène. |
| `proof.home.steps.3.text` | Arrival times, soundcheck and the running order, shared with everyone on the bill. No more group chat at 6 pm. | Les horaires d’arrivée, les balances et l’ordre de passage, partagés avec tout le monde à l’affiche. Fini le groupe WhatsApp à 18h. |
| `proof.home.steps.3.alts.0` | The artist app: the gig page with set time, load-in, soundcheck and address | L’appli artiste : la page du concert avec l’horaire du set, l’arrivée, les balances et l’adresse |
| `proof.home.steps.3.alts.1` | The artist app: the gear on stage and what to bring | L’appli artiste : le matériel sur scène et ce qu’il faut apporter |

### What we'll never do

The founder quote is in Mía's own words, from her brand answers (25 Nov 2026).

| Key | English | Français |
| --- | --- | --- |
| `promises.home.heading` | What we’ll never do | Ce qu’on ne fera jamais |
| `promises.home.statement` | Nobody pays to get on a stage here. Nobody’s music gets stars. And the booker still chooses every artist: we just take care of the admin. | Ici, personne ne paie pour monter sur scène. Aucune musique n’est notée. Et c’est toujours le lieu qui choisit : on s’occupe seulement de l’admin. |
| `promises.home.record` | What we will keep track of: who turned up, who played their set, and who paid what was agreed. | Ce qu’on gardera en mémoire, c’est le reste : qui est venu, qui a joué son set, qui a payé ce qui était prévu. |
| `founder.quote` | “When I started my first projects, it was always complicated to find places to play, especially at the start, when you just want to get on a stage. I’ve seen a lot of places in Paris stop doing concerts because it got too hard. Every stage that isn’t lit is a shame.” | « Quand j’ai commencé à monter des projets, c’était toujours compliqué de trouver où jouer, surtout au début, quand on veut juste monter sur une scène. J’ai vu plein de lieux à Paris arrêter les concerts parce que c’était devenu trop dur. Chaque scène éteinte, c’est dommage. » |
| `founder.signature` | Mía, musician and founder of Showtime | Mía, musicienne et fondatrice de Showtime |

### Questions

| Key | English | Français |
| --- | --- | --- |
| `faq.heading` | FAQ | FAQ |
| `faq.home.0.q` | Is it free? | C’est gratuit ? |
| `faq.home.0.a` | Joining the waitlist is free, and so is applying and posting Calls when we open. If we ever charge for something, we’ll say so before you use it. | La liste d’attente est gratuite, tout comme postuler et publier des Dates à l’ouverture. Si quelque chose devient payant un jour, on vous le dira avant que vous l’utilisiez. |
| `faq.home.1.q` | Do artists pay to apply? | Les artistes paient pour postuler ? |
| `faq.home.1.a` | No, never. No artist pays to get on a stage. | Non, jamais. Aucun artiste ne paie pour monter sur scène. |
| `faq.home.2.q` | Who sets the pay? | Qui fixe le cachet ? |
| `faq.home.2.a` | The venue, on every Call: a fixed fee per artist, a door split, or unpaid with perks like drinks and dinner. Artists see it before they apply, never after. | Le lieu, sur chaque Date : un cachet fixe par groupe, un partage de la billetterie, ou non rémunéré avec boissons et repas. Les artistes le voient avant de postuler, jamais après. |
| `faq.home.3.q` | Where does it open? | Ça ouvre où ? |
| `faq.home.3.a` | All of France at once. The team is in Paris, but a bar in Lille or Marseille needs music just as much. Other European countries later. | Partout en France d’un coup. L’équipe est à Paris, mais un bar à Lille ou à Marseille a autant besoin de musique. D’autres pays d’Europe suivront. |
| `faq.home.4.q` | Band or solo? | En groupe ou en solo ? |
| `faq.home.4.a` | You choose each time you apply: full band, solo, or a smaller lineup. The venue sees exactly who is coming and what they need on stage. | Vous choisissez à chaque candidature : en groupe, en solo ou en formation réduite. Le lieu voit exactement qui vient et ce dont vous avez besoin sur scène. |
| `faq.home.5.q` | What happens to my email? | Que devient mon e-mail ? |
| `faq.home.5.a` | We use it to tell you when Showtime opens, and for nothing else unless you ask. It stays in Europe, and one click removes it. | Il sert à vous prévenir de l’ouverture de Showtime, et à rien d’autre sauf si vous le demandez. Il reste en Europe, et un clic suffit pour le supprimer. |

### Closing choice

| Key | English | Français |
| --- | --- | --- |
| `closing.homeOne` | artist | artiste |
| `closing.homeTwo` | or venue? | ou salle ? |
| `closing.homeArtist` | I play | Je joue |
| `closing.homeVenue` | I book | Je programme |
| `closing.homeNote` | Either way: one email, your spot saved for opening night. | Dans les deux cas : un seul e-mail, et votre place gardée pour l’ouverture. |
| `closing.venuesOne` | Got a free | Un samedi |
| `closing.venuesTwo` | Saturday? | de libre ? |
| `closing.venuesPrimary` | Join as a venue | Inscrire mon lieu |
| `closing.venuesSecondary` | I’m an artist | Je suis artiste |
| `closing.venuesNote` | One email when we open, and your venue page ready to fill. | Un seul e-mail à l’ouverture, et votre page lieu prête à remplir. |
| `closing.or` | or | ou |

### Footer

| Key | English | Français |
| --- | --- | --- |
| `footer.instagram` | Instagram | Instagram |
| `footer.privacy` | Privacy | Confidentialité |
| `footer.legal` | Legal notice | Mentions légales |
| `footer.madeIn` | Made in Paris | Fait à Paris |
| `footer.credit` | Photos: | Photos : |
| `footer.cta` | Join the waitlist | Réserver ma place |
| `footer.lockupAlt` | Showtime: the words show time above two crossing stage lights | Showtime : les mots show time au-dessus de deux projecteurs qui se croisent |

---

## Artists (`/artistes`, `/en/artists`): *tu*

Order: hero, the form, three phone screens, the flyer wall, what we'll never do, questions, footer.

### Hero and form

| Key | English | Français |
| --- | --- | --- |
| `artistsPage.sentence` | Find nights to play across France. See the pay and the stage before you apply. | Trouve des concerts où jouer partout en France. Vois le cachet et la scène avant de postuler. |
| `artistsPage.cta` | Sign up early | Me préinscrire |
| `artistsPage.photoCaption` | Sat 10 Oct · 3 artists wanted · €100 each | sam. 10 oct. · 3 groupes · 100 € chacun |
| `artistsPage.photoAlt` | At the mic, on a stage lit pink | Au micro, sur une scène éclairée en rose |
| `artistsPage.waitlistHeading` | Get the first Calls | Reçois les premières Dates |
| `artistsPage.waitlistParagraph` | Venues post their nights the week we open. Artists on the list hear first. | Les salles et bars publient leurs concerts dès la semaine d’ouverture. Les artistes inscrit·es sont prévenu·es en premier. |

### Know the night before you go

| Key | English | Français |
| --- | --- | --- |
| `proof.artists.heading` | Know the night before you go | Connais le concert avant d’y aller |
| `proof.artists.paragraph` | What you’ll see in the app, as we’re building it. | Ce que tu verras dans l’appli, telle qu’on la construit. |
| `proof.artists.steps.0.title` | Find a night | Trouve un concert |
| `proof.artists.steps.0.caption` | Your feed: nights near you. | Ton fil : les concerts près de chez toi. |
| `proof.artists.steps.0.text` | Nights near you that need an artist, with the date, the style and what it pays on every card. Follow the venues you like and see their nights first. | Les concerts près de chez toi qui cherchent un groupe, avec le jour, le style et le cachet sur chaque carte. Suis tes lieux préférés pour voir leurs concerts en premier. |
| `proof.artists.steps.0.alts.0` | The artist app: this week’s Calls in Paris, with venue, style and pay | L’appli artiste : les Dates de la semaine à Paris, avec le lieu, le style et le cachet |
| `proof.artists.steps.1.title` | See the stage before you apply | Vois la scène avant de postuler |
| `proof.artists.steps.1.caption` | A Call, with how much of your gear the venue has. | Une Date, avec ce que le lieu a de ton matériel. |
| `proof.artists.steps.1.text` | Set length, load-in, the size of the room, and how much of your gear the venue already has. If there’s no bass amp, you know before you say yes. | La durée du set, l’heure d’arrivée, le public, et ce que le lieu a déjà de ton matériel. S’il n’a pas d’ampli basse, tu le sais avant de dire oui. |
| `proof.artists.steps.1.alts.0` | The artist app: a Call with set length, load-in, capacity and the gear available | L’appli artiste : une Date avec la durée du set, l’arrivée, la jauge et le matériel disponible |
| `proof.artists.steps.2.title` | Know when you’re on | Sache quand tu joues |
| `proof.artists.steps.2.caption` | Your gig page, and what’s on stage. | Ta page concert, et ce qu’il y a sur scène. |
| `proof.artists.steps.2.text` | Once you’re on the bill: your set time, when to arrive, soundcheck, the running order and who to call on the night. | Une fois à l’affiche : l’heure de ton set, l’arrivée, les balances, l’ordre de passage et qui appeler le soir même. |
| `proof.artists.steps.2.alts.0` | The artist app: the gig page with set time, load-in, soundcheck and address | L’appli artiste : la page du concert avec l’horaire du set, l’arrivée, les balances et l’adresse |
| `proof.artists.steps.2.alts.1` | The artist app: the gear on stage and what to bring | L’appli artiste : le matériel sur scène et ce qu’il faut apporter |

### Find the gig that's right for you

| Key | English | Français |
| --- | --- | --- |
| `showcase.artistsHeading` | Find the gig that’s right for you | Trouve le concert qui te correspond |
| `showcase.artistsParagraph` | The date, the style, the pay and how many artists. No guessing, no cold emails. | Le jour, le style, le cachet et le nombre de groupes. Pas de devinettes, pas de mails dans le vide. |
| `showcase.photoAlt` | A bass player seen from behind, facing the crowd in red light | Un·e bassiste vu·e de dos, face au public dans une lumière rouge |
| `showcase.slips.0.venue` | La Boîte Bleue · 11e | La Boîte Bleue · 11e |
| `showcase.slips.0.date` | Sat 12 Sept · doors 20:30 | sam. 12 sept. · ouverture 20h30 |
| `showcase.slips.0.title` | Garage night | Concert garage |
| `showcase.slips.0.genres` | Garage, Punk | Garage, punk |
| `showcase.slips.0.pay` | Door split 70/30 | Billetterie 70/30 |
| `showcase.slips.0.count` | looking for 2 artists | 2 groupes recherchés |
| `showcase.slips.1.venue` | Le Hangar · Pantin | Le Hangar · Pantin |
| `showcase.slips.1.date` | Fri 18 Sept · doors 21:00 | ven. 18 sept. · ouverture 21h |
| `showcase.slips.1.title` | Post-punk double bill | Double plateau post-punk |
| `showcase.slips.1.genres` | Post-punk | Post-punk |
| `showcase.slips.1.pay` | €150 per artist | 150 € par groupe |
| `showcase.slips.1.count` | looking for 2 artists | 2 groupes recherchés |
| `showcase.slips.2.venue` | Chez Mireille · 20e | Chez Mireille · 20e |
| `showcase.slips.2.date` | Sun 20 Sept · doors 18:00 | dim. 20 sept. · ouverture 18h |
| `showcase.slips.2.title` | Folk on Sunday | Folk du dimanche |
| `showcase.slips.2.genres` | Folk, Acoustic | Folk, acoustique |
| `showcase.slips.2.pay` | €80 per artist + dinner | 80 € par groupe + dîner |
| `showcase.slips.2.count` | looking for 1 artist | 1 groupe recherché |
| `showcase.slips.3.venue` | La Cave · 18e | La Cave · 18e |
| `showcase.slips.3.date` | Thu 24 Sept · doors 20:00 | jeu. 24 sept. · ouverture 20h |
| `showcase.slips.3.title` | Jazz jam | Jam jazz |
| `showcase.slips.3.genres` | Jazz | Jazz |
| `showcase.slips.3.pay` | Door split 60/40 | Billetterie 60/40 |
| `showcase.slips.3.count` | looking for 3 artists | 3 groupes recherchés |
| `showcase.slips.4.venue` | Le Quai · 13e | Le Quai · 13e |
| `showcase.slips.4.date` | Sat 3 Oct · doors 21:00 | sam. 3 oct. · ouverture 21h |
| `showcase.slips.4.title` | Rock night | Concert rock |
| `showcase.slips.4.genres` | Rock, Metal | Rock, métal |
| `showcase.slips.4.pay` | €100 per artist | 100 € par groupe |
| `showcase.slips.4.count` | looking for 3 artists | 3 groupes recherchés |
| `showcase.slips.5.venue` | Studio Ménil · 20e | Studio Ménil · 20e |
| `showcase.slips.5.date` | Sat 10 Oct · doors 20:00 | sam. 10 oct. · ouverture 20h |
| `showcase.slips.5.title` | Indie weekend | Week-end indé |
| `showcase.slips.5.genres` | Rock, Indie | Rock, indé |
| `showcase.slips.5.pay` | €100 per artist | 100 € par groupe |
| `showcase.slips.5.count` | looking for 3 artists | 3 groupes recherchés |

### What we'll never do

| Key | English | Français |
| --- | --- | --- |
| `promises.artists.heading` | What we’ll never do | Ce qu’on ne fera jamais |
| `promises.artists.statement` | You’ll never pay to apply or to play. Nobody gives your music stars. And nobody will sell you “exposure”. | Tu ne paieras jamais pour postuler ni pour jouer. Personne ne note ta musique. Et personne ne te vendra de la « visibilité ». |
| `promises.artists.record` | What we will keep track of: the gigs you played, and that you showed up. That’s what the next venue wants to know. | Ce qu’on gardera en mémoire : les concerts que tu as joués, et que tu étais là. C’est ce que le prochain lieu veut savoir. |

### Questions

| Key | English | Français |
| --- | --- | --- |
| `faq.artists.0.q` | Do I pay to apply? | Postuler, c’est payant ? |
| `faq.artists.0.a` | No, never. Applying is free, and so is your profile. | Non, jamais. Postuler est gratuit, ton profil aussi. |
| `faq.artists.1.q` | Who sets the pay? | Qui fixe le cachet ? |
| `faq.artists.1.a` | The venue, on every Call: a fee per artist, a door split, or unpaid with perks. You see it before you apply. | Le lieu, sur chaque Date : un cachet par groupe, un partage de billetterie, ou non rémunéré avec avantages. Tu le vois avant de postuler. |
| `faq.artists.2.q` | Solo or full band? | En solo ou en groupe ? |
| `faq.artists.2.a` | You choose each time. The venue sees who’s coming and what you need on stage. | Tu choisis à chaque fois. Le lieu voit qui vient et ce dont tu as besoin sur scène. |
| `faq.artists.3.q` | Where does it open? | Ça ouvre où ? |
| `faq.artists.3.a` | All of France at once. The team is in Paris, but a bar in Lille or Marseille needs music just as much. Other European countries later. | Partout en France d’un coup. L’équipe est à Paris, mais un bar à Lille ou à Marseille a autant besoin de musique. D’autres pays d’Europe suivront. |
| `faq.artists.4.q` | What happens to my email? | Que devient mon e-mail ? |
| `faq.artists.4.a` | We use it to tell you when Showtime opens, and for nothing else unless you ask. It stays in Europe, and one click removes it. | Il sert à te prévenir de l’ouverture, et à rien d’autre sauf si tu le demandes. Il reste en Europe, et un clic suffit pour le supprimer. |

---

## Venues (`/lieux`, `/en/venues`): *vous*

Order: hero, five inboxes, the app screens, the form, your booker still chooses, questions, closing, footer. Proof comes before the form: venues are the colder audience.

### Hero and form

| Key | English | Français |
| --- | --- | --- |
| `venuesPage.sentence` | Post the nights that need music. Choose from artists who already know your stage. | Publiez les soirées qui cherchent de la musique. Choisissez parmi des artistes qui connaissent déjà votre scène. |
| `venuesPage.cta` | Join as a venue | Inscrire mon lieu |
| `venuesPage.city` | France · for venues | France · pour les salles et bars |
| `venuesPage.lampParagraph` | You know the feeling: a free Saturday, a dozen emails, three bands who never answer. Post the date once, let the right artists come to you, and keep the whole lineup in one place. | Vous connaissez la scène : un samedi libre, une dizaine de mails, trois groupes qui ne répondent jamais. Publiez la soirée une fois, laissez venir les bons artistes, et gardez toute la programmation au même endroit. |

### Five inboxes, one free Thursday

| Key | English | Français |
| --- | --- | --- |
| `dark.venues.heading` | Five inboxes, one free Thursday | Cinq boîtes mail, un jeudi libre |
| `dark.venues.lead` | You want live music. You just don’t have time to chase it between making sure tonight’s gig runs smoothly and answering a constant stream of requests. | Vous voulez de la musique live. Vous n’avez juste pas le temps de courir après, entre le concert de ce soir qui doit bien se passer et les demandes qui arrivent sans arrêt. |
| `dark.venues.play.title` | Finding artists | Trouver les groupes |
| `dark.venues.play.text` | Emails, DMs, people walking in mid-service. You book whoever got through, not whoever fit the night. | Des mails, des DM, des groupes qui passent en plein service. Vous programmez celles et ceux qui ont réussi à passer, pas forcément les bons pour la soirée. |
| `dark.venues.book.title` | Running the night | Faire tourner la soirée |
| `dark.venues.book.text` | Who arrives when, who brings the bass amp, who’s on first. It all lives in a group chat and in your head. | Qui arrive à quelle heure, qui apporte l’ampli basse, qui joue en premier. Tout vit dans un groupe WhatsApp et dans votre tête. |
| `dark.venues.photoAlt` | A bassist on stage, seen from behind, facing a crowd in the haze | Un bassiste sur scène, de dos, face à un public dans la fumée |

### One place for the whole night

| Key | English | Français |
| --- | --- | --- |
| `proof.venues.heading` | One place for the whole night | Toute la soirée au même endroit |
| `proof.venues.paragraph` | What you’ll see in the app, as we’re building it. | Ce que vous verrez dans l’appli, telle qu’on la construit. |
| `proof.venues.steps.0.title` | Post the night once | Publiez la soirée une fois |
| `proof.venues.steps.0.caption` | Posting a Call. | Publier une Date. |
| `proof.venues.steps.0.text` | Pick the dates, say what you’re looking for and what it pays. Your stage gear is added for you, and you see the card exactly as artists will. | Choisissez les dates, dites ce que vous cherchez et ce que ça paie. Votre matériel de scène s’ajoute tout seul, et vous voyez la carte comme les artistes la verront. |
| `proof.venues.steps.0.alts.0` | The venue app: posting a Call, with the calendar, the times and a preview of what artists see | L’appli lieu : publier une Date, avec le calendrier, les horaires et l’aperçu vu par les artistes |
| `proof.venues.steps.1.title` | Your stage, set once | Votre scène, une fois pour toutes |
| `proof.venues.steps.1.caption` | Your stage gear, down to the model. | Votre matériel de scène, jusqu’au modèle. |
| `proof.venues.steps.1.text` | Tick what’s on your stage, down to the model if you like. Artists see whether it works for them before they apply: fewer questions, fewer surprises. | Cochez ce qu’il y a sur votre scène, jusqu’au modèle si vous voulez. Les artistes voient si ça leur convient avant de postuler : moins de questions, moins de surprises. |
| `proof.venues.steps.1.alts.0` | The venue app: the stage gear checklist with models filled in, and two Fender Twin Reverb amps being added | L’appli lieu : la liste du matériel de scène avec les modèles renseignés, et deux amplis Fender Twin Reverb en cours d’ajout |
| `proof.venues.steps.2.title` | Applicants, one at a time | Les candidatures, une par une |
| `proof.venues.steps.2.caption` | One applicant at a time. | Une candidature à la fois. |
| `proof.venues.steps.2.text` | Each artist with their music, who’s coming, what they need and how they fit your night. Shortlist, message or pass. Nothing is matched for you. | Chaque groupe avec sa musique, qui vient, ce dont il a besoin et ce qui colle à votre soirée. Retenez, écrivez ou passez. Rien n’est choisi à votre place. |
| `proof.venues.steps.2.alts.0` | The venue app: a night’s applicants one by one, with each artist’s music and needs | L’appli lieu : les candidatures d’une soirée, une par une, avec la musique et les besoins de chaque groupe |
| `proof.venues.steps.3.title` | Everyone knows the plan | Tout le monde connaît le programme |
| `proof.venues.steps.3.caption` | What each artist sees on their gig page. | Ce que chaque groupe voit sur sa page concert. |
| `proof.venues.steps.3.text` | Once the bill is set, every artist gets their set time, load-in, soundcheck and the running order. No more group chat at 6 pm. | Une fois l’affiche complète, chaque groupe reçoit l’heure de son set, l’arrivée, les balances et l’ordre de passage. Fini le groupe WhatsApp à 18h. |
| `proof.venues.steps.3.alts.0` | The artist app: the gig page with set time, load-in, soundcheck and address | L’appli artiste : la page du concert avec l’horaire du set, l’arrivée, les balances et l’adresse |
| `proof.venues.steps.3.alts.1` | The artist app: the gear on stage and what to bring | L’appli artiste : le matériel sur scène et ce qu’il faut apporter |

### Your booker still chooses

| Key | English | Français |
| --- | --- | --- |
| `promises.venues.heading` | Your booker still chooses | C’est vous qui choisissez |
| `promises.venues.statement` | Showtime doesn’t pick artists for you and never books on your behalf. You keep the taste and the choice; we take the admin. | Showtime ne choisit pas les groupes à votre place et ne programme jamais pour vous. Vous gardez le goût et le choix ; on s’occupe de l’admin. |
| `promises.venues.record` | And for everyone’s peace of mind: no artist pays to play here, and nobody’s music gets stars. | Et pour la tranquillité de tout le monde : ici, aucun artiste ne paie pour jouer, et aucune musique n’est notée. |

### Questions

| Key | English | Français |
| --- | --- | --- |
| `faq.venues.0.q` | Is it free for venues? | C’est gratuit pour les salles et bars ? |
| `faq.venues.0.a` | Yes while we’re in early access: posting Calls, reviewing applicants and messaging are free. If that ever changes, you’ll hear it from us first, not from an invoice. | Oui, pendant l’accès anticipé : publier des Dates, voir les candidatures et échanger avec les artistes est gratuit. Si ça change un jour, vous l’apprendrez par nous, pas par une facture. |
| `faq.venues.1.q` | Do we have to take anyone? | Doit-on accepter tout le monde ? |
| `faq.venues.1.a` | No. You choose every artist. “Not selected” is one click, can be undone, and artists never see a reason. | Non. Vous choisissez chaque groupe. « Non retenue » se fait en un clic, peut être annulé, et l’artiste ne voit jamais de motif. |
| `faq.venues.2.q` | Where does it open? | Ça ouvre où ? |
| `faq.venues.2.a` | All of France at once. The team is in Paris, but a bar in Lille or Marseille needs music just as much. Other European countries later. | Partout en France d’un coup. L’équipe est à Paris, mais un bar à Lille ou à Marseille a autant besoin de musique. D’autres pays d’Europe suivront. |
| `faq.venues.3.q` | What if an artist drops out? | Et si un groupe se désiste ? |
| `faq.venues.3.a` | Raise the number of artists back up and the Call reopens, with the rest of the lineup still on it. New applicants see who’s already confirmed. | Remontez le nombre de groupes recherchés : la Date rouvre, avec le reste de la programmation déjà dessus. Les nouveaux candidat·es voient qui est confirmé. |
| `faq.venues.4.q` | What happens to my email? | Que devient mon e-mail ? |
| `faq.venues.4.a` | We use it to tell you when Showtime opens, and for nothing else unless you ask. It stays in Europe, and one click removes it. | Il sert à vous prévenir de l’ouverture de Showtime, et à rien d’autre sauf si vous le demandez. Il reste en Europe, et un clic suffit pour le supprimer. |

---

## Confirmation email

| Where | English | Français |
| --- | --- | --- |
| Subject | Confirm your spot on Showtime | Confirmez votre place sur Showtime (artists: *Confirme ta place sur Showtime*) |
| Body | One click and you’re on the list. We’ll write once, when Showtime opens. | Un clic et vous êtes sur la liste. On vous écrit une seule fois, à l’ouverture de Showtime. |
| Button | Confirm my email | Confirmer mon e-mail |
| Footer | You got this because someone signed up with this address on showtime.baby. If it wasn’t you, ignore it and nothing happens. | Vous recevez ce message parce que cette adresse a été inscrite sur showtime.baby. Si ce n’était pas vous, ignorez-le : il ne se passera rien. |
