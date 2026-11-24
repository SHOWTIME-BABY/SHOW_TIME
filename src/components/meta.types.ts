// The contract for component metadata: what a coding agent reads before using a component.
// Every `*.meta.ts` next to a component exports `default { ... } satisfies ComponentMeta`.
// Checked by `npm run check:meta` (scripts/check-component-meta.mts), which also builds
// design-system/metadata/index.json, the list agents scan first.
//
// Adapted from the agentic-design-systems schema to Showtime's decisions:
// - tokens are the Tailwind utilities a component uses (ADR 0008: utilities only, never
//   var(--st-*) or raw values), not per-component CSS variables;
// - every rule points at where it was decided (`sources`), so it can be checked and updated;
// - names follow docs/glossary.md (ADR 0005).

export type ComponentMeta = {
  component: {
    name: string;
    /** primitive = shadcn/ui (src/components/ui), showtime = ours, screen-part = layout pieces of one screen family. */
    layer: "primitive" | "showtime" | "screen-part";
    category: "atoms" | "molecules" | "organisms";
    type: "interactive" | "display" | "container" | "input" | "navigation";
    description: string;
    /** Repo-relative file that exports the component. */
    path: string;
    /** Named export(s) to import from `path`. The first is the component itself. */
    exports: string[];
    /** Storybook title, e.g. "Showtime/StatusBadge". */
    story?: string;
    /** Wonder artboards it comes from, by name. */
    wonder?: string[];
  };

  props: Record<string, PropDef>;

  variants: {
    /** Independent axes; an agent picks one value per axis. Empty when the component has none. */
    axes: Record<string, readonly string[]>;
    /** One line per "axis.value": when to pick it. */
    purpose: Record<string, string>;
    invalidCombinations?: { axes: Record<string, string>; reason: string }[];
  };

  relationships: {
    requires?: string[];
    mustBeChildOf?: string[];
    mustBeParentOf?: string[];
    optionalSibling?: string[];
    commonPartners?: string[];
    triggers?: string[];
    blocksWhen?: { when: string; effect: string }[];
    exposesState?: string[];
    /** Accessibility lives here: how the component fits the document and interaction model. */
    role: string;
    keyboardSupport: string;
    screenReader: string;
  };

  /** Tailwind utilities this component uses, by what they're for. Semantic ones only (checked). */
  tokens: {
    color?: Record<string, string>;
    spacing?: Record<string, string>;
    typography?: Record<string, string>;
    radius?: Record<string, string>;
    motion?: Record<string, string>;
  };

  aiHints: {
    priority: "high" | "medium" | "low";
    keywords: string[];
    /** Situation → which variant/prop to pick. */
    selectionCriteria: Record<string, string>;
    usage: {
      useCases: string[];
      commonPatterns: { name: string; composition: string }[];
      antiPatterns: { scenario: string; reason: string; alternative: string }[];
    };
  };

  /** Where the rules above were decided: ADRs, docs, benchmark sections. */
  sources: string[];
};

export type PropDef = {
  type: string;
  required?: boolean;
  default?: string;
  description: string;
};
