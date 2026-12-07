# Showtime design system

The source of truth for Showtime's design decisions. The repo wins every disagreement with the Wonder board.

## Layout

```
design-system/
  tokens/
    legacy.json          v0: the 13 tokens from the Wonder board, kept for history
    reference/           layer 1, options: raw values with no meaning (zinc.950, radius.6, space.4)
    semantic/dark.json   layer 2, decisions: what each value is for (bg.surface, status.availability.open)
  scripts/build-tokens.mjs
  build/globals.css      GENERATED, never edited by hand
  adr/                   decision records (why each choice was made)
  metadata/index.json    GENERATED: every component for agents to scan (npm run check:meta)
```

Component tokens (layer 3) are added only when a component needs to differ from the semantic default.

## Components (in the app)

- `src/components/ui/`: shadcn/ui primitives (Button, Input, Textarea, Label, Dialog, Sheet, Popover, Dropdown Menu, Tabs, Badge, Toggle, Toggle Group, Command), added with `npx shadcn@latest add <name>` (config in `components.json`). They read shadcn's variables, which the build maps onto the semantic tokens. Edits to the generated files: the destructive Button and Badge use `text-destructive-foreground` (ADR 0008). After adding one, check its imports say `@/lib/utils` (the CLI once wrote `"cn"`).
- `src/components/showtime/`: Showtime's own components, built with the Phase 1 screens that need them. So far: `StatusBadge` (ADR 0004), `StepList` (the setup step list), `ChoiceChips` (pill choices: one, or several with a max), `Field` and `CountedTextarea` (label, hint or error, character count), `PhotoGrid` (ordered photos, cover first, reorder by drag or menu), `EquipmentChecklist` (grouped equipment ticks), `GearDetailsSheet` (optional model, quantity, note and photo under a ticked item), `VenuePreview` (the profile as artists see it, phone width), `NumberStepper` (−/+ count), `GenreSelect` (react-select genre picker with popular quick-adds), `AvailabilityCard` (a Call as artists see it), `SectionNav` (a profile editor's sections, with a dot for unsaved changes), `SaveActions` and `UnsavedChangesDialog` (saving an editor with a button: per section, as the profile editors do since 7 Dec 2026, or with one bar; and asking before leaving changes unsaved; state in `useSectionSave`, `section-save.ts`).
- Showtime sizes are set once on the primitives, from the Wonder screens: `Input` is 48px with the surface fill and 16px text, `Textarea` the same, `Button size="lg"` is the main action: 48px with 16px text on phones, 40px with 14px text from `md` up (Mía, review round 1, 24 Nov 2026).
- Screens: `src/components/<screen>/` (so far `venue-onboarding/`: all four steps), with their FR/EN copy in `src/i18n/app/`. Until sign-in exists they're previewed under `/dev/` with sample data (`/dev/venue-onboarding/en`, then `/photos`, `/stage`, `/review`; Post a Call at `/dev/post-call/en`, inside the venue app frame `src/components/venue-app/`).
- **Metadata for agents** (ADR 0011): every component has a `.meta.ts` beside it (props, variants with a purpose each, relationships and accessibility, token utilities, when to use it and anti-patterns, with the sources of each rule). `npm run check:meta` validates them all and rebuilds `design-system/metadata/index.json`, which agents read first. The contract is `src/components/meta.types.ts`.
- **Storybook** (added 24 Nov 2026): every component and screen state is a story next to its component (`*.stories.tsx`). `npm run storybook` opens it on http://localhost:6006; `npm run test:components` runs every story as a test in Chromium, with the accessibility checks (axe: labels, contrast, roles) failing the run on any violation, plus the `play` interaction tests. Storybook builds with Vite, so `.storybook/main.ts` adds Tailwind's Vite plugin (the app uses a Turbopack loader), and `.storybook/preview.tsx` loads `globals.css`, Instrument Sans and the `dark` class like the app does. `@storybook/addon-mcp` lets coding agents list components and read their stories.
- New component or state = a new story in the same change. Primitives sit under `Primitives/`, Showtime's own under `Showtime/`, screens under `Screens/`. Add a `play` only when it proves something the render doesn't (an interaction, a state, a portal); use the `canvas` and `userEvent` the play function receives. `Primitives/Button` → `CssCheck` asserts real computed values (pink, 8px, the lg height, Instrument Sans): if it fails, the preview stopped loading Showtime's CSS and every other story is unreliable. Wait (`waitFor`) for anything that animates in or out. If a story file created while Storybook runs shows unstyled pieces, restart Storybook: its Tailwind doesn't pick up classes from new files until then.
- **Docs pages** (added 25 Nov 2026): every component's first entry in Storybook is a Docs page laid out like IBM Carbon and Shopify Polaris: overview with the live component and its import, when to use, variants, examples, do's and don'ts, accessibility, props, design tokens with swatches, behaviour and related components, sources. It is built from the component's `.meta.ts` by `src/storybook/component-docs.tsx` (in `src/` so Tailwind sees its classes), so people and agents read the same rules: fix a page by fixing the metadata. Screens and review rounds, which have no metadata, get a plain page with all their examples.
- **Design review rounds** (`Review/` in Storybook, `src/design-review/`): when the agent has visual choices for Mía to decide, it writes a round showing each before and after with the real components; she picks Accept / Later / Reject, adds notes and copies the decisions back into the chat. See `CLAUDE.md`.
- Gallery: `/dev/components` (`src/app/dev/`), an older one-page view in the app itself. Dev only, a 404 in production. Storybook is now the reference; the gallery can go once nobody uses it.
- The app's pages carry the `dark` class (ADR 0002): shadcn's `dark:` styles apply there, and the pink website, which has none, is unaffected Under `dark`, borders default to the border token (shadcn expects it; Tailwind v4 uses the text colour).

## Rules

- Screens and components use semantic tokens only, never reference tokens or raw values.
- Every semantic token aliases a reference token and has a `$description`. The build refuses anything else.
- Names describe function, never appearance: `action.primary`, not `violet`.
- No mode in a name (`dark`, `light`): Showtime is dark-only for now (ADR 0002), and a light mode will add `semantic/light.json` with the same names.
- Status names match `docs/data-model.md` exactly, with `_` written as `-` (ADR 0004, 0005).
- One name per thing: code and tokens use the data-model names in `docs/glossary.md` (ADR 0005).
- Names read "what is styled → which one → state" (`color.action.primary.hover`). Reference tokens are named by value (`space.4`, `radius.6`, `font.size.300`).
- Components use Tailwind utilities only: shadcn's names for shadcn primitives, Showtime's (`text-error`, `p-inset-md`, `text-body`) for the rest. Never `var(--st-*)` or raw values (ADR 0008).

## Build

```
node design-system/scripts/build-tokens.mjs
```

No dependencies. It resolves aliases, writes `build/globals.css` with the Showtime variables (prefixed `--st-`), the variables shadcn/ui reads (`--background`, `--primary`, ...) and the Tailwind v4 `@theme` block. It also checks WCAG AA contrast (4.5:1) for every text and status colour against the backgrounds it sits on, and fails if one drops below.

When the Next.js app is scaffolded (Phase 0), point the script's output at `app/globals.css`, or import the generated file from it.

## Lifecycle

| Question | Answer |
| --- | --- |
| Who creates tokens? | Mía, in these JSON files |
| Where are they stored? | Here, in the repo |
| How are they transformed? | `build-tokens.mjs` → CSS for the app; the Wonder board's variables are updated to match by hand or through the Wonder connector |
| Who consumes them? | shadcn/ui components, the developer, coding agents, the Wonder board |
| When does JSON become platform-specific? | Only at build time |

## Screen references (outside the repo)

The Mobbin benchmark (Nov 2026) is a reference library, not source code, so it lives outside git to keep the repo light: `~/Documents/Showtime-references/mobbin-benchmark-2026-11/`. Open it when designing a screen:

- `artists.md` (artist side, landing page, empty states) and `venues.md` (venue side), each ending with a top 10 of design decisions
- `annotations.md`: 351 numbered notes on the screenshots (violet = UI element, amber = UX interaction); annotated copies in `annotated/`
- `log.tsv`: every reference with its Mobbin id

When a screen adopts a pattern from it, record the decision in the repo (ADR or `docs/`), not just in the benchmark.

## Known gaps

- Reference colours have single steps (e.g. `pink.400`), not full ramps yet.
- No shadow, motion or z-index tokens yet.
- The type scale (ADR 0009) comes from Mía's screens; check it on the landing page once one exists.
- The Wonder board's tokens match the repo (synced 17 Nov 2026, `/` in place of `.`: `color/bg/page`). It still holds three unused font tokens from its template (`font/body` Work Sans, `font/display` Fraunces, `font/mono` IBM Plex Mono) that contradict ADR 0003, plus Wonder's built-in `tw-raw/*`, `alpha/*` and `shadcn colors/*` sets.
- The gap names `xs`..`xl` share Tailwind's size names. The build gives `max-w-xs`..`max-w-xl` their usual widths back, but `w-sm`, `h-md`, `size-lg` and the like still mean the gap values (8px, 16px, 32px). Use numbers or fractions for widths and heights.
- Radius (24 Nov 2026, design review rounds 2 and 3): controls are 12px (`radius.control` = shadcn's `rounded-md`), cards, dialogs, sheets and the tab strip 16px (`radius.card` = `rounded-lg`/`rounded-card`), items inside a control-sized box 8px (`rounded-sm`), chips and badges pills. Rule: a container is always at least as round as what's inside it.
- `ink.900` (the brand's print black) is brand-only: no UI role (ADR 0010).
