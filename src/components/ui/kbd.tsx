import { cn } from "@/lib/utils";

// A keyboard key shown next to a button's label ("Shortlist  S"). Decorative for screen readers:
// the shortcut itself is announced once, in the screen's help text, not on every button.
export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      aria-hidden
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-secondary px-1.5 font-mono text-caption font-normal text-muted-foreground",
        "in-data-[variant=default]:bg-primary-foreground/14 in-data-[variant=default]:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}
