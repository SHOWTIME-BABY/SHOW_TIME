# 0006 — Interaction states and feedback colours

- Status: Accepted
- Date: 2026-11-16
- Decided by: Mía Chávez Ruz

## Context

The first screens (signup, posting a Call, applying) need things the token set didn't have: form errors, success and warning messages, a destructive action (cancel a Call, withdraw an application), disabled controls, and hover and pressed states. shadcn's `--destructive` was left unmapped for this reason.

## Decision

1. **Feedback colours are text colours**, grouped by what they style (`color.text.error | success | warning`, `color.border.error`), not a separate `feedback` group. New reference colours: `red.400` (#ff6b78) and `green.400` (#4cc38a). Warning reuses `amber.400`.
2. **Error and warning never rely on colour alone:** each message has an icon and text (WCAG 1.4.1). This matters most for warning, which shares amber with the open status.
3. **Destructive action:** `color.action.destructive.default` = `red.400`, with dark text (`color.text.on-action`, 6.6:1), like the primary action.
4. **Hover and pressed use state layers:** `color.overlay.hover` and `color.overlay.pressed` (`sand.50` at 6% and 12%) are drawn on top of whatever is underneath, so a selected row that is hovered needs no extra colour (the Skello state-layer technique). The primary action also gets a solid hover, `violet.300`.
5. **Disabled text** uses `plum.600`, 3.3:1 on the page: below AA on purpose, since WCAG exempts disabled controls. The build does not check it.
6. **Badges need no on-status text colour:** filled badges use the status colour at 16% over the surface, with the status colour as text (ADR 0004), so the existing status tokens cover them.

## Consequences

- Every new text colour is checked against the three backgrounds by the build (error 5.4–6.6:1, success 6.8–8.2:1, warning 6.9–8.4:1).
- shadcn's destructive Button writes white text, which would be 2.6:1 on this red. Showtime's Button uses `text-destructive-foreground` instead (ADR 0008).
- `magenta.500` (#ff2fb3, the logo's accent) is added as a reference colour, unused by the UI until a decision gives it a role.

## Amended by ADR 0009 (17 Nov 2026)

State layers are white at 6% / 12% (`white-alpha.6/12`), disabled text is zinc-500 `#71717a`, the primary hover is violet-300 `#c4b5fd`. The rules above are unchanged.

## Amended by ADR 0010 (18 Nov 2026)

The primary hover is pink-300 `#eea8cd`. `magenta.500` and `sand.50` are removed: the fan logo they belonged to was replaced by the spotlights identity.
