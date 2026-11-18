# 0009 — Match Mía's Figma screens: zinc neutrals, mono tags, a Major Second type scale

- Status: Accepted
- Date: 2026-11-17
- Decided by: Mía Chávez Ruz
- Amends: ADR 0001 (contrast values), 0003 (one typeface), 0006 (disabled and state-layer colours), 0007 (type scale)

## Context

The tokens kept the warm plum and cream of the first Wonder board. Mía's Figma screens (Call feed and Call page, in the Obra kit file) use Tailwind's zinc neutrals, violet-400 for the primary action, Geist Mono for compensation tags, and sizes 12, 14, 16, 18, 22 and 26px, none of which were in the token scale. A copy of the screens recoloured with the plum tokens was compared side by side (17 Nov 2026), and Mía preferred her own version.

## Decision

1. **Neutrals are zinc.** Only the reference layer changes; the semantic names stay. `bg.page` zinc-950 `#09090b`, `bg.surface` zinc-900 `#18181b`, `bg.subtle` zinc-800 `#27272a`, `border.default` zinc-700 `#3f3f46`, `text.muted` zinc-400 `#a1a1aa`, `text.disabled` zinc-500 `#71717a`, `text.on-action` zinc-950. State layers are white at 6% and 12%.
2. **One text colour:** zinc-200 `#e4e4e7`. The screens mixed three whites (`#d4d4d8` body, `#e4e4e7`, `#fafaf9` titles); zinc-200 sits between them: bright enough for titles, softer than pure white for long text on near-black.
3. **Primary action:** violet-400 `#a78bfa`, hover violet-300 `#c4b5fd`, with near-black text (7.3:1).
4. **Mono for tags only:** Geist Mono (`font.family.mono`, Tailwind `font-mono`) for short tags such as the compensation type, at 12px. Never for running text, titles or buttons. Instrument Sans stays the typeface for everything else.
5. **Type scale: Major Second (×1.125) on a 16px base.** The Design Tokens Book (p. 91) recommends low-contrast ratios (Minor or Major Second) for apps and dense content, and stronger ratios for marketing pages; Skello used Major Second for the same reason (Skello ADR-011). Its steps, 14 · 16 · 18 · 20.25 · 22.8 · 25.6 · 32.4, match the sizes Mía chose by eye. Reference sizes: 12, 14, 16, 18, 20, 22, 26, 32, plus 40 and 56 for the landing page only.
6. **Roles are ordinal (Book p. 91), not tied to heading levels:** caption 12, label 14, body 16, `title.sm` 18, `title.md` 22, `title.lg` 26, `display.sm` 32, `display.lg` 56. Weights: regular 400, title 500 (Medium, as in the screens), strong 600. Line heights: body 1.5, title 1.3, display 1.15.
7. **Cream and magenta become brand-only:** `sand.50` (the logo's cream) and `magenta.500` are kept as reference colours for the logo; no UI token uses them.

## Alternatives considered

- Keep plum and cream (warmer, matches the logo's cream). Rejected by Mía after the side-by-side comparison.
- Keep the 1.25 scale of ADR 0007. Rejected: too coarse for a mobile app (it skips 18 and 22, the sizes the screens rely on).
- Use `#fafaf9` for titles and `#d4d4d8` for body (two text tokens). Rejected: the difference was not intended.

## Consequences

- Every contrast pair still passes AA, most with more margin than before (text 11.7–15.7:1, muted 5.8–7.8:1).
- Tailwind utilities renamed: `text-title` → `text-title-sm|md|lg`, `text-heading` → `text-title-lg`, `text-display` → `text-display-sm|lg`, `font-heading` → `font-title`. Nothing used them yet.
- The Figma Foundations page, the Figma variables and the Wonder board tokens are updated to match.
- Mía's screens use 18px Regular for section labels and 26px Medium for screen titles; they now map one to one onto `title.sm` and `title.lg`.

## Amended by ADR 0010 (18 Nov 2026)

Point 3: the primary action is the brand pink `#e682b8`, hover `#eea8cd` (7.8:1 and 10.5:1 with near-black text). Point 7: cream and magenta are removed; the brand colours are now pink and ink `#2b2929`, and ink is brand-only.
