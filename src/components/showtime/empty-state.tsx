import { cn } from "@/lib/utils";

type EmptyStateProps = {
  /** page: a whole screen or tab has nothing (centred, roomy). inline: a search or a short list came back empty. */
  size?: "page" | "inline";
  /** One button or link that gets the person going ("Browse Calls"). page only. */
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

// What a screen, tab or list says when there's nothing in it (cleanup pass 2, 26 Nov 2026). Say
// why it's empty and what to do next, in one sentence; never an error tone.
export function EmptyState({ size = "page", action, className, children }: EmptyStateProps) {
  if (size === "inline") return <p className={cn("py-md text-label text-muted-foreground", className)}>{children}</p>;
  return (
    <div className={cn("flex flex-col items-center gap-md px-inset-md py-xl text-center", className)}>
      <p className="max-w-80 text-body text-muted-foreground">{children}</p>
      {action}
    </div>
  );
}
