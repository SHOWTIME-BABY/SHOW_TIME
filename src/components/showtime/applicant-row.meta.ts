import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "ApplicantRow",
    layer: "showtime",
    category: "molecules",
    type: "interactive",
    description: "One applicant in a Call's list: photo (or initials), name with a 'new' dot, genre and size, 'Recommended by …', and how long ago they applied. Pressing it opens their application.",
    path: "src/components/showtime/applicant-row.tsx",
    exports: ["ApplicantRow", "ApplicantRowData"],
    story: "Showtime/ApplicantRow",
    wonder: ["Venue Desktop Applicant Review (Applicant Row)"],
  },

  props: {
    applicant: { type: "{ name; photoSrc?; meta; ago; unseen?; recommendedBy? }", required: true, description: "Already formatted and translated." },
    selected: { type: "boolean", description: "The application shown beside the list (aria-current)." },
    unseenLabel: { type: "string", required: true, description: "Screen-reader word for the dot: 'new'." },
    onSelect: { type: "() => void", required: true, description: "Show this application." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { state: ["default", "selected"], source: ["applied", "recommended"] },
    purpose: {
      "state.default": "Transparent until hovered.",
      "state.selected": "Card background and border: the one shown in the detail.",
      "source.applied": "The artist applied themselves.",
      "source.recommended": "An act on the bill recommended them: pink 'Recommended by …' line.",
    },
  },

  relationships: {
    mustBeChildOf: ["<li> in the applicant list"],
    commonPartners: ["ApplicantDetail", "decision bar (Review applicants)"],
    triggers: ["onSelect"],
    role: "<button> with aria-current=true when selected.",
    keyboardSupport: "Tab to it, Enter / Space to open. J / K on the screen move between rows.",
    screenReader: "Name, '(new)' when unseen, genre and size, recommendation, time.",
  },

  tokens: {
    color: { selected: "bg-card", "selected-border": "border-border", hover: "bg-overlay-hover", dot: "bg-primary", recommended: "text-primary", meta: "text-muted-foreground" },
    spacing: { inset: "p-3", gap: "gap-sm" },
    typography: { name: "text-label", "name-weight": "font-title", meta: "text-caption" },
    radius: { row: "rounded-card", photo: "rounded-sm" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["applicant", "application row", "candidate", "list item", "recommended"],
    selectionCriteria: {
      "An application in the venue's list": "ApplicantRow.",
      "An act on the confirmed bill": "Not this: the Gig page's lineup card (not built yet).",
    },
    usage: {
      useCases: ["Review applicants list"],
      commonPatterns: [{ name: "List", composition: "<ul> of <li><ApplicantRow …/></li>, sorted newest first, filtered by stage tab." }],
      antiPatterns: [
        { scenario: "A status badge in each row.", reason: "The stage tab already says which status every row has.", alternative: "Leave status to the stage tabs." },
        { scenario: "Rows as links to a separate page.", reason: "Benchmark: review one by one beside the list, with previous / next.", alternative: "onSelect shows the detail in place." },
      ],
    },
  },

  sources: ["Mobbin benchmark venues.md §4", "docs/data-model.md (Application.referred_by_artist_id)"],
} satisfies ComponentMeta;
