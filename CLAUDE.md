# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status: pre-code

This repo currently holds only planning docs — no application code exists yet. There are no build, lint, or test commands because there's nothing to build yet. Phase 0 in `docs/roadmap.md` (scaffolding the Next.js app) hasn't happened. Once it has, update this file with real dev/build/test commands — don't invent them before then.

## Source of truth

Read these before making any architecture or product decision — they're living docs, not historical notes, and are expected to keep changing as the project evolves:

- **`docs/context.md`** — what Showtime is, the decisions log (with *why*, not just *what*), and open questions still unresolved.
- **`docs/data-model.md`** — every entity and field, with the reasoning behind each relationship. This is the actual spec for the database schema once it's built.
- **`docs/roadmap.md`** — the decided stack, component library choices, and the phased build order (Phase 0–4).

When you make a decision that changes the data model, the stack, or the plan, update the relevant doc in the same commit as the code change — these files are meant to stay current, the same way `docs/data-model.md` was kept in sync with every schema decision during planning.

## What Showtime is

A two-sided marketplace connecting small/medium venues to artists/bands. A venue posts a "Call" (an `Availability`) for a date, optionally wanting multiple acts; artists apply (a `Candidature` / `Application`); once the venue and an artist mutually confirm, it becomes a `Booking` — one shared object per Call, holding the full lineup, not one row per artist. Full detail, including why the Application → Booking flow has a `retained` (shortlist/discuss) stage before final acceptance, is in `docs/data-model.md`.

## Decided stack (see `docs/roadmap.md` for the full reasoning)

- **Frontend**: Next.js + TypeScript + Tailwind CSS + shadcn/ui (themed via CSS variables, dark-mode-first)
- **Backend**: Supabase — Postgres + Auth + Storage, with Row-Level Security enforcing access at the database level, not in application code
- **Hosting**: Vercel
- **Booking calendar UI**: FullCalendar (or Cal.com Atoms) — not hand-rolled, not shadcn's date-picker Calendar (that's for simple date fields only)
- **Tag/multi-select pickers** (equipment, genre): react-select

## Design handoff

Screens are designed in Wonder (a canvas design tool) by the product owner and implemented by the developer. Design tokens (colors, radius, type) are wired through Tailwind config as CSS variables — see `docs/roadmap.md`'s "Token pipeline" and "Designing against shadcn/ui" sections before wiring a new screen's styles.
