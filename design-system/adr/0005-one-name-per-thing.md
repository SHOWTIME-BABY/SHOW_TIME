# 0005 — One name per thing, converted mechanically

- Status: Accepted
- Date: 2026-11-16
- Decided by: Mía Chávez Ruz

## Context

The docs used several words for related objects: Availability, Call, slot and gig. The status tokens were named `status.slot.*` while the data model calls the object `Availability`, and ADR 0004 spoke of a "gig card". Status values are stored in snake_case (`partially_filled`) while token names used kebab-case (`partially-filled`), with no written rule linking them. The reference radius scale used t-shirt names with gaps (`none`, `sm`, `lg`, `full`, no `md`).

The Skello case study (Oct 2026) showed what this costs: names must survive the trip from design to JSON, CSS, component code and agent metadata without a lookup table, or agents and new developers guess.

## Decision

1. **Glossary.** `docs/glossary.md` gives each thing one code name and one UI label. Code, tokens and components use the data-model name (`Availability`, `Application`, `Booking`); screens use the UI label (Call, Application / Candidature, Gig).
2. **Status tokens follow the entity:** `color.status.slot.*` becomes `color.status.availability.*`.
3. **Mechanical conversion, no lookup table.** One token name, three spellings: JSON `color.text.muted` = CSS `--st-color-text-muted` = Tailwind `text-muted-foreground` or a Showtime utility (ADR 0008). A stored status value converts by replacing `_` with `-`: `partially_filled` → `color.status.availability.partially-filled`. Components take the stored value as their prop (`<StatusBadge status="partially_filled" />`).
4. **Semantic names read "what is styled → which one → state":** `color.text.error`, `color.action.primary.hover`. A state is its own level, so a token that will have states ends in `.default` (`color.action.primary.default`): in DTCG a name can't be both a value and a group.
5. **Reference tokens are named by value, one logic per family:** `space.N` = N × 4px, `radius.N` = N px (`radius.6`, `radius.10`), `font.size.100–800` = steps on the type scale, `font.weight.N` = the CSS weight. T-shirt sizes (`sm`, `md`) are for semantic tokens only.

## Consequences

- Renamed: `color.status.slot.*` → `color.status.availability.*`, `color.action.primary` → `color.action.primary.default`, `radius.none/sm/lg` → `radius.0/6/10`. Nothing consumed these names yet, so no code changes.
- The Wonder board's variables need the same renames (see README, Lifecycle).
- Older docs (`context.md`, `roadmap.md`) still use "slot" and "gig" loosely; new docs follow the glossary.
- French UI labels decided 17 Nov 2026: Call = Date, Gig = Concert, Venue = Lieu, slot = place (glossary).
