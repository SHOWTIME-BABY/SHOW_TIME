import { cn } from "@/lib/utils";

type StepProgressProps = {
  /** 1-based. */
  current: number;
  total: number;
  /** "1 of 5", already translated. */
  label: string;
  className?: string;
};

// Where you are in a short phone setup, one question per screen (Wonder: artist onboarding;
// benchmark artists.md §1, Spotify): one segment per step, filled up to the current one, and
// "1 of 5" under it. For long desktop setups with named steps, use StepList.
export function StepProgress({ current, total, label, className }: StepProgressProps) {
  return (
    <div className={cn("flex flex-col gap-sm", className)}>
      <div role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-label={label} className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} aria-hidden className={cn("h-1 flex-1 rounded-full", i < current ? "bg-primary" : "bg-secondary")} />
        ))}
      </div>
      <p aria-hidden className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">
        {label}
      </p>
    </div>
  );
}
