# Review guide: work since 2f15ec1 (27–29 Nov 2026)

Everything below is uncommitted, waiting for your review. Start the two servers first:

- App previews: `npm run dev`, then the links below on http://localhost:3000
- Storybook: `npm run storybook`, then the links below on http://localhost:6006

Each section says where to look, what to try, and what was decided along the way. Open questions are at the end.

---

## 1. Sign-up, role choice and artist onboarding

**Preview (phone size):** http://localhost:3000/dev/artist-onboarding/en (French: `/fr`)

Walk through it in order: Continue with Google → Continue as an artist → five steps → the end screen. Nothing is saved; the profile Finish would save is printed under the end screen.

- **Sign-up:** Google, or an email link. Try the email field empty: it says what's wrong. The logo is the app icon beside the name (decided 28 Nov: the brand-allowed one).
- **Role choice:** "I play" is picked from the waitlist answer; the line above the button says it can't be changed.
- **Act:** name, band or solo, instrument rows with −/+, "Add an instrument". *This step will change: lineup per member is next (see "Coming next").*
- **City, Genres** (tiles, 1 to 5, the button says "Pick at least 1"), **Music** (paste a Spotify link: it's recognised), **Stage** (must-haves, "See all 44", optional rider PDF).
- **End screen:** "You're in, The Low End." with the open Calls that match your genres.

**Storybook:** Screens / Artist onboarding (Flow, ActNeedsAName, French, SignUpScreen, RoleScreen)

**New components:** Showtime / StepProgress, Showtime / ChoiceCards; ChoiceChips gained a `tile` variant; AppLogo a `size="lg"`.

## 2. Artist profile editor

**Preview:** http://localhost:3000/dev/artist/en/profile/edit (also from Profile → Edit)

- Seven sections, ticked when complete: Basics, Photos, Lineup, Genres (react-select), Music & videos, On stage, Links.
- Change anything: "Saved automatically · just now". Add a link in Links: the profile reaches 100%.
- One "Music & videos" list: YouTube and Vimeo links become videos, the rest music.
- *On a phone the list comes first: that's question 1 in today's round.*

**Storybook:** Screens / Artist profile editor

**Shared pieces:** the lineup, music links and links editors are shared with onboarding and the venue editor (no copies).

## 3. The venue's Call page: Overview and Messages

**Overview:** http://localhost:3000/dev/call/en
**With an act dropping out:** http://localhost:3000/dev/call/en?dropout=1
**Messages:** http://localhost:3000/dev/call/en/messages
(The Applicants tab is the existing http://localhost:3000/dev/applicants/en; the three tabs link to each other.)

- **Running order:** drag a row by its ⠿ handle; or use ⋯ → Move earlier / Move later (keyboard, screen readers). Each slot keeps its time. *Changed on your review: no more arrows.*
- **Before the night** checklist and **What the acts see** (address, load-in note, gear, pay and when, contact for the night). *The poster item is question 2 in today's round.*
- **Drop-out notice** (`?dropout=1`): reason and message, "Confirm Velours", "See the 4 other applicants", "Go with 2 acts", reply.
- **Messages:** Your turn / Their turn / Done, applicants with no messages and Write. Pick "Yes, the kit is yours", Send: Velours moves to Their turn.

**Storybook:** Screens / Venue Call page (Overview, DropOut, French, Messages)

**Shared pieces:** the Call header and tabs are one `CallPageHeader` (Applicants uses it too). ThreadRow shows acts (round) on the venue side.

## 4. The venue page artists see

**Preview (phone size):** http://localhost:3000/dev/artist/en/venue (also from a Call page: tap the venue's name)

- Swipe the photos (the counter follows), Follow, the open Calls, "On stage here" with "Has 4 of your 5 backline needs. Missing: bass combo amp.", recently on stage, the map card (opens Maps), links.

**Storybook:** Screens / Artist venue page

---

## Today's round

http://localhost:6006/?path=/story/review-2026-11-28-round-1--decide

1. Profile editors on a phone: one long page, or a list then one section per screen.
2. "Poster for the night": keep as a reminder, remove, or "Coming soon".
3. Venue notification filters: keep, or remove.

http://localhost:6006/?path=/story/review-2026-11-28-round-2--decide

4. Editing members and their needs: cards with needs, or a list with one member per screen.
5. Who's playing, when applying: a checklist with the night's needs, or chips.

## 5. Lineup per member: the database side

**File:** `supabase/migrations/20261128120000_lineup_members.sql`, tested in `npm run test:db` ("Lineup per member").

- `artist_members`: each member with a name and instruments.
- Needs (`artist_backline_requirements`) get an optional member: no member = the whole act (a PA); a member's needs leave with them.
- `application_members`: who plays a given Call (none = everyone); `application_needs()` gives that Call's needs, so the venue sees only what the members coming need.
- The screens still show instrument rows until round 2 is decided.

## 6. Decided on 28 Nov and applied

- **Phone editors** (round 1): on a phone, the profile editors show the list, then one section per screen. Try http://localhost:3000/dev/artist/en/profile/edit at phone size.
- **Poster** (round 1): on the venue Overview, "Poster for the night" opens a file picker; "What the acts see" says whether there's one. Acts get a Poster section with Download on their Gig page (http://localhost:3000/dev/artist/en/gig/a-boule). Database: `…_poster.sql`.
- **No notification filters** for venues (round 1).
- **Members** (round 2): onboarding's act step and the profile editor's Lineup section are a list of members; tap one to set their name, instruments and needs. Drums suggest each part of the kit (kick drum, snare, toms, cymbals, stands, kick pedal, throne). Database: `…_drum_parts_and_needs_per_call.sql`.
- **Who's playing** (round 2): the Apply sheet ticks everyone by default, with Select all / Deselect all, and the night's needs can be unticked or added. Try "Apply now" on http://localhost:3000/dev/artist/en/call/hasard-postpunk.

## 7. Group chat per night (decided and built 29 Nov)

- **Venue:** the Messages tab pins "Everyone on the bill" above the conversations. http://localhost:3000/dev/call/en/messages shows a started chat; add `?group=new` to see "Start a group chat" before the first message.
- **Artist:** the Inbox pins the group chats of nights you play: http://localhost:3000/dev/artist/en/inbox/group-a-boule. The Gig page has a Group chat section with the last message: http://localhost:3000/dev/artist/en/gig/a-boule.
- Each writer's photo and name start their run of messages; "Night Tram joined the bill" sits between messages; a cancelled night is read-only.
- **Storybook:** Showtime / GroupChat, Screens / Venue Call page (Messages Group Chat, …Not Started), Screens / Artist (Inbox Group Chat).
- **Database:** `…_group_chat.sql`, 15 new tests.

## Coming next (decided 28 Nov)

- **Past gigs with proof:** a table for past gigs and proof, and the daily AI check (direction decided 28 Nov).
- **Venue phone screens:** Gig page, Messages, Thread, List, Waiting on you (Wonder: Venue Mobile …).
- **Wonder** after the 30 Nov reset, on the current plan: import the components, fix the radius tokens, add the app header logo to the brand artboards.
- **Settings:** the list of sections is waiting for your OK, then a round.

## Checks at the time of writing

Type check clean · lint 0 errors (7 old warnings) · 47 components with valid metadata · see the end of the latest run.

## Committing

When you're happy, say "commit" and the work is committed in a few logical commits (onboarding, artist editor, Call page, venue page), staged by file name so the website work from the other chat stays out.

## 8. Decided and applied: Messages after the group chat (29 Nov)

Round http://localhost:6006/?path=/story/review-2026-11-29-round-1--decide, all five accepted:

- **Artist Messages** (http://localhost:3000/dev/artist/en/inbox): one list, newest first; a shortlist to answer shows a pink "Confirm" pill; "Past and closed (n)" at the end opens the rest. Group chats sit in the list with their people's photos.
- **Venue Messages tab** (http://localhost:3000/dev/call/en/messages): applicants with no messages yet as a strip of photos (tap to write), the group chat pinned, then one list with "Confirm" where you must act.
- **Group chat names**: date first, then the night's title, or the acts headliner first ("Tue 15 Sept · Indie concert").
- **"Messages"** instead of "Inbox" everywhere; **"lineup"** instead of "bill" (French: "programmation" instead of "à l'affiche", since "affiche" is the poster).
- **Group chat notifications**: at most one a day per chat.

## 9. Venue phone screens (built 29 Nov)

Open these at phone size (the browser's device toolbar, or Storybook's viewport):

- **Calendar:** http://localhost:3000/dev/calendar/en: top bar with Waiting on you and the bell, tab bar at the bottom; switch to List for the compact counts and rows.
- **A Call:** http://localhost:3000/dev/call/en: "‹ Calendar", the running order with times under each name, "Preview as an act · Edit Call" at the end.
- **Messages, every Call:** http://localhost:3000/dev/messages/en: tap a conversation to open it full screen, the arrow goes back. A Call's own tab works the same: http://localhost:3000/dev/call/en/messages.
- **Waiting on you:** the checklist icon in the top bar opens it full screen.
- **Storybook:** Showtime / WaitingOnYou (PhoneFullScreen), Screens / Venue Call page (MessagesPhone).
- **Wonder to update after the reset:** the Venue Mobile Messages artboard still says "Inbox" and groups by turn.


## 10. Settings (designed in Wonder, approved and built 30 Nov)

- **Venue:** http://localhost:3000/dev/settings/en (or /fr): Account, Notifications and Your data on one page, the section list on the left from desktop width. Turn a switch off and the count in the list changes. "Delete…" opens the confirmation: type "La Dame de Canton" to enable the red button. On a phone, Settings is the gear in the top bar on the Venue tab.
- **Artist:** http://localhost:3000/dev/artist/en/settings (the gear on Profile), then Notifications and Venues you follow on their own screens.
- **Storybook:** Screens / Settings, Showtime / SettingsRow, Showtime / DeleteAccountDialog, Primitives / Switch.
- **Database:** `…_settings.sql` (237 DB tests). Nothing is saved from the screens yet: that comes with sign-in.
- **Wonder updated (1 Dec):** Supersonic and the other real venues that aren't partners (Le Pop-Up du Label, Petit Bain, La Boule Noire, Les Disquaires, La Mécanique Ondulatoire, Le Hasard Ludique) are renamed on every artboard, as in the code; "Inbox" is "Messages", "bill" is "lineup"; Venue Mobile Messages and Venue Desktop Gig Messages follow the 29 Nov decisions (one list, group chat pinned, "Confirm" pill); radius tokens match the code (controls 12, cards 16).

## 11. After the venue interviews (built 2 Dec)

- **Audience:** the act's usual audience in the profile editor (http://localhost:3000/dev/artist/en/profile/edit, Basics), the Call's minimum in Post a Call (http://localhost:3000/dev/post-call/en, Lineup), the "Usual audience" tile and fit row in Review applicants (http://localhost:3000/dev/applicants/en), the line on the artist's Call page (http://localhost:3000/dev/artist/en/call/supersonic-indie). Below the minimum warns, never blocks.
- **Pay hidden from logged-out visitors:** Storybook Showtime / AvailabilityCard, "Pay hidden for visitors" and "Row pay hidden". There's no logged-out feed yet; the database already hides the pay columns from visitors.
- **Decided 3 Dec, built:** videos first in Review applicants (http://localhost:3000/dev/applicants/en, Kiko & the Tides); the comm kit per act on the Call's Overview (http://localhost:3000/dev/call/en, "Comm kit" on each act; The Low End is missing a bio and links, so "Ask The Low End to add it" shows). Storybook: Screens / Venue Call page, "Comm Kit Missing".
- **Review rounds:** each proposal now asks "Go with" (an option, the proposal, the current look, none of these, later), then "As shown" or "With changes".
- **Database:** `…_audience_and_visitor_pay.sql` (245 DB tests). Research behind it: `docs/research/insights.md`.
