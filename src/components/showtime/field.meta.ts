import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Field",
    layer: "showtime",
    category: "molecules",
    type: "container",
    description: "One form field: label, the control, then a hint or an error. Use it around every Input, Textarea, ChoiceChips group or checkbox group.",
    path: "src/components/showtime/field.tsx",
    exports: ["Field", "fieldIds"],
    story: "Showtime/Field",
  },

  props: {
    label: { type: "string", required: true, description: "Visible label. Short; a question is fine ('What kind of place is it?')." },
    htmlFor: { type: "string", description: "id of the single control inside. Required unless `group`." },
    group: { type: "boolean", default: "false", description: "For several controls (chips, checkboxes): renders <fieldset> + <legend>." },
    hint: { type: "string", description: "Help under the control: what it's for, or 'Optional.' with the reason." },
    error: { type: "string", description: "Replaces the hint and is announced. Set it only after the user tried to submit." },
    className: { type: "string", description: "Layout only (grid span)." },
  },

  variants: {
    axes: { kind: ["single-control", "group"], message: ["none", "hint", "error"] },
    purpose: {
      "kind.single-control": "One Input/Textarea: pass htmlFor = the control's id.",
      "kind.group": "Chips or checkboxes: pass group, no htmlFor.",
      "message.none": "Self-explanatory field.",
      "message.hint": "Optional fields (say why it's worth filling) or format help.",
      "message.error": "After a failed submit; the control gets aria-invalid.",
    },
  },

  relationships: {
    mustBeParentOf: ["Input", "Textarea", "CountedTextarea", "ChoiceChips", "checkbox group"],
    requires: ["The control's aria-describedby = fieldIds(id).message when a hint or error is shown."],
    role: "Single control: <div> with <label for>. Group: <fieldset> with <legend>. Error: role=\"alert\".",
    keyboardSupport: "None of its own; clicking the label focuses the control.",
    screenReader: "Label is the control's name; hint/error read as its description; a new error is announced.",
  },

  tokens: {
    color: { hint: "text-muted-foreground", error: "text-error" },
    spacing: { "label-to-control": "gap-sm" },
    typography: { label: "text-label", "label-weight": "font-title", message: "text-caption" },
  },

  aiHints: {
    priority: "high",
    keywords: ["form", "field", "label", "hint", "help text", "error", "validation", "fieldset", "legend"],
    selectionCriteria: {
      "Any labelled form control": "Field with htmlFor.",
      "A set of chips or checkboxes answering one question": "Field with group.",
      "Long free text with a length limit": "Field + CountedTextarea.",
    },
    usage: {
      useCases: ["Venue onboarding forms", "Post a Call", "Profile edit", "Apply sheet"],
      commonPatterns: [
        { name: "Text field with error", composition: "<Field label=… htmlFor=\"x\" error={err}><Input id=\"x\" aria-invalid={!!err} aria-describedby={err ? fieldIds(\"x\").message : undefined} /></Field>" },
        { name: "Chip group", composition: "<Field label=… group><ChoiceChips … /></Field>" },
      ],
      antiPatterns: [
        { scenario: "Placeholder instead of a label.", reason: "Placeholders vanish on typing and aren't reliable names (axe fails the story).", alternative: "Field label; placeholder only for an example answer." },
        { scenario: "Showing errors while the user is still typing the first time.", reason: "Premature errors scold; the onboarding shows them after Continue, then updates live.", alternative: "Track a submitted flag; pass error only after the first submit." },
        { scenario: "Writing 'Optional' without saying why.", reason: "The benchmark decision is to give the reason ('Artists filter by capacity').", alternative: "hint=\"Optional. <why it helps>\"." },
        { scenario: "A red label or a raw colour for errors.", reason: "Error colour is the text-error token with checked contrast.", alternative: "Pass error; Field styles it." },
      ],
    },
  },

  sources: ["design-system/adr/0006-states-and-feedback-colours.md", "~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1 (capacity hint)"],
} satisfies ComponentMeta;
