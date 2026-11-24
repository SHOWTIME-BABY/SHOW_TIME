import { cn } from "@/lib/utils";

// The buttons at the end of every onboarding step, always in the same place: at the bottom of
// the page, and stuck to the bottom of the screen when the step is longer than it, so the main
// action never moves from step to step (Mía, design review round 5, 24 Nov 2026).
// The step's root must be `flex flex-1 flex-col` for mt-auto to push this down.
export function StepActions({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("sticky bottom-0 mt-auto border-t bg-background py-md", className)}>
      {children}
    </div>
  );
}
