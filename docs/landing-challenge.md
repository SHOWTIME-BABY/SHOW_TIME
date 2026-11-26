# Landing page challenge (26 Nov 2026)

**Status: Built (26 Nov 2026).** The three pages follow this proposal; the copy lives in the dictionaries and the Website Text sheet. Built on `POSITIONING.md`, `VOICE.md`, `MANIFESTO.md` and a design check of the live pages (`.taste-skill/before/`). Kept as asked: the hero light animation and the waitlist form. Everything else was up for challenge. Update (26 Nov, review round 4): the proof steps no longer show whole screenshots, which were unreadable on phones; each step lifts out one or two live pieces of the app over a concert photo (`src/components/site/spotlight.tsx`).

---

## What the pages do today, and what doesn't sell

1. **The site explains the mechanism, never the why.** The hero says "Venues post the dates they need filled. Artists apply to play them." That's the marketplace, which `POSITIONING.md` says not to lead with. Nothing says what's wrong today (dark stages, cold emails nobody answers, five inboxes) or why Showtime is different (the stage gear, bookers still choose, no pay-to-play, no ratings).
2. **The form comes before any reason to sign up.** On Home, "Two lights. One stage." and the full form are the second screen. A warm visitor is fine with that; a curious bar owner hasn't been shown anything yet.
3. **There's almost no proof, and the proof that exists is split up.** "How a night gets booked" (four steps, one example card), "A first look at the app" (one laptop, two phones) and "Every night starts as a Call" (the flyers) all say the same thing three times: a venue posts a date, artists apply. None shows what makes Showtime different: the gear list, the applicant view, the running order on the night.
4. **The best arguments are missing.** Not on the page: you know the stage before you apply, the booker still chooses, no pay-to-play, no star ratings, admin is handled (arrival times, soundcheck, running order), and it was made by a musician who has sent the cold emails.
5. **What the design check found.**
   - The page scrolls sideways by 231 px on desktop and 140 px on tablet (a swinging lamp in the hero is wider than the screen). That's a bug: fix it without changing the animation.
   - The lamp section is pinned and empty for several screens on desktop: 5 of 10 screens are almost empty.
   - The FAQ question "Can a band and a solo set apply to the same night?" runs to 3 lines on tablet.
   - The page uses 19 font sizes; about 5 would do.
   - Copy left over from before 25 Nov: the artists page still says "Find nights to play in Paris", the confirmation email says "opens in Paris", and the French says "Les artistes inscrits" (it should be *inscrit·es*).

## The idea

**On this site, a dark stage becomes a lit one.** The page already opens on the lamps; the argument should follow the same path: first the dark stage (what's wrong), then the two lights (Showtime, and the form), then what you'd actually see in the app (proof), then the promises (what we refuse). It's the manifesto in order: *house lights down, stage lights up.*

## Proof we can honestly use before launch

We have no customers, quotes or numbers yet, and we don't invent them (`VOICE.md`: no fake urgency, no claims without proof). What we do have:

| Proof | Where it comes from | Shows |
|---|---|---|
| **Real app screens** | the dev routes, screenshotted at size | the gear list, the applicant view, the running order |
| **The commitments** | `POSITIONING.md` §06 | no pay-to-play, no ratings, not an agency, the booker chooses |
| **Who made it** | Mía is a musician | credibility with artists *and* venues |
| **The waitlist count** | `/admin/waitlist` | "X acts and Y venues are already on the list." Only once the number is worth showing. |

Screens to capture (all exist in `/dev`):

| Screen | Route | Proves |
|---|---|---|
| Venue posts a date | `/dev/post-call/en` | posting a night takes a minute: date, style, pay, acts wanted |
| Venue's stage | `/dev/venue-onboarding/en/stage` | gear down to the model, set once |
| Artist feed | `/dev/artist/en` (already `artist-feed.png`) | nights near you, pay shown |
| Artist reads a Call | `/dev/artist/en/call/[id]` | **the stage before you apply** |
| Venue reviews applicants | `/dev/applicants/en` (already `venue-review.png`) | one place instead of five inboxes; the booker chooses |
| Artist's gig page | `/dev/artist/en/gig/[id]` | arrival time, soundcheck, running order |

---

## Home (`/`, *vous*)

| # | Section | Change | Why |
|---|---|---|---|
| 1 | **Hero** (animation kept) | New sentence | Says what it is *and* what's different, in two lines |
| 2 | **The dark stage** (new) | The problem, from both sides, in two columns: the act and the venue | The why the page is missing |
| 3 | **Two lights. One stage.** + form (kept) | Moved from 2nd to 3rd; paragraph rewritten | It now answers the problem just above it |
| 4 | **From a free Thursday to showtime** (replaces "How a night gets booked" + "A first look" + the flyers) | Four steps, each with one real screen, alternating venue / artist | Process and proof in one section, instead of the same point three times |
| 5 | **What we'll never do** (new) | Three refusals, set large | Trust before launch, and the sharpest contrast with pay-to-submit services |
| 6 | **Made by a musician** (new, short) | Two lines from Mía, with or without her name and photo | Credibility |
| 7 | **Questions** (kept) | Edited for France, inclusive French, one added | |
| 8 | **Artist or venue?** (kept) | Unchanged | Sends each side to its own page |

**Cut from Home:** the flyer wall ("Every night starts as a Call"). It moves to the Artists page, where it belongs: flipping through flyers is what artists do.

### Copy

**1. Hero sentence**
- EN: Venues post the nights that need music. Acts answer the ones that fit. Opening across France.
- FR: Les salles et bars publient les soirées qui cherchent de la musique. Les artistes répondent à celles qui leur correspondent. Ouverture partout en France.

**2. The dark stage**
- Heading. EN: Too many stages are dark · FR: Trop de scènes restent éteintes
- Lead. EN: People want to play. People want to listen. The bar that wants a band and the band that wants a night just can't see each other.
  FR: Des gens veulent jouer, d'autres veulent écouter. Mais le bar qui cherche un groupe et le groupe qui cherche une date ne se voient pas.
- If you play. EN: You write to twelve venues. Two read it. None answer. Nobody told you the bar down the road wanted a band on Thursdays.
  FR: Vous écrivez à douze lieux. Deux lisent. Aucun ne répond. Personne ne vous a dit que le bar d'à côté cherchait un groupe pour le jeudi.
- If you book. EN: Five inboxes, DMs, people walking in mid-service. You book whoever got through, not whoever fit the night.
  FR: Cinq boîtes mail, des DM, des groupes qui passent en plein service. Vous programmez celles et ceux qui ont réussi à passer, pas forcément les bons pour la soirée.

**3. Two lights (paragraph)**
- EN: Showtime puts the nights that need music where every act can see them, with the stage attached. Pick your side and we'll keep you a spot.
- FR: Showtime met les soirées qui cherchent de la musique là où tous les artistes peuvent les voir, avec la scène qui va avec. Choisissez votre côté, on vous garde une place.

**4. From a free Thursday to showtime**
- Heading. EN: From a free Thursday to showtime · FR: Du jeudi libre au soir du concert
- Step "The venue posts the night" (screen: post a date). EN: Date, style, what it pays, how many acts. Fixed fee, door split or just drinks: it's on the Call, before anyone applies.
  FR: Le jour, le style, le cachet, le nombre de groupes. Cachet fixe, billetterie ou juste les boissons : c'est sur la Date, avant toute candidature.
- Step "Acts see the stage first" (screen: artist reads a Call). EN: The PA, the drum kit, the amp you'll actually plug into. Acts answer the nights that fit, and know it before they go.
  FR: La sono, la batterie, l'ampli sur lequel on va vraiment se brancher. Les artistes répondent aux soirées qui leur vont, en le sachant avant d'y aller.
- Step "The booker chooses" (screen: applicants). EN: Every act with their music, who's coming and what they need, in one place instead of five inboxes. Nothing is matched for you: you listen, you choose.
  FR: Chaque groupe avec sa musique, qui vient et ce dont il a besoin, au même endroit plutôt que dans cinq boîtes mail. Rien n'est choisi à votre place : vous écoutez, vous décidez.
- Step "It's showtime" (screen: gig page). EN: Arrival times, soundcheck and the running order, shared with everyone on the bill. No more group chat at 6 pm.
  FR: Les horaires d'arrivée, les balances et l'ordre de passage, partagés avec tout le monde à l'affiche. Fini le groupe WhatsApp à 18h.

**5. What we'll never do**
- Heading. EN: What we'll never do · FR: Ce qu'on ne fera jamais
- EN: Charge anyone to get on a stage. Give anyone's music stars. Choose the acts for you.
  FR: Faire payer qui que ce soit pour monter sur scène. Noter la musique de quelqu'un. Choisir les groupes à votre place.
- Under it. EN: What we do keep track of: who turned up, who played their set, who paid what they said.
  FR: Ce qu'on garde en mémoire : qui est venu, qui a joué son set, qui a payé ce qui était prévu.
  *(Belief, not product yet: see the manifesto's "To check". Keep it out until it exists, or keep it as a promise in the future tense.)*

**6. Made by a musician** (Mía to write or approve; draft)
- EN: "I started Showtime after years of emailing venues that never wrote back, while bars down the street wanted bands and didn't know where to find them." Signed: Mía, musician *(to confirm: name, instrument, band, photo)*
- FR: « J'ai lancé Showtime après des années de mails restés sans réponse, alors que des bars à deux rues cherchaient des groupes sans savoir où les trouver. » Signé : Mía, musicienne et fondatrice de Showtime

**7. Questions**
- "Why France first?" becomes **"Where does it open?"** EN: All of France at once. The team is in Paris, but a bar in Lille or Marseille needs music just as much. Other European countries later.
  FR: **« Ça ouvre où ? »** Partout en France d'un coup. L'équipe est à Paris, mais un bar à Lille ou à Marseille a autant besoin de musique. D'autres pays d'Europe suivront.
- "Can a band and a solo set apply to the same night?" becomes **"Band or solo?"** (fixes the 3-line question).
- Add **"Do I pay to apply?"** EN: No, never. No act pays to be on a stage. FR: Non, jamais. Aucun artiste ne paie pour monter sur scène.

---

## Artists (`/artistes`, *tu*)

Artists who land here have already said "I play": they're warm. The form stays high.

| # | Section | Change |
|---|---|---|
| 1 | Hero | Sentence: "Find nights to play across France. See the pay and the stage before you apply." / « Trouve des soirées où jouer partout en France. Vois le cachet et la scène avant de postuler. » |
| 2 | Form ("Get on the list before the first Call") | Kept. "Les artistes inscrits" → *inscrit·es*; "when we open in Paris" → "when we open" |
| 3 | **What you'll see** (new, replaces "How you get a gig") | Three phones: the feed (the pay on every night), a Call (the stage before you apply), your gig page (when to arrive, when you're on) |
| 4 | The flyer wall (kept, moved here from Home) | |
| 5 | What we'll never do | Artist version: no pay-to-apply, no stars, no fake "exposure" |
| 6 | Questions | + "Where does it open?" |

## Venues (`/lieux`, *vous*)

Venues are the colder audience and the harder side to win. The proof comes **before** the form here, with the hero button jumping straight to it for anyone already convinced.

| # | Section | Change |
|---|---|---|
| 1 | Hero | Sentence: "Post the nights that need music. Choose from acts who already know your stage. Free while we open." / « Publiez les soirées qui cherchent de la musique. Choisissez parmi des artistes qui connaissent déjà votre scène. Gratuit pendant l'ouverture. » |
| 2 | **Five inboxes, one free Thursday** (new) | The venue's side of the problem, short |
| 3 | **What you'll see** (new) | Laptop: applicants one by one. Then post a night, your stage set once, the running order on the night |
| 4 | Form (moved down) | Paragraph keeps "Vous connaissez la scène…" |
| 5 | **A tool for your booker, not a replacement** (new) | Two lines: you keep the taste and the choice, Showtime takes the admin |
| 6 | Questions | Kept, + "Where does it open?" |

---

## Design rules for the rebuild (from the design check)

- Keep the brand: pink and ink, the grainy print, Instrument Sans, the light animation exactly as it is.
- Screens as large, real crops, not a laptop and two phones floating with shadows (the check fails shadows at rest). One screen per step, cropped to the part that proves the claim.
- About 5 type sizes; body text in full ink.
- Fix the sideways scroll and the 3-line FAQ question.
- Each section a different composition from its neighbours.

## Decisions for Mía

1. The new order for Home: problem → form → proof → refusals → questions.
2. Moving the flyer wall to the Artists page only.
3. On Venues, proof before the form.
4. The "Made by a musician" section: yes or no, and with your name and photo or not.
5. Whether to promise "who paid what they said" in the future tense, or leave it out.

Once these are decided: capture the screens, build the three pages, update `docs/website-copy.md`, the dictionaries and the Website Text sheet, then run the design check again.
