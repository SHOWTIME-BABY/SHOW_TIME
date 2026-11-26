import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Avatar",
    layer: "showtime",
    category: "atoms",
    type: "display",
    description: "The photo of an act (round) or a venue (square, small corners), with initials when there's no photo. Decorative: the name is always written next to it.",
    path: "src/components/showtime/avatar.tsx",
    exports: ["Avatar", "AvatarSize", "initials"],
    story: "Showtime/Avatar",
  },

  props: {
    name: { type: "string", required: true, description: "For the initials fallback (first letters of the first two words)." },
    src: { type: "string", description: "Photo URL." },
    kind: { type: '"act" | "venue"', required: true, description: "Decides the shape: act round, venue square." },
    size: { type: '"xs" | "sm" | "md" | "lg" | "xl"', description: "36 / 40 / 44 / 48 / 56 px. Default sm." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { kind: ["act", "venue"], size: ["xs", "sm", "md", "lg", "xl"] },
    purpose: {
      "kind.act": "A band or artist: round.",
      "kind.venue": "A place: square with small corners.",
      "size.xs": "Compact sidebar.",
      "size.sm": "Lists inside a card (running order, lineup), thread header, sidebar venue.",
      "size.md": "Applicant rows.",
      "size.lg": "Inbox rows, Confirm an act.",
      "size.xl": "Application rows.",
    },
  },

  relationships: {
    commonPartners: ["ListCardItem", "ThreadRow", "ApplicationRow", "ApplicantRow"],
    role: "Decorative image (empty alt) or aria-hidden initials.",
    keyboardSupport: "None.",
    screenReader: "Silent; the name beside it is read instead.",
  },

  tokens: {
    color: { fallback: "bg-secondary", initials: "text-muted-foreground" },
    typography: { initials: "text-label", "initials-small": "text-caption", weight: "font-title" },
    radius: { act: "rounded-full", venue: "rounded-sm" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["avatar", "profile photo", "thumbnail", "initials", "venue photo", "band photo"],
    selectionCriteria: {
      "Who or where a row is about": "Avatar beside the name.",
      "A big photo (profile header, Call cover)": "Not this: an <img> with aspect ratio.",
    },
    usage: {
      useCases: ["Inbox, Applications and applicant rows", "Running order and lineups", "Venue sidebar"],
      commonPatterns: [{ name: "Row", composition: "<ListCardItem><Avatar kind='act' name src /><span>{name}</span></ListCardItem>" }],
      antiPatterns: [
        { scenario: "A square photo for a band, or a round one for a venue.", reason: "Shape tells people from places at a glance (cleanup pass 2, 26 Nov 2026).", alternative: "Set kind; never override the radius." },
        { scenario: "An empty grey shape when there's no photo.", reason: "Rows look broken and alike.", alternative: "Pass name: initials fill in." },
        { scenario: "alt text on the avatar.", reason: "The name is next to it, so it would be read twice.", alternative: "Leave it decorative." },
      ],
    },
  },

  sources: ["Cleanup pass 2, docs/context.md 26 Nov 2026"],
} satisfies ComponentMeta;
