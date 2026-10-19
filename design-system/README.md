# Showtime design system

The source of truth for Showtime's design decisions. The repo wins every disagreement with the Wonder board.

## Layout

```
design-system/
  tokens/
    legacy.json          v0: the 13 tokens from the Wonder board, kept for history
    reference/           layer 1, options: raw values with no meaning (plum.950, radius.sm)
    semantic/dark.json   layer 2, decisions: what each value is for (bg.surface, status.slot.open)
  scripts/build-tokens.mjs
  build/globals.css      GENERATED, never edited by hand
  adr/                   decision records (why each choice was made)
```

Component tokens (layer 3) are added only when a component needs to differ from the semantic default.

## Rules

- Screens and components use semantic tokens only, never reference tokens or raw values.
- Every semantic token aliases a reference token and has a `$description`. The build refuses anything else.
- Names describe function, never appearance: `action.primary`, not `violet`.
- No mode in a name (`dark`, `light`): Showtime is dark-only for now (ADR 0002), and a light mode will add `semantic/light.json` with the same names.
- Status names match `docs/data-model.md` exactly (ADR 0004).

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

## Known gaps

- No error, success or warning colours yet, so shadcn's `--destructive` is not mapped.
- No spacing, type-size, shadow or motion tokens yet (playbook Step 4).
- Reference colours have single steps (e.g. `violet.400`), not full ramps yet.
