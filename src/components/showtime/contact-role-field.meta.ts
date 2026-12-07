import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ContactRoleField",
    layer: "showtime",
    category: "molecules",
    type: "input",
    description: "A venue contact's role: the usual roles in a dropdown (sound engineer, stage manager, venue manager, booker), then « Other », which opens a text field.",
    path: "src/components/showtime/contact-role-field.tsx",
    exports: ["ContactRoleField"],
    story: "Showtime/ContactRoleField",
  },

  props: {
    id: { type: "string", required: true, description: "The select's id, for <Field htmlFor>. The « Other » text field is `${id}-other`." },
    copy: { type: "ContactRoleCopy", required: true, description: "contactRoleCopy(lang): the roles, « Choose… », « Other » and its field's label and placeholder." },
    value: { type: "string", required: true, description: "The role as stored: a listed role, typed text, or \"\" for none. A saved role not in the list opens as « Other »." },
    onChange: { type: "(role: string) => void", required: true, description: "Called with the role to store (typed text under « Other »)." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    commonPartners: ["Field (label, htmlFor = id)"],
    requires: ["A Field label pointing at id, so the select has a name."],
    triggers: ["onChange"],
    role: "A native select, plus a text input when « Other » is picked.",
    keyboardSupport: "The browser's select: arrows and typing pick a role; Tab moves to the « Other » field when it's open.",
    screenReader: "The select reads its Field label; the « Other » field reads copy.otherLabel.",
  },

  tokens: {
    color: { border: "border-input", bg: "bg-card", chevron: "text-muted-foreground", focus: "focus-visible:ring-ring/50" },
    spacing: { gap: "gap-sm" },
    typography: { value: "text-body" },
    radius: { shape: "rounded-md" },
  },

  aiHints: {
    priority: "low",
    keywords: ["role", "contact", "sound engineer", "technician", "dropdown", "select", "other"],
    selectionCriteria: {
      "A venue contact's role (Post a Call, venue profile contacts)": "This component.",
      "Pick one of a few options shown at once": "Not this: ChoiceChips.",
      "Search a long list": "Not this: Command in a Popover, or GenreSelect for genres.",
    },
    usage: {
      useCases: ["Post a Call, « Qui les groupes appellent le soir même » › Ajouter un contact", "Venue profile › contacts › Ajouter un contact"],
      commonPatterns: [{ name: "Optional role", composition: "<Field label=\"Role (optional)\" htmlFor=\"contact-role\"><ContactRoleField id=\"contact-role\" copy={contactRoleCopy(lang)} value={role} onChange={setRole} /></Field>" }],
      antiPatterns: [
        { scenario: "Storing a role key (\"sound_engineer\").", reason: "venue_contacts.role is free text shown as typed; « Other » roles have no key.", alternative: "Store the label in the venue's language." },
        { scenario: "A free text field alone.", reason: "Mía asked for the usual roles to pick (review round 2026-12-06-3).", alternative: "This component." },
      ],
    },
  },

  sources: ["src/design-review/rounds/2026-12-06-round-3.stories.tsx (night contact, option B with changes)", "docs/context.md (decisions, 7 Dec 2026)"],
} satisfies ComponentMeta;
