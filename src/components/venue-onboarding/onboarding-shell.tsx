import Link from "next/link";
import { StepList, type Step } from "@/components/showtime/step-list";
import { format, type VenueOnboardingCopy } from "@/i18n/app/venue-onboarding";

type OnboardingShellProps = {
  copy: VenueOnboardingCopy;
  /** 0-based index of the step on screen. */
  current: number;
  /** Where each step lives, so finished steps link back. */
  stepHrefs?: string[];
  saveAndExitHref: string;
  /** Optional panel beside the step (tips); on narrower screens it follows the step. */
  aside?: React.ReactNode;
  children: React.ReactNode;
};

// Venue onboarding layout (Wonder: "Venue Onboarding Basics"; benchmark: Zillow, Airtasker).
// Desktop: step list on the left, "Save & exit" always visible at the bottom of it.
// Below lg the rail turns into a top bar with the step count, so the form keeps the width.
export function OnboardingShell({ copy, current, stepHrefs, saveAndExitHref, aside, children }: OnboardingShellProps) {
  const steps: Step[] = copy.steps.map((step, index) => ({ ...step, href: stepHrefs?.[index] }));

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="hidden w-80 shrink-0 flex-col justify-between border-r px-8 py-10 lg:flex">
        <div className="flex flex-col gap-10">
          <Wordmark />
          <StepList steps={steps} current={current} aria-label={copy.stepsLabel} />
        </div>
        <Link href={saveAndExitHref} className="w-fit text-label text-muted-foreground underline underline-offset-2 hover:text-foreground">
          {copy.saveAndExit}
        </Link>
      </aside>

      <header className="flex items-center justify-between border-b px-inset-md py-3 lg:hidden">
        <Wordmark />
        <Link href={saveAndExitHref} className="text-label text-muted-foreground underline underline-offset-2">
          {copy.saveAndExit}
        </Link>
      </header>

      <main className="flex flex-1 flex-col items-center gap-lg px-inset-md pt-10 lg:px-16 lg:pt-14 xl:flex-row xl:items-start xl:justify-center">
        <div className="flex w-full max-w-155 flex-1 flex-col gap-6 xl:self-stretch">
          <p className="text-caption font-title text-muted-foreground uppercase">
            {format(copy.stepOf, { n: current + 1, total: copy.steps.length })}
          </p>
          {children}
        </div>
        {aside && <div className="w-full max-w-155 shrink-0 xl:mt-10 xl:w-70">{aside}</div>}
      </main>
    </div>
  );
}

function Wordmark() {
  return (
    <span className="flex w-fit flex-col text-title-lg leading-[0.8] font-strong tracking-tight text-primary lg:text-display-sm lg:leading-[0.8]">
      <span className="sr-only">Showtime</span>
      <span aria-hidden>show</span>
      <span aria-hidden>time</span>
    </span>
  );
}
