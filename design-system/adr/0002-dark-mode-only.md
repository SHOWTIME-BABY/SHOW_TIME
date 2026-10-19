# 0002 — Ship dark mode only, light mode later

- Status: Accepted
- Date: 2026-10-19
- Decided by: Mía Chávez Ruz

## Context

All 13 existing tokens are dark-mode values, and CLAUDE.md already describes the front end as "dark-mode-first". A light mode doubles the semantic colour work and the contrast checks before any screen is built.

## Decision

Showtime ships in dark mode only for now. Light mode is planned, not scheduled.

## Consequences

- Semantic token names must never mention a mode (no `dark`, `light` in names), so a light mode can be added later by adding a second set of values, without renaming anything.
- In shadcn/ui's `globals.css`, the dark values go in `:root` for now; when light mode arrives, they move to `.dark` and light values take `:root`.
- Contrast is checked against the dark surfaces only until then.
