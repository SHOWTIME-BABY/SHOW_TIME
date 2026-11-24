import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge must know Showtime's type scale (design-system/tokens, ADR 0007/0009):
// without this, `text-body` looks like a colour and `cn("text-body", "text-primary")`
// would drop one of the two.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["caption", "label", "body", "title-sm", "title-md", "title-lg", "display-sm", "display-lg"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
