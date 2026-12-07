import { cn } from "@/lib/utils";

type ProfileCompletionProps = {
  /** 0 to 100. */
  percent: number;
  /** "Profile 60% complete", already translated; also the bar's name. */
  label: string;
  /** What to fill in next, or that it's all done. */
  hint: string;
  className?: string;
};

// How far a profile is filled in, under the section list of the venue and artist profile editors
// (Wonder: Venue Desktop Profile Edit, Artist Profile Edit): a title, a thin bar and what to add
// next. One component so both editors stay the same (audit, 6 Dec 2026).
export function ProfileCompletion({ percent, label, hint, className }: ProfileCompletionProps) {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <div className={cn("flex flex-col gap-sm rounded-card bg-card p-inset-md", className)}>
      <p className="text-label font-title">{label}</p>
      <span role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label} className="h-1.5 overflow-hidden rounded-full bg-secondary">
        <span className="block h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
      </span>
      <p className="text-caption text-muted-foreground">{hint}</p>
    </div>
  );
}
