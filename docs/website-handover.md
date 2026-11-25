# Website handover (showtime.baby)

Status on 18 Nov 2026: the pre-launch waitlist site is **live at https://showtime.baby**. It was built and deployed while the repo owner was away, so a few things were set up differently from the normal flow. This file says what exists, where, and what to do next. Read it with `CLAUDE.md` (commands and code map) and `AGENTS.md` (this Next.js version has breaking changes).

## Context: what happened while you were away

Everything below was done with Mía in one working session (17–18 Nov 2026), with a coding agent (Claude Code) doing the hands-on work. In order:

1. **Brand.** The identity moved from the fan silhouette to the **spotlights print**: two stage lights crossing on a black square, pink `#E682B8` on ink `#2B2929`, with a stacked "show / time" lockup. Files: `design-system/brand/poster-showtime/` (print PNG + editable SVG + generator script), `design-system/brand/app-icon/`. The Figma Brand page has a new "Brand · spotlights" guidelines frame.
2. **Primary colour.** Because of the new brand, the app's primary colour changed from violet to the brand pink (**ADR 0010**, accepted). Repo tokens, the generated CSS, Figma variables and Wonder tokens were all updated. Ink stays brand-only in the app.
3. **Venue screens (Wonder, Page 2).** Venue side is designed **desktop-first** (artists stay mobile-first): calendar home, list view, applicant review and Post a Call, reviewed against the Mobbin benchmark. Decisions are in `docs/context.md`.
4. **Data model.** A Call (`Availability`) gained an optional `title`, and its times became `load_in_time`, `doors_time`, `set_length_minutes` (+ optional `end_time`). See `docs/data-model.md`.
5. **Website.** A pre-launch waitlist site was designed (Wonder, page "Website") and built in this repo, then put live on showtime.baby because Mía wanted it up while you were off. **Why it's deployed the unusual way:** the repo is owned by the `Basurita-Bebe` GitHub account, so Vercel's GitHub app (installed from Mía's account) couldn't see it. Instead of waiting, the site was deployed straight from Mía's machine with the Vercel CLI. Connecting Git is the first thing to fix (see "To do").
6. **Email and domain.** Resend set up on `mail.showtime.baby`, `hello@showtime.baby` forwarding, nameservers switched from Namecheap Web Hosting DNS to BasicDNS (there was no hosting in use), Vercel records added.

Points 1–2 are already on `main` (up to the commit "Add the spotlights poster…"). Points 3–6, including the `docs/context.md` and `docs/data-model.md` updates, are on the **`website`** branch.

**The `website` branch also carries app design decisions, not only the site.** The commit "Venue screens: shortlist and messaging rules, Call page, notifications" (21 Nov) only changes docs: shortlisting tells the artist and opens messaging both ways, the venue can message any applicant, each side confirms in either order, plus the venue desktop layout decisions (Calls rail, Call page tabs, "Waiting on you" in the sidebar). When reviewing the PR, read those as product decisions, separate from the website code. Future app-design work will go on its own branch.

## What was built

- Branch **`website`** (pushed to `Basurita-Bebe/SHOW_TIME`, not merged into `main`). It contains:
  - Next.js 16 app at the repo root (Phase 0 of `docs/roadmap.md` has started). Tailwind v4, tokens imported from `design-system/build/globals.css`; brand tokens `color.brand.paper / paper-soft / ink` were added for marketing pages.
  - Three pages in French (default, at `/`) and English (under `/en`): home, artists (`/artistes`, `/en/artists`), venues (`/lieux`, `/en/venues`), plus confirm, unsubscribe, privacy (`/confidentialite`) and legal notice (`/mentions-legales`). Routing: `src/proxy.ts`. Copy: `src/i18n/dictionaries/{fr,en}.json`, source of truth `docs/website-copy.md`.
  - Waitlist: `src/app/actions/waitlist.ts` (server action) → Supabase table `waitlist_signups` → double opt-in email through Resend (`src/lib/confirmation-email.ts`). Unsubscribe deletes the row after a button click (link scanners can't trigger it).
  - Schema: `supabase/migrations/20261118170000_waitlist_signups.sql`. Optional lead details (band/solo, venue role and type, city, country) added in `20261123150000_waitlist_lead_details.sql`, also applied by hand in the SQL editor. If it isn't applied, signups still save, without those details.
- Design source: Wonder file "Showtime", page **Website**. Art direction notes in the commit history; venue app screens are on Page 2.

## Where things live (accounts are Mía's)

| Service | What | Notes |
| --- | --- | --- |
| **Vercel** | Team `showtime` (slug `showtime5`), project **`showtime`** | Production domains: `showtime.baby`, `www.showtime.baby`, `showtime-vert.vercel.app`. **Not connected to Git yet**: deployed with the Vercel CLI from Mía's machine (`npx vercel deploy --prod`). |
| **Supabase** | Org `showtime`, project ref **`ptpbsbxdthmvyzhxopvg`**, region Paris (eu-west-3) | Project settings: Data API on, *automatic grants to new tables OFF*, *automatic RLS ON*. The migration was applied **by hand in the SQL editor**, not with the Supabase CLI. |
| **Resend** | Domain **`mail.showtime.baby`**, region Ireland (eu-west-1), verified | One API key `showtime-website`: sending access only, limited to `mail.showtime.baby`. Click/open tracking off. |
| **Namecheap** | Domain `showtime.baby`, nameservers **Namecheap BasicDNS** | Email forwarding: `hello@showtime.baby` → Mía's Gmail. |

### Environment variables (Vercel, Production)

Names only; values are in Vercel, never in the repo. Local dev uses `.env.local` (git-ignored); template in `.env.example`.

- `SUPABASE_URL`: project URL
- `SUPABASE_SECRET_KEY`: Supabase **secret** key (`sb_secret_…`), server only, bypasses RLS
- `RESEND_API_KEY`: the sending-only key above
- `EMAIL_FROM`: `Showtime <bonjour@mail.showtime.baby>`
- `NEXT_PUBLIC_SITE_URL`: `https://showtime.baby` (used in email links)

### DNS records at Namecheap (Advanced DNS)

| Type | Host | Value | For |
| --- | --- | --- | --- |
| A | `@` | `216.198.79.1` | Vercel |
| CNAME | `www` | `eae89de1561b3682.vercel-dns-017.com.` | Vercel |
| TXT | `resend._domainkey.mail` | DKIM key from Resend | Resend |
| CNAME | `rsend.mail` | `rsend-euw1.forge.rmta.net.` | Resend (SPF) |
| CNAME | `send.mail` | `send.forge.rmta.net.` | Resend (bounces) |
| TXT | `_dmarc` | `v=DMARC1; p=none;` | Email deliverability |
| (auto) | `@` | MX + SPF from Namecheap email forwarding | `hello@` forward |

### Database security model

`waitlist_signups` has RLS on, **no policies**, and **no grants to `anon` / `authenticated`**, so the browser can't read or write it even with the publishable key. Only `service_role` (the secret key, used server-side) has `select, insert, update, delete`. That grant is needed because the project doesn't auto-grant new tables; it's in the migration.

## To do, in order

1. **Review and merge** `website` into `main` (open a PR from `website`). Nothing on `main` was changed.
2. **Deploys (updated 24 Nov 2026).** The repo now lives in the **`SHOWTIME-BABY`** GitHub organisation (`git@github.com:SHOWTIME-BABY/SHOW_TIME.git`). Vercel's free plan can't connect to a private organisation repo, so deploys run from GitHub Actions (`.github/workflows/vercel-deploy.yml`, on `website` and `app`): pushes to `website` go to showtime.baby, other branches get preview URLs. The Vercel GitHub app is installed on the organisation for `SHOW_TIME` only, unused until Pro. When `website` is merged into `main`, change `PRODUCTION_BRANCH` in the workflow to `main`. When Showtime operates commercially: upgrade Vercel to Pro, connect the repo in Vercel → Settings → Git, delete the workflow (decision in `docs/context.md`). Stop deploying from the CLI.
3. **Bring the Supabase migration under the CLI**, if you use it: `supabase link --project-ref ptpbsbxdthmvyzhxopvg`, then mark the existing migration as already applied (`supabase migration repair --status applied 20261118170000`) so it isn't run twice.
4. **Check the Resend key**: during setup a key was briefly exposed and should have been replaced. Confirm in Resend → API keys that only one `showtime-website` key exists, created after 18 Nov 2026 17:00 UTC; if in doubt, rotate it and update `RESEND_API_KEY` in Vercel (then redeploy).
5. **Turn on 2FA** on the Vercel account (it holds the production secrets).

## Editing the website text (no code)

All the site's text (French and English) is in a sheet, **Showtime Website Text** (https://claude.ai/artifact/LwZufneSDPJnXAWQPGcJfy): one row per text, columns *Where on the site*, *Français*, *English*, *Key*. Mía edits it there. To publish, the rows are read from the sheet as `[key, fr, en]` and applied with:

```bash
node scripts/apply-site-text.mjs rows.json
```

It only changes existing texts (never adds or removes keys), prints every change, and warns about a missing translation or a text much longer than before. Then review the diff, build and deploy as usual. Legal pages and page structure stay in code on purpose.

## Backend started on the `app` branch (21 Nov 2026)

Because your time is short, the Phase 0 database was written with Mía on a separate branch, **`app`**, started from `website` (it needs the Next.js setup that's only there). **Nothing is applied to the live Supabase project.** Please review it after `website`:

- `supabase/migrations/20261121120000_core_schema.sql`: every table from `docs/data-model.md`, 44 equipment tags seeded (genres empty until the list is decided).
- `supabase/migrations/20261121120100_access_rules.sql`: RLS on every table, and the booking loop as `SECURITY DEFINER` functions (apply, shortlist, decline/undo, confirm by both sides, withdraw, recommendations). Application status never changes through direct updates. Logged-out visitors can browse open Calls and venues only.
- `supabase/migrations/20261121120200_storage.sql`: buckets `venue-photos` (public), `artist-photos` (logged-in), `riders` (artist + venues they applied to), owner writes by folder.
- `supabase/tests/access-rules.test.mjs`, run with `npm run test:db`: applies every migration in PGlite with stubs for Supabase roles, `auth.uid()` and storage, and checks 93 rules. All pass. Please also run the migrations once on a Supabase **test** project before production.
- The choices made are listed in `docs/data-model.md` → "Schema as built". The parts most worth a second pair of eyes: the RLS policies and the `SECURITY DEFINER` functions (search_path, caller checks), and the grants (this project doesn't auto-grant).

Merge order: `website` into `main` first, then open the PR for `app` against `main`.

## How to check it works

- `npm run dev` with a filled `.env.local`, or use production.
- Sign up on `/artistes` with `delivered@resend.dev` (Resend's test inbox): the page shows "Lien de confirmation envoyé", a row appears in `waitlist_signups` (role `artist`, locale `fr`), Resend → Emails shows "Delivered". Delete the test row afterwards.
- An English browser opening `/` is redirected to `/en`; the FR/EN switch sets a cookie and stops the redirect.
- `npm run lint` and `npm run build` must pass. Don't run `build` while `dev` is running (both write to `.next/`).

## Decisions and constraints worth knowing

- French copy: *vous* on home and venues pages, *tu* on the artists page; general mentions say "salles et bars", short labels say "Salles", never "petits lieux". See `docs/website-copy.md`.
- Legal pages name Mía Chávez Ruz as a private, non-professional publisher (address withheld under LCEN art. 6-III-2). **If Showtime becomes a business**, update `src/app/[lang]/legal/page.tsx` and the controller in `privacy/page.tsx` with the company's details.
- Photos: `public/photos/at-the-mic.jpg` (credit Safe and Sound, used with permission) and `public/photos/bass-in-the-haze.jpg` (Pexels licence). Credits are in the footer and legal notice.
- Analytics: Vercel Analytics, cookieless, so there's no cookie banner. Adding any cookie-based tool would need a consent banner.
