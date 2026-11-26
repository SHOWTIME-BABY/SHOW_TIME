"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

// Rounded tabs with a count, for splitting one list by where things stand: the artist's
// Applications (Active / Confirmed / Closed), a Call's applicants by stage. Built on Radix Tabs:
// use with TabsPrimitive.Root / Content, or the Tabs / TabsContent primitives.
export function PillTabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List className={cn("flex gap-2 overflow-x-auto [scrollbar-width:none]", className)} {...props} />;
}

type PillTabProps = React.ComponentProps<typeof TabsPrimitive.Trigger> & {
  /** Items in this tab: a number, or "2/3" for slots filled. */
  count?: React.ReactNode;
};

export function PillTab({ className, count, children, ...props }: PillTabProps) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "flex h-9 flex-none items-center gap-2 rounded-full border px-4 text-label font-title whitespace-nowrap text-muted-foreground outline-none",
        "hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[state=active]:border-foreground data-[state=active]:bg-secondary data-[state=active]:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
      {count !== undefined && count !== null ? <span className="text-caption text-muted-foreground tabular-nums">{count}</span> : null}
    </TabsPrimitive.Trigger>
  );
}
