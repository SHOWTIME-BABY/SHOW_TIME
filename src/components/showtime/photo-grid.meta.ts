import type { ComponentMeta } from "../meta.types";

export default {
  component: {
    name: "PhotoGrid",
    layer: "showtime",
    category: "organisms",
    type: "input",
    description:
      "An ordered photo grid: the first photo is the cover (bigger, tagged), each photo can be reordered or removed, and an Add tile takes files picked or dropped.",
    path: "src/components/showtime/photo-grid.tsx",
    exports: ["PhotoGrid", "GridPhoto", "PhotoGridCopy", "PHOTO_TYPES", "PHOTO_MAX_BYTES"],
    story: "Showtime/PhotoGrid",
    wonder: ["Venue Onboarding Photos"],
  },

  props: {
    photos: { type: "{ id: string; src: string }[]", required: true, description: "In display order; the first is the cover." },
    onChange: {
      type: "(photos, change: { kind: 'moved' | 'cover' | 'removed'; position }) => void",
      required: true,
      description: "New order or list. Use `change` to announce it (aria-live) and to free blob: URLs of removed local previews.",
    },
    onAddFiles: { type: "(files: File[]) => void", required: true, description: "Raw files: the caller checks PHOTO_TYPES and PHOTO_MAX_BYTES, shows errors, then adds previews." },
    copy: { type: "PhotoGridCopy", required: true, description: "Translated labels; '{n}' is the photo's position." },
  },

  variants: {
    axes: { state: ["empty", "with-photos"] },
    purpose: {
      "state.empty": "No photos yet: the Add tile spans the row.",
      "state.with-photos": "Cover first (2×2 from sm up), the others after, Add tile last.",
    },
  },

  relationships: {
    requires: ["A visible hint with the accepted formats and size, and an aria-live region announcing moves, covers, removals and additions (the caller owns both)."],
    commonPartners: ["PhotosStep", "PhotoTips"],
    triggers: ["onChange", "onAddFiles"],
    role: "An ordered list (<ol>) of photos with alt text by position; the Add tile is a <label> around a visually hidden file input.",
    keyboardSupport:
      "Each photo has a ⋯ menu (Make it the cover, Move earlier, Move later, Remove) and a × button. Dragging is mouse-only; every move it makes is also in the menu. The Add tile opens the file picker with Enter/Space.",
    screenReader: "Photos read as 'Photo 2 of your venue'; buttons are named with the position ('Remove photo 2'). Changes are announced by the caller's live region.",
  },

  tokens: {
    color: {
      "cover-tag": "bg-primary",
      "cover-tag-text": "text-primary-foreground",
      "drop-target": "data-[over=true]:ring-primary",
      "add-text": "text-muted-foreground",
      "add-hover": "hover:bg-overlay-hover",
      placeholder: "bg-secondary",
    },
    spacing: { gap: "gap-3", controls: "gap-xs" },
    typography: { "cover-tag": "text-caption", add: "text-label" },
    radius: { photo: "rounded-card", tag: "rounded-full" },
  },

  aiHints: {
    priority: "medium",
    keywords: ["photos", "gallery", "upload", "images", "cover", "reorder", "drag and drop"],
    selectionCriteria: {
      "A venue's photos (onboarding, profile edit)": "PhotoGrid.",
      "A single image (artist avatar)": "Not this: a single image picker.",
      "A rider or other document": "Not this: a file field.",
    },
    usage: {
      useCases: ["Venue onboarding step 2", "Venue profile edit (photos section)"],
      commonPatterns: [
        { name: "Step with checks", composition: "PhotosStep: PhotoGrid + formats hint + error lines (role=alert) + sr-only aria-live announcement." },
      ],
      antiPatterns: [
        { scenario: "Reordering by drag only.", reason: "Keyboard and screen-reader users can't drag (WCAG 2.5.7).", alternative: "Keep the ⋯ menu's Move earlier / Move later / Make it the cover." },
        { scenario: "Uploading files without checking type and size first.", reason: "The venue-photos bucket refuses other types and files over 10 MB; failing after upload wastes time and data.", alternative: "Check against PHOTO_TYPES and PHOTO_MAX_BYTES in onAddFiles and name each refused file." },
        { scenario: "Storing the cover as a separate field.", reason: "The data model's cover is the first entry of venue_profiles.photos.", alternative: "Save the array in display order." },
        { scenario: "Rendering with next/image for local previews.", reason: "Previews are blob: URLs, which next/image can't optimise.", alternative: "Plain <img> (as the component does)." },
      ],
    },
  },

  sources: [
    "supabase/migrations/20261121120200_storage.sql (venue-photos bucket)",
    "supabase/migrations/20261121120000_core_schema.sql (venue_profiles.photos)",
    "~/Documents/Showtime-references/mobbin-benchmark-2026-11/venues.md §1 (Turo, Airtasker)",
  ],
} satisfies ComponentMeta;
