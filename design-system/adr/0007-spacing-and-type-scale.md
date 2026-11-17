# 0007 — Spacing on a 4px unit, a practical type scale

- Status: Accepted
- Date: 2026-11-16
- Decided by: Mía Chávez Ruz

## Context

There were no spacing or type-size tokens, so every screen would pick its own values. Hierarchy has to come from size and weight alone, since Instrument Sans is the only typeface (ADR 0003).

## Decision

**Spacing.** Reference `space.N` = N × 4px (0–16). This matches Tailwind's default spacing unit, so `p-4` is `space.4`. Semantic spacing names what the space is for:

| Token | Value | Use |
| --- | --- | --- |
| `space.inset.sm / md / lg` | 8 / 16 / 24 | padding inside badges, cards, dialogs |
| `space.gap.xs / sm / md / lg / xl` | 4 / 8 / 16 / 32 / 64 | space between items, fields, sections, landing sections |

**Type.** Eight reference sizes: 12, 14, 16, 20, 24, 32, 40, 56px (`font.size.100–800`), roughly a 1.25 ratio rounded to whole pixels. Six semantic roles: caption 12, label 14, body 16, title 20, heading 32, display 56 (landing hero only). Weights by role: regular 400, strong 600, heading 700 (the wordmark's weight). Line heights: 1.15 heading, 1.3 title and labels, 1.5 body.

## Alternatives considered

- A strict modular scale (Major Second, as at Skello). Rejected: Skello's dense tables needed small steps; Showtime is a consumer app with a landing page and needs more contrast between body and headings.

## Consequences

- Tailwind utilities: `p-inset-md`, `gap-md`, `text-body`, `font-strong` (ADR 0008). `gap-*` tokens are meant for gaps between items, not for padding.
- Sizes 24 and 40 have no semantic role yet; they are kept for screens that need an in-between step, and get a role when one does.
- The type scale should be checked on real screens in Wonder and adjusted before the components are built.

## Amended by ADR 0009 (17 Nov 2026)

The type part is replaced: Major Second (×1.125) on 16px, reference sizes 12–56 (`font.size.100–1000`), ordinal roles caption, label, body, `title.sm|md|lg`, `display.sm|lg`, weights regular 400 / title 500 / strong 600. Spacing is unchanged.
