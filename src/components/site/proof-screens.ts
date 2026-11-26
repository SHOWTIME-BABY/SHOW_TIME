import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ProofCopy } from "./proof-steps";
import type { SpotlightKind } from "./spotlight";

// Which pieces of the app prove each step, per page (see spotlight.tsx). The words (titles,
// texts, captions) live in the dictionaries under `proof`.
const pieces: Record<"home" | "artists" | "venues", SpotlightKind[]> = {
  home: ["post", "stage", "applicants", "gig"],
  artists: ["feed", "call", "set"],
  venues: ["post", "stage", "applicants", "gig"],
};

export function proofFor(page: keyof typeof pieces, dict: Dictionary, lang: Locale): ProofCopy {
  const words = dict.proof[page];
  return {
    heading: words.heading,
    paragraph: words.paragraph,
    lang,
    steps: words.steps.map((step, i) => ({ title: step.title, caption: step.caption, text: step.text, piece: pieces[page][i] })),
  };
}
