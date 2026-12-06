# 0004 — Status vocabulary follows the data model

- Status: Accepted (labels and colours reviewed 19 Oct 2026). Amended by ADR 0005: the `slot` group is now `availability`.
- Date: 2026-10-19
- Decided by: Mía Chávez Ruz

## Context

The Wonder board used two statuses (Open, Filled). `docs/data-model.md` already defines two separate status sets, on two different objects:

| Object | Statuses in data-model.md | What it describes |
| --- | --- | --- |
| Availability (the venue's Call) | open, partially_filled, filled, cancelled | how full the slot is |
| Application (an artist's candidature) | pending, retained, accepted, declined, withdrawn, dropped_out | where one artist's application stands |

A single merged list (Open / Pending / Confirmed / Declined) was considered and rejected: it mixed the two objects, used a word that is not in the data model ("Confirmed" for `accepted`) and could not show partially filled slots or retained applications.

## Decision

1. **Two groups.** Status tokens and `StatusBadge` variants use exactly the data-model values:
   - `status.availability.open | partially-filled | filled | cancelled`
   - `status.application.pending | retained | accepted | declined | withdrawn` (`dropped_out` reuses `withdrawn`)
2. **Interface labels** can differ from stored values, but each label maps to exactly one value. `retained` is shown as "Shortlisted" (French: "Présélectionnée", agreeing with *une candidature*). Changed on 25 Nov 2026 from "Retained / Retenue": the app and the artist's notice already said "shortlisted", and one status can only have one name (ADR 0005).
3. **Three colour families**, each value keeping its own semantic token:
   - amber: still open or waiting
   - violet: moving forward or confirmed
   - grey (ink-dim): closed with no booking

Filled vs outline style separates values that share a colour. Every badge shows its text label (and an icon); colour is never the only signal (WCAG 1.4.1).

## Labels and colours

| Group | Value | Label (EN) | Label (FR) | Colour | Style |
| --- | --- | --- | --- | --- | --- |
| availability | open | Open | Ouverte | amber | filled |
| availability | partially_filled | Open | Ouverte | amber | filled (same badge as open) |
| availability | filled | Lineup complete | Programmation complète | violet | filled |
| availability | cancelled | Cancelled | Annulée | grey | outline |
| application | pending | Pending | En attente | amber | outline |
| application | retained | Shortlisted | Présélectionnée | violet | outline |
| application | accepted | Confirmed | Confirmée | violet | filled |
| application | declined | Not selected | Non retenue | grey | filled |
| application | withdrawn | Withdrawn | Retirée | grey | outline |
| application | dropped_out | Dropped out | Désistée | grey | outline (log-out icon; same colour as withdrawn) |
| pastGig | waiting_for_proof | Add proof | Preuve à ajouter | amber | outline (paperclip) |
| pastGig | to_check | Being checked | En vérification | amber | filled (clock) |
| pastGig | unsure | Being checked | En vérification | amber | filled (clock): same badge as to_check |
| pastGig | valid | Checked | Vérifié | pink | filled (badge-check) |
| pastGig | rejected | Not accepted | Non validé | grey | filled (×), reason written beside it |

Notes:

- Badges show the status only, never a count. There is no limit on how many artists can apply; `desired_artist_count` is how many acts the venue wants to confirm. A counter in the badge ("1/3", "Full") read as a cap on applications, so it was removed (19 Oct 2026).
- `partially_filled` uses the same badge as `open`: for an artist, the question is "can I still apply?". The count is written out on the gig card, next to the badge: "Looking for 3 acts" / "Cherche 3 groupes" when none is confirmed, "1 of 3 acts confirmed" / "1 groupe sur 3 confirmé" after.
- `filled` reads "Lineup complete / Programmation complète": every place on the bill is taken, which doesn't suggest anyone was turned away.
- `dropped_out` (added 25 Nov 2026): a confirmed act left the gig. It has its own label so the artist's history tells it apart from withdrawing before being confirmed; only the act sees it, in a Dropped out tab of Applications that appears once they have one. Other acts only see an open slot.
- `pastGig` (added 6 Dec 2026, review round 2026-12-06 round 2): a third group, for a past gig's proof check (`past_gigs.status`). Same colour families: amber while it waits on the act (outline) or on the check (filled), pink once checked, grey when the check said no. Only the act ever sees anything but `valid`; others see checked gigs without a badge. `unsure` (a person decides) shows the same badge as `to_check`: to the act both are still being checked (Mía, round 2026-12-06-2).
- `declined` is shown as "Not selected / Non retenue" rather than "Declined / Refusé": gentler for the artist, and it reads as the opposite of being picked.
- French labels agree with feminine nouns: a Call is *une Date* and an application *une Candidature* (glossary, 17 Nov 2026).
- French plural agreements in the count line (groupe / groupes, confirmé / confirmés) are to check with real copy.

## Contrast (dark surfaces, as text on #17141c / #211c29 / #2b2434)

- amber #e8a33d: 8.4 / 7.7 / 6.9 : 1
- violet #9484f0: 5.9 / 5.4 / 4.9 : 1
- grey #a89c87: 6.7 / 6.2 / 5.5 : 1

All pass WCAG AA (4.5:1) for badge text. Filled badges use a tinted background: the colour at 16% over the surface colour (CSS `color-mix(in srgb, <colour> 16%, <surface>)`), as drawn on the Wonder board. Colours reviewed and accepted 19 Oct 2026.

## Consequences

- 9 status tokens, sharing 3 colours. A colour can change for one value later without touching the others.
- An agent maps a database value straight to a `StatusBadge` variant, with no translation table.
- The StatusBadge doc page (playbook Step 9) carries this table.

## Amended by ADR 0009 (17 Nov 2026)

The contrast values above were measured on the plum surfaces. On zinc (ADR 0009) the build reports every status colour at 6.5:1 or more on page and surface.

## Amended by ADR 0010 (18 Nov 2026)

The "moving forward or confirmed" family (filled, retained, accepted) is now the brand pink `#e682b8` instead of violet: 7.8:1 on the page, 7.0:1 on surfaces. Families, labels and styles are unchanged.
