import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  as?: "h2" | "h3";
  id?: string;
  children: React.ReactNode;
  /** A small icon before the title, where the Wonder screen has one (the Call page). */
  icon?: LucideIcon;
  /** A short fact right after the title, lighter: "4 people". */
  aside?: React.ReactNode;
  /** On the right: a count ("3 of 4 confirmed"), or a link or small button ("Edit"). */
  trailing?: React.ReactNode;
  className?: string;
};

// The title over a part of a screen: Music, Lineup, Running order, On stage. One look everywhere
// (cleanup pass, 26 Nov 2026).
export function SectionHeading({ as: Tag = "h2", id, children, icon: Icon, aside, trailing, className }: SectionHeadingProps) {
  const title = (
    <Tag id={id} className={cn("text-title-sm font-title", Icon && "flex items-center gap-2", !trailing && className)}>
      {Icon ? <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" /> : null}
      {children}
      {aside ? (
        <>
          <span aria-hidden> · </span>
          <span className="sr-only">, </span>
          <span className="font-normal text-muted-foreground">{aside}</span>
        </>
      ) : null}
    </Tag>
  );
  if (!trailing) return title;
  return (
    <div className={cn("flex items-baseline justify-between gap-md", className)}>
      {title}
      {trailing}
    </div>
  );
}
