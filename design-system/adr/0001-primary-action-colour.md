# 0001 — Violet is the primary action colour

- Status: Accepted
- Date: 2026-10-19
- Decided by: Mía Chávez Ruz

## Context

The Wonder board's token list said amber (#e8a33d) was for "primary actions, Open status" and violet (#9484f0) for "secondary accent, Filled status". The screens imported from Figma (Feed, Gig page) used violet for the primary action ("Apply now") and the active Feed tab. Tokens and screens disagreed.

## Decision

Violet is the primary action colour. Amber is kept for the Open status only (a slot still accepting applications).

## Alternatives considered

- Amber for primary actions, as the token list said. Rejected: every screen already uses violet, and amber is more useful as a status signal that stands out from actions.

## Consequences

- `color/accent-violet` now carries primary actions; `color/accent-amber` loses them.
- Violet still also marks the confirmed/filled state. Step 3 of the playbook splits this into separate semantic tokens (`color.action.primary`, `color.status.*`) so a status colour can change without changing every button.
- Contrast checked (19 Oct): off-white text (#f3eee1) on violet is 2.7:1 and fails WCAG AA. Violet buttons use dark text (#17141c), which gives 5.9:1.

## Amended by ADR 0009 (17 Nov 2026)

Violet is now Tailwind violet-400 `#a78bfa` with near-black text (`#09090b`, 7.3:1). The decision itself (violet = primary action, dark text on it) stands.

## Amended by ADR 0010 (18 Nov 2026)

The primary action is now the brand pink `#e682b8` (hover `#eea8cd`), with the same near-black text (7.8:1). The rule stands: one accent for the primary action, dark text on it.
