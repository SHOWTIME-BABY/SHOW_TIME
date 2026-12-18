# Showtime — Architecture & Build Roadmap

## Recommended stack

The main constraint shaping this: **you're leading, a junior dev is implementing, and you want to drive front-end work through Wonder.** That points toward a stack that (a) has a huge amount of tutorial/reference material a junior dev can lean on, (b) minimizes hand-rolled backend plumbing, and (c) pairs well with AI-generated React components.

- **Frontend**: Next.js (React) + TypeScript + Tailwind CSS
  - Wonder generates React/Tailwind-shaped components cleanly into this kind of project.
  - Next.js gives you file-based routing and API routes in one place — less for a junior dev to configure.
- **Backend/data**: Supabase (Postgres + Auth + Storage + Row-Level Security)
  - Auth (venue/artist signup, sessions) comes for free.
  - Storage handles venue/artist photos directly.
  - Postgres maps cleanly onto `data-model.md` — real relations, not a NoSQL reshuffle.
  - Row-Level Security lets you enforce "a venue can only edit its own Availability rows" at the database level, which is one less thing the junior dev can get wrong in application code.
  - Generous free tier for an MVP with no revenue yet. Free projects pause after 7 days without activity, so `.github/workflows/supabase-keep-alive.yml` pings the database every 3 days until we move to Pro (decisions log, 3 Dec 2026).
- **Hosting**: Vercel (pairs natively with Next.js, trivial deploy-on-push).
- **Music embeds**: no upload/hosting needed — store a URL and embed via Spotify/SoundCloud's official embed widgets.

This is a deliberately boring, well-documented stack. The goal is to keep the junior dev unblocked without you in the loop on every backend question.

## Suggested repo structure

```
/app                 → Next.js routes (venue dashboard, artist dashboard, calendar, profile pages)
/components           → shared UI components (source of truth once Wonder output is wired in)
/lib                  → Supabase client, auth helpers, shared types
/lib/queries          → typed data-access functions (keeps Supabase calls out of components)
/supabase/migrations  → schema as code, reviewed like any other PR
```

Keeping DB schema in versioned migrations (not hand-edited in the Supabase dashboard) matters once two people are touching the same database.

## Environments: test first, live by migration only

Two Supabase projects, both free, both in Paris (eu-west-3), in the `showtime` organization:

| Project | What it's for | Who points at it |
| --- | --- | --- |
| **`showtime-test`** (ref `dxvcovylmjjnrcqlwpqg`) | Development. Fake accounts, test sign-ups, anything can break. Rebuilt from the migrations if needed. | Everyone's `.env.local` (`npm run dev`) |
| **`showtime`** (ref `ptpbsbxdthmvyzhxopvg`) | **Live.** Holds the real waitlist. | Vercel production, the GitHub secrets (keep-alive) |

The rules (agreed 3 Dec 2026, while Mía builds the backend with Claude and the dev is away):

1. **Test first.** Every change runs against `showtime-test`, and Mía tries it in the browser, before anything touches the live project.
2. **The live project changes only through files in `supabase/migrations/`.** No table, column or access rule is edited by hand in the live dashboard. A migration is applied to the test project first, then to live once it's merged and Mía says go.
3. **One flow per branch.** Each flow (sign-up, a venue's profile, posting a Call…) gets its own branch.
4. **Sign-in and access rules (auth, RLS) wait for the dev's security review** before they go live. Until then the signed-in pages are dev-only (`/dev/…` and `/auth/confirm` answer 404 in production).
5. **Going live is always Mía's call.**

Applying migrations: the projects aren't linked to the Supabase CLI yet, so migrations are pasted into the dashboard's **SQL Editor**. For a brand-new project, `node supabase/scripts/combine-migrations.mjs` writes every migration into one file, `supabase/all-migrations.sql` (git-ignored), to paste once. For a single new migration, paste just that file. Each project's Authentication → URL Configuration lists the addresses it may send people back to (`http://localhost:3000/**` on the test project).

Sign-in (first version, 3 Dec 2026, branch `backend/artist-sign-up`): `src/lib/supabase/server.ts` (as the signed-in person, through RLS), `browser.ts` (uploads), `session.ts` (refreshed in `src/proxy.ts`), the email link and Google land on `src/app/auth/confirm/route.ts`, and the flow is at `/dev/sign-up/fr` (or `/en`). Artists save everything on Finish; venues save each step as they continue (`?step=basics|photos|stage|review`, `venue-page.tsx` / `venue-flow.tsx`), so "Save & exit" keeps what's done. The venue's town and position come from its address (the government's address search, `data.geopf.fr/geocodage`, free, no account); photos go from the browser to `venue-photos/<venue id>/`, and removed ones are deleted; a gear model typed as written is added to `gear_models` as `suggested`. Publish opens the read-back until Post a Call is built. Profiles (branch `backend/profiles`, 6 Dec 2026): `/dev/app/<lang>/profile` is the signed-in person's profile editor (venue or act, by role), saving each changed part as it goes (`src/app/dev/app/actions.ts`, inputs checked in `validate.ts`; photos uploaded from the browser to `venue-photos/<venue id>/` or `artist-photos/<artist id>/`, the rider to `riders/<artist id>/rider.pdf`); `/dev/app/<lang>/profile/view` is the act's own profile; `/dev/app/<lang>/venues/<id>` is the venue page (open to visitors, without pay) and `/dev/app/<lang>/artists/<id>` the act as venues see it (signed in only). Reads are in `venue-data.ts` and `artist-data.ts`, always as whoever is looking, so the access rules decide. No schema change. Google sign-in (test): Google Cloud project `showtime-test` (id `showtime-test-516612`, Mía's Google account), consent screen "Showtime" (External, in testing), web client "Showtime test (Supabase)" whose only redirect URI is `https://dxvcovylmjjnrcqlwpqg.supabase.co/auth/v1/callback`; its Client ID and secret are pasted in the test project's Authentication → Providers → Google, nowhere else. A Google account with the same email as an email-link account becomes the same person (one account, two ways in). The live project gets its own Google client, made the same way, when sign-in goes live. Before sign-in goes live: Google's window should name Showtime rather than the Supabase address (a custom auth domain, or publishing and verifying the consent screen); a failed sign-in (expired link or Google try) should land on the sign-up page with a "try again" message, not on the home page (Supabase sends errors to the Site URL); send Supabase's emails through Resend (custom SMTP, `bonjour@mail.showtime.baby`) with our own French/English templates; the built-in sender is unbranded, slow and limited to a few emails an hour. Also before sign-in goes live (review of #56, 18 Dec 2026): anyone can make Supabase send a sign-in email to any address, through the form or straight through Supabase Auth with the public key, so turn on CAPTCHA protection in the live project's Authentication settings (Cloudflare Turnstile, free) with its widget on the sign-up form, and set the Auth rate limits for emails and sign-ins low; and when the app leaves `/dev/`, `src/proxy.ts` must refresh sessions on the new paths, or people are signed out after an hour.

Past gigs (branch `backend/past-gigs`, 6 Dec 2026): migration `20261206120000_past_gigs.sql` (table `past_gigs`, bucket `past-gig-proofs`, the old `previous_gigs` names moved in). The act adds gigs in the profile editor's L'essentiel and in an optional step after onboarding's Finish; each gig saves on its own (`savePastGig` / `removePastGig` in `src/app/dev/app/actions.ts`), its proof file going from the browser to `past-gig-proofs/<artist id>/`. `/dev/app/<lang>/profile?gig=<id>` opens a gig's sheet (the "Add proof" button on the act's own profile).

Calls (branch `backend/calls`, 7 Dec 2026): migration `20261207120000_one_call_per_night.sql` (one live Call per venue per night). The venue side is `/dev/app/<lang>/calendar` (its Calls, Cancel this night from the List), `/dev/app/<lang>/calendar/post` (Post a Call, `?date=` from an empty day) and `/dev/app/<lang>/calendar/<id>/edit`; writes are `postCalls` / `editCall` / `cancelCall` in `src/app/dev/app/call-actions.ts`, as the venue, through the access rules. The artist side is `/dev/app/<lang>/calls` (feed and calendar view, open to visitors without pay) and `/dev/app/<lang>/calls/<id>` (the Call page); reads are in `call-data.ts`. Applying, browse filters beyond the feed's own chips, and venues browsing acts are next.

### Past gigs check

`scripts/check-past-gigs.mts` checks every gig waiting for it (`status = 'to_check'`): it reads the proof with the service role, asks Claude (Opus 5.5, `@anthropic-ai/sdk`, structured output, web fetch for links, server-side refusal fallback) whether it shows the act at the venue on the date, and saves `valid`, `rejected` with a reason, or `unsure`. Videos, formats Claude doesn't read, proofs it can never read (an odd path, a missing file, a file the API refuses) and partner venues go to `unsure` without asking Claude; only rate limits, outages and lost connections leave a gig for the next run. A verdict is saved only if the gig hasn't changed since it was read. `--dry-run` prints the verdicts and saves nothing. Locally it reads `.env.local` (the test project) and needs Anthropic credentials (`ant auth login`, or `ANTHROPIC_API_KEY`).

How it will run daily: `.github/workflows/check-past-gigs.yml`, a GitHub Actions job (same home as the Supabase keep-alive, so no new service). **Not scheduled yet**: it only runs by hand from the Actions tab, against the test project, dry run by default, once `main` has it and the repository has `TEST_SUPABASE_URL`, `TEST_SUPABASE_SECRET_KEY` and `ANTHROPIC_API_KEY`. Going live, when Mía says so and after the dev's security review: apply the migration to live, add the live secrets, point the job at them and uncomment its `schedule` (04:40 UTC daily). Why not Supabase Cron or an Edge Function: the check is TypeScript with the Anthropic SDK and file reads, which Actions runs as is; a Vercel Cron would run on every production deploy, which is exactly what must not switch on early. Cost: one Claude request per gig with proof, re-checked only when the act changes it. Who settles `unsure`: the team, in the dashboard (Table editor → `past_gigs`, filter `status = unsure`, open the proof in Storage, set `status` and `checked_by = 'team'`); a small admin screen can come later.

## Component libraries — don't hand-roll these

Most screens are fine as custom components (via Wonder or hand-built). Two areas are worth a real library instead, because the edge cases are well-known failure points:

- **Calendar / availability scheduling** — timezones, overlapping slots, and recurring-date logic are where hand-rolled scheduling UI breaks. Use [FullCalendar (React)](https://fullcalendar.io/docs/react) for the calendar view itself, or look at [Cal.com Atoms](https://cal.com/atoms) — Cal.com's product is structurally the same problem (host posts availability → guest books a slot) and its embeddable components may cover more of this than building it fresh. **Decided (26 Nov 2026):** FullCalendar 6 (`@fullcalendar/react` + `daygrid`, 6.1.22), themed in `src/components/showtime/booking-calendar.css`; Cal.com Atoms solve guest-books-a-slot, which isn't Showtime's flow (benchmark venues.md §3).
- **Equipment/genre tag pickers** — these are curated taxonomies, not free text (see `data-model.md`), so they're a multi-select combobox. Use [react-select](https://react-select.com/) rather than a hand-built one — accessible multi-select (keyboard nav, screen readers) is easy to get subtly wrong.
- **Venue address / location display** — a full interactive map is overkill for showing where one venue is; the common mobile pattern (and the one we're using) is a static map thumbnail that opens the device's native Maps app on tap. For the rare screen that does need an actual embedded, interactive map, use [Leaflet](https://leafletjs.com/) + [react-leaflet](https://react-leaflet.js.org/) rendering [OpenStreetMap](https://www.openstreetmap.org/) tiles — free, open source, no API key required, and the largest tutorial/community base of any map library. If OSM's tile-usage policy becomes a concern at production scale, swapping the tile URL for a free-tier provider (MapTiler, Stadia Maps) is a one-line change, not a rewrite. For full independence from any provider's free tier down the line, [MapLibre GL](https://maplibre.org/) + self-hosted [Protomaps](https://protomaps.com/) tiles is the fully-open, zero-rate-limit upgrade path.

Foundationally, build shared UI (dialogs, forms, dropdowns) on [shadcn/ui](https://ui.shadcn.com/) rather than one-offs — it's Tailwind-native, ships as code you own rather than a black-box dependency, and Wonder-generated markup tends to slot into it cleanly.

## How to split the work

- **You**: architecture calls, data model changes, screen designs in Wonder, PR review, anything touching auth/RLS policies (security-sensitive, worth keeping in senior hands early on).
- **Junior dev**: wiring Wonder-generated components to real data, CRUD screens (profile edit, availability post form), calendar UI, list/filter views.
- Keep tickets scoped to one screen or one flow each — e.g. "Venue can post a new availability" is a good ticket size; "build the marketplace" is not.

## Phased build plan

**Phase 0 — Foundation**
- Finalize data model (see `data-model.md`, resolve open questions in `context.md`)
- Set up Next.js + Supabase project, deploy a blank "hello world" to Vercel so the pipeline works end to end on day one
- Auth: signup/login, role selection (venue vs artist)

**Phase 1 — Profiles**
- Venue profile: create/edit, photo upload, equipment tag picker
- Artist profile: create/edit, photo upload, music embed input, genre + equipment-needs tag picker
- Public profile view pages

**Phase 2 — Calendar & discovery**
- Venue: post an Availability (date, genre wanted, pay, notes) on a calendar view
- Artist-facing: browse/filter open Availabilities (by genre, location, date, pay)
- Artist can follow a venue; a feed surfaces Availabilities from followed venues, or filtered by city/style — plus a calendar view as the alternative to the feed
- Venue-facing: browse/filter Artist profiles

**Phase 3 — The booking loop**
- Artist applies to an Availability
- Venue can shortlist an applicant into `retained` (the artist is told they're shortlisted) — opens messaging both ways so either side can ask questions (the venue can already message pending applicants); moving to `accepted` requires both sides to confirm, in either order
- The first Application to reach `accepted` creates a `Booking` (the gig page); a Call needing several acts accepts more Applications onto that same Booking over time
- Gig page shows the shared schedule (soundcheck/set time per artist) and the full lineup, including placeholder slots for artists not yet confirmed if the venue wanted more than are booked so far
- Venue can raise the desired artist count on an already-filled Call — it reopens for applications, still attached to its existing gig page, so a new applicant can see who they'd be sharing the bill with before applying
- An artist already on a Booking can recommend another artist for one of its open slots (via `ArtistFollow`) — the venue triages it as a candidate first; only on approval does it become something the recommended artist actually sees (a proposal, if they hadn't already applied)
- Both sides get a dashboard as their home base, not just the one-shot post/apply screens: Venue (tabs — Availabilities / Bookings / Profile), Artist (tabs — Applications / Bookings / Profile)
- *Progress (12 Dec 2026, sprint 4, test project, branch `claude/backend-booking-loop-c0620b`):* applying (with who's coming and the night's gear changes), withdrawing, the venue's Applicants tab (shortlist, offer, not selected, Undo), both sides confirming, the act's Applications and Gig pages, the venue's Overview (running order, set and soundcheck times, poster, kit request, drop-out notice with its suggestion and « go with fewer »), dropping out and recommending an act all run on real data under `/dev/app/<lang>/`. Still on sample screens: the venue's review of a recommendation.
- *Progress (14 Dec 2026, sprint 5, test project, branch `claude/messaging-real-data`, stacked on sprint 4):* messaging on real data. The venue's Messages tab on a Call (`/dev/app/<lang>/calendar/<id>/messages`, `?application=<id>` opens or starts that act's conversation; Overview's and Applicants' "Message" land there) has each act's private thread, the applicants not written to yet, and the night's group chat; the act's Messages (`/dev/app/<lang>/inbox`, one conversation at `/inbox/<application id>`, the group chat at `/inbox/group-<application id>`) has its threads and the group chats of the nights it plays, linked from the Gig page and Applications. Sending, the venue's Confirm from a thread (every confirm held 5 seconds with « Annuler », and closing the tab meanwhile asks first, as in Applicants), the act's Confirm availability, "Seen" and unread all go through the existing tables and rules (no migration): reads in `src/app/dev/app/messages-data.ts`, writes in `messages-actions.ts`, which insert only `application_id, sender, sender_user_id, body` (and the group chat's own columns), the side always taken from the profile. Replying, or opening a conversation, marks it read. The venue sidebar's « Candidatures » (`/dev/app/<lang>/applicants`) opens the Applicants tab of the next night with applications waiting. Not yet: new messages appear on reload, not live (Supabase Realtime is the next step); the venue's Messages section across every Call (`/dev/messages`) and Notifications are still sample screens; times are in the server's time zone.

**Phase 4 — Polish & validate**
- Notifications (email at minimum: new application, accepted/declined)
- Search/filter refinement
- Get a handful of real venues + artists using it before building anything past this point

**Deferred until validated** (see open questions in `context.md`): payments through Showtime (see "Payments: the direction" below), ratings/reviews, multi-city support. Messaging is in scope for Phase 3 (see above): the venue can message any applicant; the artist can start a thread once shortlisted.

## Backend sprints and pace

The backend is built with Claude, one sprint per session, on the test project. Each sprint is a stacked PR. Nothing goes live until the dev has done a security review and Mía has merged it. The plan is Pro. A week's usage limit resets on Saturday. The 5-hour limit fits about one sprint, so 1 or 2 sprints a day at most. Measured 14 Dec 2026 from the session logs; the page "Backend sprint roadmap" (a Claude artifact) shows the same numbers as charts.

**Built** (share of a week's limit):

| Sprint | What | PR | Share |
|---|---|---|---|
| 1 | Sign-up and onboarding (with the test project setup) | #56 | ~20% |
| 2 | Profiles on real data | #57 | ~9% |
| 2b | Past gigs with proof | #58 | ~6% |
| 3 | Calls: post, edit, cancel, artist feed | #59 | ~6% |
| Round | Save button per section | #60 | ~8% |
| Scan fixes | 16 findings from the 7 Dec scan | #61, #62 | ~8% |
| 4 | Booking loop | #63 | ~11% |
| 5 | Messages and group chat | #64 | ~6% |

**Ahead** (proposal):

| Sprint | What | Estimate |
|---|---|---|
| 6 | Discovery: venues browse acts, acts follow venues, feed by city and style, calendar view | ~10% |
| 7 | Gig page: shared schedule and lineup, more acts on a filled Call, acts recommending acts; pay tracking: after the night the venue enters what it paid each act and marks it paid, the act confirms, and the act's invoice can be attached (no money moves through Showtime) | ~13% |
| 8 | Dashboards for both sides; messages appear without reloading | ~10% |
| 9 | Email notifications: new application, accepted, declined | ~8% |
| 10 | Account settings and account deletion (privacy rules, app stores) | ~8% |
| 11 | Go-live prep: merge the PRs, apply migrations to the live project | ~5% |

**Security scans**:
- A change scan (only the new PRs) uses ~10–15% of a week.
- A complete full scan uses ~75%. The 7 Dec scan used ~59% and stopped after 35 of its 52 researchers. Sprints 2 and 3 and the Save round were in the same week and used the rest.
- Fixing what a scan finds uses ~8–10%.
- Run a change scan every 3 or 4 sprints, and one full scan before go-live in a week of its own: no sprints that week. To make it cheaper, run it at medium effort, limited to sign-in, access rules, uploads and Server Actions.

**Payments: the direction** (decided 14 Dec 2026, after go-live and validation): pay goes through Showtime and Showtime takes a cut. The act is paid for a service it provides (a performance it invoices from its own structure), not as an employee on a cachet. It builds on sprint 7's pay tracking: the amount the venue enters after the night becomes the amount it pays, and Showtime's fee is taken from it. Likely stack: Stripe Connect, with Showtime's fee taken by Stripe on each payment and acts and venues verified by Stripe. About 5 or 6 sprints, plus a full security scan. Before building, two answers are needed: legal advice on paying a performance as a service (see the open question in `context.md`), and what venues and acts would accept as a fee.

**Pace:** plan 3 or 4 sprints a week, or one full scan, never both. Keep ~20% of each week for everything else (social, emails, design).

| Week | Plan |
|---|---|
| 14 → 19 Dec | Sprints 6 and 7, a change scan of sprints 4–7, fixes |
| 19 → 26 Dec | Sprints 8, 9 and 10, a change scan |
| 26 Dec → 2 Jan | Full scan of the whole app, fixes |
| 2 → 9 Jan | The dev's security review, merges, sprint 11, go live |

## Working with Wonder

- Design screen-by-screen in Wonder against the flows above (start with: venue signup → post availability, artist signup → browse & apply).
- Export/generate the React components, then have the junior dev wire them to `/lib/queries` functions rather than hardcoded data — that's the natural handoff point between design output and real functionality.
- Keep a running design-system reference (colors, spacing, component variants) once the first few screens stabilize, so later screens stay consistent without you re-deciding style choices each time.

## Importing shadcn components into Wonder

Wonder can turn a real codebase's components into reusable artboards (`import-component-library` workflow) instead of you rebuilding each shadcn component by hand in every screen. It reads actual code, not shadcn's site, so the order matters — but only one step actually depends on tokens being locked:

1. **Dev scaffolds the Next.js repo and installs components** — `npx shadcn init` + adding Button, Card, Dialog, Combobox, Calendar, etc. This can start immediately on shadcn's default token values; the CSS-variable structure exists regardless of what the values end up being. Doesn't need to wait on Design.
2. **Design locks the token set in parallel** — palette, radius, type (checklist item 01 in the Patch Sheet). Runs alongside step 1, not before it.
3. **Once both are done, import the repo into Wonder** — either connect the GitHub repo to the file (lighter: in-app assistant reads it directly, pulls in the token foundation), or run the full import via an external agent against the local checkout (heavier: one artboard per component per variant, 20–30+ min, gives a complete mirrored library). This is the step that actually needs real token values — importing on defaults means redoing it or hand-editing after.
4. **Design screens by assembling from those artboards** (`assemble-screen-from-components` workflow), rather than generating each primitive from scratch per screen.

Worth doing once, right after Phase 0's scaffold lands and before Phase 1 screen design starts.

## Designing against shadcn/ui

shadcn/ui isn't a design tool — it's code the dev themes, so the leverage is in designing with its vocabulary rather than translating after the fact:

- Browse [the component list](https://ui.shadcn.com/docs/components) before designing a screen — if a piece of UI maps to an existing primitive (Combobox, Dialog, Sheet, Popover…), the dev themes it; if it's invented from scratch, they build new interaction logic. Know which one you're asking for.
- Set Showtime's palette/radius/type once as CSS variables in `globals.css` (shadcn's theming mechanism) rather than per-screen overrides — see [ui.shadcn.com/themes](https://ui.shadcn.com/themes) for previewing token combinations.
- Hand off the states that matter (empty, error, long content, hover/focus) rather than a single static frame — the interactive mechanics already exist in the primitive.
- Name the shadcn component a screen element maps to when handing it off ("this is a Dialog," "this is a multi-select Combobox") — turns a rebuild into a wiring job.
