# 0003 — One typeface: Instrument Sans

- Status: Accepted
- Date: 2026-10-19
- Decided by: Mía Chávez Ruz

## Context

The Wonder board defined three families: Fraunces (headings, venue and artist names), Work Sans (body, buttons) and IBM Plex Mono (status badges, labels, calendar).

## Decision

Instrument Sans is the only typeface. It replaces all three.

## Alternatives considered

- Keep IBM Plex Mono for badges, labels and the calendar. Rejected: tabular figures in Instrument Sans keep numbers aligned without a second family.

## Consequences

- One `font.family.sans` token instead of three.
- Hierarchy comes from size and weight (Step 4.4 type scale), not from switching families.
- Fees, dates, times and calendar numbers use tabular figures (`font-variant-numeric: tabular-nums`). To verify when the font is installed: that Instrument Sans's figures actually align in a column at the sizes used.

## Amended by ADR 0009 (17 Nov 2026)

Instrument Sans stays the typeface for everything except short tags (compensation type and similar), which use Geist Mono (`font.family.mono`) at 12px. Tabular figures still apply to numbers.
