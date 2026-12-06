import Link from "next/link";
import { cn } from "@/lib/utils";

type ListCardProps = {
  /** ul for a set, ol when the order means something (running order). */
  as?: "ul" | "ol";
  /** Names the list for screen readers when no heading sits right above it. */
  "aria-label"?: string;
  className?: string;
  children: React.ReactNode;
};

// A card holding rows split by hairlines: music, lineup, gigs, what's on stage, the running order.
// The one way to show a short list of like things inside a screen (cleanup pass, 26 Nov 2026).
export function ListCard({ as: Tag = "ul", className, children, ...props }: ListCardProps) {
  return (
    <Tag className={cn("flex flex-col divide-y overflow-hidden rounded-card bg-card", className)} {...props}>
      {children}
    </Tag>
  );
}

type ListCardItemProps = {
  /** Makes the whole row a link. Internal paths use next/link; http(s) opens a new tab. */
  href?: string;
  /** Makes the whole row a button (opens a sheet to edit the item). Not with href. */
  onClick?: () => void;
  /** Read after the row when it opens a new tab ("opens in a new tab"). Needed with an external href. */
  newTabLabel?: string;
  /** For a row that marks the current item (the act's own slot in the running order). */
  current?: boolean;
  className?: string;
  children: React.ReactNode;
};

const row = "flex items-center gap-sm px-inset-md py-3 text-body";
/** Hover and focus of a row you can press; SettingsRow uses it too, so every row reacts the same. */
export const rowInteractive = "outline-none hover:bg-overlay-hover focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset";
const interactive = rowInteractive;

/**
 * A whole row as a button, for a custom <li> that holds more than the row (an action under it on
 * phones). For a plain button row, use ListCardItem with onClick.
 */
export function ListCardButton({ className, type = "button", ...props }: React.ComponentProps<"button">) {
  return <button type={type} className={cn(row, interactive, "w-full text-left", className)} {...props} />;
}

export function ListCardItem({ href, onClick, newTabLabel, current, className, children }: ListCardItemProps) {
  const external = href ? /^https?:/.test(href) : false;
  const pressable = !!href || !!onClick;
  return (
    <li aria-current={current ? "true" : undefined} className={cn(!pressable && row, current && "bg-primary/10", !pressable && className)}>
      {onClick && !href ? (
        <ListCardButton onClick={onClick} className={className}>
          {children}
        </ListCardButton>
      ) : href && external ? (
        <a href={href} target="_blank" rel="noreferrer" className={cn(row, interactive, className)}>
          {children}
          {newTabLabel ? <span className="sr-only"> {newTabLabel}</span> : null}
        </a>
      ) : href ? (
        <Link href={href} className={cn(row, interactive, className)}>
          {children}
        </Link>
      ) : (
        children
      )}
    </li>
  );
}
