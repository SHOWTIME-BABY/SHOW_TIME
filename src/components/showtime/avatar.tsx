import { cn } from "@/lib/utils";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

type AvatarProps = {
  /** The act's or venue's name: used for the initials when there's no photo. */
  name: string;
  src?: string;
  /** act: round (a person or band). venue: square with small corners (a place). */
  kind: "act" | "venue";
  /** xs 36 · sm 40 · md 44 · lg 48 · xl 56 px. */
  size?: AvatarSize;
  className?: string;
};

const sizes: Record<AvatarSize, string> = {
  xs: "size-9 text-caption",
  sm: "size-10 text-caption",
  md: "size-11 text-label",
  lg: "size-12 text-label",
  xl: "size-14 text-label",
};

/** "Le Grand Ampli" → "LG", "Velours" → "V". Skips words that don't start with a letter ("&"). */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((word) => /\p{L}/u.test(word[0] ?? ""))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

// The photo of an act or a venue in rows, lists and headers, with initials when there's none.
// Acts are round and venues square, everywhere (cleanup pass 2, 26 Nov 2026). Decorative: the name
// is always written next to it, so it's hidden from screen readers.
export function Avatar({ name, src, kind, size = "sm", className }: AvatarProps) {
  const shape = kind === "act" ? "rounded-full" : "rounded-sm";
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={cn("shrink-0 object-cover", sizes[size], shape, className)} />;
  }
  return (
    <span aria-hidden className={cn("flex shrink-0 items-center justify-center bg-secondary font-title text-muted-foreground", sizes[size], shape, className)}>
      {initials(name)}
    </span>
  );
}
