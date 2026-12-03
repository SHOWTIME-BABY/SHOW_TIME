import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "AppLogo",
    layer: "showtime",
    category: "atoms",
    type: "display",
    description: "The logo in the app headers: the app icon beside the name, on one line (artist) or stacked show / time (venue), or the icon alone in the compact sidebar.",
    path: "src/components/showtime/app-logo.tsx",
    exports: ["AppLogo"],
    story: "Showtime/AppLogo",
    wonder: ["Artist Desktop Feed (top bar)", "Sidebar Navigation (Venue Desktop)"],
  },

  props: {
    layout: { type: '"inline" | "stacked" | "icon"', description: "inline in the artist top bar, stacked in the venue sidebar and phone header, icon in the compact sidebar. Default inline." },
    size: { type: '"md" | "lg"', description: "lg on sign-up only (name in pink at display size). Default md. Stacked, the icon is as tall as the name's ink: 50px at lg, 34.5px at md (inline and icon keep 56px / 36px)." },
    className: { type: "string", description: "Layout only." },
  },

  variants: {
    axes: { layout: ["inline", "stacked", "icon"] },
    purpose: {
      "layout.inline": "Artist top bar (desktop): icon + 'showtime' in pink.",
      "layout.stacked": "Venue sidebar and venue phone header: icon + 'show / time', left-aligned to each other; the square spans exactly the top of the 'h' to the foot of 'time' (Mía, 3 Dec 2026).",
      "layout.icon": "Compact venue sidebar (72px wide): no room for the name.",
    },
  },

  relationships: {
    mustBeChildOf: ["ArtistAppShell or VenueAppShell header"],
    role: "Decorative image plus a visually hidden 'Showtime'.",
    keyboardSupport: "None.",
    screenReader: "Reads 'Showtime' once; the icon has empty alt.",
  },

  tokens: {
    color: { "inline-name": "text-primary", "stacked-name": "text-foreground" },
    typography: { name: "text-title-md", weight: "font-strong" },
    spacing: { gap: "gap-2" },
    radius: { icon: "rounded-sm" },
  },

  aiHints: {
    priority: "low",
    keywords: ["logo", "wordmark", "brand", "header logo", "app icon"],
    selectionCriteria: {
      "The logo in an app screen's header": "AppLogo.",
      "The logo on a brand surface (website, poster, splash)": "Not this: BrandLockup, per design-system/brand/GUIDELINES.md.",
    },
    usage: {
      useCases: ["App shells only"],
      commonPatterns: [{ name: "Header", composition: "<header className='flex items-center …'><AppLogo /> <nav>…</nav></header>" }],
      antiPatterns: [
        { scenario: "The spotlights print beside the name in a header.", reason: "The header is far under the print's 160px minimum; the grain turns to noise (review 26 Nov 2026).", alternative: "AppLogo, which uses the app icon." },
        { scenario: "Centring 'show' and 'time' on each other.", reason: "Brand rule: the two words are left-aligned to each other.", alternative: "layout='stacked'." },
      ],
    },
  },

  sources: ["Review 2026-11-26 round 2", "design-system/brand/GUIDELINES.md §1 Versions, §3 Construction"],
} satisfies ComponentMeta;
