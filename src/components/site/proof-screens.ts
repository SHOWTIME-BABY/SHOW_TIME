import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProofCopy } from "./proof-steps";

// Which real app screens prove each step, per page. The words (titles,
// captions, alt text) live in the dictionaries under `proof`; the pictures
// are captures of the /dev screens in public/screens/landing/<name>-<lang>.png.
// focus: where a desktop screen is cropped on phones (0–100, left to right).
type Shot = { name: string; kind: "desktop" | "phone"; focus?: number };

const shots: Record<"home" | "artists" | "venues", Shot[][]> = {
  home: [
    [{ name: "venue-post", kind: "desktop", focus: 100 }],
    [{ name: "venue-stage", kind: "desktop", focus: 100 }, { name: "artist-call", kind: "phone" }],
    [{ name: "venue-applicants", kind: "desktop", focus: 100 }],
    [{ name: "artist-gig", kind: "phone" }, { name: "artist-gig-stage", kind: "phone" }],
  ],
  artists: [
    [{ name: "artist-feed", kind: "phone" }],
    [{ name: "artist-call", kind: "phone" }],
    [{ name: "artist-gig", kind: "phone" }, { name: "artist-gig-stage", kind: "phone" }],
  ],
  venues: [
    [{ name: "venue-post", kind: "desktop", focus: 100 }],
    [{ name: "venue-stage", kind: "desktop", focus: 100 }],
    [{ name: "venue-applicants", kind: "desktop", focus: 100 }],
    [{ name: "artist-gig", kind: "phone" }, { name: "artist-gig-stage", kind: "phone" }],
  ],
};

export function proofFor(page: keyof typeof shots, dict: Dictionary, lang: Locale): ProofCopy {
  const words = dict.proof[page];
  return {
    heading: words.heading,
    paragraph: words.paragraph,
    steps: words.steps.map((step, i) => ({
      title: step.title,
      caption: step.caption,
      text: step.text,
      screens: shots[page][i].map((shot, j) => ({
        src: `/screens/landing/${shot.name}-${lang}.png`,
        alt: step.alts[j],
        kind: shot.kind,
        focus: shot.focus,
      })),
    })),
  };
}
