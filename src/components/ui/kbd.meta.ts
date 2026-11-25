import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Kbd",
    layer: "primitive",
    category: "atoms",
    type: "display",
    description: "A keyboard key shown inside a button next to its label, for screens with shortcuts (Review applicants).",
    path: "src/components/ui/kbd.tsx",
    exports: ["Kbd"],
    story: "Primitives/Kbd",
    wonder: ["Venue Desktop Applicant Review (Prev Key, Shortlist Key)"],
  },

  props: {
    children: { type: "string", required: true, description: "The key, one letter or symbol: 'S', 'J'." },
    className: { type: "string", description: "Layout only." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    mustBeChildOf: ["Button (or any control whose action the key triggers)"],
    commonPartners: ["Button"],
    role: "<kbd> hidden from screen readers (aria-hidden).",
    keyboardSupport: "None itself: the screen listens for the key.",
    screenReader: "Not read. List the shortcuts once in screen-reader text for the screen instead of on every button.",
  },

  tokens: {
    color: { background: "bg-secondary", text: "text-muted-foreground", "on-primary-text": "text-primary-foreground" },
    typography: { family: "font-mono", size: "text-caption" },
    radius: { key: "rounded-sm" },
  },

  aiHints: {
    priority: "low",
    keywords: ["kbd", "keyboard shortcut", "key hint", "hotkey"],
    selectionCriteria: { "A shortcut shown on a button": "Kbd inside the Button, after the label." },
    usage: {
      useCases: ["Decision buttons in Review applicants (S, X, C) and previous / next (K, J)."],
      commonPatterns: [{ name: "Button with key", composition: "<Button>Shortlist <Kbd>S</Kbd></Button>" }],
      antiPatterns: [
        { scenario: "A key hint on phones.", reason: "No keyboard: the hint is noise.", alternative: "Hide it below md, or leave it out of mobile screens." },
        { scenario: "A shortcut that fires while typing in a field.", reason: "Typing 's' in search would shortlist someone.", alternative: "Ignore keys whose target is an input, textarea or dialog." },
      ],
    },
  },

  sources: ["Mobbin benchmark venues.md §4 (Wellfound shortcuts)"],
} satisfies ComponentMeta;
