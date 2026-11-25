# 0010 — The brand pink becomes the primary colour

- Status: Accepted (18 Nov 2026)
- Date: 2026-11-18
- Decided by: Mía Chávez Ruz
- Amends: ADR 0001 (violet = primary action), 0004 (violet status family), 0006 and 0009 (brand-only colours)

## Context

The brand moved from the fan silhouette (cream and magenta `#ff2fb3`) to the spotlights print: two colours only, pink `#E682B8` and ink `#2B2929` (Figma, Brand page, "Brand · spotlights"). The app still uses violet-400 `#a78bfa` for the primary action, the focus ring and the "moving forward" statuses. So the app and the brand don't share any colour: the icon on the home screen is pink, and the screen it opens is violet.

The reference tokens still list `sand.50` and `magenta.500` as "the logo's colours", and neither belongs to the new brand.

## Decision

Swap the reference colour behind violet's roles. No semantic name changes, so no component or screen code changes (ADR 0005, 0008).

| Semantic token | Before | Now |
| --- | --- | --- |
| `color.action.primary.default` | violet.400 `#a78bfa` | **pink.400 `#E682B8`** |
| `color.action.primary.hover` | violet.300 `#c4b5fd` | **pink.300 `#EEA8CD`** (pink mixed 30% toward white) |
| `color.focus.ring` | violet.400 | **pink.400** |
| `color.status.availability.filled` | violet.400 | **pink.400** |
| `color.status.application.retained` | violet.400 | **pink.400** |
| `color.status.application.accepted` | violet.400 | **pink.400** |
| `color.text.on-action` | zinc.950 | unchanged |

Reference layer:
- Add `pink.400` `#E682B8` and `pink.300` `#EEA8CD`. They aren't Tailwind's pink steps, but they're named by lightness on the same 50–950 scale.
- Add `ink.900` `#2B2929` as a brand-only colour for the logo, posters and the app icon. No UI token uses it.
- Remove `violet.300`, `violet.400`, `sand.50` and `magenta.500`. No semantic token would use them any more.

Everything else stays: zinc neutrals, amber for open/pending, red, green, the type scale.

![Violet today vs pink proposal](0010-preview.png)

## Contrast (WCAG AA is 4.5:1)

| Pair | Violet (before) | Pink |
| --- | --- | --- |
| near-black text on primary | 7.3:1 | **7.8:1** |
| near-black text on hover | 10.8:1 | **10.5:1** |
| status colour as text on page `#09090b` | 7.3:1 | **7.8:1** |
| … on surface `#18181b` | 6.5:1 | **7.0:1** |
| … on subtle `#27272a` | 5.5:1 | **5.9:1** |

Pink passes everywhere with slightly more margin than violet, confirmed by the build's contrast check (18 Nov 2026).

## Alternatives considered

- **Pink for actions, violet kept for statuses.** This would separate actions from statuses, as ADR 0001 hoped. Rejected for now: pink and violet are almost the same lightness (1.07:1), so side by side they read as two shades of one colour rather than two signals. They also give the app three accents (pink, violet, amber) when the brand has one.
- **Ink `#2B2929` as the text on pink buttons**, to match the poster. It passes AA (5.7:1), but zinc-950 gives 7.8:1 and matches the rest of the UI. Ink stays brand-only.
- **Ink as a brand background** (`color.bg.brand`, for the splash, onboarding, landing hero and share cards). Rejected by Mía (18 Nov 2026): ink stays brand-only, for the logo, posters and the app icon.
- **Warm the neutrals toward ink.** Not proposed. ADR 0009 chose zinc after a side-by-side comparison, and the print's ink is a brand colour, not a UI surface.

## Consequences

- `tokens/reference/color.json` and `tokens/semantic/dark.json` updated and `build/globals.css` regenerated (18 Nov 2026).
- The Wonder board tokens point at `color/pink/400` and `color/pink/300` (44 elements restyled, checked on the Call feed, Applicant review, Calendar and Applications screens). Its old `color/violet/*`, `color/sand/50` and `color/magenta/500` tokens are unused and can be deleted.
- The Figma variables are updated to match.
- `docs/context.md` (artist calendar dots) and the README now say pink. ADRs 0001, 0004, 0006 and 0009 carry an "Amended by ADR 0010" note.
- Pink now means both "the one thing to do" (the button) and "moving forward" (Lineup complete, Shortlisted, Confirmed), just as violet did. Filled vs outline style and the text label keep them apart (ADR 0004).

## Still to watch

- The brand pink is softer than the old magenta: on near-black it reads warm rather than neon. It held up on the Wonder screens next to photos; check it again on a real phone once the app runs.
