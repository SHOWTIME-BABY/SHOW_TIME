# Showtime — Project Context

Living reference for the Showtime project. Update as decisions get made — this file (and its siblings in this folder) is meant to be the source of truth across sessions, not a one-time brain dump.

## Concept

A two-sided marketplace connecting small/medium **venues** with **artists** for live bookings.

- **Venues** post availabilities on a calendar: date/time, kind of concert/act wanted, and what it pays. Venue profile shows their equipment inventory and photos of the space.
- **Artists** have a profile with photos, embedded music (Spotify/SoundCloud/Bandcamp embeds), their style/genre, and their equipment needs/rider.
- The core loop: venue posts a slot → artists discover/apply (or venue browses artist profiles and invites) → both sides confirm → booking is locked in on the calendar.

This is structurally similar to gig-marketplace products (GigSalad, Sonicbids) but centered on a **venue calendar of open slots** as the primary discovery surface, rather than just artist listings.

## Team & working style

- Building solo-led with **one junior developer**.
- Plan: define architecture, data model, and scoped tickets; junior dev implements against them. Keep tickets small and concrete — junior devs move faster with tight scope than with open-ended features.
- Design tooling: **Wonder** (canvas AI design tool, generates code from design) for front-end screens/components. Figma available as a fallback/complement for design-system work if needed.
- Platform: web first (browser app). Mobile/native not in scope yet — revisit once the web MVP validates the core loop.

## Key decisions log

| Date | Decision | Why |
|---|---|---|
| 2026-08-24 | Web-first, not native mobile | Faster to ship an MVP with one junior dev; marketplace needs liquidity before it needs a native app |
| 2026-08-24 | Recommended stack: Next.js + Supabase | See `roadmap.md` — minimizes backend work so a junior dev can be productive on day one |
| 2026-08-24 | Showtime is designed dark-mode-first | Design decision — the token set in Wonder's "Component Preview" file was switched from the light values to dark; see updated hex values in the "Design Tokens" artboard |
| 2026-08-24 | A Call can be filled by multiple artists (a lineup), not just one | A venue's Availability may need several acts (e.g. 2 openers + headliner) — this is why `Booking` had to become its own entity in `data-model.md` rather than just "the accepted Application" |
| 2026-08-24 | Booking is one shared object per Call, not one per artist | Artists sharing a bill need to see each other's set/soundcheck times (the lineup) — that only works as a shared object. Messaging stays private per artist by scoping the `Message` table on `artist_id`, not by splitting Booking itself. See `data-model.md` |
| 2026-08-24 | Messaging is in scope, resolving a prior open question | Confirmed: messaging exists, scoped to a confirmed Booking (venue &lt;-&gt; each individual artist) |
| 2026-08-24 | Applications get a `retained` (shortlist) stage before acceptance | Resolves the pre-acceptance-messaging question: venue and artist can message and both explicitly confirm during `retained`, before it flips to `accepted`. This is also why `Message` is scoped to `application_id` rather than `booking_id` in `data-model.md` — the thread has to exist before the Booking does |
| 2026-08-24 | A Call's desired artist count can be edited after it's partly filled | An already-`filled` Availability can reopen (status → `partially_filled`) if the venue wants to add another slot; its existing Booking/lineup stays attached so new applicants see who's already confirmed before applying |
| 2026-08-24 | Artists can follow other artists, separate from following venues | Motivated by artists recommending each other for open slots on a bill they're already on. New `ArtistFollow` entity, distinct from artist→venue `Follow` |
| 2026-08-24 | Resolved: a recommendation is triaged by the venue before it's artist-facing | The recommended artist is never notified until the venue approves. If approved and they hadn't already applied, it becomes a venue-initiated proposal they can accept/decline; if they'd already applied, their existing Application just continues normally, credited to the recommender. New `Recommendation` entity in `data-model.md` |
| 2026-08-25 | A Candidature declares who's actually performing, separate from the profile | Same ArtistProfile can apply solo to one Call and as the full band to another. `Application.performing_as` / `Application.lineup` override `ArtistProfile.lineup` per-application; `BookingArtist` reads the override, not the profile default |
| 2026-08-30 | Venue address shown as a static map thumbnail that opens the device's native Maps app on tap, not an embedded interactive map | Simpler for the common case (the user's goal is directions, not panning around a map); avoids a map SDK dependency on the venue profile/gig page. See `roadmap.md`'s Component libraries section for the library pick (Leaflet + OpenStreetMap) for the rare screen that does need an embedded map |
| 2026-08-30 | Defined the `EquipmentTag` seed list (10 categories, 44 tags) | Resolves the "to be defined in detail later" placeholder on `VenueProfile.equipment`. See `data-model.md`'s `EquipmentTag` section; also built as a reusable auto-layout reference frame in the Obra kit Figma file (Showtime canvas) so individual tags can be hidden per venue |
| 2026-11-17 | The artist calendar is another view of the feed, not new data | Same open Calls and filters as the feed, laid out by date; a Calendar / Feed button switches between them. Days with open Calls are bold and bright, other days dimmed; a small hollow pink dot under the date = the artist applied that day, a filled pink dot = confirmed (same outline/filled rule as ADR 0004's badges). No per-day counts (they compete with the date), no legend, no "today" marker (a dot only ever means an application). The venue side keeps its own month calendar with lineup counts and statuses |
| 2026-11-17 | Artist search sits above the feed/calendar header and finds venues and artists across the app | Search is not a filter on the current list, so it comes before the city, the view switch (a quiet "View calendar" / "View feed" link, since artists will mostly stick to one view) and the filter chips. The venue side gets no search for now |
| 2026-11-18 | The brand pink `#E682B8` is the app's primary colour; ink `#2B2929` stays brand-only | The brand moved to the spotlights print (pink on ink), so the app's violet no longer matched the icon that opens it. Pink takes every role violet had (primary action, focus ring, Lineup complete / Retained / Confirmed) and passes AA with more margin (7.8:1). Ink is not a UI colour: it is almost the same shade as zinc-800 and warm next to the cool greys. See ADR 0010 |
| 2026-11-18 | Venue screens are designed desktop-first, artist screens mobile-first | Venues run their calendar and review applicants from a back-office computer, artists browse and apply from their phone. Each side is designed first for its main device, then adapted. Venue desktop uses a left sidebar (Calendar, Applicants, Inbox, Venue profile) instead of the mobile bottom nav, a month calendar with the selected day's Call beside it, applicant review as list + detail with keyboard shortcuts, and Post a Call as one page with a live preview of the artist's Call card |
| 2026-11-18 | Cancelled Calls disappear from the venue calendar | A cancelled date is no longer something the venue acts on, so the month view only shows live Calls (open, lineup complete) and stays clean. The `cancelled` status and its badge still exist for the List view and a Call's own page, so the history isn't lost |
| 2026-11-18 | A Call gets an optional `title`, and its times become load-in / doors / set length | The desktop venue screens needed a name per night to scan the List and Calendar ("Indie night", "Garage night"), and venues plan a night in load-in, doors and set length, not start/end. `title` falls back to the genres when empty. See `data-model.md` → Availability |
| 2026-11-18 | Venue desktop review: a Call switcher above the applicants instead of a left rail of Calls | The benchmark's left rail (Wellfound, folk) would squeeze the applicant detail to ~600 px next to the sidebar and applicant list. A row of Call pills with new-application counts does the same job in one line |
| 2026-11-21 | Venue desktop review: Calls in a collapsible left rail; mobile will use a title picker | The 2026-11-18 pills don't scale past a handful of gigs, and venues can have 10+. Desktop: a "Your Calls" rail grouped by month with search, Upcoming / Past and new-application counts (Wellfound ATS); the main menu shrinks to icons on this screen so the review keeps its width. Mobile (later): the Call name as a title picker with search and month groups (folk, Employment Hero), since a rail has no room there. Supersedes the 2026-11-18 entry |
| 2026-11-21 | Shortlisting is visible to the artist and opens messaging both ways; the venue can message any applicant | Shortlisting commits to nothing (a venue can shortlist 5 acts for 3 slots), so the artist's notice is worded softly: "Le Truskel shortlisted you for Indie night on 15/09. They might reach out with questions." The venue can write to an applicant at any stage (a question before deciding); the artist can only start a thread once shortlisted, so venues aren't flooded by every applicant. Each side then confirms on its own, in either order; both confirmed = confirmed act. See `data-model.md` → Application, Message |
| 2026-11-21 | Venue desktop: confirming an act is a dialog showing the whole bill; the Call page has Overview / Applicants / Messages tabs | Confirming happens one act at a time, so the dialog shows who's confirmed, who's being added and what's left (Care.com), says whether the act already confirmed on their side, and blocks over-confirming with "Raise acts wanted to 4". The Gig page (Overview) and applicant review (Applicants) are tabs of one Call page (Luma); stages became chips inside Applicants. Gig page adds a running order, an hour-by-hour schedule and a "Before the night" checklist (Turo) |
| 2026-11-21 | No separate venue Home; "Waiting on you" lives in the sidebar, the bell is for updates only | A Home repeated the Calendar (counters, next gig). What it added was a list of things only the venue can resolve, so that list became a sidebar card under the navigation on every page (Jobber's To do); compact sidebars show it as an icon with a count. The bell next to the logo only carries news (applied, withdrew, lineup complete) that clears once read (eBay, Best Buy). Keeping the two apart tells venues at a glance what is news and what needs them. The Calendar stays the venue's landing page |
| 2026-11-21 | Logged-out visitors can browse open Calls and venues | Seeing real Calls before signing up encourages artists to create an account. Visitors see open Calls (with genres) and venue profiles only: nothing about artists, applications, lineups or messages. Enforced by RLS policies for `anon` in `supabase/migrations/…_access_rules.sql` |
| 2026-11-23 | A Call can have an application deadline | The artist Call page shows "10 days left · Applications close 5 Sept", which gives artists a reason to apply now and venues a date to review by. Optional field `applications_close_at`, set in Post a Call; after it, applying is refused and the Call stays visible. From the artist screens review against the benchmark |

## Open questions (revisit with user)

- Does Showtime handle **payments** directly (escrow/Stripe Connect) or is pay just informational, settled offline between venue and artist? This materially changes MVP scope.
- Single geography to start, or multi-city/location-aware from day one?
- Any existing brand/visual identity, or is that being defined in Wonder from scratch?

## Later ideas (not in the MVP)

- **Tour planning for artists**, probably under Applications: an artist enters a run of tour dates with a city per date, and sees which dates are booked, applied to or still empty, with the open Calls in each city. Raised 17 Nov 2026 while designing the artist calendar. Needs new data (the artist's tour dates and cities), so wait until artists ask for it.

## Related files in this folder

- [data-model.md](data-model.md) — core entities and schema sketch
- [roadmap.md](roadmap.md) — recommended stack, architecture, and phased build plan
