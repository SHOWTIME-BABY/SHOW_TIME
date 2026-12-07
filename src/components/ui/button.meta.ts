import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Button",
    layer: "primitive",
    category: "atoms",
    type: "interactive",
    description: "shadcn/ui Button themed by Showtime's tokens. Every action that isn't navigation.",
    path: "src/components/ui/button.tsx",
    exports: ["Button", "buttonVariants"],
    story: "Primitives/Button",
  },

  props: {
    variant: { type: '"default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | "overlay"', default: "default", description: "Visual weight; see variants.purpose." },
    size: { type: '"default" | "xs" | "sm" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon-lg"', default: "default", description: "lg is the screens' main action (48px on phones, 40px from md up)." },
    asChild: { type: "boolean", default: "false", description: "Render the child (a Next <Link>) with button styles." },
    type: { type: '"button" | "submit"', description: "Use submit in forms." },
    disabled: { type: "boolean", description: "Avoid on the main action of a form: let the user press it and show what's missing." },
  },

  variants: {
    axes: {
      variant: ["default", "secondary", "outline", "ghost", "link", "destructive", "overlay"],
      size: ["default", "xs", "sm", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"],
    },
    purpose: {
      "variant.default": "The one main action of a screen or dialog (pink): Post a Call, Continue, Confirm.",
      "variant.secondary": "A second action next to the main one: Save draft.",
      "variant.outline": "Equal-weight actions in a row: Retain, Message.",
      "variant.ghost": "Quiet actions: Not yet, Cancel in a dialog, icon buttons in toolbars.",
      "variant.link": "An action that reads like a link inside text.",
      "variant.destructive": "Actions that remove or cancel something for others: Cancel the Call, Drop out.",
      "variant.overlay": "Icon buttons sitting on a photo (Back and Share over a gig or venue cover): a dark round scrim that reads on any picture. With size=icon and className size-10.",
      "size.default": "Toolbars, rows, dialogs on desktop (36px).",
      "size.xs": "Dense tables only.",
      "size.sm": "Inside cards and rows.",
      "size.lg": "Main action of a full screen or onboarding step: 48px with 16px text on phones (thumbs), 40px with 14px text from tablet width up, so it doesn't outweigh the 48px fields (Mía, review round 1, 24 Nov 2026).",
      "size.icon": "Icon-only, 36px. Needs aria-label.",
      "size.icon-xs": "Icon-only inside dense rows.",
      "size.icon-sm": "Icon-only inside cards.",
      "size.icon-lg": "Icon-only on phones (48px target).",
    },
    invalidCombinations: [
      { axes: { variant: "link", size: "icon" }, reason: "A link-styled icon button has no visible affordance." },
      { axes: { variant: "overlay", size: "default" }, reason: "Text on a scrim over a photo is hard to read; overlay is for icon buttons only." },
      { axes: { variant: "destructive", size: "xs" }, reason: "Destructive actions need a comfortable target and room for a clear label." },
    ],
  },

  relationships: {
    optionalSibling: ["Button"],
    commonPartners: ["DialogFooter", "SheetFooter", "Field forms (type=submit)"],
    triggers: ["onClick", "form submit when type=submit"],
    blocksWhen: [{ when: "disabled", effect: "Not focusable or clickable; announced as dimmed." }],
    role: "<button>, or the child element with asChild (use a Next <Link> for navigation).",
    keyboardSupport: "Tab to focus, Enter/Space to activate. Visible pink focus ring.",
    screenReader: "Name = visible text; icon-only buttons must have aria-label. Icons inside are decorative.",
  },

  tokens: {
    color: {
      "default-bg": "bg-primary",
      "default-text": "text-primary-foreground",
      "secondary-bg": "bg-secondary",
      "ghost-hover": "hover:bg-accent",
      "destructive-bg": "bg-destructive",
      "destructive-text": "text-destructive-foreground",
      "overlay-bg": "bg-scrim",
      "overlay-hover": "hover:bg-scrim-strong",
      "overlay-text": "text-on-scrim",
      focus: "focus-visible:ring-ring/50",
    },
    typography: { "lg-text": "text-body" },
    radius: { box: "rounded-md" },
  },

  aiHints: {
    priority: "high",
    keywords: ["button", "action", "cta", "submit", "continue", "confirm", "cancel", "delete"],
    selectionCriteria: {
      "Main action at the bottom of a step or screen": "variant=default size=lg.",
      "Primary + dismiss pair in a dialog": "default + ghost.",
      "Cancelling a Call, dropping out of a gig": "destructive, inside a confirmation.",
      "Going to another page": "asChild with <Link>, so it stays a link.",
      "Back or Share on top of a cover photo": "variant=overlay size=icon, className size-10.",
    },
    usage: {
      useCases: ["Continue in onboarding", "Post a Call", "Confirm an act", "Apply"],
      commonPatterns: [
        { name: "Dialog footer", composition: "<DialogFooter><DialogClose asChild><Button variant=\"ghost\">Not yet</Button></DialogClose><Button>Confirm</Button></DialogFooter>" },
        { name: "Step submit", composition: "<div className=\"flex justify-end\"><Button type=\"submit\" size=\"lg\">Continue to photos</Button></div>" },
      ],
      antiPatterns: [
        { scenario: "Buttons of different sizes in the same row (Back at default next to Continue at lg).", reason: "They read as unequal in importance for the wrong reason and don't line up; weight comes from the variant, not the size (Mía, review round 2, 24 Nov 2026).", alternative: "Give every button in a row the same size; use outline or ghost for the secondary one." },
        { scenario: "Two variant=default buttons side by side.", reason: "Two pink actions compete; pink means 'the one main action' (ADR 0010).", alternative: "One default, the other secondary, outline or ghost." },
        { scenario: "Disabling Continue until the form is valid.", reason: "The user can't tell what's missing; the onboarding validates on press and focuses the first problem.", alternative: "Keep it enabled; show Field errors on submit." },
        { scenario: "Icon-only button without aria-label.", reason: "No accessible name (axe fails the story).", alternative: "aria-label, or visible text." },
        { scenario: "Button with onClick={() => router.push(…)} for navigation.", reason: "Loses link semantics (open in new tab, prefetch).", alternative: "<Button asChild><Link href=…>…</Link></Button>." },
        { scenario: "Hand-drawing a round button on a photo with bg-black/50 text-white.", reason: "Raw black and white skip the tokens, and each screen drifts (audit, 6 Dec 2026).", alternative: "variant=overlay." },
        { scenario: "Overriding colour with className (bg-red-500).", reason: "Colours come from tokens with checked contrast (ADR 0008).", alternative: "Pick a variant; add a token if a new one is truly needed." },
      ],
    },
  },

  sources: ["design-system/adr/0008-two-vocabularies-in-code.md", "design-system/adr/0010-brand-pink-primary.md", "design-system/README.md (Components)"],
} satisfies ComponentMeta;
