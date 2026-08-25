# Showtime

A marketplace connecting small/medium venues to artists and bands. Venues post availabilities ("Calls") for a date, artists apply, and once confirmed it becomes a gig page both sides manage together — schedule, lineup, and messaging included.

## Status

Pre-code — this repo currently holds planning docs only. Phase 0 (scaffolding the app) hasn't started yet; see `docs/roadmap.md` for the build order.

## Docs

- [`docs/context.md`](docs/context.md) — concept, decisions log, open questions
- [`docs/data-model.md`](docs/data-model.md) — every entity and field, with reasoning
- [`docs/roadmap.md`](docs/roadmap.md) — stack, component choices, phased build order

If you're an AI coding agent working in this repo, also read `CLAUDE.md`.

## Stack (decided, not yet scaffolded)

Next.js + TypeScript + Tailwind + shadcn/ui, on Supabase (Postgres + Auth + Storage + Row-Level Security), deployed on Vercel. Full reasoning in `docs/roadmap.md`.

## License

MIT — see [`LICENSE`](LICENSE).
