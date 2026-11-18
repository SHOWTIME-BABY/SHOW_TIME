# Website copy (showtime.baby)

The waitlist site's text in English and French, section by section, matching the Wonder designs (page "Website": Home desktop, Artists mobile, Venues desktop). This file is the source for the site's translation files: edit the copy here, not in code.

## Choices to confirm

- **French by default** at `showtime.baby`, English at `showtime.baby/en`.
- **Tu and vous (decided 18 Nov 2026):** *vous* on Home and Venues (venue owners are a business audience), *tu* on Artists (how musicians talk to each other). The app follows the same rule: *tu* on artist screens, *vous* on venue screens.
- **French site wording (decided 18 Nov 2026):** general mentions say “les salles et bars”; short labels (nav, closing line) say “Venues”, the lamp label next to the form says “salles”; the form says “Je gère une salle ou un bar”; sentences about one venue keep “le lieu”. The live copy is in `src/i18n/dictionaries/fr.json`.
- **No “small”:** the site says “venues” in English and “les salles et bars” in French, never “small venues” / “petits lieux” (decided 18 Nov 2026).
- **Product words follow the [glossary](glossary.md):** a Call is *une Date* (capital D, feminine, so *Ouverte*, *Retenue*, *Confirmée*), a venue is *un lieu* (never *salle*), a gig is *un concert*, an application is *une candidature*, the lineup is *la programmation* / *l'affiche*. "Date" never means a calendar day in French copy: days are written *sam. 10 oct.*
- **Length:** French runs 15–20% longer. Lines marked ⚠︎ are longer than their English and need their box widened or a check at that size.
- **Promises to confirm before launch:** "free during early access" and "your email stays in Europe" (the Supabase project must be in the EU).
- **Sample content:** venue names (La Boîte Bleue, Le Hangar, Chez Mireille, La Cave, Le Quai, Studio Ménil) and band names are invented examples.

---

## Home (`/`)

### Hero

| Where | English | Français |
| --- | --- | --- |
| Name (h1) | showtime | showtime |
| Sentence | Venues post the dates they need filled. Artists apply to play them. Starting in Paris. | Les salles et bars publient les soirées qu’ils veulent remplir. Les artistes postulent pour y jouer. On commence par Paris. |
| Button | Join the waitlist | Réserver ma place |
| Nav | For artists · For venues · Questions | Artistes · Lieux · Questions |
| Bottom left | Paris first · venues and artists | Paris d’abord · lieux et artistes |
| Bottom right | Instagram · hello@showtime.baby | Instagram · hello@showtime.baby |

### Two lights

| Where | English | Français |
| --- | --- | --- |
| Heading | Two lights. / One stage. | Deux lumières. / Une scène. ⚠︎ |
| Paragraph | On one side, a venue with a free Saturday. On the other, a band with a set ready. Showtime is where the two beams cross. Pick your side and we’ll keep you a spot. | D’un côté, un lieu avec un samedi libre. De l’autre, un groupe avec un set prêt. Showtime, c’est là où les deux faisceaux se croisent. Choisissez votre côté, on vous garde une place. |
| Switch | I’m an artist · I run a venue | Je suis artiste · Je gère un lieu |
| Email field | your@email.com | votre@email.com |
| Submit | Save my spot | Garder ma place |
| Note | One email when Showtime opens in Paris, then only what you ask for. No spam, unsubscribe in one click. | Un seul e-mail à l’ouverture de Showtime à Paris, puis seulement ce que vous demandez. Pas de spam, désinscription en un clic. |
| Left lamp | venues · post the date | lieux · publient la soirée |
| Right lamp | artists · play the night | artistes · jouent le concert |
| Caption | where the beams cross: the gig | là où les faisceaux se croisent : le concert |

### How a night gets booked

| Where | English | Français |
| --- | --- | --- |
| Heading | Free date to full bill | Du samedi libre à l’affiche pleine ⚠︎ |
| Paragraph | A venue posts a Call for a date it needs to fill. Artists who play that kind of night apply. The venue shortlists, both sides talk, and the lineup locks in, one act at a time. | Un lieu publie une Date pour une soirée à remplir. Les artistes qui jouent ce style postulent. Le lieu présélectionne, chacun pose ses questions, et l’affiche se complète, un groupe après l’autre. |
| Stage 1 (open) | Post a date | Publier une Date |
| Stage 1 text | Pick the nights you need filled, say what you’re looking for and what it pays. Fixed fee, door split, or just drinks: artists see it before they apply. | Choisissez les soirées à remplir, dites ce que vous cherchez et ce que ça paie. Cachet fixe, partage de la billetterie ou juste les boissons : les artistes le voient avant de postuler. |
| Example card | Sat 10 Oct · doors 20:00 / Indie weekend / Rock, Indie · €100 per act · looking for 3 acts | sam. 10 oct. · ouverture 20h / Week-end indé / Rock, indé · 100 € par groupe · 3 groupes recherchés |
| Stage 2 | Artists apply | Les artistes postulent |
| Stage 3 | Shortlist and talk | Présélection et échanges ⚠︎ |
| Stage 4 | Lineup complete | Programmation complète ⚠︎ |

### Calls showcase

| Where | English | Français |
| --- | --- | --- |
| Heading | Every night starts as a Call | Chaque soirée commence par une Date ⚠︎ |
| Paragraph | A date, a style, what it pays, how many acts. Artists flip through them like flyers on a wall and apply to the ones that fit. | Un soir, un style, un cachet, un nombre de groupes. Les artistes les parcourent comme des affiches sur un mur et postulent à celles qui leur vont. |

Slips (venue · day · title · genres · pay · acts wanted):

| English | Français |
| --- | --- |
| La Boîte Bleue · 11e / Sat 12 Sept · doors 20:30 / Garage night / Garage, Punk / Door split 70/30 / looking for 2 acts | La Boîte Bleue · 11e / sam. 12 sept. · ouverture 20h30 / Soirée garage / Garage, punk / Billetterie 70/30 / 2 groupes recherchés |
| Le Hangar · Pantin / Fri 18 Sept · doors 21:00 / Post-punk double bill / Post-punk / €150 per act / looking for 2 acts | Le Hangar · Pantin / ven. 18 sept. · ouverture 21h / Double plateau post-punk / Post-punk / 150 € par groupe / 2 groupes recherchés |
| Chez Mireille · 20e / Sun 20 Sept · doors 18:00 / Folk on Sunday / Folk, Acoustic / €80 per act + dinner / looking for 1 act | Chez Mireille · 20e / dim. 20 sept. · ouverture 18h / Folk du dimanche / Folk, acoustique / 80 € par groupe + dîner / 1 groupe recherché |
| La Cave · 18e / Thu 24 Sept · doors 20:00 / Jazz jam / Jazz / Door split 60/40 / looking for 3 acts | La Cave · 18e / jeu. 24 sept. · ouverture 20h / Jam jazz / Jazz / Billetterie 60/40 / 3 groupes recherchés |
| Le Quai · 13e / Sat 3 Oct · doors 21:00 / Rock night / Rock, Metal / €100 per act / looking for 3 acts | Le Quai · 13e / sam. 3 oct. · ouverture 21h / Soirée rock / Rock, métal / 100 € par groupe / 3 groupes recherchés |
| Studio Ménil · 20e / Sat 10 Oct · doors 20:00 / Indie weekend / Rock, Indie / €100 per act / looking for 3 acts | Studio Ménil · 20e / sam. 10 oct. · ouverture 20h / Week-end indé / Rock, indé / 100 € par groupe / 3 groupes recherchés |

### Questions

| Where | English | Français |
| --- | --- | --- |
| Heading | Fair questions | Bonnes questions |
| Q1 | Is it free? | C’est gratuit ? |
| A1 | Joining the waitlist is free, and so is applying and posting Calls when we open. If we ever charge for something, we’ll say so before you use it. | La liste d’attente est gratuite, tout comme postuler et publier des Dates à l’ouverture. Si quelque chose devient payant un jour, on vous le dira avant que vous l’utilisiez. |
| Q2 | Who sets the pay? | Qui fixe le cachet ? |
| A2 | The venue, on every Call: a fixed fee per act, a door split, or unpaid with perks like drinks and dinner. Artists see it before they apply, never after. | Le lieu, sur chaque Date : un cachet fixe par groupe, un partage de la billetterie, ou non rémunéré avec boissons et repas. Les artistes le voient avant de postuler, jamais après. |
| Q3 | Why Paris first? | Pourquoi Paris d’abord ? |
| A3 | A marketplace only works when there are enough dates and enough bands in the same city. We’d rather fill Paris properly than spread thin. Other cities follow. | Une plateforme ne marche que s’il y a assez de soirées et assez de groupes dans la même ville. On préfère bien remplir Paris que s’éparpiller. Les autres villes suivront. |
| Q4 | Can a band and a solo set apply to the same night? | En groupe ou en solo ? |
| A4 | Yes. You choose how you play each time: full band, solo, or a smaller lineup. The venue sees exactly who is coming and what they need on stage. | Vous choisissez à chaque candidature : en groupe, en solo ou en formation réduite. Le lieu voit exactement qui vient et ce dont vous avez besoin sur scène. |
| Q5 | What happens to my email? | Que devient mon e-mail ? |
| A5 | We use it to tell you when Showtime opens, and for nothing else unless you ask. It stays in Europe, and one click removes it. | Il sert à vous prévenir de l’ouverture de Showtime, et à rien d’autre sauf si vous le demandez. Il reste en Europe, et un clic suffit pour le supprimer. |

### Closing choice

| Where | English | Français |
| --- | --- | --- |
| Line one | artist | artiste |
| Line two | or venue? | ou lieu ? |
| Buttons | I play · I book | Je joue · Je programme |
| Note | Either way: one email, your spot saved for opening night. | Dans les deux cas : un seul e-mail, et votre place gardée pour l’ouverture. |

### Footer

| Where | English | Français |
| --- | --- | --- |
| Links | For artists · For venues · Questions · Instagram · TikTok · Privacy · Legal notice | Artistes · Lieux · Questions · Instagram · TikTok · Confidentialité · Mentions légales |
| Contact | hello@showtime.baby · Made in Paris | hello@showtime.baby · Fait à Paris |
| Last row | © 2026 Showtime · Crowd photo: Unsplash | © 2026 Showtime · Photo de foule : Unsplash |
| Button | Join the waitlist | Réserver ma place |

---

## Artists (`/artistes`, `/en/artists`): *tu*

| Where | English | Français |
| --- | --- | --- |
| Nav | For artists · Menu | Artistes · Menu |
| Sentence | Find nights to play in Paris. See the pay before you apply, and who’s already on the bill. | Trouve des soirées où jouer à Paris. Vois le cachet avant de postuler, et qui est déjà à l’affiche. |
| Button | Save my spot | Garder ma place |
| Photo caption | Sat 10 Oct · 3 acts wanted · €100 each | sam. 10 oct. · 3 groupes · 100 € chacun |
| Waitlist heading | Get on the list before the first Call | Sois sur la liste avant la première Date |
| Waitlist paragraph | Venues post their dates the week we open. Artists on the list hear first. | Les lieux publient leurs Dates dès la semaine d’ouverture. Les artistes inscrits sont prévenus en premier. |
| Email field | your@email.com | ton@email.com |
| Genre field | What do you play? (optional) | Tu joues quoi ? (facultatif) |
| Submit | Save my spot | Garder ma place |
| Note | One email when we open in Paris. Unsubscribe in one click. | Un seul e-mail à l’ouverture à Paris. Désinscription en un clic. |
| How heading | How you get a gig | Comment décrocher un concert ⚠︎ |
| Stage 1 (open) | Find a night | Trouver une soirée |
| Stage 1 text | Browse Calls by date, style and pay, or follow the venues you love and see their dates first. Every Call says how many acts it needs. | Parcours les Dates par jour, style et cachet, ou suis tes lieux préférés pour voir leurs Dates en premier. Chaque Date dit combien de groupes elle cherche. |
| Stage 2 | Apply in a tap | Postuler en un geste |
| Stage 3 | Talk with the venue | Échanger avec le lieu |
| Stage 4 | Play the night | Jouer le concert |
| Calls heading | Calls look like this | À quoi ressemble une Date ⚠︎ |
| Calls paragraph | The date, the style, the pay and how many acts. No guessing, no cold emails. | Le jour, le style, le cachet et le nombre de groupes. Pas de devinettes, pas de mails dans le vide. |
| Slips | Same as Home, shortened: day · time, title, pay, acts | Same as Home, shortened: *sam. 12 sept. · 20h30*, title, pay, *2 groupes* |
| Questions heading | Fair questions | Bonnes questions |
| Q1 / A1 | Do I pay to apply? / No. Applying is free, and so is your profile. | Postuler, c’est payant ? / Non. Postuler est gratuit, ton profil aussi. |
| Q2 / A2 | Who sets the pay? / The venue, on every Call: a fee per act, a door split, or unpaid with perks. You see it before you apply. | Qui fixe le cachet ? / Le lieu, sur chaque Date : un cachet par groupe, un partage de billetterie, ou non rémunéré avec avantages. Tu le vois avant de postuler. |
| Q3 / A3 | Solo or full band? / You choose each time. The venue sees who’s coming and what you need on stage. | En solo ou en groupe ? / Tu choisis à chaque fois. Le lieu voit qui vient et ce dont tu as besoin sur scène. |
| Footer links | For venues · Questions · Instagram · Privacy · Legal notice | Lieux · Questions · Instagram · Confidentialité · Mentions légales |
| Last row | © 2026 Showtime · Made in Paris | © 2026 Showtime · Fait à Paris |

---

## Venues (`/lieux`, `/en/venues`): *vous*

Sections not listed here use the Home copy.

| Where | English | Français |
| --- | --- | --- |
| Sentence | Post the dates you need filled. Meet the artists who apply, one by one. Fill the bill. Starting in Paris. | Publiez les soirées à remplir. Découvrez les artistes qui postulent, un par un. Complétez l’affiche. On commence par Paris. |
| Button | Join as a venue | Inscrire mon lieu |
| Bottom left | Paris first · for venues | Paris d’abord · pour les lieux |
| Two lights paragraph | You know the feeling: a free Saturday, a dozen emails, three bands who never answer. Post the date once, let the right artists come to you, and keep the whole lineup in one place. | Vous connaissez la scène : un samedi libre, une dizaine de mails, trois groupes qui ne répondent jamais. Publiez la soirée une fois, laissez venir les bons artistes, et gardez toute la programmation au même endroit. |
| Email field | you@yourvenue.fr | vous@votrelieu.fr |
| Submit | Save our spot | Garder notre place |
| Showcase heading | Applicants, one at a time | Les candidatures, une par une ⚠︎ |
| Showcase paragraph | Every artist arrives with their music, who’s coming and what they need on stage. Shortlist, talk, confirm. Your calendar fills itself in. | Chaque artiste arrive avec sa musique, qui vient et ce qu’il lui faut sur scène. Présélectionnez, échangez, confirmez. Votre calendrier se remplit tout seul. |

Applicant slips (name · style and size · how they play · stage needs · track record · status):

| English | Français |
| --- | --- |
| Kiko & the Tides / Surf rock · 3 people / Full band / Uses your PA and drums / 24 gigs played / applied 2 h ago | Kiko & the Tides / Surf rock · 3 personnes / En groupe / Utilise votre sono et batterie / 24 concerts joués / candidature il y a 2 h |
| The Low End / Indie rock · 4 people / Full band, 45 min / Brings their own bass amp / 38 gigs played / applied 2 days ago | The Low End / Rock indé · 4 personnes / En groupe, 45 min / Apporte son ampli basse / 38 concerts joués / candidature il y a 2 jours |
| Mira Sol / Indie folk · solo / Solo, acoustic / Needs one mic / Recommended by Les Marées / applied 3 days ago | Mira Sol / Folk indé · solo / Solo, acoustique / Un micro suffit / Recommandée par Les Marées / candidature il y a 3 jours |
| Rue Oberkampf / Post-punk · 4 people / Full band / Uses your backline / 12 gigs played / applied yesterday | Rue Oberkampf / Post-punk · 4 personnes / En groupe / Utilise votre backline / 12 concerts joués / candidature hier |
| Velours / Garage rock · 3 people / Shortlisted / Talking about soundcheck / 51 gigs played / waiting on them | Velours / Rock garage · 3 personnes / Retenue / Échange sur la balance / 51 concerts joués / en attente de leur réponse |
| Les Marées / Dream pop · 5 people / Confirmed / Headlining, 60 min / On the bill / 1 of 3 acts confirmed | Les Marées / Dream pop · 5 personnes / Confirmée / Tête d’affiche, 60 min / À l’affiche / 1 groupe sur 3 confirmé |

| Where | English | Français |
| --- | --- | --- |
| Q1 / A1 | Is it free for venues? / Yes while we’re in early access: posting Calls, reviewing applicants and messaging are free. If that ever changes, you’ll hear it from us first, not from an invoice. | C’est gratuit pour les lieux ? / Oui, pendant l’accès anticipé : publier des Dates, voir les candidatures et échanger avec les artistes est gratuit. Si ça change un jour, vous l’apprendrez par nous, pas par une facture. |
| Q2 / A2 | Do we have to take anyone? / No. You choose every act. “Not selected” is one click, can be undone, and artists never see a reason. | Doit-on accepter tout le monde ? / Non. Vous choisissez chaque groupe. « Non retenue » se fait en un clic, peut être annulé, et l’artiste ne voit jamais de motif. |
| Q3 / A3 | Why Paris first? (as Home) | Pourquoi Paris d’abord ? (comme l’accueil) |
| Q4 / A4 | What if an act drops out? / Raise the number of acts back up and the Call reopens, with the rest of the lineup still on it. New applicants see who’s already confirmed. | Et si un groupe se désiste ? / Remontez le nombre de groupes recherchés : la Date rouvre, avec le reste de la programmation déjà dessus. Les nouveaux candidats voient qui est confirmé. |
| Q5 / A5 | What happens to my email? (as Home) | Que devient mon e-mail ? (comme l’accueil) |
| Closing lines | Got a free / Saturday? | Un samedi / de libre ? |
| Closing buttons | Join as a venue · I’m an artist | Inscrire mon lieu · Je suis artiste |
| Closing note | One email when we open in Paris, and your venue page ready to fill. | Un seul e-mail à l’ouverture à Paris, et votre page lieu prête à remplir. |
| Footer button | Join as a venue | Inscrire mon lieu |

---

## Confirmation email

| Where | English | Français |
| --- | --- | --- |
| Subject | Confirm your spot on Showtime | Confirmez votre place sur Showtime (artists: *Confirme ta place sur Showtime*) |
| Body | One click and you’re on the list. We’ll write once, when Showtime opens in Paris. | Un clic et vous êtes sur la liste. On vous écrit une seule fois, à l’ouverture de Showtime à Paris. |
| Button | Confirm my email | Confirmer mon e-mail |
| Footer | You got this because someone signed up with this address on showtime.baby. If it wasn’t you, ignore it and nothing happens. | Vous recevez ce message parce que cette adresse a été inscrite sur showtime.baby. Si ce n’était pas vous, ignorez-le : il ne se passera rien. |
