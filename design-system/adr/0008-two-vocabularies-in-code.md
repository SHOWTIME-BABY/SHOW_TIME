# 0008 — Which names code uses: shadcn's for primitives, Showtime's for the rest

- Status: Accepted
- Date: 2026-11-16
- Decided by: Mía Chávez Ruz

## Context

The build writes two sets of CSS variables: Showtime's (`--st-*`) and the ones shadcn/ui components read (`--primary`, `--background`, ...). Nothing said which one a component should use, so the same colour could be reached three ways (`--st-color-action-primary-default`, `--primary`, a hex value).

## Decision

1. **Components style themselves through Tailwind utilities only**, never `var(--st-*)` or raw values.
2. **shadcn primitives keep shadcn's names** (`bg-primary`, `text-muted-foreground`, `border-input`). They are mapped onto Showtime's semantic tokens in the build, so theming stays in one place.
3. **Where shadcn has no name, Showtime adds one** in the `@theme` block: status colours (`text-status-availability-open`), feedback (`text-error`, `text-success`, `text-warning`, `border-border-error`), states (`bg-primary-hover`, `bg-overlay-hover`), spacing (`p-inset-md`, `gap-md`), type (`text-body`, `font-strong`) and radius (`rounded-control`, `rounded-card`).
4. **shadcn's destructive Button** is edited once to use `text-destructive-foreground` instead of `text-white`.
5. Reference tokens are never exposed as utilities.

## Consequences

- One way to reach each value: a developer or agent picks the utility, never the variable.
- Adding a Showtime utility is a change to `build-tokens.mjs` (`showtimeTheme` or the loops under it), reviewed like any token change.
