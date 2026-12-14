# Insights

What the research says so far, strongest evidence first. Each insight lists who said it, what it confirms or questions in the product, and what we could do. **T** = Le Truskel (10 Sep 2026), **D** = La Dame de Canton (undated). Two venues is a small sample: treat these as directions to check in the next sessions, not as settled.

Last updated: 2 Dec 2026.

**Decided on 2 Dec 2026** (log in `docs/context.md`): pay hidden from logged-out visitors (§7); usual audience on the act and an optional minimum on the Call, built (§3); a comm kit per act on the venue's Gig page, with a one-tap request when something is missing, built 3 Dec (§5); pay stays informational in the first version, in-app payment is first a technical and legal feasibility question (§8). Videos first in Review applicants, built 3 Dec (§3). Co-plateau, the sound engineer and the admin sheet are open questions, asked in the venue tests (Test protocol · Venues, "Follow-ups from the interviews").

## 1. Artists come to the venue by email; the venue then checks them out elsewhere

**Evidence.** T: "Artiste envoie email", "Les artistes viennent au lieu." D: "Je reçois des projets par mail." D also looks for acts on social media and on other venues' listings, and sometimes can't find their email.

**What it means.** Both venues already work on inbound requests. Showtime replaces the inbox, not a search: the Call is the venue's way of saying "send me projects for this date". Finding an act's contact is a small but real pain (D).

**Confirms.** Calls with applications (the core model). Logged-out visitors seeing open Calls (21 Nov): it brings the acts to the venue.

## 2. The date is the missing piece in an artist's pitch

**Evidence.** T: "Pour la fiche artiste, c'est d'avoir les dates : sans date il faut faire des A/R sur les disponibilités."

**What it means.** A pitch without a date starts a back-and-forth about availability. A Call is tied to a date, so an application already answers "are you free that night?". This is a clear, quotable benefit for venues.

**Confirms.** Applying to a dated Call rather than pitching a venue in general. Worth saying on the venues page of the website.

## 3. Venues judge an act by its live video, its audience and its Paris history

**Evidence.** T watches live videos on YouTube and how the audience reacts, checks Instagram, and looks at past Paris dates. D checks the act can bring at least ~70 people and that its "réseau" fits, and wants a minimum social following and quality ("de l'écoute").

**What it means.** The decision is "will this act play well and fill the room?". Live video and past gigs are the proof; audience size is the threshold.

**Questions.** The 25 Nov decision put video first aside (Review applicants shows photos and listen links). T's first check is a live video: revisit. Past gigs with proof (28 Nov) matches T's "antécédents des dates à Paris".

**Could do.**
- In Review applicants, show a live video first when the act has one.
- Let an act state the audience it usually brings (or a range), and let a venue set a minimum on a Call.
- Show past gigs in the same city first.

## 4. Shared bills are common, put together by the artists or proposed by the venue

**Evidence.** T: "Co-plateau : ils gèrent" (the acts arrange it). D: if an act can't bring enough people alone, she proposes a co-plateau.

**What it means.** A night with several acts is the normal case, and pairing acts is a way to reach the audience threshold.

**Confirms.** Calls wanting several acts, one shared lineup per night, artists recommending each other (24 Aug).

**Could do.** Let an act apply together with another act as a ready-made bill. When an act is close but short on audience, suggest pairing it with another applicant.

## 5. After confirming, venues send a form for communication and admin details

**Evidence.** T: a questionnaire for communication, bio + photos, plus a technical email with specific requests. D: a form and an admin sheet; then the communication material: a visual, a bio, links (social, Linktree, Instagram, video). Her process then goes contract → communication → putting the event online.

**What it means.** Both venues collect, by hand and for every gig, information an act's Showtime profile already holds (bio, photos, links, video). The admin details for the contract are not in the data model.

**Could do (strong opportunity).**
- On confirmation, the venue gets the act's "comm kit" in one place: bio, photos, a visual, links, videos, ready to download. No form to send.
- Ask what the admin sheet contains (legal name, SIRET or association, address, GUSO…?) before deciding whether Showtime should collect it.
- The poster per Call (28 Nov) and the group chat cover part of this already.

## 6. The tech sheet is not a pain; the sound engineer runs the night

**Evidence.** D: the tech sheet is already on the website, "pas priorité". T: a technical email after confirmation, then "l'ingé son gère le reste". D: the sound engineer sets the times and running order, depending on the acts.

**What it means.** Exchanging riders is low priority for venues. The person who fills in the schedule is often the sound engineer, not the programmer.

**Questions.** The Gig page's running order and schedule assume the programmer fills them in. Should the sound engineer be able to edit them (a second person on the venue account, or a link)? The contact for the night (venue profile) may already be that person.

**Don't over-invest** in rider exchange for venues for now; the venue's equipment list on its profile does the job of their tech sheet.

## 7. Pay is mostly a share of the door; showing it up front depends on the act

**Evidence.** D: 50/50 on ticketing, pre-sale then sales at the door, plus an invoice. T: the venue doesn't keep the ticket money (to confirm). D on showing pay on the Call: "Ça dépend", after a pre-sort by audience and quality, and only to acts that fit the size of the room.

**What it means.** Door split is the main model for these venues, which `pay_type` covers. Venues may not want the same conditions shown to every act.

**Questions.** Logged-out visitors and every artist can read a Call: does that include pay? Options: show pay only to logged-in artists, or after shortlisting, or let the venue choose per Call. Ask T whether "ils ne gardent pas" means 100% of the door goes to the acts.

## 8. In-app payment of cachets doesn't fit these venues

**Evidence.** T has no *licence d'entrepreneur de spectacles*, so it can't employ artists on a cachet. One of the two venues (notes unclear which) said about a platform handling payment: "Pouvoir modifier les conditions après, pas avant." Mía, from playing in a band (14 Dec 2026): at Supersonic the band sent the venue an invoice (*facture*); bands often create an association so they can invoice.

**What it means.** For small venues paying on a door split, Showtime handling payment (escrow, Stripe Connect) solves little and touches a legally sensitive area. Keeping pay informational fits what we heard.

**Touches.** The open question on payments in `docs/context.md`. This is evidence for "pay is informational, settled offline", at least for the MVP. Mía's experience shows the other common way: the act invoices the venue through its association, so the venue never employs it. That is the route for payments through Showtime (decision 14 Dec 2026): an act with an association or company can be paid through the app; one without needs another way.

**Ask next time.** What does "modifier les conditions après" mean: changing the split after the night (actual sales), or not being locked in before? Who pays the acts at T, and how?

## 9. Venues want more visibility for their nights

**Evidence.** D: "élargir la visibilité"; she already works with agencies (So Prog?) and always wants more. Ticketing goes online once the act is confirmed.

**What it means.** Promotion is a need Showtime doesn't address yet. Artists following venues, and confirmed nights being visible, could help.

**Could do (later).** A public page per confirmed night, with the poster and a ticket link, that acts share. Not MVP.

## 10. Volume varies a lot between venues

**Evidence.** T: ~20 concerts a month. D: "zigzag" (irregular).

**What it means.** A busy venue like T posts several Calls a week: the Calendar, the Calls rail and "Waiting on you" must stay fast at that volume (the 21 Nov rail decision assumed 10+). Pricing by subscription vs. commission will weigh very differently for 20 nights vs. a few. Neither venue answered the pricing question.

## Gaps to cover next time

- The hardest or longest part of booking (Q4): no answer from either venue. It's the main question.
- Commission vs. subscription (Q14): no answer.
- How a night's times and running order are shared with the acts today (only "the sound engineer decides").
- What's in the admin sheet for the contract.
- Which interview "modifier les conditions après, pas avant" comes from.
- D's interview date and T's exact pay arrangement.

## Leads from the interviews

T named about a dozen Paris venues to contact (see the Truskel notes; contacts in `venue-leads.md`). They're prospects: their names stay out of app screens and fixtures until they agree.
