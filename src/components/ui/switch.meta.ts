import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "Switch",
    layer: "primitive",
    category: "atoms",
    type: "input",
    description: "On/off for a saved setting that takes effect at once (Radix): a notification kind, the daily email. Pink track when on.",
    path: "src/components/ui/switch.tsx",
    exports: ["Switch"],
    story: "Primitives/Switch",
    wonder: ["Venue Desktop Settings", "Artist Settings Notifications"],
  },

  props: {
    checked: { type: "boolean", description: "Controlled state." },
    defaultChecked: { type: "boolean", description: "Uncontrolled start." },
    onCheckedChange: { type: "(checked: boolean) => void", description: "Save right away; there's no Save button around a switch." },
    disabled: { type: "boolean", description: "With checked: an always-on kind. Say why next to it." },
  },

  variants: { axes: {}, purpose: {} },

  relationships: {
    commonPartners: ["SettingsRow (label + note + switch)", "Label"],
    triggers: ["onCheckedChange"],
    role: "<button role=\"switch\" aria-checked>, named by its label (SettingsRow wires it).",
    keyboardSupport: "Space toggles; Tab moves between switches.",
    screenReader: "Announces the name and 'on' / 'off'; disabled is read as dimmed.",
  },

  tokens: {
    color: { on: "data-[state=checked]:bg-primary", off: "data-[state=unchecked]:bg-secondary", knob: "bg-foreground" },
    radius: { track: "rounded-full" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["switch", "toggle setting", "on off", "notification setting"],
    selectionCriteria: {
      "A setting saved as soon as it changes": "Switch.",
      "A yes/no inside a form saved with a button (tick a piece of gear)": "Checkbox.",
      "A view option in a toolbar (show cancelled)": "Toggle.",
    },
    usage: {
      useCases: ["Notification kinds in Settings", "The daily email"],
      commonPatterns: [{ name: "Settings row", composition: "SettingsRow with control={<Switch />}: the whole row toggles it." }],
      antiPatterns: [
        { scenario: "A switch inside a form that has a Save button.", reason: "A switch reads as 'already saved'; the Save button contradicts it.", alternative: "Checkbox in the form." },
        { scenario: "A disabled switch with no reason.", reason: "People think it's broken.", alternative: "Say why in the row's note ('Always on: …')." },
      ],
    },
  },

  sources: ["Wonder: Venue Desktop Settings (approved 30 Nov 2026)", "docs/roadmap.md (Designing against shadcn/ui)"],
} satisfies ComponentMeta;
