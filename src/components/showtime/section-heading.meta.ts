import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "SectionHeading",
    layer: "showtime",
    category: "atoms",
    type: "display",
    description: "The title over a part of a screen (Music, Lineup, Running order, On stage), with an optional icon, a short fact after it, and something on the right.",
    path: "src/components/showtime/section-heading.tsx",
    exports: ["SectionHeading"],
    story: "Showtime/SectionHeading",
    wonder: ["Artist Call Page (section titles with icons)", "Artist Profile"],
  },

  props: {
    as: { type: '"h2" | "h3"', description: "Default h2." },
    id: { type: "string", description: "For aria-labelledby on the section." },
    icon: { type: "LucideIcon", description: "Only where the Wonder screen has one (Call page)." },
    aside: { type: "ReactNode", description: "A short fact right after the title, lighter: '4 people'." },
    trailing: { type: "ReactNode", description: "On the right: a count or a small link/button." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { extra: ["none", "icon", "aside", "trailing"] },
    purpose: {
      "extra.none": "Most sections.",
      "extra.icon": "Call page, as in Wonder.",
      "extra.aside": "A number that belongs to the title (Lineup · 4 people).",
      "extra.trailing": "A count or action aligned right (Running order … 3 of 4 confirmed).",
    },
  },

  relationships: {
    commonPartners: ["ListCard", "Notice"],
    role: "A heading (h2/h3); with trailing, the heading and the trailing content sit in a row.",
    keyboardSupport: "Only what trailing contains.",
    screenReader: "Reads 'Lineup, 4 people' (the dot is hidden).",
  },

  tokens: {
    color: { aside: "text-muted-foreground", icon: "text-muted-foreground" },
    typography: { title: "text-title-sm", weight: "font-title" },
    spacing: { icon: "gap-2", trailing: "gap-md" },
  },

  aiHints: {
    priority: "high",
    keywords: ["section title", "heading", "h2", "subheading"],
    selectionCriteria: {
      "Opening a part of a screen": "SectionHeading.",
      "Labelling a group of rows": "Not this: GroupHeading.",
      "The screen's own title": "Not this: an h1 with text-display-sm.",
    },
    usage: {
      useCases: ["Profile, Gig page, Call page sections", "Post a Call cards"],
      commonPatterns: [{ name: "Section", composition: "<section className='flex flex-col gap-sm'><SectionHeading>…</SectionHeading>{content}</section>" }],
      antiPatterns: [
        { scenario: "A grey title in one screen and a white one in another.", reason: "That was the drift the 26 Nov cleanup found.", alternative: "SectionHeading, which has one colour." },
        { scenario: "Putting the count inside children ('Lineup · 4').", reason: "The dot is read aloud and the count loses its lighter weight.", alternative: "aside." },
      ],
    },
  },

  sources: ["Cleanup pass, docs/context.md 26 Nov 2026"],
} satisfies ComponentMeta;
