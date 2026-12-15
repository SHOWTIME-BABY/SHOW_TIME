# Glossary

One name per thing. Code, tokens, component names and agent metadata use the **code name**. Screens use the **UI label**. Other words in the right-hand column are synonyms found in older docs: don't use them for this meaning in new docs, tokens or code.

| Code name (data model, tokens, components) | What it is | UI label (EN) | UI label (FR) | Don't use for this |
| --- | --- | --- | --- | --- |
| `Availability` / `availability` | A date a venue posts, looking for one or more acts | Call | Date | gig, slot, event |
| slot (concept, not an entity) | One of the `desired_artist_count` places on a Call's lineup. Open slots = desired − confirmed | spot | place | — |
| `Application` / `application` | An artist's request to play one Call | Application | Candidature | candidature (in English text) |
| `Booking` / `booking` | The confirmed show for one Call, holding the whole lineup | Gig | Concert | event, show; *soirée* in French app text (Mía, 15 Dec 2026: say *concert*; before it's booked, *la Date*). « Toute la soirée » for the evening's length is fine. The website keeps its marketing wording |
| `BookingArtist` | One confirmed artist on a Booking | — (shown as the lineup) | — | — |
| `VenueProfile` / `venue` | A venue's public profile | Venue | Salle | lieu (in French app text; decided 7 Dec 2026) |
| `ArtistProfile` / `artist` | An artist's or band's public profile | Artist | Artiste | band (an artist can be solo) |
| `Recommendation` | An artist suggesting another artist for a Call | Recommendation | Recommandation | referral |

## Naming rules

- **Entities** keep the data-model name in code: `Availability`, `Application`, `Booking`. Component names start with the entity: `AvailabilityCard`, `ApplicationRow`, `BookingLineup`.
- **Status values** are written exactly as stored: `partially_filled`. Token names use the same words in kebab-case: `color.status.availability.partially-filled`. The conversion is mechanical (`_` → `-`), so there is no lookup table (ADR 0005).
- **UI labels** for statuses are in ADR 0004.
- **Language:** names, tokens and docs in English. UI copy in French and English.
- **French agreement:** *une Date* and *une Candidature* are feminine, so their status badges are too (*Ouverte*, *Annulée*, *Présélectionnée*, *Confirmée*, *Non retenue*, *Retirée*; ADR 0004). In French copy, "date" means a Call: write a calendar date as *le 12 déc.* or *jour*, never as a "Date :" field label.
