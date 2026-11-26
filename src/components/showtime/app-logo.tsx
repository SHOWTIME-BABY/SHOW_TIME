import { cn } from "@/lib/utils";

type AppLogoProps = {
  /**
   * inline: icon + "showtime" on one line (artist top bar). stacked: icon + "show / time" (venue
   * sidebar and phone header). icon: the app icon alone (compact venue sidebar).
   */
  layout?: "inline" | "stacked" | "icon";
  className?: string;
};

// The logo in the app headers: the app icon beside the name (review 26 Nov 2026, round 2). The full
// print isn't used here: the header is far under its 160px minimum (brand GUIDELINES.md §3), and the
// guidelines give the app icon for small sizes. "show" and "time" stay left-aligned to each other,
// with the lockup's letter spacing and the small indent on "time"; icon and name share one centre line.
export function AppLogo({ layout = "inline", className }: AppLogoProps) {
  return (
    <span className={cn("flex w-fit shrink-0 items-center gap-2", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/app-icon.png" alt="" className="size-9 shrink-0 rounded-sm" />
      <span className="sr-only">Showtime</span>
      {layout === "inline" ? (
        <span aria-hidden className="text-title-md font-strong tracking-tight text-primary">
          showtime
        </span>
      ) : layout === "stacked" ? (
        <span aria-hidden className="flex flex-col text-title-md leading-[0.81] font-strong text-foreground">
          <span className="tracking-[-0.03em]">show</span>
          <span className="pl-[0.06em] tracking-[-0.01em]">time</span>
        </span>
      ) : null}
    </span>
  );
}
