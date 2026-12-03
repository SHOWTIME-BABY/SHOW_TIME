import { cn } from "@/lib/utils";

type AppLogoProps = {
  /**
   * inline: icon + "showtime" on one line (artist top bar). stacked: icon + "show / time" (venue
   * sidebar and phone header). icon: the app icon alone (compact venue sidebar).
   */
  layout?: "inline" | "stacked" | "icon";
  /** lg: sign-up, where the logo opens the screen (icon 56px, name display size). */
  size?: "md" | "lg";
  className?: string;
};

// The logo in the app headers: the app icon beside the name (review 26 Nov 2026, round 2). The full
// print isn't used here: the header is far under its 160px minimum (brand GUIDELINES.md §3), and the
// guidelines give the app icon for small sizes. "show" and "time" stay left-aligned to each other,
// with the lockup's letter spacing and the small indent on "time"; icon and name share one centre line.
export function AppLogo({ layout = "inline", size = "md", className }: AppLogoProps) {
  const lg = size === "lg";
  const stacked = layout === "stacked";
  return (
    <span className={cn("flex w-fit shrink-0", stacked ? "items-start" : "items-center", lg ? "gap-3" : "gap-2", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/app-icon.png"
        alt=""
        className={cn(
          "shrink-0",
          // Stacked: the square is exactly as tall as "show / time" ink, top of the "h" on its top
          // edge, foot of "time" on its bottom edge (Mía, 3 Dec 2026: nothing passes the top, tight).
          // Measured in Chromium: the ink is 49.75px at 32px and 34.25px at 22px, and starts 0.75–1px /
          // 0–0.25px under the name's box (text snaps to the pixel grid, so it varies with position).
          // The icon's top sits on the earliest the ink can start, so nothing passes it.
          stacked ? (lg ? "mt-[0.75px] size-[50px] rounded-[14px]" : "size-[34.5px] rounded-sm") : lg ? "size-14 rounded-card" : "size-9 rounded-sm",
        )}
      />
      <span className="sr-only">Showtime</span>
      {layout === "inline" ? (
        <span aria-hidden className="text-title-md font-strong tracking-tight text-primary">
          showtime
        </span>
      ) : layout === "stacked" ? (
        <span aria-hidden className={cn("flex flex-col leading-[0.81] font-strong", lg ? "text-display-sm text-primary" : "text-title-md text-foreground")}>
          <span className="tracking-[-0.03em]">show</span>
          <span className="pl-[0.06em] tracking-[-0.01em]">time</span>
        </span>
      ) : null}
    </span>
  );
}
