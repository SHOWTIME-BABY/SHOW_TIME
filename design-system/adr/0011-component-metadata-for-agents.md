# 0011 — Every component ships with metadata for coding agents, and a story

- Status: Accepted (24 Nov 2026)
- Date: 2026-11-24
- Decided by: Mía Chávez Ruz

## Context

Most of Showtime's code is written by coding agents from Wonder screens. The rules for using a component (which status label goes with which stored value, when to use chips rather than a combobox, which colours are allowed) were spread over ADRs, the glossary and the Mobbin benchmark, so an agent had to find and re-read them for every screen, or guessed. Nothing checked that a component's usage followed them.

## Decision

1. **A `.meta.ts` file next to every component** in `src/components/ui/` and `src/components/showtime/` (and reusable screen parts), typed by `src/components/meta.types.ts`. It follows the agentic design systems schema: props, variants as axes with a purpose for each value and the combinations that are not allowed, relationships (structure and accessibility), tokens, and hints for agents (when to pick it, and anti-patterns written as scenario / reason / alternative).
2. **Adapted to Showtime:**
   - Tokens are the Tailwind utilities a component uses, not per-component CSS variables (ADR 0008 stays: utilities only).
   - Every file lists its `sources`: the ADRs, docs or benchmark sections its rules come from.
   - No separate package and no barrel files: one import path per component.
3. **`npm run check:meta`** (`design-system/scripts/check-component-meta.mts`, no dependencies) checks every file and fails on:
   - a missing export, story or source file;
   - a variant value without a purpose, or a combination naming undeclared values;
   - empty accessibility fields, or high-priority components without anti-patterns;
   - token utilities that aren't semantic tokens;
   - a component with no metadata.
   It writes `design-system/metadata/index.json`, the short list agents read first; `--check` fails if the index is stale.
4. **Storybook is the visual and behaviour test surface** (added the same day). A new component or state comes with a story; `npm run test:components` runs them with accessibility checks as errors.

## Consequences

- An agent building a screen reads `design-system/metadata/index.json`, then the `.meta.ts` of the candidates, instead of re-deriving the rules from the ADRs.
- When a rule changes (an ADR, the glossary, a benchmark decision), the matching `.meta.ts` files change in the same commit, as the docs already do.
- Metadata is hand-written for now; automate parts only once the patterns are obvious.
- Primitives' metadata was written after the fact and is lighter than Showtime's own components'.
