import { cn } from "@/lib/utils";

type GroupHeadingProps = {
  /** h2 when the groups are the screen's sections, h3 inside a titled section. */
  as?: "h2" | "h3";
  /** For aria-labelledby on the group's section. */
  id?: string;
  children: React.ReactNode;
  /** Items in the group, shown on the right. */
  count?: number;
  /** Pink count: the group needs the person ("Waiting on you"). */
  highlight?: boolean;
  className?: string;
};

// The small uppercase label over a group of rows: "Waiting on you 2", "Played", a month in the
// Calls rail. Lighter than a SectionHeading: it sorts rows, it doesn't open a part of the screen.
export function GroupHeading({ as: Tag = "h2", id, children, count, highlight, className }: GroupHeadingProps) {
  return (
    <Tag id={id} className={cn("flex items-baseline justify-between gap-2 text-caption font-title tracking-[0.3px] text-muted-foreground uppercase", className)}>
      {children}
      {count !== undefined ? <span className={cn("tabular-nums", highlight && "text-primary")}>{count}</span> : null}
    </Tag>
  );
}
