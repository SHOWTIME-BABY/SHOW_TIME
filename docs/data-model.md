# Showtime — Data Model Sketch

Rough entity sketch to align on before building. Field lists are starting points, not final schema — expect to adjust once real screens exist.

## Core entities

### User
- id, email, auth fields (handled by auth provider)
- role: `venue` | `artist` (could be both, but MVP: pick one at signup)
- created_at

### VenueProfile
- user_id (fk)
- name, description
- venue_type (optional): `bar` | `cafe_concert` | `club` | `concert_hall` | `arts_venue` (tiers-lieu, arts centre, MJC) | `restaurant` | `other` — shown under the name ("Bar · Paris 12e · 250 capacity") and usable later as an artist filter
- address / location (lat/lng for map + distance search later)
- photos: [image_url]
- social_links: [{platform, url}]
- equipment: [equipment_tag] — see `EquipmentTag`'s seed list below for the full taxonomy
- capacity_range (optional): `under_50` | `50_to_100` | `100_to_200` | `200_to_500` | `over_500`, ordered smallest first. What onboarding asks (one tap, chips) and what artists filter on; shown as "jauge 100 à 200" (decided 3 Dec 2026, design review rounds 4 and 5)
- capacity (optional): the exact number, for a venue that wants to give it later from its profile
- usual_times (jsonb, 15 Dec 2026): the venue's usual arrival, doors and end times, openers' and headliner's set lengths, time between acts and soundcheck per act. Offered for keeping the first time it saves a concert's times, editable in its profile (« Le soir du concert »). Private to the venue: not a readable column, read through `my_usual_times()`
- load_in_notes (≤300): how acts get in ("side door, rue Lacuée"), shown on the Gig page under the address. Not a readable column (12 Dec 2026): only the venue and acts confirmed on one of its Calls get it, through `venue_load_in_notes(venue id)`

### GearModel (Showtime's own gear list)
- id, equipment_tag_id (fk), brand, model, product_url (maker's page, optional), status: `listed` | `suggested`, suggested_by (fk venue, nullable)
- Autocomplete for venue gear ("Twin" → "Fender Twin Reverb ('65 Reissue)"). Seeded with ~300 models common in small venues. A model a venue types that isn't listed is saved as `suggested`; the team checks it and marks it `listed`. Unique per tag on brand + model, ignoring case.
- Why our own list: no open gear database fits. Reverb's API is built for selling, its catalog endpoint isn't documented and its data-storage terms aren't published (checked 23 Nov 2026).

### VenueGear (optional details under a ticked equipment tag)
- id, venue_id + equipment_tag_id (fk to the venue's tick in `venue_equipment`, cascade), gear_model_id (fk, nullable), quantity (1–50), notes (≤300, "Reverb tank a bit noisy"), photo_path (venue-photos bucket), position
- Encouraged, never mandatory: ticking "Guitar combo amp" is enough; the exact model helps artists know what they'll play and how it's set up. Unticking a tag removes its details.

### VenueContact (people a venue keeps on file)
- id, venue_id (fk), name, role ("Sound engineer"), phone (optional), created_at
- A Call attaches one as its contact for the night (`Availability.night_contact_id`); the venue can add or switch it per Call. Only the venue and the acts confirmed on that Call can read it: phone numbers aren't public (decided 25 Nov 2026)

### ArtistProfile
- user_id (fk)
- artist/band name, bio
- photos: [image_url]
- music_embeds: [{provider: spotify|soundcloud|bandcamp, url}] — rows show a title (read from the provider) and the provider; no track length
- video_links: [{provider: youtube|vimeo, url}] — shown before the photos (decided 25 Nov 2026)
- styles/genres: [genre_tag]
- lineup: [{instrument, count}] — *being replaced by `ArtistMember` (28 Nov 2026); kept until the screens read members*
- backline_requirements: [equipment_tag, member (nullable)] — strict must-haves ("needs a PA", "needs a bass amp"). A need with no member is for the whole act (a PA); a need with a member follows that person (Jo's bass amp), so it disappears from a Call Jo doesn't play. The same tag can be needed by several members (two guitar amps)
- technical_rider: file/document — the fuller stage plot & requirements doc; distinct from the quick tags above
- past gigs: see `PastGig` (replaced `previous_gigs`, a list of venue names, on 6 Dec 2026)
- social_links: [{platform, url}]
- usual_audience (nullable): `up_to_30` | `30_to_70` | `70_to_150` | `over_150` — the audience the act usually brings to a show in its home city, self-reported. Venues decide on it (venue interviews, `docs/research/insights.md` §3); shown in Review applicants (decided 2 Dec 2026)
- home_base location (for distance/travel filtering)

### PastGig (decided 6 Dec 2026)
One row per gig the act played before Showtime (`past_gigs`). Venues trust acts other venues booked, but an unchecked "also played at" would let any act claim any venue, so a gig is shown to others only once its proof is checked (decisions 28 Nov and 6 Dec 2026).
- artist_id (fk ArtistProfile, cascade)
- venue_name (≤120), town (≤120, nullable), played_on (date, nullable, not in the future). Town and date are asked for every new gig: the date lets the check match the proof, the town lets venues see gigs in their own city first. Both are null only on names carried over from `previous_gigs` until the act fills them in.
- proof: **one** of `proof_path` (a file in the private `past-gig-proofs` bucket, `<artist id>/<random>-<name>`: poster, screenshot of the venue's site or Instagram, photo, PDF, video ≤50 MB) or `proof_url` (https link to the post or event page). A proof needs a town and a date (the database refuses one without them).
- status: `waiting_for_proof` | `to_check` | `valid` | `rejected` | `unsure`. Set by the database when the act adds or changes the gig (no proof → `waiting_for_proof`, proof → `to_check`; changing the venue, town, date or proof of a checked gig sends it back), and by the server's check for the verdict. The act can't write status, reason or checked_at (column grants).
- check_reason (≤500): why it was rejected or is unsure, in a sentence the act reads (French)
- checked_by: the Claude model that checked it, `partner-rule` / `format-rule` (sent to a person without asking Claude), or `team`
- checked_at
- **Who sees what**: the act sees and edits all its own gigs; other signed-in people (venues, other acts) see only `valid` ones, without proof, reason or who checked them (column grants since 12 Dec 2026; the act reads its own in full through `my_past_gigs()`); visitors see none. Proof files: only the act (and the server's check job).
- **The check** (`scripts/check-past-gigs.mts`, daily once scheduled, docs/roadmap.md "Past gigs check"): each `to_check` gig goes to Claude (Opus 5.5) with the act's name, venue, town and date and its proof; Claude answers valid, rejected with a reason, or unsure. Videos, unreadable formats and partner venues (Le Truskel, La Dame de Canton) go straight to `unsure`, for a person. A person settles `unsure` in the dashboard (status and `checked_by = 'team'`).
- At most 50 per act. Gigs booked on Showtime aren't rows here: they come from accepted applications.

### Availability (the venue's calendar post)
- id, venue_id (fk)
- title: short name for the night (e.g. "Indie concert"), shown on the venue's Calendar, List and Applicants screens and on the artist's Call card. Optional: when empty, screens fall back to the genres wanted ("Rock, Indie")
- set_format (`roles` | `coplateau`, null with one act) and headliner_set_length_minutes (15 Dec 2026): with several acts, a headliner and openers (`set_length_minutes` is then the openers' set, the headliner's is its own) or a co-plateau (one length for all, order decided later). Shown to artists on the Date
- date, load_in_time, doors_time, set_length_minutes — how venues actually plan a night (when the bands arrive, when the public comes in, how long each act plays). Replaces start_time / end_time. `doors_time` is the time shown on cards and calendar chips
- end_time (nullable): curfew, when it matters
- genre(s) wanted: [genre_tag]
- pay_amount, pay_type (flat fee / door split / etc.). Pay fields (with pay_timing and perks) are for logged-in users only: logged-out visitors see the Call without them (decided 2 Dec 2026)
- min_audience (nullable): the smallest `usual_audience` the venue wants ("70+" = `70_to_150`; never `up_to_30`). Warns the act and flags applicants below it; never refuses an application (decided 2 Dec 2026)
- pay_timing (nullable): `on_the_night` | `after_the_night` — when the acts get paid, shown on the Gig page
- night_contact_id (nullable, fk `VenueContact` of the same venue): who acts ask for on the night; the venue picks one per Call and can switch it
- perks: [string] — non-cash extras, e.g. drink tickets, catering
- applications_close_at (nullable): when applications close. Shown to artists as "10 days left · Applications close 5 Sept"; set in Post a Call. After it, applying is refused but the Call stays visible. Null = open until the date
- desired_artist_count (e.g. "looking for 3 acts") — editable by the venue at any time, even after some slots are filled
- status: `open` (0 confirmed) | `partially_filled` (some confirmed, still accepting more) | `filled` (desired_artist_count reached) | `cancelled`
- One live Call per venue per night: a second Call on the same date is refused unless the first is cancelled (unique index, 7 Dec 2026). Calls are cancelled, never deleted
- description/notes
- **Reopening**: if a venue raises `desired_artist_count` on an already-`filled` Availability, status drops back to `partially_filled` and it becomes visible in feeds/calendar again — same row, not a new one. Its existing Booking (see below) stays attached, so an artist applying to the reopened slot can already see the confirmed lineup before applying.

### ArtistMember (decided 28 Nov 2026)
- id, artist_id (fk), name, instruments: [text] (1 to 6, "Vocals", "Guitar"), position
- One row per member of the act. Members' needs live in `backline_requirements` with their `member_id`; deleting a member deletes their needs.
- **Why per member, not per instrument:** lineups change per gig (the drummer can't make it, a duo version), and the gear follows the people. Knowing who plays what, and who needs what, means a Call's needs follow the lineup the act confirms for it, and later Showtime can generate the technical sheet (input list, backline) without a PDF.

### Application
- id, availability_id (fk), artist_id (fk)
- status: `pending` | `retained` | `accepted` | `declined` | `withdrawn` | `dropped_out` (a confirmed act left the gig; see the drop-out rules below)
- dropped_out_at, drop_out_reason (`illness` | `member_unavailable` | `double_booked` | `other`): set when a confirmed act drops out; only the venue sees them
- initiated_by: `artist` | `venue` — an artist applying starts at `pending`; a venue-approved Recommendation (see below) starts straight at `retained` with `venue_confirmed` already true, since the venue proposing it *is* their confirmation
- venue_confirmed, artist_confirmed (booleans) — `retained` is the shortlist (shown as "Shortlisted" in the app). A venue can shortlist more acts than it has slots: it commits to nothing. The artist is told ("Le Truskel shortlisted you for Indie concert on 15/09. They might reach out with questions.") and from now on either side can write. Each side confirms on its own, in either order (the venue by offering the slot, the artist by saying yes); status only flips to `accepted` once **both** are true
- referred_by_artist_id (fk, nullable) — set when another artist recommended this applicant (directly, or via an approved Recommendation)
- performing_as: `full_band` | `individual` | `partial` — who's actually showing up for *this* Candidature, not a description of the act in general
- members: who's coming (`application_members`), set by the act when applying or confirming, while the application is open and before the night; none listed = everyone. `application_needs(application)` returns what that Call needs: the act-wide needs plus those of the members coming, then the act's changes for that night (`application_need_changes`: add or remove a need, e.g. "this time we bring our own amp"). The act changes both while the application is open; everyone is coming by default. Visible to the act and the Call's venue.
- lineup: [{instrument, count}], nullable — *being replaced by members (28 Nov 2026)*; overrides `ArtistProfile.lineup` for this Candidature only; null means "the profile's default lineup applies". This is what lets the same ArtistProfile apply solo to one Call and as the full band to another — the profile itself doesn't change, just what's declared per application
- created_at, decided_at

### Booking (the confirmed gig — shared across everyone playing it)
- id, availability_id (fk), created_at
- running_order_shared_at (15 Dec 2026): when the venue shared the running order (`share_running_order()`). Until then the acts' Gig page lists the bill alphabetically without order or times, so an act shortlisted first doesn't read itself as the headliner. Hidden by the app, not the access rules: the acts on the bill can read the rows, which hold nothing private, only not final yet
- Created once the *first* Application against an Availability reaches `accepted` (both sides confirmed). A Call for "2 opening acts" produces **one** Booking, not one per artist — see rationale below.
- **Placeholder slots**: the gig page derives open slots as `Availability.desired_artist_count − count(BookingArtist rows)` — no extra field needed. A Booking with 1 of 3 confirmed shows 2 placeholder cards until more Applications reach `accepted`.

### BookingArtist (one row per confirmed artist on that Booking — the lineup)
- id, booking_id (fk), artist_id (fk), application_id (fk — the Application this came from)
- set_time, soundcheck_time, set_order
- set_length_minutes (15 Dec 2026): this act's own set when it differs; null = the Call's (the headliner's for the last act of a full bill with `roles`). Set by the venue in the times window
- Every artist on a Booking can see every other `BookingArtist` row on it — that's the "who else is on this bill" view.
- The performing configuration shown (full band vs. individual) reads from `Application.performing_as` / `Application.lineup` via `application_id` — not `ArtistProfile.lineup` — so "who else is on this bill" reflects who's actually playing that gig, not each artist's general profile.

### Message (private per artist, scoped to an Application)
- id, application_id (fk), sender (`venue` | `artist`), body, created_at
- **Who can write first**: the **venue** can message an applicant at any stage, including `pending` (e.g. a quick question before deciding); the artist can reply to that thread. The artist can only *start* a conversation once the Application is `retained`: shortlisting opens the thread both ways. (A venue-initiated Application, from a Recommendation, starts at `retained`, so the same rule applies.)
- Scoped by `application_id`, not `booking_id` — this is what lets a thread start while the Application is `pending` or `retained`, *before* a Booking even exists, and keep going uninterrupted once that Application is accepted (the Application row doesn't change, `BookingArtist.application_id` just starts pointing at it too). Each artist's thread with the venue stays private; Artist A can't see the venue's messages with Artist B even once both are on the same Booking.

### GigChatMessage (the night's group chat, decided 29 Nov 2026)
- id, availability_id (fk), sender_user_id (fk → profiles), sender_artist_id (fk, nullable: null = the venue), body, created_at
- One group chat per Call, next to the private threads: the venue and every act on the bill (`BookingArtist`). It lives on the availability, like the poster, so the venue can open it as soon as one act is confirmed.
- **Who writes**: the venue's first message opens it; acts on the bill write once it's open (`can_write_gig_chat()`); nobody writes on a cancelled Call. An act confirmed later reads the history; an act that drops out is off the bill, so it leaves the chat. Messages can't be edited.
- **GigChatRead**: (availability_id, user_id, last_read_at), set by `mark_gig_chat_read()`; unread = messages from others after it. Each person sees only their own.
- A new message notifies everyone in the chat but the writer (`group_message`), at most once a day per chat: the unread dot and count in Messages carry the rest (review 29 Nov 2026).
- **Name**: the date, then the Call's `title`, or the acts on the lineup with the headliner (last `set_order`) first when there's no title: “Tue 15 Sept · Indie concert”.

### ArtistFollow (artist-to-artist)
- id, follower_artist_id (fk), followee_artist_id (fk), created_at
- Separate from `Follow` (artist → venue) below — different relationship, different purpose. Followed acts are the first suggestions when recommending, but any act on Showtime can be recommended (search) — see `Recommendation`.

### Notification (news, not a to-do)
- id, recipient_user_id (fk → profiles: the signed-in person it's for), kind, availability_id (fk, nullable), application_id (fk, nullable), message_id (fk, nullable), actor_artist_id (fk, nullable: the act it's about), referred_by_artist_id (fk, nullable: who recommended), created_at, read_at (nullable)
- Created by database triggers when something happens (an application, a status change, a venue message, a new or cancelled Call, a recommendation), never through the API, so nobody can send arbitrary notifications. Each person reads and marks only their own (`read_at` is the only column they can change).
- **Both sides**: `group_message` (new messages in a night's group chat, at most one a day per chat, see `GigChatMessage`).
- **Artist kinds**: `shortlisted`, `message` (a venue wrote), `confirmed` (on the bill), `new_call` (a venue they follow posted), `closing_soon` (applications close tomorrow on a Call they could apply to), `proposal` (a venue approved a recommendation, see `Recommendation`), `not_selected`, `cancelled` (a Call they were on or applied to).
- **Venue kinds**: `applied`, `withdrew`, `recommended` (an act on the bill recommended someone), `act_confirmed`, `dropped_out`, `lineup_complete`, `applications_closed`. The panel shows them by day, without category filters (review 28 Nov 2026).
- **News only**: what needs the venue (an act confirmed before the venue, new applications to review, a message to answer) is in Waiting on you, worked out from the data, not stored here (decision 21 Nov 2026). An unread message to the artist appears both here and in Inbox.
- Kept 30 days, then deleted (the screens say so). `read_at` is set by "Mark all as read" (`mark_all_notifications_read()`) or when the person opens what it's about.
- The two deadline kinds and the clean-up come from `run_daily_notifications()`, to schedule once a day with Supabase Cron (service role only); a deadline notice is sent once per person and Call even if the job runs twice. `closing_soon` goes to artists who follow the venue and haven't applied.
### Settings (decided 30 Nov 2026)
- **Profile** (`profiles`): `locale` (`fr` | `en`) and `email_digest` (on by default: one email a day with the news not yet seen, only if there is some). The person updates these two columns only; the role never changes.
- **MutedNotification**: (user_id, kind), one row per notification kind the person turned off. A muted kind is never written (a trigger on `notifications` drops it), so it's in neither Notifications nor the email. Only turned-off kinds are stored, so a new kind starts on. `dropped_out`, `confirmed` and `cancelled` can't be muted (check `always_on`): missing them costs a night. Each person reads, adds and removes only their own.
- **Deleting an account**: `prepare_account_deletion()` first cancels the venue's upcoming Calls (applicants and acts are told) or, for an act, drops out of its upcoming gigs (the venue is told, the Call reopens) and withdraws its open applications. The server then deletes the auth user with the service role, which removes the rest by cascade.
- **Not in Settings**: the venue's and act's own details, contacts for the night included (they're on the profiles).

### Recommendation (a candidate, not yet an Application)
- id, availability_id (fk), recommended_artist_id (fk), recommended_by_artist_id (fk — must already be on that Booking), status: `pending_review` | `approved` | `dismissed`, created_at
- Surfaces to the venue as a candidate for an open slot — nothing artist-facing happens until the venue reviews it. The recommended artist is *not* notified at this stage.
- **On venue approval**, one of two things happens:
  - No existing Application from `recommended_artist_id` on this Availability &#8594; a new Application is created: `initiated_by: venue`, `venue_confirmed: true`, status `retained`, `referred_by_artist_id` set. This is the "proposal" the recommended artist sees and can accept or decline &#8212; they may never have applied at all.
  - An Application already exists (they'd applied on their own) &#8594; no new Application; the existing one just gets `referred_by_artist_id` attached and continues through the normal `pending` &#8594; `retained` &#8594; `accepted` flow untouched.
- **On dismissal**: status `dismissed`, nothing further happens.

### Follow (artist → venue)
- id, artist_id (fk), venue_id (fk), created_at
- Powers the artist's feed — Availabilities from followed venues, filterable by city or style. See `roadmap.md` Phase 2.

### Gig page (a composed view, not a new table)
- Assembled from `Availability` + `Booking` + `BookingArtist` (real rows + derived placeholders) + `VenueProfile` + `ArtistProfile`.
- Shows both sides' info side by side and flags any field either party hasn't filled in yet (e.g. rider not uploaded, soundcheck time not set).
- Visible in two contexts: to everyone already confirmed on it (full detail), and as a preview to an artist considering applying to a reopened slot (who else is already on the bill).

**Why Booking is shared, not one row per artist:** the schedule (soundcheck times, set order, who's on the bill) is information every confirmed artist needs to see about *each other* — that only works as one shared object. Splitting it per artist would mean re-deriving the shared lineup view from scattered rows every time. Messaging stays private per artist by scoping `Message` on `application_id` (one per artist by construction), not by splitting the Booking itself.

### EquipmentTag / GenreTag
- Shared, curated taxonomies (not free text) so filtering/search works cleanly.
- id, slug, label_en, label_fr, category (equipment) — both labels required (French added for equipment on 24 Nov 2026, migration `…_equipment_tags_label_fr.sql`). Keeps venue equipment and artist equipment_needs on the same vocabulary so a future "does this venue meet this artist's rider?" check is just a set comparison.

**EquipmentTag seed list** (10 categories, 44 tags — mirrors the "Backline Equipment - All Categories" reference frame built in the Obra kit Figma file, on the Showtime canvas):

- **PA / Front of House**: Main PA speakers (tops), Subwoofers, Mixing console, Power amplifiers
- **Microphones**: Vocal mic - dynamic, Vocal mic - condenser, Instrument mic - dynamic, Drum mic kit, Wireless mic system
- **DI & Cabling**: DI box - passive, DI box - active, XLR cables, 1/4" instrument cables, Snake / multicore
- **Monitors**: Wedge monitors, In-ear monitor (IEM) system, Side / drum-fill monitor, Separate monitor mix
- **Backline - Amps**: Guitar combo amp, Guitar half/full stack, Bass combo amp, Bass head + cabinet, Keyboard amp
- **Backline - Drums**: Full drum kit, Snare only, Cymbals, Hardware (stands/pedals), Drum throne
- **Backline - Keys**: Keyboard / synth, Digital piano, Keyboard stand, Keyboard bench
- **Stands & Hardware**: Mic stands (boom/straight), Guitar stands, Music stands, Amp stands
- **Stage & Lighting**: Stage risers, Wash / spot lighting, Moving-head lighting, Lighting control (DMX), Haze / fog machine
- **Power & Playback**: Power distribution, Extension cords / power strips, Playback input (aux/CDJ/laptop)

`category` on each row is the bolded group above (e.g. "Microphones") — kept flat rather than a separate lookup table, since 10 categories is small enough to hardcode as an enum alongside the tag list itself.

`GenreTag`'s seed list is still open — revisit separately.

## Relationships

```
User 1—1 VenueProfile        User 1—1 ArtistProfile
VenueProfile 1—N Availability
Availability 1—N Application
Availability 1—1 Booking          (created once the first Application is mutually accepted)
Application 1—1 Message thread    (venue can start it any time, artist once shortlisted; survives into the Booking)
Booking 1—N BookingArtist         (one row per confirmed artist — the lineup)
ArtistProfile 1—N Application
ArtistProfile 1—N BookingArtist
ArtistProfile 1—N Follow          (artist follows a venue)
VenueProfile 1—N Follow
ArtistProfile 1—N ArtistFollow    (artist follows another artist, either direction)
Availability 1—N Recommendation
ArtistProfile 1—N Recommendation  (both as the recommender and the recommended)
ArtistProfile 1—N PastGig         (gigs before Showtime, public once their proof is checked)
Recommendation 0—1 Application    (created only if venue approves and none existed yet)
```

## Schema as built (Phase 0, 21 Nov 2026)

The tables above are written as migrations in `supabase/migrations/` (`…_core_schema.sql`, `…_access_rules.sql`) on the `app` branch. Not applied to the live project yet. Choices made while writing them, beyond the sketch above:

- **Role is chosen once.** `profiles.role` comes from the sign-up form (user metadata) or, for providers that can't pass it, from `choose_role()` on first login. It can't change afterwards.
- **Tags are join tables** (`venue_equipment`, `artist_genres`, `artist_backline_requirements`, `availability_genres`) with foreign keys to `equipment_tags` / `genre_tags`, instead of arrays. Tag labels: `label_en` for equipment, `label_en` + `label_fr` for genres. The 44 equipment tags and 20 genre tags are seeded.
- **Pay** is `pay_type` (`fixed_rate` | `door_split` | `other`) plus `pay_amount` (fixed rate per act, euros) or `door_split_artist_percent` (70 for "70 / 30"). The database requires the field that matches the type.
- **Application note**: the optional "Message to the venue" in the Apply sheet is `applications.note` (500 characters), not a `Message`, because artists can't start a thread while pending.
- **Call status is kept by the database**: it counts the lineup and sets `open` / `partially_filled` / `filled`, including on reopening. The app only ever sets `cancelled`, which can't be undone. Lowering `desired_artist_count` below the number of confirmed acts is refused.
- **Application status only changes through functions**: `apply_to_call`, `withdraw_application`, `shortlist_application`, `decline_application`, `confirm_application`, `review_recommendation`, and the venue's Undo toast: `undo_decline(application, shortlisted)` (back to pending or shortlisted), `undo_shortlist` (back to pending) and `withdraw_offer` (takes back the venue's yes before the act said yes). Each checks who is calling. An Undo works only while the act hasn't answered (no Undo once the act is confirmed) and takes back the notice it sent if it is still unread and under 15 minutes old (12 Dec 2026). `confirm_application` sets the caller's side; when both sides have confirmed it creates the booking if needed, adds the act to the lineup (next in the running order) and refuses with `lineup_full` if no slot is left.
- **Withdrawing** is possible while pending or shortlisted. Re-applying after withdrawing reopens the same application.
- **Dropping out** (`drop_out_of_gig`, decided 23 Nov 2026) is how a confirmed act leaves a gig, any time before its date. A reason and a message are required; the message goes to the venue in that application's thread, and only the venue sees the reason. The act leaves the lineup, so the Call goes back to needing acts and shows in feeds again; the venue sees it in "Waiting on you", the other acts only see an open slot. The application becomes `dropped_out` (kept apart from `withdrawn` in the history), can't be reopened by applying again, and the artist can still reply in that thread. No penalty or public mark on the profile for now.
- **Who sees what**: profiles and listed Calls are visible to every logged-in user; a cancelled Call only to its venue and the artists who applied; an application only to its artist and the Call's venue; the lineup to the venue, the confirmed acts and anyone looking at a Call that still has open slots; messages only to the two sides of that application. Logged-out visitors can browse open Calls (with their genres) and venue profiles, to encourage signing up; they see nothing about artists, applications, lineups or messages.
- **Messages** follow the rule above: the venue can write unless the artist withdrew; the artist can write once shortlisted or confirmed, or reply while pending if the venue wrote first. `read_at` is set by `mark_thread_read()`.

Tested with `npm run test:db`: it runs every migration in PGlite (Postgres in Node) with stubs for Supabase's roles and `auth.uid()`, then checks the rules (286 on 6 Dec 2026) as real users would hit them (who can see, write, shortlist, confirm, message, upload and read files, and who gets which notification). PGlite isn't Supabase, so a final check on a Supabase test project is still worth doing before going live.

- **Files** (`…_storage.sql`): three Supabase Storage buckets, each file stored under its owner's profile id (`<profile id>/<file name>`). `venue-photos` is public (visitors can browse venues), 10 MB images. `artist-photos` is for logged-in users only, 10 MB images. `riders` is private, 20 MB PDFs: readable by the artist and by any venue the artist applied to (and hasn't withdrawn from), or whose proposal the artist said yes to: a proposal alone doesn't open the rider (12 Dec 2026). Only the owner uploads, replaces or deletes. The paths are what `photos` and `technical_rider_path` store.

- **Audience and visitor pay** (`…_audience_and_visitor_pay.sql`, 2 Dec): enum `audience_size`, `artist_profiles.usual_audience`, `availabilities.min_audience`; `anon` reads `availabilities` through a column grant that leaves out the pay columns, so a column added later is hidden from visitors until granted.
- **Application deadline** (`…_application_deadline.sql`, 23 Nov): `applications_close_at` on the Call; `apply_to_call` refuses with `applications_closed` once it has passed.

- **Drum parts and needs per night** (`…_drum_parts_and_needs_per_call.sql`, 28 Nov): the kit split into kick drum, snare drum, toms, cymbals, stands, kick pedal and throne (47 equipment tags), so a drummer says which parts they bring; `application_need_changes` for one night's additions and removals.
- **Settings** (`…_settings.sql`, 30 Nov): `profiles.email_digest`, people can update their `locale` and `email_digest`, `muted_notifications` with the trigger that skips a muted kind, and `prepare_account_deletion()`, as specified in `Settings`.
- **Group chat** (`…_group_chat.sql`, 29 Nov): `gig_chat_messages`, `gig_chat_reads`, `in_gig_chat()`, `can_write_gig_chat()`, `mark_gig_chat_read()` and the `group_message` notification, as specified in `GigChatMessage`.
- **Past gigs with proof** (`…_past_gigs.sql`, 6 Dec): `past_gigs` with its status trigger, access rules and column grants, the private `past-gig-proofs` bucket (the act's own folder only), and the names from `artist_profiles.previous_gigs` moved in as gigs waiting for proof (the column is dropped), as specified in `PastGig`.
- **Profile column grants** (`…_profile_column_grants.sql`, 18 Dec): `venue_profiles` and `artist_profiles` are written only through column grants (what sign-up, the editors and the rider upload write), with caps on photos (20), links (20) and lineup (120), and photo and rider paths kept in the profile's own folder (`paths_in_folder`). The checks are `NOT VALID`, so older rows don't block the migration.
- **Poster** (`…_poster.sql`, 28 Nov): `availabilities.poster_path` and a private `posters` bucket (`<availability id>/<file>`): the venue adds or replaces it, the venue and the acts on the bill read it. Since 15 Dec 2026 the acts on the bill can add posters too, unless the venue switches on `posters_venue_only`. The venue may also switch on `poster_per_act` (each act's poster in `booking_artists.poster_path`, same bucket). With one poster for the night, an act adds it when there's none or replaces one another act added (`poster_added_by`), never the venue's. With one per act, an act adds or replaces its own, even the venue's. Whoever may add a poster may also remove it without replacing it (`remove_call_poster()` for acts, after deleting the file). Acts record a poster through `add_call_poster()`; when replacing, the app deletes the old file first, while the Date still points to it, so nothing is left in the bucket.
- **Lineup per member** (`…_lineup_members.sql`, 28 Nov): `artist_members`, needs with an optional member, `application_members` (who's coming on a Call) and `application_needs()`. The screens still use the instrument-count rows until the member editor is designed (review round).
- **Notifications** (`…_notifications.sql`, 26 Nov): the `notifications` table, the triggers that fill it, "Mark all as read" and the daily job, as specified in `Notification`. Scheduling the daily job in Supabase Cron is still to do once the project is on Supabase.

## Notes for later phases (not MVP)

- **Pay tracking** (planned for sprint 7, decided 14 Dec 2026): per confirmed act on a Booking (on its Application), the amount the venue says it paid, when it marked it paid, when the act confirmed it, and an optional invoice file in a private bucket. Only the venue and that act can read them. No money moves through Showtime.
- **Payments through Showtime** (direction decided 14 Dec 2026, built after validation): a Payment per paid act, tied to the Booking and the Application, with the amount, Showtime's fee, its status and the Stripe ids; Stripe Connect account fields on VenueProfile and ArtistProfile. The act is paid for a service it invoices, not a cachet. It reuses the pay tracking amount. Significant scope add: legal advice first (see `context.md`).
- **Reviews/ratings**: natural post-MVP addition once there's booking history to review against.
