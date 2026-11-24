import Link from "next/link";
import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type Step = { title: string; description?: string; href?: string };

type StepListProps = {
  steps: Step[];
  /** Index of the step on screen (0-based). Steps before it are done. */
  current: number;
  "aria-label": string;
  className?: string;
};

// The step list on the left of a long setup (venue onboarding; benchmark: Zillow, Airtasker).
// Done steps show a tick and link back; the current one is highlighted; later ones are muted.
export function StepList({ steps, current, className, ...props }: StepListProps) {
  return (
    <nav aria-label={props["aria-label"]} className={className}>
      <ol className="flex flex-col gap-xs">
        {steps.map((step, index) => {
          const state = index < current ? "done" : index === current ? "current" : "upcoming";
          const body = (
            <>
              <span
                aria-hidden
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-title",
                  state === "current" && "bg-primary text-primary-foreground",
                  state === "done" && "border border-primary text-primary",
                  state === "upcoming" && "border border-border text-muted-foreground",
                )}
              >
                {state === "done" ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              <span className="flex flex-col">
                <span
                  className={cn(
                    "text-label",
                    state === "current" ? "font-title text-foreground" : "text-muted-foreground",
                    state === "done" && "text-foreground",
                  )}
                >
                  {step.title}
                </span>
                {step.description && <span className="text-caption text-muted-foreground">{step.description}</span>}
              </span>
            </>
          );
          const rowClass = cn(
            "flex items-center gap-3 rounded-card p-3",
            state === "current" && "bg-secondary",
          );

          return (
            <li key={step.title} aria-current={state === "current" ? "step" : undefined}>
              {state === "done" && step.href ? (
                <Link href={step.href} className={cn(rowClass, "hover:bg-overlay-hover")}>
                  {body}
                </Link>
              ) : (
                <div className={rowClass}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
